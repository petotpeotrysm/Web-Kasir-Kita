const { pool, withTransaction } = require('../config/db');
const AppError = require('../utils/AppError');

const rp = (n) => 'Rp ' + Number(n).toLocaleString('id-ID');

function buatNomor(id, tanggal) {
  const y = tanggal.getFullYear();
  const m = String(tanggal.getMonth() + 1).padStart(2, '0');
  const d = String(tanggal.getDate()).padStart(2, '0');
  return `TRX-${y}${m}${d}-${String(id).padStart(5, '0')}`;
}

/**
 * Alur transaksi (sesuai flowchart):
 * cek stok -> hitung total -> cek pembayaran -> hitung kembalian
 * -> simpan transaksi -> perbarui stok otomatis.
 * Semuanya dalam satu transaksi database, jadi jika ada yang gagal
 * tidak ada data setengah tersimpan.
 */
async function buat({ items, bayar }, user) {
  // Gabungkan barang yang sama, urutkan agar penguncian baris konsisten.
  const jumlah = new Map();
  for (const item of items) {
    jumlah.set(item.barang_id, (jumlah.get(item.barang_id) || 0) + item.qty);
  }
  const ids = [...jumlah.keys()].sort((a, b) => a - b);

  return withTransaction(async (conn) => {
    const [barangRows] = await conn.query(
      'SELECT id, kode, nama, harga, stok FROM barang WHERE id IN (?) ORDER BY id FOR UPDATE',
      [ids]
    );

    if (barangRows.length !== ids.length) {
      throw new AppError(404, 'Ada barang di keranjang yang sudah tidak tersedia.');
    }

    // Stok tersedia?
    const rincian = barangRows.map((b) => {
      const qty = jumlah.get(b.id);
      if (b.stok < qty) {
        throw new AppError(422, `Stok ${b.nama} tidak cukup. Tersedia ${b.stok}, diminta ${qty}.`);
      }
      return { barang_id: b.id, nama_barang: b.nama, harga: b.harga, qty, subtotal: b.harga * qty, stok: b.stok };
    });

    // Hitung total, lalu pembayaran cukup?
    const total = rincian.reduce((sum, r) => sum + r.subtotal, 0);
    if (bayar < total) {
      throw new AppError(422, `Pembayaran kurang ${rp(total - bayar)}. Masukkan pembayaran lagi.`);
    }
    const kembali = bayar - total;

    // Simpan transaksi
    const [header] = await conn.query(
      'INSERT INTO transaksi (user_id, total, bayar, kembali) VALUES (?, ?, ?, ?)',
      [user.id, total, bayar, kembali]
    );
    const waktu = new Date();
    const noTransaksi = buatNomor(header.insertId, waktu);
    await conn.query('UPDATE transaksi SET no_transaksi = ? WHERE id = ?', [noTransaksi, header.insertId]);

    await conn.query(
      'INSERT INTO transaksi_item (transaksi_id, barang_id, nama_barang, harga, qty, subtotal) VALUES ?',
      [rincian.map((r) => [header.insertId, r.barang_id, r.nama_barang, r.harga, r.qty, r.subtotal])]
    );

    // Perbarui stok otomatis + catat riwayat
    for (const r of rincian) {
      const stokBaru = r.stok - r.qty;
      await conn.query('UPDATE barang SET stok = ? WHERE id = ?', [stokBaru, r.barang_id]);
      await conn.query(
        `INSERT INTO stok_log (barang_id, user_id, perubahan, stok_sesudah, keterangan)
         VALUES (?, ?, ?, ?, ?)`,
        [r.barang_id, user.id, -r.qty, stokBaru, `Penjualan ${noTransaksi}`]
      );
    }

    return {
      id: header.insertId,
      no_transaksi: noTransaksi,
      waktu,
      kasir: user.nama,
      items: rincian.map(({ barang_id, nama_barang, harga, qty, subtotal }) => ({
        barang_id,
        nama_barang,
        harga,
        qty,
        subtotal,
      })),
      total,
      bayar,
      kembali,
    };
  });
}

async function detail(id) {
  const [rows] = await pool.query(
    `SELECT t.id, t.no_transaksi, t.total, t.bayar, t.kembali, t.created_at AS waktu, u.nama AS kasir
     FROM transaksi t JOIN users u ON u.id = t.user_id
     WHERE t.id = ?`,
    [id]
  );
  if (rows.length === 0) throw new AppError(404, 'Transaksi tidak ditemukan.');

  const [items] = await pool.query(
    'SELECT barang_id, nama_barang, harga, qty, subtotal FROM transaksi_item WHERE transaksi_id = ?',
    [id]
  );
  return { ...rows[0], items };
}

module.exports = { buat, detail };

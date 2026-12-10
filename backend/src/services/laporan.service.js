const { pool } = require('../config/db');
const env = require('../config/env');
const AppError = require('../utils/AppError');

async function dashboard() {
  const [[hariIni]] = await pool.query(
    `SELECT COUNT(*) AS jumlah, COALESCE(SUM(total), 0) AS omzet
     FROM transaksi WHERE created_at >= CURDATE()`
  );
  const [[barang]] = await pool.query('SELECT COUNT(*) AS jumlah FROM barang');
  const [menipis] = await pool.query(
    `SELECT id, kode, nama, stok FROM barang
     WHERE stok <= ? ORDER BY stok ASC, nama ASC LIMIT 20`,
    [env.lowStockThreshold]
  );

  return {
    omzet_hari_ini: hariIni.omzet,
    transaksi_hari_ini: hariIni.jumlah,
    jumlah_barang: barang.jumlah,
    batas_menipis: env.lowStockThreshold,
    stok_menipis: menipis,
  };
}

async function penjualan({ dari, sampai }) {
  if (dari > sampai) {
    throw new AppError(400, 'Tanggal awal tidak boleh setelah tanggal akhir.');
  }

  const batas = [dari, sampai];
  const kondisi = 't.created_at >= ? AND t.created_at < DATE_ADD(?, INTERVAL 1 DAY)';

  const [[ringkasan]] = await pool.query(
    `SELECT COUNT(*) AS jumlah_transaksi, COALESCE(SUM(t.total), 0) AS total_penjualan
     FROM transaksi t WHERE ${kondisi}`,
    batas
  );

  const [transaksi] = await pool.query(
    `SELECT t.id, t.no_transaksi, t.total, t.created_at AS waktu, u.nama AS kasir
     FROM transaksi t JOIN users u ON u.id = t.user_id
     WHERE ${kondisi}
     ORDER BY t.created_at DESC, t.id DESC
     LIMIT 500`,
    batas
  );

  // Ambil rincian barang semua transaksi sekaligus (hindari query berulang per baris).
  if (transaksi.length > 0) {
    const [items] = await pool.query(
      'SELECT transaksi_id, nama_barang, qty FROM transaksi_item WHERE transaksi_id IN (?)',
      [transaksi.map((t) => t.id)]
    );
    const perTransaksi = new Map();
    for (const item of items) {
      if (!perTransaksi.has(item.transaksi_id)) perTransaksi.set(item.transaksi_id, []);
      perTransaksi.get(item.transaksi_id).push({ nama_barang: item.nama_barang, qty: item.qty });
    }
    for (const t of transaksi) t.items = perTransaksi.get(t.id) || [];
  }

  return { dari, sampai, ...ringkasan, transaksi };
}

module.exports = { dashboard, penjualan };

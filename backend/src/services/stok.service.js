const { pool, withTransaction } = require('../config/db');
const AppError = require('../utils/AppError');

async function ubah({ barang_id, perubahan, keterangan }, userId) {
  return withTransaction(async (conn) => {
    // Kunci baris barang supaya tidak bentrok dengan transaksi lain.
    const [rows] = await conn.query(
      'SELECT id, kode, nama, harga, stok FROM barang WHERE id = ? FOR UPDATE',
      [barang_id]
    );
    const barang = rows[0];
    if (!barang) throw new AppError(404, 'Barang tidak ditemukan.');

    const stokBaru = barang.stok + perubahan;
    if (stokBaru < 0) {
      throw new AppError(422, `Stok tidak boleh kurang dari 0. Stok ${barang.nama} sekarang ${barang.stok}.`);
    }

    await conn.query('UPDATE barang SET stok = ? WHERE id = ?', [stokBaru, barang.id]);
    await conn.query(
      `INSERT INTO stok_log (barang_id, user_id, perubahan, stok_sesudah, keterangan)
       VALUES (?, ?, ?, ?, ?)`,
      [barang.id, userId, perubahan, stokBaru, keterangan || (perubahan > 0 ? 'Tambah stok' : 'Kurangi stok')]
    );

    return { ...barang, stok: stokBaru };
  });
}

async function riwayat(limit = 30) {
  const [rows] = await pool.query(
    `SELECT l.id, l.perubahan, l.stok_sesudah, l.keterangan, l.created_at,
            b.nama AS nama_barang, u.nama AS oleh
     FROM stok_log l
     JOIN barang b ON b.id = l.barang_id
     JOIN users u ON u.id = l.user_id
     ORDER BY l.id DESC
     LIMIT ?`,
    [limit]
  );
  return rows;
}

module.exports = { ubah, riwayat };

const { pool, withTransaction } = require('../config/db');
const AppError = require('../utils/AppError');

const KOLOM = 'id, kode, nama, harga, stok';

async function daftar(q = '') {
  const keyword = `%${String(q).trim()}%`;
  const [rows] = await pool.query(
    `SELECT ${KOLOM} FROM barang
     WHERE nama LIKE ? OR kode LIKE ?
     ORDER BY nama ASC`,
    [keyword, keyword]
  );
  return rows;
}

async function tambah({ kode, nama, harga, stok }, userId) {
  try {
    return await withTransaction(async (conn) => {
      const [hasil] = await conn.query(
        'INSERT INTO barang (kode, nama, harga, stok) VALUES (?, ?, ?, ?)',
        [kode, nama, harga, stok]
      );

      if (stok > 0) {
        await conn.query(
          `INSERT INTO stok_log (barang_id, user_id, perubahan, stok_sesudah, keterangan)
           VALUES (?, ?, ?, ?, ?)`,
          [hasil.insertId, userId, stok, stok, 'Stok awal']
        );
      }

      return { id: hasil.insertId, kode, nama, harga, stok };
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      throw new AppError(409, `Kode barang "${kode}" sudah dipakai barang lain.`);
    }
    throw err;
  }
}

async function ubah(id, { kode, nama, harga }) {
  const [ada] = await pool.query('SELECT id FROM barang WHERE id = ?', [id]);
  if (ada.length === 0) throw new AppError(404, 'Barang tidak ditemukan.');

  try {
    await pool.query('UPDATE barang SET kode = ?, nama = ?, harga = ? WHERE id = ?', [
      kode,
      nama,
      harga,
      id,
    ]);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      throw new AppError(409, `Kode barang "${kode}" sudah dipakai barang lain.`);
    }
    throw err;
  }

  const [rows] = await pool.query(`SELECT ${KOLOM} FROM barang WHERE id = ?`, [id]);
  return rows[0];
}

module.exports = { daftar, tambah, ubah };

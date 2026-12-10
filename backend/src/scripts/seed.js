/**
 * Mengisi data awal: akun admin, akun kasir, dan contoh barang.
 * Aman dijalankan berulang kali (tidak menimpa data yang sudah ada).
 *
 * Jalankan:  npm run seed
 */
const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');

const AKUN = [
  { username: 'admin', nama: 'Administrator', role: 'admin', password: process.env.SEED_ADMIN_PASSWORD || 'admin123' },
  { username: 'kasir', nama: 'Kasir 1', role: 'kasir', password: process.env.SEED_KASIR_PASSWORD || 'kasir123' },
];

const BARANG = [
  ['BRG001', 'Indomie Goreng', 3500, 48],
  ['BRG002', 'Aqua 600 ml', 4000, 36],
  ['BRG003', 'Teh Botol Sosro', 5500, 24],
  ['BRG004', 'Kopi Kapal Api Sachet', 2000, 60],
  ['BRG005', 'Gula Pasir 1 kg', 17000, 18],
  ['BRG006', 'Minyak Goreng 1 L', 18000, 12],
  ['BRG007', 'Beras 5 kg', 68000, 4],
  ['BRG008', 'Roti Tawar', 16000, 6],
];

async function seed() {
  for (const akun of AKUN) {
    const [ada] = await pool.query('SELECT id FROM users WHERE username = ?', [akun.username]);
    if (ada.length > 0) {
      console.log(`Akun "${akun.username}" sudah ada, dilewati.`);
      continue;
    }
    const hash = await bcrypt.hash(akun.password, 10);
    await pool.query('INSERT INTO users (username, password_hash, nama, role) VALUES (?, ?, ?, ?)', [
      akun.username,
      hash,
      akun.nama,
      akun.role,
    ]);
    console.log(`Akun "${akun.username}" (${akun.role}) dibuat.`);
  }

  const [[{ jumlah }]] = await pool.query('SELECT COUNT(*) AS jumlah FROM barang');
  if (jumlah > 0) {
    console.log('Data barang sudah ada, contoh barang dilewati.');
  } else {
    const [[admin]] = await pool.query("SELECT id FROM users WHERE username = 'admin'");
    for (const [kode, nama, harga, stok] of BARANG) {
      const [hasil] = await pool.query('INSERT INTO barang (kode, nama, harga, stok) VALUES (?, ?, ?, ?)', [
        kode,
        nama,
        harga,
        stok,
      ]);
      await pool.query(
        'INSERT INTO stok_log (barang_id, user_id, perubahan, stok_sesudah, keterangan) VALUES (?, ?, ?, ?, ?)',
        [hasil.insertId, admin.id, stok, stok, 'Stok awal']
      );
    }
    console.log(`${BARANG.length} contoh barang dibuat.`);
  }

  console.log('\nSelesai. Ganti password akun bawaan sebelum dipakai sungguhan.');
}

seed()
  .catch((err) => {
    console.error('Seed gagal:', err.code || err.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());

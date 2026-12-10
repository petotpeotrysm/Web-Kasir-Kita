const express = require('express');
const rateLimit = require('express-rate-limit');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const schemas = require('../validators/schemas');

const auth = require('../controllers/auth.controller');
const barang = require('../controllers/barang.controller');
const stok = require('../controllers/stok.controller');
const transaksi = require('../controllers/transaksi.controller');
const laporan = require('../controllers/laporan.controller');

const router = express.Router();

// Batasi percobaan login supaya password tidak bisa ditebak berulang-ulang.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Terlalu banyak percobaan login. Coba lagi dalam 15 menit.' },
});

router.get('/health', (req, res) => res.json({ status: 'ok' }));

// Publik
router.post('/auth/login', loginLimiter, validate(schemas.login), auth.login);

// Semua di bawah ini wajib login
router.use(authenticate);
router.get('/auth/me', auth.me);

// Dashboard dan laporan (admin)
router.get('/dashboard', laporan.dashboard);
router.get('/laporan/penjualan', authorize('admin'), validate(schemas.laporanQuery, 'query'), laporan.penjualan);

// Barang: semua peran boleh melihat, hanya admin yang boleh mengubah
router.get('/barang', barang.daftar);
router.post('/barang', authorize('admin'), validate(schemas.barangCreate), barang.tambah);
router.put('/barang/:id', authorize('admin'), validate(schemas.barangUpdate), barang.ubah);

// Stok (admin)
router.get('/stok/riwayat', authorize('admin'), stok.riwayat);
router.post('/stok', authorize('admin'), validate(schemas.stokUbah), stok.ubah);

// Transaksi penjualan (admin dan kasir)
router.post('/transaksi', validate(schemas.transaksiBuat), transaksi.buat);
router.get('/transaksi/:id', transaksi.detail);

module.exports = router;

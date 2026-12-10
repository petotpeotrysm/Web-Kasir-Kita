const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const nodeEnv = process.env.NODE_ENV || 'development';
const isProd = nodeEnv === 'production';

const jwtSecret = process.env.JWT_SECRET || '';
const placeholderSecrets = ['', 'ganti_dengan_teks_acak_yang_panjang'];

if (placeholderSecrets.includes(jwtSecret) || jwtSecret.length < 16) {
  throw new Error(
    'JWT_SECRET belum diisi dengan benar di backend/.env (minimal 16 karakter, sebaiknya 32+).'
  );
}

if (!process.env.DB_NAME || !process.env.DB_USER) {
  throw new Error('DB_NAME dan DB_USER wajib diisi di backend/.env.');
}

const list = (value) =>
  (value || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

module.exports = {
  nodeEnv,
  isProd,
  port: Number(process.env.PORT) || 3000,
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME,
  },
  jwt: {
    secret: jwtSecret,
    expiresIn: process.env.JWT_EXPIRES_IN || '8h',
  },
  corsOrigins: list(process.env.CORS_ORIGIN),
  serveFrontend: process.env.SERVE_FRONTEND !== 'false',
  frontendDir: path.resolve(__dirname, '../../../frontend'),
  lowStockThreshold: Number(process.env.LOW_STOCK_THRESHOLD) || 10,
};

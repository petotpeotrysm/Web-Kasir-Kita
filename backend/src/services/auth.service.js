const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');
const env = require('../config/env');
const AppError = require('../utils/AppError');

// Hash cadangan supaya waktu respons sama, baik username ada maupun tidak.
const DUMMY_HASH = bcrypt.hashSync('password-cadangan', 10);

async function login({ username, password }) {
  const [rows] = await pool.query(
    'SELECT id, username, password_hash, nama, role FROM users WHERE username = ? LIMIT 1',
    [username]
  );
  const user = rows[0];

  const cocok = await bcrypt.compare(password, user ? user.password_hash : DUMMY_HASH);
  if (!user || !cocok) {
    throw new AppError(401, 'Username atau password salah.');
  }

  const token = jwt.sign(
    { sub: user.id, username: user.username, nama: user.nama, role: user.role },
    env.jwt.secret,
    { expiresIn: env.jwt.expiresIn }
  );

  return {
    token,
    user: { id: user.id, username: user.username, nama: user.nama, role: user.role },
  };
}

module.exports = { login };

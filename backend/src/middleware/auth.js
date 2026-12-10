const jwt = require('jsonwebtoken');
const env = require('../config/env');
const AppError = require('../utils/AppError');

/** Memastikan request membawa token login yang valid. */
function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next(new AppError(401, 'Silakan login terlebih dahulu.'));
  }

  try {
    const payload = jwt.verify(token, env.jwt.secret);
    req.user = {
      id: payload.sub,
      username: payload.username,
      nama: payload.nama,
      role: payload.role,
    };
    return next();
  } catch (err) {
    return next(new AppError(401, 'Sesi berakhir. Silakan login lagi.'));
  }
}

/** Membatasi akses berdasarkan peran, contoh: authorize('admin'). */
function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new AppError(403, 'Kamu tidak punya akses ke fitur ini.'));
    }
    return next();
  };
}

module.exports = { authenticate, authorize };

const AppError = require('../utils/AppError');
const env = require('../config/env');

function notFound(req, res, next) {
  next(new AppError(404, 'Endpoint tidak ditemukan.'));
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    return res.status(err.status).json({ message: err.message, errors: err.errors });
  }

  // Body JSON rusak
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Format data yang dikirim tidak valid.' });
  }

  // Data ganda yang melanggar UNIQUE di MySQL
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ message: 'Data sudah ada.' });
  }

  console.error(err);
  return res.status(500).json({
    message: 'Terjadi kesalahan di server. Coba lagi beberapa saat.',
    ...(env.isProd ? {} : { detail: err.message }),
  });
}

module.exports = { notFound, errorHandler };

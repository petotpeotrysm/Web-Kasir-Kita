/**
 * Error yang pesannya aman ditampilkan ke pengguna.
 * Contoh: throw new AppError(404, 'Barang tidak ditemukan.');
 */
class AppError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.errors = errors;
  }
}

module.exports = AppError;

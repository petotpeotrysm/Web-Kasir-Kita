const AppError = require('../utils/AppError');

/**
 * Memeriksa req.body / req.query dengan skema zod.
 * Jika valid, nilainya diganti dengan hasil yang sudah dibersihkan.
 */
module.exports = (schema, source = 'body') => (req, res, next) => {
  const result = schema.safeParse(req[source]);

  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    return next(new AppError(400, errors[0].message, errors));
  }

  req[source] = result.data;
  return next();
};

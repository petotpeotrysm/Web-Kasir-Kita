const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const env = require('./config/env');
const routes = require('./routes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.disable('x-powered-by');
app.use(
  helmet({
    contentSecurityPolicy: {
      useDefaults: true,
      // Dimatikan agar tidak memaksa https saat dijalankan di http://localhost
      directives: { 'upgrade-insecure-requests': null },
    },
  })
);
app.use(cors({ origin: env.corsOrigins.length > 0 ? env.corsOrigins : false }));
app.use(express.json({ limit: '100kb' }));
app.use(morgan(env.isProd ? 'combined' : 'dev'));

// API
app.use('/api', routes);
app.use('/api', notFound);

// Frontend (opsional, untuk memudahkan saat pengembangan)
if (env.serveFrontend) {
  app.use(express.static(env.frontendDir));
}

app.use(errorHandler);

module.exports = app;

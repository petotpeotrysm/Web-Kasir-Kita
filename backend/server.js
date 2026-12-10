const env = require('./src/config/env');
const { pool } = require('./src/config/db');
const app = require('./src/app');

async function start() {
  try {
    await pool.query('SELECT 1');
    console.log(`Database terhubung (${env.db.database} @ ${env.db.host}:${env.db.port})`);
  } catch (err) {
    console.error('\nGagal terhubung ke database MySQL.');
    console.error(`Penyebab: ${err.code || err.message}`);
    console.error('Periksa: 1) MySQL sudah berjalan, 2) DB_USER/DB_PASSWORD/DB_NAME di backend/.env benar,');
    console.error('         3) schema.sql sudah dijalankan.\n');
    process.exit(1);
  }

  const server = app.listen(env.port, () => {
    console.log(`Server berjalan di http://localhost:${env.port}`);
    if (env.serveFrontend) console.log('Buka alamat di atas di browser untuk memakai aplikasi.');
  });

  const shutdown = () => {
    console.log('\nMenghentikan server...');
    server.close(async () => {
      await pool.end();
      process.exit(0);
    });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start();

// Pengaturan frontend.
//
// API_URL '/api'  : frontend dibuka lewat backend (http://localhost:3000). Ini default.
// API_URL penuh   : jika frontend dihosting terpisah, contoh 'https://api.tokokamu.com/api'.
//                   Alamat frontend itu juga harus dimasukkan ke CORS_ORIGIN di backend/.env.
window.APP_CONFIG = {
  API_URL: '/api',
};

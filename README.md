# Web Kasir Kita

Sistem kasir berbasis web untuk toko. Kasir bisa mencatat penjualan dan mencetak struk, sedangkan admin mengelola barang, stok, dan melihat laporan. Data disimpan di database MySQL.

## Teknologi

| Bagian | Teknologi |
|--------|-----------|
| Frontend | HTML, CSS, JavaScript (tanpa framework) |
| Backend | Node.js, Express |
| Database | MySQL |
| Keamanan | Login JWT, password di-hash (bcrypt), validasi input (zod), helmet, pembatasan percobaan login |

## Struktur folder

```
Web-Kasir-Kita/
├── uiux/            Flowchart, alur pengguna, design system, mockup
├── frontend/        Tampilan di browser
│   ├── index.html
│   ├── css/style.css
│   └── js/          api, session, utils, app, dan views/ per halaman
├── backend/         Server dan API
│   ├── server.js
│   └── src/         config, middleware, routes, controllers, services, validators
├── database/        schema.sql (tabel MySQL)
└── docs/            SETUP.md (panduan) dan API.md (daftar endpoint)
```

Alur kode backend: `routes` menerima request, `controllers` mengatur respons, `services` berisi aturan bisnis dan query database.

## Mulai cepat

Panduan lengkap dari nol ada di [docs/SETUP.md](docs/SETUP.md). Ringkasnya:

```bash
# 1. Buat database (sekali saja)
mysql -u root -p < database/schema.sql

# 2. Atur dan jalankan backend
cd backend
cp .env.example .env      # lalu isi DB_USER, DB_PASSWORD, JWT_SECRET
npm install
npm run seed              # buat akun dan contoh barang
npm run dev
```

Buka http://localhost:3000.

Akun contoh dari `npm run seed`:

| Username | Password | Peran |
|----------|----------|-------|
| admin | admin123 | admin |
| kasir | kasir123 | kasir |

## Fitur

- Login dan logout dengan peran admin dan kasir
- Dashboard: omzet dan jumlah transaksi hari ini, stok menipis
- Transaksi penjualan: cek stok, total, pembayaran, kembalian, struk, cetak
- Kelola data barang
- Kelola stok barang beserta riwayat perubahannya
- Laporan penjualan per periode

## Dokumentasi

- [Panduan setup](docs/SETUP.md)
- [Daftar API](docs/API.md)
- [UI/UX](uiux/README.md)

## Catatan keamanan

- Jangan upload file `backend/.env` ke GitHub. File ini sudah masuk `.gitignore`.
- Ganti password akun bawaan sebelum dipakai di toko sungguhan.
- Untuk dipakai online, jalankan lewat HTTPS dan isi `NODE_ENV=production`.

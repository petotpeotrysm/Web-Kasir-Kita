# Panduan Menjalankan di Komputer Sendiri

Panduan ini untuk Windows. Di macOS dan Linux langkahnya sama, hanya cara pasang MySQL dan Node.js yang berbeda.

Yang dibutuhkan:

1. **Node.js** (versi LTS)
2. **MySQL Server** (versi 8)
3. Folder proyek ini

## 1. Pasang Node.js

1. Buka https://nodejs.org lalu unduh versi **LTS**.
2. Pasang dengan pilihan bawaan (Next sampai selesai).
3. Cek di Command Prompt atau PowerShell:

```bash
node -v
npm -v
```

Kalau muncul nomor versi, berarti berhasil.

## 2. Pasang MySQL

1. Buka https://dev.mysql.com/downloads/installer/ lalu unduh **MySQL Installer**.
2. Pilih **Custom**, lalu centang **MySQL Server** dan **MySQL Workbench** (aplikasi untuk melihat isi database).
3. Ikuti langkahnya dengan pilihan bawaan (port `3306`).
4. Saat diminta, buat **password untuk akun `root`**. Catat password ini.
5. Biarkan MySQL berjalan sebagai Windows Service supaya otomatis menyala.

> Alternatif: jika kamu sudah memakai XAMPP, MariaDB di dalamnya juga bisa. Nyalakan MySQL dari XAMPP Control Panel.

## 3. Buat database dan tabel

Buka **MySQL Workbench**, klik koneksi lokal (Local instance), masukkan password `root`. Lalu:

1. Menu **File > Open SQL Script**, pilih `database/schema.sql` dari folder proyek.
2. Klik ikon petir (Execute).
3. Di panel kiri (Schemas), klik kanan lalu **Refresh All**. Database `web_kasir` akan muncul dengan 5 tabel.

Atau lewat terminal:

```bash
mysql -u root -p < database/schema.sql
```

Jika perintah `mysql` tidak dikenali, buka **MySQL 8.0 Command Line Client** dari menu Start, lalu jalankan:

```sql
source C:/lokasi/proyek/Web-Kasir-Kita/database/schema.sql
```

## 4. Buat akun database khusus aplikasi

Aplikasi sebaiknya tidak memakai `root`. Di Workbench, buka tab query baru lalu jalankan (ganti `PasswordKamu` dengan password yang kuat):

```sql
CREATE USER 'kasir_app'@'localhost' IDENTIFIED BY 'PasswordKamu';
GRANT SELECT, INSERT, UPDATE, DELETE ON web_kasir.* TO 'kasir_app'@'localhost';
FLUSH PRIVILEGES;
```

## 5. Atur backend

Buka terminal di folder `backend`:

```bash
cd backend
copy .env.example .env
```

(di macOS/Linux pakai `cp .env.example .env`)

Buka file `.env` dengan Notepad atau VS Code lalu isi:

| Baris | Isi |
|-------|-----|
| `DB_USER` | `kasir_app` |
| `DB_PASSWORD` | password dari langkah 4 |
| `DB_NAME` | `web_kasir` |
| `JWT_SECRET` | teks acak panjang, buat dengan perintah di bawah |

Membuat `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Salin hasilnya ke `JWT_SECRET=`.

## 6. Pasang dependensi dan isi data awal

Masih di folder `backend`:

```bash
npm install
npm run seed
```

`npm run seed` membuat dua akun dan 8 contoh barang:

| Username | Password | Peran |
|----------|----------|-------|
| `admin` | `admin123` | admin |
| `kasir` | `kasir123` | kasir |

Ganti password ini sebelum dipakai di toko sungguhan (ubah `SEED_ADMIN_PASSWORD` dan `SEED_KASIR_PASSWORD` di `.env` sebelum menjalankan seed pertama kali).

## 7. Jalankan

```bash
npm run dev
```

Jika berhasil muncul:

```
Database terhubung (web_kasir @ localhost:3306)
Server berjalan di http://localhost:3000
```

Buka **http://localhost:3000** di browser lalu login.

Untuk menghentikan server, tekan `Ctrl + C`.

## Masalah umum

| Pesan | Penyebab dan solusi |
|-------|---------------------|
| `JWT_SECRET belum diisi` | Isi `JWT_SECRET` di `backend/.env` |
| `ER_ACCESS_DENIED_ERROR` | `DB_USER` atau `DB_PASSWORD` salah. Cek langkah 4 dan 5 |
| `ER_BAD_DB_ERROR` | Database belum dibuat. Ulangi langkah 3 |
| `ECONNREFUSED` | MySQL belum menyala. Buka **Services** di Windows, cari MySQL80, klik Start |
| `Table ... doesn't exist` | `schema.sql` belum dijalankan penuh |
| `EADDRINUSE` | Port 3000 dipakai program lain. Ubah `PORT` di `.env` |
| Login gagal terus | Jalankan `npm run seed` agar akun dibuat |
| Halaman kosong atau "Tidak bisa terhubung ke server" | Buka lewat `http://localhost:3000`, bukan dengan klik dua kali `index.html` |

## Melihat data di database

Di MySQL Workbench, buka database `web_kasir`, klik kanan tabel (misalnya `barang`), pilih **Select Rows**. Di sini kamu bisa melihat barang dan transaksi yang tersimpan, dan data tetap ada walaupun aplikasi ditutup.

## Mencadangkan data

```bash
mysqldump -u kasir_app -p web_kasir > cadangan.sql
```

Simpan file `cadangan.sql` di tempat lain secara berkala.

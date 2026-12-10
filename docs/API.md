# Dokumentasi API

Alamat dasar: `http://localhost:3000/api`

Semua respons berformat JSON. Sukses: `{ "data": ..., "message": "..." }`. Gagal: `{ "message": "..." }` dengan kode status yang sesuai.

Semua endpoint selain login butuh header:

```
Authorization: Bearer <token>
```

## Auth

| Metode | Path | Akses | Isi |
|--------|------|-------|-----|
| POST | `/auth/login` | publik | `{ username, password }` → `{ token, user }` |
| GET | `/auth/me` | login | data pengguna dari token |

## Dashboard dan laporan

| Metode | Path | Akses | Isi |
|--------|------|-------|-----|
| GET | `/dashboard` | login | omzet hari ini, jumlah transaksi, jumlah barang, daftar stok menipis |
| GET | `/laporan/penjualan?dari=YYYY-MM-DD&sampai=YYYY-MM-DD` | admin | ringkasan dan daftar transaksi pada periode |

## Barang

| Metode | Path | Akses | Isi |
|--------|------|-------|-----|
| GET | `/barang?q=kata` | login | daftar barang, `q` opsional untuk mencari nama atau kode |
| POST | `/barang` | admin | `{ kode, nama, harga, stok }` |
| PUT | `/barang/:id` | admin | `{ kode, nama, harga }` |

## Stok

| Metode | Path | Akses | Isi |
|--------|------|-------|-----|
| POST | `/stok` | admin | `{ barang_id, perubahan, keterangan? }` (perubahan positif menambah, negatif mengurangi) |
| GET | `/stok/riwayat` | admin | 30 perubahan stok terakhir |

## Transaksi

| Metode | Path | Akses | Isi |
|--------|------|-------|-----|
| POST | `/transaksi` | login | `{ items: [{ barang_id, qty }], bayar }` → data struk |
| GET | `/transaksi/:id` | login | detail satu transaksi |

Proses `POST /transaksi` berjalan dalam satu transaksi database: cek stok, hitung total, cek pembayaran, hitung kembalian, simpan, lalu kurangi stok. Jika satu langkah gagal, tidak ada yang tersimpan.

## Kode status

| Kode | Arti |
|------|------|
| 400 | Data yang dikirim tidak valid |
| 401 | Belum login atau sesi berakhir |
| 403 | Peran tidak punya akses |
| 404 | Data tidak ditemukan |
| 409 | Data ganda (misalnya kode barang sudah dipakai) |
| 422 | Aturan bisnis tidak terpenuhi (stok tidak cukup, pembayaran kurang) |
| 429 | Terlalu banyak percobaan login |
| 500 | Kesalahan di server |

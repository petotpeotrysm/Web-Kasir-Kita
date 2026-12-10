# Design System

Semua nilai di bawah ada di `frontend/css/style.css` sebagai variabel CSS di bagian `:root`.

## Warna

Warna utama hijau-biru (teal) yang tenang dan mudah dibaca. Mode terang dan gelap mengikuti pengaturan perangkat.

| Peran | Variabel | Terang | Gelap |
|-------|----------|--------|-------|
| Latar halaman | `--bg` | `#EEF3F3` | `#0C1718` |
| Kartu / panel | `--surface` | `#FFFFFF` | `#122426` |
| Garis | `--line` | `#D5DFDF` | `#23393B` |
| Teks | `--fg` | `#0F1F21` | `#E6F0F0` |
| Teks pendukung | `--muted` | `#5B6E70` | `#8FA6A8` |
| Aksen (tombol utama, menu aktif) | `--accent` | `#0F766E` | `#2DD4BF` |
| Latar lembut aksen | `--soft` | `#DDF0EE` | `#143735` |
| Galat | `--bad` | `#B42318` | `#F87171` |
| Peringatan | `--warn` | `#A15C07` | `#FBBF24` |
| Berhasil | `--ok` | `#15803D` | `#4ADE80` |

Aturan: warna merah, kuning, dan hijau hanya untuk status (galat, peringatan, berhasil). Aksen teal untuk tindakan utama.

## Huruf

| Peran | Font | Dipakai untuk |
|-------|------|---------------|
| Judul | Space Grotesk 500/700 | Judul halaman, total belanja, angka statistik |
| Isi | Inter 400/500/600 | Teks, tombol, tabel, form |
| Struk | Monospace sistem | Tampilan struk |

Ukuran: judul halaman 1,6rem, judul panel 1,05rem, isi 15px, keterangan 0,85rem. Label form huruf kapital kecil dengan jarak antar huruf.

Angka (harga, stok, total) memakai `tabular-nums` dan rata kanan agar sejajar di tabel.

## Jarak dan bentuk

- Jarak antar blok 16px, isi panel 18px.
- Sudut membulat: panel 12px, input dan tombol 8px, label status penuh.
- Lebar konten maksimum 1100px, margin samping minimum 16px.

## Komponen

| Komponen | Kelas CSS | Catatan |
|----------|-----------|---------|
| Tombol utama | `.btn.primary` | Satu per area, untuk tindakan utama |
| Tombol biasa | `.btn` | Aksi sekunder |
| Menu navigasi | `.nav`, `.nav.on` | Menu aktif berlatar lembut |
| Panel | `.panel` | Pembungkus form dan tabel |
| Kartu statistik | `.stat` | Dipakai di dashboard dan laporan |
| Pintasan menu | `.menu` | Dashboard |
| Pesan | `.alert.bad/.warn/.ok` | Selalu menjelaskan cara memperbaiki |
| Label status | `.tag`, `.chip` | Stok menipis, peran pengguna |
| Tabel | `table` dalam `.scroll` | Bisa digeser ke samping di HP |
| Struk | `.struk` | Disembunyikan elemen lain saat dicetak |
| Notifikasi | `.toast` | Hilang sendiri setelah 3 detik |

## Responsif

- Layar lebar: transaksi dibagi dua kolom (pilih barang di kiri, keranjang dan pembayaran di kanan).
- Layar HP (sekitar 400px): kolom menumpuk jadi satu, menu navigasi membungkus ke baris berikutnya, tabel bisa digeser.

## Aksesibilitas

- Setiap kolom isian punya label yang terhubung (`for` dan `id`).
- Fokus keyboard selalu terlihat (garis aksen 2px).
- Pesan galat memakai `role="alert"` agar dibacakan pembaca layar.
- Kontras teks mengikuti batas WCAG AA di mode terang dan gelap.
- Warna tidak jadi satu-satunya penanda status; selalu disertai teks (misalnya "menipis", "sisa 4").

## Gaya bahasa

- Bahasa Indonesia sehari-hari, singkat, langsung.
- Tombol menyebut hasilnya: "Simpan data barang", "Proses pembayaran", "Perbarui stok".
- Galat menyebut masalah dan solusinya, tanpa permintaan maaf berlebihan.

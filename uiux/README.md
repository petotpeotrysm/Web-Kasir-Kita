# UI/UX

Folder ini berisi rancangan tampilan dan alur Web Kasir Kita. Frontend dibuat mengikuti dokumen di sini.

| Berkas | Isi |
|--------|-----|
| [flowchart.png](flowchart.png) | Flowchart awal sistem (dasar pembuatan seluruh aplikasi) |
| [user-flow.md](user-flow.md) | Alur pengguna dalam bentuk diagram, termasuk perbedaan akses admin dan kasir |
| [design-system.md](design-system.md) | Warna, huruf, jarak, komponen, dan aturan tampilan |
| [mockups/](mockups) | Tampilan setiap halaman (desktop dan HP) |

## Mockup halaman

| Halaman | Gambar |
|---------|--------|
| Login | [01-login.png](mockups/01-login.png) |
| Dashboard | [02-dashboard.png](mockups/02-dashboard.png) |
| Transaksi penjualan | [03-transaksi.png](mockups/03-transaksi.png) |
| Struk | [04-struk.png](mockups/04-struk.png) |
| Data barang | [05-data-barang.png](mockups/05-data-barang.png) |
| Stok | [06-stok.png](mockups/06-stok.png) |
| Laporan penjualan | [07-laporan.png](mockups/07-laporan.png) |
| Transaksi di HP | [08-mobile-transaksi.png](mockups/08-mobile-transaksi.png) |

## Prinsip desain

1. **Cepat dipakai kasir.** Alur transaksi dibuat sesedikit mungkin langkah: pilih barang, isi uang, proses.
2. **Jelas saat salah.** Pesan error menyebut masalahnya dan cara memperbaikinya, misalnya "Pembayaran kurang Rp 5.000. Masukkan pembayaran lagi."
3. **Satu tugas per halaman.** Setiap menu pada flowchart punya satu halaman sendiri.
4. **Terbaca di toko.** Kontras tinggi, angka rata kanan, dan tombol cukup besar untuk layar sentuh.

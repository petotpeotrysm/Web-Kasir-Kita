# Alur Pengguna

Diagram di bawah dibuat dari [flowchart.png](flowchart.png) dan tampil otomatis di GitHub.

## Alur utama

```mermaid
flowchart TD
    Mulai([Mulai]) --> Buka[/Buka website kasir/]
    Buka --> Masuk[/Masukkan username dan password/]
    Masuk --> Validasi[Validasi login]
    Validasi --> Valid{Login valid?}
    Valid -- Tidak --> Pesan[/Tampilkan pesan kesalahan/]
    Pesan --> Masuk
    Valid -- Ya --> Dash[/Tampilkan dashboard/]
    Dash --> Menu{Pilih menu}
    Menu --> Trx[Transaksi penjualan]
    Menu --> Brg[Kelola data barang]
    Menu --> Stk[Kelola stok barang]
    Menu --> Lap[Laporan penjualan]
    Menu --> Out[Logout]
    Out --> Selesai([Selesai])
```

## Transaksi penjualan

```mermaid
flowchart TD
    A[/Pilih atau input barang/] --> B{Stok tersedia?}
    B -- Tidak --> C[/Tampilkan stok tidak cukup/]
    C --> A
    B -- Ya --> D[Hitung total belanja]
    D --> E[/Masukkan pembayaran/]
    E --> F{Pembayaran cukup?}
    F -- Tidak --> G[/Tampilkan kekurangan pembayaran/]
    G --> E
    F -- Ya --> H[Hitung kembalian]
    H --> I[Simpan transaksi]
    I --> J[Perbarui stok otomatis]
    J --> K[/Tampilkan dan cetak struk/]
    K --> L[/Tampilkan dashboard/]
```

## Menu lainnya

```mermaid
flowchart LR
    subgraph Barang[Kelola data barang]
      B1[/Input atau edit data barang/] --> B2[Simpan data barang]
    end
    subgraph Stok[Kelola stok barang]
      S1[/Input perubahan stok/] --> S2[Perbarui stok]
    end
    subgraph Laporan[Laporan penjualan]
      L1[/Pilih periode laporan/] --> L2[Ambil data transaksi] --> L3[/Tampilkan laporan penjualan/]
    end
```

## Hak akses

| Menu | Admin | Kasir |
|------|:-----:|:-----:|
| Dashboard | ya | ya |
| Transaksi penjualan | ya | ya |
| Kelola data barang | ya | tidak |
| Kelola stok barang | ya | tidak |
| Laporan penjualan | ya | tidak |

## Perbedaan dengan flowchart awal

- Setelah struk, pengguna kembali ke dashboard (sesuai flowchart). Tombol **Cetak struk** ditambahkan sebelum itu.
- Menu **Stok** juga menampilkan riwayat perubahan stok, agar setiap perubahan bisa ditelusuri.
- Peran **kasir** ditambahkan supaya karyawan tidak bisa mengubah harga atau melihat laporan.

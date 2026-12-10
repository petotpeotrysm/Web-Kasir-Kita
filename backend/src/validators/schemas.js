const { z } = require('zod');

const angka = (label) =>
  z.coerce
    .number({ invalid_type_error: `${label} harus berupa angka.` })
    .int(`${label} harus bilangan bulat.`);

const teks = (label, max) =>
  z
    .string({ required_error: `${label} wajib diisi.`, invalid_type_error: `${label} tidak valid.` })
    .trim()
    .min(1, `${label} wajib diisi.`)
    .max(max, `${label} maksimal ${max} karakter.`);

const tanggal = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal harus YYYY-MM-DD.');

const login = z.object({
  username: teks('Username', 50),
  password: z
    .string({ required_error: 'Password wajib diisi.' })
    .min(1, 'Password wajib diisi.')
    .max(100, 'Password terlalu panjang.'),
});

const barangBase = {
  kode: teks('Kode barang', 30),
  nama: teks('Nama barang', 150),
  harga: angka('Harga').min(0, 'Harga tidak boleh negatif.').max(100000000, 'Harga terlalu besar.'),
};

const barangCreate = z.object({
  ...barangBase,
  stok: angka('Stok awal').min(0, 'Stok awal tidak boleh negatif.').max(1000000, 'Stok terlalu besar.').default(0),
});

const barangUpdate = z.object(barangBase);

const stokUbah = z.object({
  barang_id: angka('Barang').positive('Pilih barang terlebih dahulu.'),
  perubahan: angka('Perubahan stok')
    .refine((n) => n !== 0, 'Perubahan stok tidak boleh 0.')
    .refine((n) => Math.abs(n) <= 1000000, 'Perubahan stok terlalu besar.'),
  keterangan: z.string().trim().max(150, 'Keterangan maksimal 150 karakter.').optional(),
});

const transaksiBuat = z.object({
  items: z
    .array(
      z.object({
        barang_id: angka('Barang').positive('Barang tidak valid.'),
        qty: angka('Jumlah').min(1, 'Jumlah minimal 1.').max(1000, 'Jumlah terlalu besar.'),
      }),
      { required_error: 'Keranjang masih kosong.' }
    )
    .min(1, 'Keranjang masih kosong.')
    .max(100, 'Maksimal 100 jenis barang per transaksi.'),
  bayar: angka('Uang dibayar').min(0, 'Uang dibayar tidak boleh negatif.').max(1000000000000, 'Uang dibayar terlalu besar.'),
});

const laporanQuery = z.object({
  dari: tanggal,
  sampai: tanggal,
});

module.exports = { login, barangCreate, barangUpdate, stokUbah, transaksiBuat, laporanQuery };

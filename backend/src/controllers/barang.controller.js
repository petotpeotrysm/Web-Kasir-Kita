const barangService = require('../services/barang.service');
const asyncHandler = require('../utils/asyncHandler');

exports.daftar = asyncHandler(async (req, res) => {
  const data = await barangService.daftar(req.query.q);
  res.json({ data });
});

exports.tambah = asyncHandler(async (req, res) => {
  const data = await barangService.tambah(req.body, req.user.id);
  res.status(201).json({ data, message: 'Barang berhasil ditambahkan.' });
});

exports.ubah = asyncHandler(async (req, res) => {
  const data = await barangService.ubah(Number(req.params.id), req.body);
  res.json({ data, message: 'Data barang berhasil disimpan.' });
});

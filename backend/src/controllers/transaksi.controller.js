const transaksiService = require('../services/transaksi.service');
const asyncHandler = require('../utils/asyncHandler');

exports.buat = asyncHandler(async (req, res) => {
  const data = await transaksiService.buat(req.body, req.user);
  res.status(201).json({ data, message: 'Transaksi berhasil disimpan.' });
});

exports.detail = asyncHandler(async (req, res) => {
  const data = await transaksiService.detail(Number(req.params.id));
  res.json({ data });
});

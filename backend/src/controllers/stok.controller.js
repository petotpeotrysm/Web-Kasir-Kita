const stokService = require('../services/stok.service');
const asyncHandler = require('../utils/asyncHandler');

exports.ubah = asyncHandler(async (req, res) => {
  const data = await stokService.ubah(req.body, req.user.id);
  res.json({ data, message: `Stok ${data.nama} menjadi ${data.stok}.` });
});

exports.riwayat = asyncHandler(async (req, res) => {
  const data = await stokService.riwayat();
  res.json({ data });
});

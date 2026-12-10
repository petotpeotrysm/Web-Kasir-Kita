const laporanService = require('../services/laporan.service');
const asyncHandler = require('../utils/asyncHandler');

exports.dashboard = asyncHandler(async (req, res) => {
  const data = await laporanService.dashboard();
  res.json({ data });
});

exports.penjualan = asyncHandler(async (req, res) => {
  const data = await laporanService.penjualan(req.query);
  res.json({ data });
});

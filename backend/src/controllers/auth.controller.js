const authService = require('../services/auth.service');
const asyncHandler = require('../utils/asyncHandler');

exports.login = asyncHandler(async (req, res) => {
  const data = await authService.login(req.body);
  res.json({ data });
});

exports.me = (req, res) => {
  res.json({ data: req.user });
};

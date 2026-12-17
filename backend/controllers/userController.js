const bcrypt = require('bcryptjs');
const User = require('../models/User');
const AppError = require('../utils/AppError');

exports.getProfile = (req, res) => res.json({ success: true, user: req.user });

exports.updateProfile = async (req, res) => {
  // Whitelist: email and password cannot be changed through this endpoint.
  const updates = {};
  for (const k of ['fullName', 'bio', 'themePreference']) if (req.body[k] !== undefined) updates[k] = req.body[k];
  const user = await User.findByIdAndUpdate(req.user._id, updates, { returnDocument: 'after', runValidators: true });
  res.json({ success: true, user });
};

exports.changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  if (!(await bcrypt.compare(currentPassword, user.password))) {
    throw new AppError('Current password is incorrect.', 400, { currentPassword: 'Current password is incorrect.' });
  }
  user.password = await bcrypt.hash(newPassword, 12);
  await user.save();
  res.json({ success: true, message: 'Password updated successfully.' });
};

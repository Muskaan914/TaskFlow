const bcrypt = require('bcryptjs');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const { signToken, setAuthCookie, clearAuthCookie } = require('../utils/token');

const BCRYPT_ROUNDS = 12;

function sendAuth(res, user, status = 200) {
  const token = signToken(user._id);
  setAuthCookie(res, token);
  // The token is also returned so API clients (Postman) can use a Bearer header.
  res.status(status).json({ success: true, token, user });
}

exports.register = async (req, res) => {
  const { fullName, email, password } = req.body;
  if (await User.exists({ email })) throw new AppError('An account with this email already exists.', 409, { email: 'Email already registered.' });
  const hash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const user = await User.create({ fullName, email, password: hash });
  sendAuth(res, user, 201);
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');
  // Same message for unknown email and wrong password: do not reveal which accounts exist.
  const ok = user && (await bcrypt.compare(password, user.password));
  if (!ok) throw new AppError('Invalid email or password.', 401);
  sendAuth(res, user);
};

exports.logout = (_req, res) => {
  clearAuthCookie(res);
  res.json({ success: true, message: 'Logged out.' });
};

exports.me = (req, res) => {
  res.json({ success: true, user: req.user });
};

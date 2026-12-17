const jwt = require('jsonwebtoken');
const env = require('../config/env');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const { COOKIE_NAME } = require('../utils/token');

/**
 * Verifies the JWT (HttpOnly cookie, or `Authorization: Bearer` for API clients such as Postman)
 * and attaches the authenticated user to `req.user`. All task ownership checks use `req.user._id`
 * which comes ONLY from this verified token -- never from the request body or URL.
 */
async function protect(req, _res, next) {
  let token = req.cookies?.[COOKIE_NAME];
  const header = req.headers.authorization;
  if (!token && header?.startsWith('Bearer ')) token = header.slice(7);
  if (!token) throw new AppError('Not authenticated. Please log in.', 401);

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret);
  } catch {
    throw new AppError('Session expired or invalid. Please log in again.', 401);
  }

  const user = await User.findById(payload.sub);
  if (!user) throw new AppError('Account no longer exists.', 401);
  req.user = user;
  next();
}

module.exports = { protect };

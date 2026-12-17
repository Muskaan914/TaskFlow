const jwt = require('jsonwebtoken');
const env = require('../config/env');

const COOKIE_NAME = 'taskflow_token';

function signToken(userId) {
  return jwt.sign({ sub: String(userId) }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}

function cookieOptions() {
  return {
    httpOnly: true, // not readable from JavaScript -> mitigates token theft via XSS
    secure: env.isProd, // HTTPS only in production
    sameSite: env.isProd ? 'none' : 'lax', // 'none' needed only if frontend/backend are on different sites
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  };
}

function setAuthCookie(res, token) {
  res.cookie(COOKIE_NAME, token, cookieOptions());
}

function clearAuthCookie(res) {
  const { maxAge, ...opts } = cookieOptions();
  res.clearCookie(COOKIE_NAME, opts);
}

module.exports = { COOKIE_NAME, signToken, setAuthCookie, clearAuthCookie };

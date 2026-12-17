const { rateLimit } = require('express-rate-limit');
const env = require('../config/env');

// Brute-force protection for login/register. Disabled under test so suites are not throttled.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => env.nodeEnv === 'test',
  message: { success: false, message: 'Too many attempts. Please try again in 15 minutes.' },
});

module.exports = { authLimiter };

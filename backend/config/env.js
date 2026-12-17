require('dotenv').config({ quiet: true });

const isProd = process.env.NODE_ENV === 'production';

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd,
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/taskflow',
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
};

if (!env.jwtSecret || env.jwtSecret.length < 16) {
  if (env.nodeEnv === 'test') {
    env.jwtSecret = 'test-only-secret-not-for-production';
  } else {
    throw new Error(
      'JWT_SECRET is missing or too short (min 16 chars). Copy .env.example to .env and set it.'
    );
  }
}

module.exports = env;

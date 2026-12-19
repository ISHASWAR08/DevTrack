require('dotenv').config({ quiet: true });

const REQUIRED_VARS = ['MONGODB_URI', 'JWT_SECRET'];
const MIN_JWT_SECRET_LENGTH = 32;

const nodeEnv = process.env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';

const validateEnv = () => {
  const missing = REQUIRED_VARS.filter((key) => !process.env[key]?.trim());
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }

  const uri = process.env.MONGODB_URI.trim();
  if (!uri.startsWith('mongodb://') && !uri.startsWith('mongodb+srv://')) {
    throw new Error('MONGODB_URI must start with mongodb:// or mongodb+srv://');
  }

  if (process.env.JWT_SECRET.trim().length < MIN_JWT_SECRET_LENGTH) {
    throw new Error(`JWT_SECRET must be at least ${MIN_JWT_SECRET_LENGTH} characters long`);
  }

  const days = process.env.JWT_EXPIRES_IN_DAYS;
  if (days !== undefined && !(Number.isInteger(Number(days)) && Number(days) > 0)) {
    throw new Error('JWT_EXPIRES_IN_DAYS must be a positive whole number');
  }
};

const dnsServers = (process.env.DNS_SERVERS || '')
  .split(',')
  .map((server) => server.trim())
  .filter(Boolean);

module.exports = {
  nodeEnv,
  isProduction,
  port: process.env.PORT || 5000,
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  mongodbUri: process.env.MONGODB_URI?.trim(),
  dnsServers,
  jwtSecret: process.env.JWT_SECRET?.trim(),
  jwtExpiresInDays: Number(process.env.JWT_EXPIRES_IN_DAYS || 7),
  cookieSecure: isProduction,
  cookieSameSite: 'lax',
  validateEnv,
};
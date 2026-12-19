process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-only-jwt-secret-that-is-at-least-32-chars';
process.env.JWT_EXPIRES_IN_DAYS = '7';
process.env.CLIENT_ORIGIN = 'http://localhost:5173';

// Loads MONGODB_URI_TEST from .env without overriding the values above.
require('dotenv').config({ quiet: true });
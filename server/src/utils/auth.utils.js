const jwt = require('jsonwebtoken');
const {
  jwtSecret,
  jwtExpiresInDays,
  cookieSecure,
  cookieSameSite,
} = require('../config/env');

const COOKIE_NAME = 'token';
const MS_PER_DAY = 24 * 60 * 60 * 1000;

const baseCookieOptions = {
  httpOnly: true,
  secure: cookieSecure,
  sameSite: cookieSameSite,
  path: '/',
};

const signToken = (userId) =>
  jwt.sign({ sub: String(userId) }, jwtSecret, {
    algorithm: 'HS256',
    expiresIn: `${jwtExpiresInDays}d`,
  });

const verifyToken = (token) =>
  jwt.verify(token, jwtSecret, { algorithms: ['HS256'] });

const setAuthCookie = (res, token) => {
  res.cookie(COOKIE_NAME, token, {
    ...baseCookieOptions,
    maxAge: jwtExpiresInDays * MS_PER_DAY,
  });
};

const clearAuthCookie = (res) => {
  res.clearCookie(COOKIE_NAME, baseCookieOptions);
};

module.exports = {
  COOKIE_NAME,
  signToken,
  verifyToken,
  setAuthCookie,
  clearAuthCookie,
};
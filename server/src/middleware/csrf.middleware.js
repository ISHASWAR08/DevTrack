const { clientOrigin } = require('../config/env');

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
const trustedOrigin = clientOrigin.replace(/\/+$/, '');

const csrfProtection = (req, res, next) => {
  if (SAFE_METHODS.has(req.method)) return next();

  const origin = req.get('Origin');
  if (!origin || origin !== trustedOrigin) {
    return res
      .status(403)
      .json({ success: false, message: 'Forbidden: untrusted or missing Origin' });
  }
  return next();
};

module.exports = { csrfProtection };
const mongoose = require('mongoose');
const User = require('../models/user.model');
const { COOKIE_NAME, verifyToken } = require('../utils/auth.utils');

const unauthorized = (res) =>
  res.status(401).json({ success: false, message: 'Authentication required' });

const protect = async (req, res, next) => {
  try {
    const token = req.cookies?.[COOKIE_NAME];
    if (!token) return unauthorized(res);

    let payload;
    try {
      payload = verifyToken(token);
    } catch {
      return unauthorized(res);
    }

    if (!mongoose.isValidObjectId(payload.sub)) return unauthorized(res);

    const user = await User.findById(payload.sub);
    if (!user) return unauthorized(res);

    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
};

module.exports = { protect };
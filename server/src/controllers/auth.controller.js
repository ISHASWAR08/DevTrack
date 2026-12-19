const bcrypt = require('bcryptjs');
const { matchedData } = require('express-validator');
const User = require('../models/user.model');
const { signToken, setAuthCookie, clearAuthCookie } = require('../utils/auth.utils');

// Compared against when the email is unknown, so login takes similar time either way.
const DUMMY_HASH = bcrypt.hashSync('timing-equalizer', 10);

const toUserResponse = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  createdAt: user.createdAt,
});

const duplicateEmail = (res) =>
  res.status(409).json({ success: false, message: 'Email is already registered' });

const register = async (req, res, next) => {
  try {
    const { name, email, password } = matchedData(req, { locations: ['body'] });

    if (await User.exists({ email })) return duplicateEmail(res);

    const user = await User.create({ name, email, password });
    setAuthCookie(res, signToken(user.id));
    return res.status(201).json({ success: true, user: toUserResponse(user) });
  } catch (error) {
    if (error.code === 11000) return duplicateEmail(res); // race: the unique index caught it
    return next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = matchedData(req, { locations: ['body'] });

    const user = await User.findOne({ email }).select('+password');
    const passwordOk = user
      ? await user.comparePassword(password)
      : await bcrypt.compare(password, DUMMY_HASH);

    if (!user || !passwordOk) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    setAuthCookie(res, signToken(user.id));
    return res.status(200).json({ success: true, user: toUserResponse(user) });
  } catch (error) {
    return next(error);
  }
};

const logout = (req, res) => {
  clearAuthCookie(res);
  res.status(200).json({ success: true, message: 'Logged out' });
};

const me = (req, res) => {
  res.status(200).json({ success: true, user: toUserResponse(req.user) });
};

module.exports = { register, login, logout, me };
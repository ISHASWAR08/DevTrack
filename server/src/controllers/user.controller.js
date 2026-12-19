const User = require('../models/user.model');

const MAX_ASSIGNABLE_USERS = 100;

const listAssignableUsers = async (req, res, next) => {
  try {
    const users = await User.find({}, 'name email')
      .sort({ name: 1 })
      .collation({ locale: 'en', strength: 2 })
      .limit(MAX_ASSIGNABLE_USERS);

    return res.status(200).json({
      success: true,
      users: users.map((user) => ({ id: user.id, name: user.name, email: user.email })),
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { listAssignableUsers };
const { Router } = require('express');
const { listAssignableUsers } = require('../controllers/user.controller');
const { protect } = require('../middleware/auth.middleware');

const router = Router();

router.get('/assignable', protect, listAssignableUsers);

module.exports = router;
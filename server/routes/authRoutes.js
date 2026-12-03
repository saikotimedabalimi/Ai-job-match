const express = require('express');
const router = express.Router();
const {
  register,
  login,
  refresh,
  logout,
  logoutAll,
  changePassword,
  getMe,
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { authLimiter, refreshLimiter, passwordLimiter } = require('../middleware/rateLimiter');
const {
  validateRegisterInput,
  validateLoginInput,
  validateChangePasswordInput,
} = require('../validators/authValidator');

router.post('/register', authLimiter, validateRegisterInput, register);
router.post('/login', authLimiter, validateLoginInput, login);
router.post('/refresh', refreshLimiter, refresh);
router.post('/logout', logout);
router.post('/logout-all', protect, passwordLimiter, logoutAll);
router.put('/password', protect, passwordLimiter, validateChangePasswordInput, changePassword);
router.get('/me', protect, getMe);

module.exports = router;

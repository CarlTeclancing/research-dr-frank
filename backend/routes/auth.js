const express = require('express');
const router = express.Router();
const {
  getSetupStatus,
  listAdmins,
  login,
  register,
  createAdmin,
  updateAdmin,
  getMe,
  changePassword,
  forgotPassword,
  resetPassword,
} = require('../controllers/authController');
const authMiddleware = require('../middleware/auth');
const authorizePermissions = require('../middleware/authorizePermissions');

router.get('/setup-status', getSetupStatus);
router.post('/login', login);
router.post('/register', register);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.get('/admins', authMiddleware, authorizePermissions('manage_staff'), listAdmins);
router.post('/admins', authMiddleware, authorizePermissions('manage_staff'), createAdmin);
router.put('/admins/:id', authMiddleware, authorizePermissions('manage_staff'), updateAdmin);
router.get('/me', authMiddleware, getMe);
router.put('/change-password', authMiddleware, changePassword);

module.exports = router;

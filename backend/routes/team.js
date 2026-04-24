const express = require('express');
const router = express.Router();
const {
  getTeamMembers,
  getTeamMember,
  createTeamMember,
  updateTeamMember,
  deleteTeamMember,
} = require('../controllers/teamController');
const authMiddleware = require('../middleware/auth');
const authorizePermissions = require('../middleware/authorizePermissions');

// Public routes
router.get('/', getTeamMembers);
router.get('/:id', getTeamMember);

// Protected routes (admin only)
router.post('/', authMiddleware, authorizePermissions('manage_team'), createTeamMember);
router.put('/:id', authMiddleware, authorizePermissions('manage_team'), updateTeamMember);
router.delete('/:id', authMiddleware, authorizePermissions('manage_team'), deleteTeamMember);

module.exports = router;

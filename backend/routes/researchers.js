const express = require('express');
const router = express.Router();
const {
  getResearchers,
  getResearcher,
  createResearcher,
  updateResearcher,
  deleteResearcher,
} = require('../controllers/researcherController');
const authMiddleware = require('../middleware/auth');
const authorizePermissions = require('../middleware/authorizePermissions');

// Public routes
router.get('/', getResearchers);
router.get('/:id', getResearcher);

// Protected routes (admin only)
router.post('/', authMiddleware, authorizePermissions('manage_researchers'), createResearcher);
router.put('/:id', authMiddleware, authorizePermissions('manage_researchers'), updateResearcher);
router.delete('/:id', authMiddleware, authorizePermissions('manage_researchers'), deleteResearcher);

module.exports = router;

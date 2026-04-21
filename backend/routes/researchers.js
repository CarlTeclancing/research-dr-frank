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

// Public routes
router.get('/', getResearchers);
router.get('/:id', getResearcher);

// Protected routes (admin only)
router.post('/', authMiddleware, createResearcher);
router.put('/:id', authMiddleware, updateResearcher);
router.delete('/:id', authMiddleware, deleteResearcher);

module.exports = router;

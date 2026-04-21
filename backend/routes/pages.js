const express = require('express');
const router = express.Router();
const { getPageByName, updatePageByName, getAllPages } = require('../controllers/pagesController');
const authMiddleware = require('../middleware/auth');

// Public routes
router.get('/', authMiddleware, getAllPages);
router.get('/:name', getPageByName);

// Protected routes
router.put('/:name', authMiddleware, updatePageByName);

module.exports = router;

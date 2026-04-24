const express = require('express');
const router = express.Router();
const { getPageByName, updatePageByName, getAllPages } = require('../controllers/pagesController');
const authMiddleware = require('../middleware/auth');
const authorizePermissions = require('../middleware/authorizePermissions');

// Public routes
router.get('/', authMiddleware, authorizePermissions('manage_pages'), getAllPages);
router.get('/:name', getPageByName);

// Protected routes
router.put('/:name', authMiddleware, authorizePermissions('manage_pages'), updatePageByName);

module.exports = router;

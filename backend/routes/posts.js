const express = require('express');
const router = express.Router();
const { getAllPosts, getPostById, createPost, updatePost, deletePost } = require('../controllers/postsController');
const authMiddleware = require('../middleware/auth');
const authorizePermissions = require('../middleware/authorizePermissions');

// Public routes
router.get('/', getAllPosts);
router.get('/:id', getPostById);

// Protected routes
router.post('/', authMiddleware, authorizePermissions('manage_posts'), createPost);
router.put('/:id', authMiddleware, authorizePermissions('manage_posts'), updatePost);
router.delete('/:id', authMiddleware, authorizePermissions('delete_posts'), deletePost);

module.exports = router;

const express = require('express');
const router = express.Router();
const { uploadFile } = require('../controllers/uploadController');
const authMiddleware = require('../middleware/auth');
const authorizePermissions = require('../middleware/authorizePermissions');
const upload = require('../middleware/upload');

router.post('/', authMiddleware, authorizePermissions('upload_files'), upload.single('image'), uploadFile);

module.exports = router;

const express = require('express');
const router = express.Router();
const { uploadFile } = require('../controllers/uploadController');
const authMiddleware = require('../middleware/auth');
const upload = require('../middleware/upload');

router.post('/', authMiddleware, upload.single('image'), uploadFile);

module.exports = router;

const express = require('express');
const router = express.Router();
const { uploadCV } = require('../controllers/cvUploadController');
const authMiddleware = require('../middleware/auth');
const authorizePermissions = require('../middleware/authorizePermissions');
const cvUpload = require('../middleware/cvUpload');

router.post('/', authMiddleware, authorizePermissions('upload_files'), cvUpload.single('cv'), uploadCV);

module.exports = router;

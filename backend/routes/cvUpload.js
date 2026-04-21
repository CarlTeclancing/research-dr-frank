const express = require('express');
const router = express.Router();
const { uploadCV } = require('../controllers/cvUploadController');
const authMiddleware = require('../middleware/auth');
const cvUpload = require('../middleware/cvUpload');

router.post('/', authMiddleware, cvUpload.single('cv'), uploadCV);

module.exports = router;

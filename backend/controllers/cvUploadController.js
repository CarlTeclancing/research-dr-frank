const { isCloudinaryConfigured, uploadToCloudinary, cloudinaryFolders } = require('../services/cloudinaryUpload');

const uploadCV = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No CV file uploaded.' });
  }

  try {
    if (isCloudinaryConfigured()) {
      const uploaded = await uploadToCloudinary(req.file, {
        resourceType: 'raw',
        folder: cloudinaryFolders.cvs,
        fallbackName: 'cv',
      });

      return res.json({
        success: true,
        message: 'CV uploaded successfully.',
        url: uploaded.url,
        filename: uploaded.publicId,
        originalname: req.file.originalname,
        size: uploaded.bytes || req.file.size,
        mimetype: req.file.mimetype,
      });
    }

    if (req.file.filename) {
      const fileUrl = `/uploads/${req.file.filename}`;

      return res.json({
        success: true,
        message: 'CV uploaded successfully.',
        url: fileUrl,
        filename: req.file.filename,
        originalname: req.file.originalname,
        size: req.file.size,
        mimetype: req.file.mimetype,
      });
    }

    return res.status(503).json({
      success: false,
      message: 'CV uploads are not configured for persistent storage in this deployment.',
    });
  } catch (error) {
    console.error('CV upload error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to upload CV.',
    });
  }
};

module.exports = { uploadCV };

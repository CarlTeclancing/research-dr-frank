const { isCloudinaryConfigured, uploadToCloudinary, cloudinaryFolders } = require('../services/cloudinaryUpload');

const uploadFile = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No file uploaded.' });
  }

  try {
    if (isCloudinaryConfigured()) {
      const uploaded = await uploadToCloudinary(req.file, {
        resourceType: 'image',
        folder: cloudinaryFolders.images,
        fallbackName: 'image',
      });

      return res.json({
        success: true,
        message: 'File uploaded successfully.',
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
        message: 'File uploaded successfully.',
        url: fileUrl,
        filename: req.file.filename,
        originalname: req.file.originalname,
        size: req.file.size,
        mimetype: req.file.mimetype,
      });
    }

    return res.status(503).json({
      success: false,
      message: 'File uploads are not configured for persistent storage in this deployment.',
    });
  } catch (error) {
    console.error('Image upload error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to upload file.',
    });
  }
};

module.exports = { uploadFile };

const uploadCV = (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No CV file uploaded.' });
  }

  const fileUrl = `/uploads/${req.file.filename}`;

  res.json({
    success: true,
    message: 'CV uploaded successfully.',
    url: fileUrl,
    filename: req.file.filename,
    originalname: req.file.originalname,
    size: req.file.size,
    mimetype: req.file.mimetype,
  });
};

module.exports = { uploadCV };

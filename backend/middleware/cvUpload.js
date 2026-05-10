const multer = require('multer');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const uploadDir = path.resolve(__dirname, '..', process.env.UPLOAD_PATH || 'uploads');

const createStorage = () => {
  try {
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    return {
      persistent: true,
      storage: multer.diskStorage({
        destination: (req, file, cb) => {
          cb(null, uploadDir);
        },
        filename: (req, file, cb) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = path.extname(file.originalname);
          const baseName = path
            .basename(file.originalname, ext)
            .replace(/[^a-z0-9-_]+/gi, '-')
            .replace(/^-+|-+$/g, '')
            .slice(0, 80) || 'cv';

          cb(null, `${uniqueSuffix}-${baseName}${ext}`);
        },
      }),
    };
  } catch (error) {
    console.warn('Falling back to memory storage for CV uploads:', error.message);
    return {
      persistent: false,
      storage: multer.memoryStorage(),
    };
  }
};

const { storage, persistent } = createStorage();

if (!persistent) {
  process.env.CORECE_UPLOADS_PERSISTENT = 'false';
}

const fileFilter = (req, file, cb) => {
  const allowedTypes = /pdf|doc|docx|txt/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = /pdf|document|text/;
  const mimetypeTest = mimetype.test(file.mimetype);
  
  if (extname && mimetypeTest) {
    cb(null, true);
  } else {
    cb(new Error('Only document files (PDF, DOC, DOCX, TXT) are allowed.'));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});

module.exports = upload;

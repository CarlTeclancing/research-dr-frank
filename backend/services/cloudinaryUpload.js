const crypto = require('crypto');
const fs = require('fs/promises');
const path = require('path');

const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;
const baseFolder = (process.env.CLOUDINARY_UPLOAD_FOLDER || 'corece').replace(/^\/+|\/+$/g, '');

const isCloudinaryConfigured = () => Boolean(cloudName && apiKey && apiSecret);

const slugifyName = (filename, fallbackName) => {
  const ext = path.extname(filename || '');
  const basename = path.basename(filename || fallbackName || 'file', ext);

  return (
    basename
      .replace(/[^a-z0-9-_]+/gi, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80) || fallbackName || 'file'
  );
};

const buildSignature = (params) => {
  const payload = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${value}`)
    .join('&');

  return crypto.createHash('sha1').update(`${payload}${apiSecret}`).digest('hex');
};

const getFileBuffer = async (file) => {
  if (file.buffer) return file.buffer;
  if (file.path) return fs.readFile(file.path);
  throw new Error('Upload payload is missing a readable file buffer.');
};

const uploadToCloudinary = async (
  file,
  {
    resourceType = 'auto',
    folder = baseFolder,
    fallbackName = 'file',
  } = {}
) => {
  if (!isCloudinaryConfigured()) {
    throw new Error('Cloudinary is not configured.');
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const publicId = `${Date.now()}-${slugifyName(file.originalname, fallbackName)}`;
  const params = {
    folder,
    public_id: publicId,
    timestamp,
  };
  const signature = buildSignature(params);
  const fileBuffer = await getFileBuffer(file);
  const formData = new FormData();

  formData.append(
    'file',
    new Blob([fileBuffer], { type: file.mimetype || 'application/octet-stream' }),
    file.originalname || `${fallbackName}`
  );
  formData.append('api_key', apiKey);
  formData.append('timestamp', String(timestamp));
  formData.append('folder', folder);
  formData.append('public_id', publicId);
  formData.append('signature', signature);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`,
    {
      method: 'POST',
      body: formData,
    }
  );

  const payload = await response.json();

  if (!response.ok) {
    throw new Error(payload?.error?.message || 'Cloudinary upload failed.');
  }

  return {
    url: payload.secure_url,
    publicId: payload.public_id,
    bytes: payload.bytes,
    resourceType: payload.resource_type,
    originalFilename: file.originalname,
  };
};

module.exports = {
  isCloudinaryConfigured,
  uploadToCloudinary,
  cloudinaryFolders: {
    images: `${baseFolder}/images`,
    cvs: `${baseFolder}/cvs`,
  },
};

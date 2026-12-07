const cloudinary = require('cloudinary').v2;
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const isCloudinaryConfigured = () =>
  Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );

if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

/**
 * Uploads a multer file buffer to Cloudinary if configured,
 * otherwise writes to local /uploads/<folder> and returns a local URL.
 */
const uploadFileToStorage = async (file, folder = 'resumes') => {
  if (!file || !file.buffer) {
    throw new Error('No file buffer provided');
  }

  if (isCloudinaryConfigured()) {
    const resourceType = file.mimetype === 'application/pdf' ? 'raw' : 'image';
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: `careerai/${folder}`,
          resource_type: resourceType,
          use_filename: true,
          unique_filename: true,
        },
        (error, result) => {
          if (error) return reject(error);
          resolve({
            url: result.secure_url,
            publicId: result.public_id,
            storageType: 'cloudinary',
          });
        }
      );
      uploadStream.end(file.buffer);
    });
  }

  // Local fallback storage
  const safeExt = path.extname(file.originalname || '').toLowerCase() || '.bin';
  const uniqueName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${safeExt}`;
  const targetDir = path.join(__dirname, '..', 'uploads', folder);
  fs.mkdirSync(targetDir, { recursive: true });
  const targetPath = path.join(targetDir, uniqueName);
  fs.writeFileSync(targetPath, file.buffer);

  return {
    url: `/uploads/${folder}/${uniqueName}`,
    publicId: `${folder}/${uniqueName}`,
    storageType: 'local',
  };
};

const deleteFromStorage = async (publicId, storageType = 'local', resourceType = 'raw') => {
  if (!publicId) return;
  if (storageType === 'cloudinary' && isCloudinaryConfigured()) {
    try {
      await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
    } catch (err) {
      console.warn('Cloudinary delete warning:', err.message);
    }
    return;
  }

  const localPath = path.join(__dirname, '..', 'uploads', publicId);
  if (fs.existsSync(localPath)) {
    fs.unlinkSync(localPath);
  }
};

module.exports = {
  cloudinary,
  isCloudinaryConfigured,
  uploadFileToStorage,
  deleteFromStorage,
};

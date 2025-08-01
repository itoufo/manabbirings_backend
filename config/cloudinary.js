const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Create storage for profile images
const profileImageStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'manabilink/profiles',
    allowed_formats: ['jpg', 'jpeg', 'png', 'gif'],
    transformation: [{ width: 400, height: 400, crop: 'fill' }],
  },
});

// Create storage for workshop images
const workshopImageStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'manabilink/workshops',
    allowed_formats: ['jpg', 'jpeg', 'png', 'gif'],
    transformation: [{ width: 800, height: 600, crop: 'fill' }],
  },
});

// Create storage for rich editor images
const editorImageStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'manabilink/editor',
    allowed_formats: ['jpg', 'jpeg', 'png', 'gif'],
    transformation: [{ width: 800, crop: 'limit' }], // Keep original aspect ratio
  },
});

// Create multer instances
const uploadProfileImage = multer({ 
  storage: profileImageStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
});

const uploadWorkshopImage = multer({ 
  storage: workshopImageStorage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});

const uploadEditorImage = multer({ 
  storage: editorImageStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
});

module.exports = {
  cloudinary,
  uploadProfileImage,
  uploadWorkshopImage,
  uploadEditorImage,
};
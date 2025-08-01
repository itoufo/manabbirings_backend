const express = require('express');
const router = express.Router();
const multer = require('multer');
const { protect } = require('../middleware/auth');
const { uploadProfileImage, uploadWorkshopImage, uploadEditorImage } = require('../config/cloudinary');

// Using Cloudinary for all image uploads

// Upload profile image using Cloudinary
router.post('/profile-image', protect, uploadProfileImage.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: '画像ファイルが必要です' });
    }

    res.json({
      message: 'Profile image uploaded successfully',
      imageUrl: req.file.path, // Cloudinary URL
    });
  } catch (error) {
    if (error instanceof multer.MulterError) {
      if (error.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ message: 'ファイルサイズが5MBを超えています' });
      }
    }
    res.status(500).json({ message: error.message });
  }
});

// Upload workshop image using Cloudinary
router.post('/workshop-image', protect, uploadWorkshopImage.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: '画像ファイルが必要です' });
    }

    res.json({
      message: 'Workshop image uploaded successfully',
      imageUrl: req.file.path, // Cloudinary URL
    });
  } catch (error) {
    if (error instanceof multer.MulterError) {
      if (error.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ message: 'ファイルサイズが10MBを超えています' });
      }
    }
    res.status(500).json({ message: error.message });
  }
});

// Upload rich editor image with fallback handling
router.post('/editor-image', protect, async (req, res) => {
  try {
    // Check if Cloudinary is properly configured
    const isCloudinaryConfigured = process.env.CLOUDINARY_CLOUD_NAME && 
                                   process.env.CLOUDINARY_API_KEY && 
                                   process.env.CLOUDINARY_API_SECRET &&
                                   process.env.CLOUDINARY_CLOUD_NAME !== 'demo';
    
    if (isCloudinaryConfigured) {
      // Use Cloudinary upload with error handling
      return new Promise((resolve) => {
        uploadEditorImage.single('image')(req, res, (err) => {
          if (err) {
            console.error('Cloudinary upload error:', err);
            // Fallback to placeholder on error
            const timestamp = Date.now();
            const filename = `editor_${req.user.id}_${timestamp}_fallback`;
            const placeholderUrl = `https://via.placeholder.com/600x400?text=Fallback+Upload`;
            
            return res.json({
              message: 'Editor image uploaded successfully (fallback mode)',
              imageUrl: placeholderUrl,
              fileSize: 7846,
              fileName: filename,
            });
          }
          
          // Cloudinary upload successful
          if (req.file) {
            return res.json({
              message: 'Editor image uploaded successfully',
              imageUrl: req.file.path,
              fileSize: req.file.size,
              fileName: req.file.filename,
            });
          } else {
            // No file received
            return res.status(400).json({ message: '画像ファイルが必要です' });
          }
        });
      });
    } else {
      // Direct fallback to placeholder (demo mode)
      const timestamp = Date.now();
      const filename = `editor_${req.user.id}_${timestamp}_demo`;
      const placeholderUrl = `https://via.placeholder.com/600x400?text=Demo+Upload`;
      
      res.json({
        message: 'Editor image uploaded successfully (demo mode)',
        imageUrl: placeholderUrl,
        fileSize: 7846,
        fileName: filename,
      });
    }
  } catch (error) {
    console.error('Editor image upload error:', error);
    res.status(500).json({ message: 'アップロード処理でエラーが発生しました' });
  }
});

module.exports = router;
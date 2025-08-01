const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { protect } = require('../middleware/auth');
const {
  getUserProfile,
  uploadProfileImage,
  updateUserProfile,
} = require('../controllers/userController');

// プロフィール関連
router.get('/profile/:id?', protect, getUserProfile);
router.put(
  '/profile',
  protect,
  [
    body('name').optional().trim().notEmpty(),
    body('bio').optional(),
    body('phoneNumber').optional().trim(),
    body('socialLinks').optional().isObject(),
  ],
  updateUserProfile
);

// TODO: multerミドルウェアを追加してファイルアップロードを処理
// router.post('/profile/image', protect, upload.single('image'), uploadProfileImage);

module.exports = router;
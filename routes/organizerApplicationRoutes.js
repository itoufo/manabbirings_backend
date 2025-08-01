const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  createApplication,
  getMyApplication,
  getApplications,
  getApplicationById,
  reviewApplication,
} = require('../controllers/organizerApplicationController');
const { protect } = require('../middleware/auth');
const { protectAdmin } = require('../middleware/adminAuth');

// ユーザー向けルート
router.post(
  '/apply',
  protect,
  [
    body('organizationName').trim().notEmpty().withMessage('組織名は必須です'),
    body('organizationType').isIn(['individual', 'company', 'npo', 'government', 'other']),
    body('description').trim().notEmpty().withMessage('説明は必須です'),
    body('phoneNumber').trim().notEmpty().withMessage('電話番号は必須です'),
    body('address').trim().notEmpty().withMessage('住所は必須です'),
  ],
  createApplication
);

router.get('/my-application', protect, getMyApplication);

// 管理者向けルート
router.get('/', protectAdmin, getApplications);
router.get('/:id', protectAdmin, getApplicationById);
router.put(
  '/:id/review',
  protectAdmin,
  [
    body('status').isIn(['approved', 'rejected']),
    body('reviewComment').optional().trim(),
  ],
  reviewApplication
);

module.exports = router;
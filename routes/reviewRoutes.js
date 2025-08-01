const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const reviewController = require('../controllers/reviewController');
const { body } = require('express-validator');

// Validation middleware
const validateReview = [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('評価は1〜5の間で入力してください'),
  body('comment').optional().isString().trim()
];

// Protected routes (require authentication)
router.use(protect);

// Create a review
router.post('/', validateReview, reviewController.createReview);

// Get reviews for a workshop
router.get('/workshop/:workshopId', reviewController.getWorkshopReviews);

// Get user's reviews
router.get('/my-reviews', reviewController.getUserReviews);

// Update a review
router.put('/:reviewId', validateReview, reviewController.updateReview);

// Delete a review
router.delete('/:reviewId', reviewController.deleteReview);

module.exports = router;
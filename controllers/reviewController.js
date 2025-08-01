const { Review, User, Workshop, Booking } = require('../models');
const { Op } = require('sequelize');
const { sequelize } = require('../config/database');

// Create a new review
exports.createReview = async (req, res) => {
  try {
    const { workshopId, rating, comment } = req.body;
    const participantId = req.user.id;

    // Check if user has attended this workshop
    const booking = await Booking.findOne({
      where: {
        workshop_id: workshopId,
        participant_id: participantId,
        status: 'confirmed'
      },
      include: [{
        model: Workshop,
        include: [{
          model: require('../models').WorkshopSchedule,
          as: 'schedules',
          where: {
            start_date_time: { [Op.lt]: new Date() }
          }
        }]
      }]
    });

    if (!booking) {
      return res.status(403).json({
        message: 'このワークショップに参加していないか、まだ開催されていません'
      });
    }

    // Check if review already exists
    const existingReview = await Review.findOne({
      where: {
        workshop_id: workshopId,
        participant_id: participantId
      }
    });

    if (existingReview) {
      return res.status(400).json({
        message: 'すでにレビューを投稿しています'
      });
    }

    // Create review
    const review = await Review.create({
      workshopId,
      participantId,
      rating,
      comment
    });

    // Get review with user details
    const reviewWithUser = await Review.findByPk(review.id, {
      include: [{
        model: User,
        as: 'participant',
        attributes: ['id', 'name', 'profile_image_url']
      }]
    });

    res.status(201).json({
      message: 'レビューを投稿しました',
      review: reviewWithUser
    });
  } catch (error) {
    console.error('Create review error:', error);
    res.status(500).json({ message: 'サーバーエラーが発生しました' });
  }
};

// Get reviews for a workshop
exports.getWorkshopReviews = async (req, res) => {
  try {
    const { workshopId } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const { count, rows: reviews } = await Review.findAndCountAll({
      where: { workshop_id: workshopId },
      include: [{
        model: User,
        as: 'participant',
        attributes: ['id', 'name', 'profile_image_url']
      }],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    // Calculate average rating
    const avgRating = await Review.findOne({
      where: { workshop_id: workshopId },
      attributes: [
        [sequelize.fn('AVG', sequelize.col('rating')), 'avgRating'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'totalReviews']
      ],
      raw: true
    });

    res.json({
      reviews,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(count / limit),
        totalItems: count
      },
      statistics: {
        averageRating: avgRating?.avgRating ? parseFloat(avgRating.avgRating).toFixed(1) : 0,
        totalReviews: avgRating?.totalReviews || 0
      }
    });
  } catch (error) {
    console.error('Get workshop reviews error:', error);
    res.status(500).json({ message: 'サーバーエラーが発生しました' });
  }
};

// Update a review
exports.updateReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { rating, comment } = req.body;
    const participantId = req.user.id;

    const review = await Review.findOne({
      where: {
        id: reviewId,
        participant_id: participantId
      }
    });

    if (!review) {
      return res.status(404).json({ message: 'レビューが見つかりません' });
    }

    await review.update({ rating, comment });

    const updatedReview = await Review.findByPk(review.id, {
      include: [{
        model: User,
        as: 'participant',
        attributes: ['id', 'name', 'profile_image_url']
      }]
    });

    res.json({
      message: 'レビューを更新しました',
      review: updatedReview
    });
  } catch (error) {
    console.error('Update review error:', error);
    res.status(500).json({ message: 'サーバーエラーが発生しました' });
  }
};

// Delete a review
exports.deleteReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const participantId = req.user.id;

    const review = await Review.findOne({
      where: {
        id: reviewId,
        participant_id: participantId
      }
    });

    if (!review) {
      return res.status(404).json({ message: 'レビューが見つかりません' });
    }

    await review.destroy();

    res.json({ message: 'レビューを削除しました' });
  } catch (error) {
    console.error('Delete review error:', error);
    res.status(500).json({ message: 'サーバーエラーが発生しました' });
  }
};

// Get user's reviews
exports.getUserReviews = async (req, res) => {
  try {
    const participantId = req.user.id;
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const { count, rows: reviews } = await Review.findAndCountAll({
      where: { participant_id: participantId },
      include: [{
        model: Workshop,
        attributes: ['id', 'title', 'image_url']
      }],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      reviews,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(count / limit),
        totalItems: count
      }
    });
  } catch (error) {
    console.error('Get user reviews error:', error);
    res.status(500).json({ message: 'サーバーエラーが発生しました' });
  }
};
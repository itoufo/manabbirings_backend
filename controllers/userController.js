const { User, Workshop, Booking, Review } = require('../models');
const { Op } = require('sequelize');

// ユーザーの詳細プロフィールを取得（参加履歴、主催ワークショップ含む）
const getUserProfile = async (req, res) => {
  try {
    const userId = req.params.id || req.user.id;
    
    const user = await User.findByPk(userId, {
      attributes: { exclude: ['password'] }
    });

    if (!user) {
      return res.status(404).json({ message: 'ユーザーが見つかりません' });
    }

    // プロフィールフィールドのデフォルト値を設定
    if (user.bio === null) user.bio = '';
    if (user.phoneNumber === null) user.phoneNumber = '';
    if (user.socialLinks === null) user.socialLinks = {};

    // 参加したワークショップを取得
    const participatedWorkshops = await Booking.findAll({
      where: { 
        participantId: userId,
        status: 'confirmed'
      },
      include: [{
        model: Workshop,
        as: 'workshop',
        include: [{
          model: User,
          as: 'organizer',
          attributes: ['id', 'name']
        }]
      }],
      order: [['createdAt', 'DESC']],
      limit: 10
    });

    // 主催しているワークショップを取得（主催者の場合）
    let organizedWorkshops = [];
    if (user.role === 'organizer') {
      organizedWorkshops = await Workshop.findAll({
        where: { organizerId: userId },
        order: [['createdAt', 'DESC']],
        limit: 10
      });
    }

    // レビューを取得
    const reviews = await Review.findAll({
      where: { participantId: userId },
      include: [{
        model: Workshop,
        as: 'workshop',
        attributes: ['id', 'title']
      }],
      order: [['createdAt', 'DESC']],
      limit: 5
    });

    res.json({
      user,
      participatedWorkshops: participatedWorkshops.map(b => b.workshop),
      organizedWorkshops,
      reviews,
      stats: {
        totalParticipated: participatedWorkshops.length,
        totalOrganized: organizedWorkshops.length,
        totalReviews: reviews.length
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// プロフィール画像をアップロード
const uploadProfileImage = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    
    if (!user) {
      return res.status(404).json({ message: 'ユーザーが見つかりません' });
    }

    // 実際のファイルアップロード処理はmulterミドルウェアで処理
    // ここではファイルパスの保存のみ
    user.profileImage = req.file ? `/uploads/profiles/${req.file.filename}` : user.profileImage;
    await user.save();

    res.json({
      profileImage: user.profileImage
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// プロフィールを更新
const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);

    if (!user) {
      return res.status(404).json({ message: 'ユーザーが見つかりません' });
    }

    const { name, bio, phoneNumber, socialLinks } = req.body;

    user.name = name || user.name;
    user.bio = bio !== undefined ? bio : user.bio;
    user.phoneNumber = phoneNumber || user.phoneNumber;
    user.socialLinks = socialLinks || user.socialLinks;

    await user.save();

    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      bio: user.bio,
      profileImage: user.profileImage,
      phoneNumber: user.phoneNumber,
      socialLinks: user.socialLinks
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getUserProfile,
  uploadProfileImage,
  updateUserProfile
};
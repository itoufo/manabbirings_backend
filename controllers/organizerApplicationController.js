const { OrganizerApplication, User } = require('../models');
const { validationResult } = require('express-validator');

// ユーザーが主催者申請を作成
const createApplication = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // すでに申請があるかチェック
    const existingApplication = await OrganizerApplication.findOne({
      where: { userId: req.user.id }
    });

    if (existingApplication) {
      return res.status(400).json({ 
        message: 'すでに申請が存在します',
        status: existingApplication.status 
      });
    }

    // すでに主催者の場合
    if (req.user.role === 'organizer') {
      return res.status(400).json({ message: 'すでに主催者として登録されています' });
    }

    const application = await OrganizerApplication.create({
      ...req.body,
      userId: req.user.id,
    });

    res.status(201).json(application);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ユーザーが自分の申請状況を確認
const getMyApplication = async (req, res) => {
  try {
    const application = await OrganizerApplication.findOne({
      where: { userId: req.user.id },
      include: [{
        model: User,
        as: 'reviewer',
        attributes: ['name']
      }]
    });

    if (!application) {
      return res.status(404).json({ message: '申請が見つかりません' });
    }

    res.json(application);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 管理者が申請一覧を取得
const getApplications = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const where = {};

    if (status) {
      where.status = status;
    }

    const offset = (page - 1) * limit;

    const { count, rows: applications } = await OrganizerApplication.findAndCountAll({
      where,
      include: [{
        model: User,
        as: 'user',
        attributes: ['name', 'email']
      }],
      limit: Number(limit),
      offset,
      order: [['createdAt', 'DESC']]
    });

    res.json({
      applications,
      page: Number(page),
      pages: Math.ceil(count / limit),
      total: count
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 管理者が申請詳細を取得
const getApplicationById = async (req, res) => {
  try {
    const application = await OrganizerApplication.findByPk(req.params.id, {
      include: [{
        model: User,
        as: 'user',
        attributes: ['name', 'email', 'createdAt']
      }]
    });

    if (!application) {
      return res.status(404).json({ message: '申請が見つかりません' });
    }

    res.json(application);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 管理者が申請を審査
const reviewApplication = async (req, res) => {
  try {
    const { status, reviewComment } = req.body;
    const application = await OrganizerApplication.findByPk(req.params.id);

    if (!application) {
      return res.status(404).json({ message: '申請が見つかりません' });
    }

    if (application.status !== 'pending' && application.status !== 'reviewing') {
      return res.status(400).json({ message: 'この申請はすでに審査済みです' });
    }

    application.status = status;
    application.reviewComment = reviewComment;
    application.reviewedBy = req.admin.id;
    application.reviewedAt = new Date();

    await application.save();

    // 承認された場合、ユーザーの役割を更新
    if (status === 'approved') {
      const user = await User.findByPk(application.userId);
      user.role = 'organizer';
      await user.save();
    }

    res.json({ message: '申請を審査しました', application });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 管理者用のメソッド（req.adminを使用）
const getOrganizerApplicationsAdmin = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const where = {};

    if (status) {
      where.status = status;
    }

    const offset = (page - 1) * limit;

    const { count, rows: applications } = await OrganizerApplication.findAndCountAll({
      where,
      include: [{
        model: User,
        as: 'user',
        attributes: ['name', 'email']
      }],
      limit: Number(limit),
      offset,
      order: [['createdAt', 'DESC']]
    });

    res.json({
      applications,
      page: Number(page),
      pages: Math.ceil(count / limit),
      total: count
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getOrganizerApplicationDetailAdmin = async (req, res) => {
  try {
    const application = await OrganizerApplication.findByPk(req.params.id, {
      include: [{
        model: User,
        as: 'user',
        attributes: ['name', 'email', 'createdAt']
      }]
    });

    if (!application) {
      return res.status(404).json({ message: '申請が見つかりません' });
    }

    res.json(application);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const reviewOrganizerApplication = async (req, res) => {
  try {
    const { status, reviewComment } = req.body;
    const application = await OrganizerApplication.findByPk(req.params.id);

    if (!application) {
      return res.status(404).json({ message: '申請が見つかりません' });
    }

    if (application.status !== 'pending' && application.status !== 'reviewing') {
      return res.status(400).json({ message: 'この申請はすでに審査済みです' });
    }

    application.status = status;
    application.reviewComment = reviewComment;
    application.reviewedBy = req.admin.id; // req.admin.idを使用
    application.reviewedAt = new Date();

    await application.save();

    // 承認された場合、ユーザーの役割を更新
    if (status === 'approved') {
      const user = await User.findByPk(application.userId);
      user.role = 'organizer';
      await user.save();
    }

    res.json({ message: '申請を審査しました', application });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createApplication,
  getMyApplication,
  getApplications,
  getApplicationById,
  reviewApplication,
  // 管理者用のメソッドもエクスポート
  getOrganizerApplicationsAdmin,
  getOrganizerApplicationDetailAdmin,
  reviewOrganizerApplication,
};
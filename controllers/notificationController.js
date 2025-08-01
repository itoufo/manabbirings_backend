const { Notification, User } = require('../models');
const { Op } = require('sequelize');

// Create notification helper function
exports.createNotification = async (userId, type, title, message, data = null) => {
  try {
    const notification = await Notification.create({
      userId,
      type,
      title,
      message,
      data
    });
    return notification;
  } catch (error) {
    console.error('Failed to create notification:', error);
    throw error;
  }
};

// Get user notifications
exports.getUserNotifications = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 20, unreadOnly = false } = req.query;
    const offset = (page - 1) * limit;

    const where = { user_id: userId };
    if (unreadOnly === 'true') {
      where.read = false;
    }

    const { count, rows: notifications } = await Notification.findAndCountAll({
      where,
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    // Get unread count
    const unreadCount = await Notification.count({
      where: {
        user_id: userId,
        read: false
      }
    });

    res.json({
      notifications,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(count / limit),
        totalItems: count
      },
      unreadCount
    });
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ message: 'サーバーエラーが発生しました' });
  }
};

// Mark notification as read
exports.markAsRead = async (req, res) => {
  try {
    const { notificationId } = req.params;
    const userId = req.user.id;

    const notification = await Notification.findOne({
      where: {
        id: notificationId,
        user_id: userId
      }
    });

    if (!notification) {
      return res.status(404).json({ message: '通知が見つかりません' });
    }

    await notification.update({
      read: true,
      readAt: new Date()
    });

    res.json({ message: '既読にしました' });
  } catch (error) {
    console.error('Mark as read error:', error);
    res.status(500).json({ message: 'サーバーエラーが発生しました' });
  }
};

// Mark all notifications as read
exports.markAllAsRead = async (req, res) => {
  try {
    const userId = req.user.id;

    await Notification.update(
      {
        read: true,
        readAt: new Date()
      },
      {
        where: {
          user_id: userId,
          read: false
        }
      }
    );

    res.json({ message: 'すべての通知を既読にしました' });
  } catch (error) {
    console.error('Mark all as read error:', error);
    res.status(500).json({ message: 'サーバーエラーが発生しました' });
  }
};

// Delete notification
exports.deleteNotification = async (req, res) => {
  try {
    const { notificationId } = req.params;
    const userId = req.user.id;

    const notification = await Notification.findOne({
      where: {
        id: notificationId,
        user_id: userId
      }
    });

    if (!notification) {
      return res.status(404).json({ message: '通知が見つかりません' });
    }

    await notification.destroy();

    res.json({ message: '通知を削除しました' });
  } catch (error) {
    console.error('Delete notification error:', error);
    res.status(500).json({ message: 'サーバーエラーが発生しました' });
  }
};

// Delete old notifications (cleanup job)
exports.cleanupOldNotifications = async () => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const result = await Notification.destroy({
      where: {
        created_at: { [Op.lt]: thirtyDaysAgo },
        read: true
      }
    });

    console.log(`Cleaned up ${result} old notifications`);
  } catch (error) {
    console.error('Cleanup notifications error:', error);
  }
};

// Notification templates
exports.notificationTemplates = {
  bookingConfirmed: (workshopTitle) => ({
    title: '予約が確定しました',
    message: `「${workshopTitle}」の予約が確定しました。`
  }),
  
  bookingCancelled: (workshopTitle) => ({
    title: '予約がキャンセルされました',
    message: `「${workshopTitle}」の予約がキャンセルされました。`
  }),
  
  workshopReminder: (workshopTitle, date) => ({
    title: 'ワークショップ開催のお知らせ',
    message: `「${workshopTitle}」は${date}に開催されます。`
  }),
  
  workshopCancelled: (workshopTitle) => ({
    title: 'ワークショップがキャンセルされました',
    message: `「${workshopTitle}」はキャンセルされました。`
  }),
  
  workshopUpdated: (workshopTitle) => ({
    title: 'ワークショップ情報が更新されました',
    message: `「${workshopTitle}」の情報が更新されました。詳細をご確認ください。`
  }),
  
  reviewReceived: (reviewerName, workshopTitle) => ({
    title: '新しいレビューが投稿されました',
    message: `${reviewerName}さんが「${workshopTitle}」にレビューを投稿しました。`
  }),
  
  organizerApproved: () => ({
    title: '主催者申請が承認されました',
    message: 'おめでとうございます！主催者としてワークショップを開催できるようになりました。'
  }),
  
  organizerRejected: () => ({
    title: '主催者申請について',
    message: '申請内容を確認させていただきましたが、今回は承認を見送らせていただきます。'
  }),
  
  paymentCompleted: (workshopTitle, amount) => ({
    title: '決済が完了しました',
    message: `「${workshopTitle}」の決済（¥${amount.toLocaleString()}）が完了しました。`
  }),
  
  paymentFailed: (workshopTitle) => ({
    title: '決済に失敗しました',
    message: `「${workshopTitle}」の決済処理中にエラーが発生しました。`
  })
};
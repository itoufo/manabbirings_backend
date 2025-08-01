const { WorkshopSchedule, Workshop, Booking, User } = require('../models');
const { Op } = require('sequelize');
const { v4: uuidv4 } = require('uuid');

// ワークショップのスケジュール一覧を取得
const getWorkshopSchedules = async (req, res) => {
  try {
    const { workshopId } = req.params;
    
    const workshop = await Workshop.findByPk(workshopId);
    if (!workshop) {
      return res.status(404).json({ message: 'Workshop not found' });
    }
    
    const schedules = await WorkshopSchedule.findAll({
      where: { 
        workshopId,
        isActive: true 
      },
      order: [['startDatetime', 'ASC']],
    });
    
    res.json(schedules);
  } catch (error) {
    console.error('Get workshop schedules error:', error);
    res.status(500).json({ message: error.message });
  }
};

// スケジュールを作成
const createSchedule = async (req, res) => {
  try {
    const { workshopId } = req.params;
    const scheduleData = req.body;
    
    // ワークショップの存在と権限確認
    const workshop = await Workshop.findByPk(workshopId);
    if (!workshop) {
      return res.status(404).json({ message: 'Workshop not found' });
    }
    
    if (workshop.organizerId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to add schedules to this workshop' });
    }
    
    // スケジュールを作成
    const schedule = await WorkshopSchedule.create({
      id: uuidv4(),
      workshopId,
      ...scheduleData,
    });
    
    res.status(201).json(schedule);
  } catch (error) {
    console.error('Create schedule error:', error);
    res.status(500).json({ message: error.message });
  }
};

// 複数のスケジュールを一括作成/更新
const updateWorkshopSchedules = async (req, res) => {
  try {
    const { workshopId } = req.params;
    const { schedules } = req.body;
    
    // ワークショップの存在と権限確認
    const workshop = await Workshop.findByPk(workshopId);
    if (!workshop) {
      return res.status(404).json({ message: 'Workshop not found' });
    }
    
    if (workshop.organizerId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update schedules for this workshop' });
    }
    
    // 既存のスケジュールIDを取得
    const existingSchedules = await WorkshopSchedule.findAll({
      where: { workshopId },
      attributes: ['id'],
    });
    const existingIds = existingSchedules.map(s => s.id);
    
    // 送信されたスケジュールのIDリスト
    const submittedIds = schedules.filter(s => s.id).map(s => s.id);
    
    // 削除対象のスケジュール（送信されなかったもの）
    const toDelete = existingIds.filter(id => !submittedIds.includes(id));
    
    // 削除対象のスケジュールに予約があるかチェック
    if (toDelete.length > 0) {
      const bookingsCount = await Booking.count({
        where: {
          scheduleId: toDelete,
          status: { [Op.ne]: 'cancelled' }
        }
      });
      
      if (bookingsCount > 0) {
        return res.status(400).json({ 
          message: '予約があるスケジュールは削除できません。まず予約をキャンセルしてください。' 
        });
      }
      
      // スケジュールを削除
      await WorkshopSchedule.destroy({
        where: { id: toDelete }
      });
    }
    
    // スケジュールを作成/更新
    const updatedSchedules = [];
    for (const scheduleData of schedules) {
      if (scheduleData.id) {
        // 既存のスケジュールを更新
        const schedule = await WorkshopSchedule.findByPk(scheduleData.id);
        if (schedule && schedule.workshopId === workshopId) {
          await schedule.update(scheduleData);
          updatedSchedules.push(schedule);
        }
      } else {
        // 新規スケジュールを作成
        const schedule = await WorkshopSchedule.create({
          id: uuidv4(),
          workshopId,
          ...scheduleData,
        });
        updatedSchedules.push(schedule);
      }
    }
    
    // 更新後の全スケジュールを返す
    const allSchedules = await WorkshopSchedule.findAll({
      where: { 
        workshopId,
        isActive: true 
      },
      order: [['startDatetime', 'ASC']],
    });
    
    res.json(allSchedules);
  } catch (error) {
    console.error('Update workshop schedules error:', error);
    res.status(500).json({ message: error.message });
  }
};

// スケジュールを削除
const deleteSchedule = async (req, res) => {
  try {
    const { scheduleId } = req.params;
    
    const schedule = await WorkshopSchedule.findByPk(scheduleId, {
      include: [{ model: Workshop, as: 'workshop' }],
    });
    
    if (!schedule) {
      return res.status(404).json({ message: 'Schedule not found' });
    }
    
    if (schedule.workshop.organizerId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this schedule' });
    }
    
    // 予約があるかチェック
    const bookingsCount = await Booking.count({
      where: {
        scheduleId,
        status: { [Op.ne]: 'cancelled' }
      }
    });
    
    if (bookingsCount > 0) {
      return res.status(400).json({ 
        message: '予約があるスケジュールは削除できません' 
      });
    }
    
    await schedule.destroy();
    res.json({ message: 'Schedule deleted successfully' });
  } catch (error) {
    console.error('Delete schedule error:', error);
    res.status(500).json({ message: error.message });
  }
};

// 特定のスケジュールの予約者一覧を取得
const getScheduleBookings = async (req, res) => {
  try {
    const { scheduleId } = req.params;
    
    const schedule = await WorkshopSchedule.findByPk(scheduleId, {
      include: [{ model: Workshop, as: 'workshop' }],
    });
    
    if (!schedule) {
      return res.status(404).json({ message: 'Schedule not found' });
    }
    
    if (schedule.workshop.organizerId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to view bookings for this schedule' });
    }
    
    const bookings = await Booking.findAll({
      where: { 
        scheduleId,
        status: { [Op.ne]: 'cancelled' }
      },
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'name', 'email'],
      }],
      order: [['bookingDate', 'DESC']],
    });
    
    res.json(bookings);
  } catch (error) {
    console.error('Get schedule bookings error:', error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getWorkshopSchedules,
  createSchedule,
  updateWorkshopSchedules,
  deleteSchedule,
  getScheduleBookings,
};
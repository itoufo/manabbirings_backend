const express = require('express');
const router = express.Router();
const {
  getWorkshopSchedules,
  createSchedule,
  updateWorkshopSchedules,
  deleteSchedule,
  getScheduleBookings,
} = require('../controllers/workshopScheduleController');
const { protect, authorize } = require('../middleware/auth');

// ワークショップのスケジュール一覧を取得（公開）
router.get('/workshops/:workshopId/schedules', getWorkshopSchedules);

// スケジュールの管理（主催者のみ）
router.post('/workshops/:workshopId/schedules', protect, authorize('organizer'), createSchedule);
router.put('/workshops/:workshopId/schedules', protect, authorize('organizer'), updateWorkshopSchedules);
router.delete('/schedules/:scheduleId', protect, authorize('organizer'), deleteSchedule);

// スケジュールの予約者一覧（主催者のみ）
router.get('/schedules/:scheduleId/bookings', protect, authorize('organizer'), getScheduleBookings);

module.exports = router;
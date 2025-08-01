const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  adminLogin,
  getAdminProfile,
  updateAdminPassword,
} = require('../controllers/adminAuthController');
const {
  getDashboardStats,
  getAllUsers,
  updateUserStatus,
  getAllWorkshopsAdmin,
  updateWorkshopStatus,
  getAllAdmins,
  updateAdminStatus,
} = require('../controllers/adminController');
const {
  getOrganizerApplicationsAdmin,
  getOrganizerApplicationDetailAdmin,
  reviewOrganizerApplication,
} = require('../controllers/organizerApplicationController');
const {
  getSystemSettings,
  updateSystemSetting,
} = require('../controllers/systemSettingController');
const { protectAdmin, authorizeAdmin } = require('../middleware/adminAuth');

// Admin authentication routes
router.post(
  '/login',
  [
    body('username').trim().notEmpty(),
    body('password').notEmpty(),
  ],
  adminLogin
);

router.get('/profile', protectAdmin, getAdminProfile);
router.put(
  '/change-password',
  protectAdmin,
  [
    body('currentPassword').notEmpty(),
    body('newPassword').isLength({ min: 6 }),
  ],
  updateAdminPassword
);

// Dashboard
router.get('/dashboard/stats', protectAdmin, getDashboardStats);

// User management
router.get('/users', protectAdmin, getAllUsers);
router.put('/users/:id/status', protectAdmin, authorizeAdmin('super_admin', 'admin'), updateUserStatus);

// Workshop management
router.get('/workshops', protectAdmin, getAllWorkshopsAdmin);
router.put('/workshops/:id/status', protectAdmin, updateWorkshopStatus);

// Admin management (super admin only)
router.get('/admins', protectAdmin, authorizeAdmin('super_admin'), getAllAdmins);
router.put('/admins/:id/status', protectAdmin, authorizeAdmin('super_admin'), updateAdminStatus);

// Organizer applications management
router.get('/organizer-applications', protectAdmin, getOrganizerApplicationsAdmin);
router.get('/organizer-applications/:id', protectAdmin, getOrganizerApplicationDetailAdmin);
router.put('/organizer-applications/:id/review', protectAdmin, reviewOrganizerApplication);

// System settings management
router.get('/settings', protectAdmin, getSystemSettings);
router.put('/settings/:key', protectAdmin, authorizeAdmin('super_admin', 'admin'), updateSystemSetting);

module.exports = router;
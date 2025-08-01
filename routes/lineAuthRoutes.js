const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const lineAuthController = require('../controllers/lineAuthController');

// Get LINE auth URL
router.get('/auth-url', lineAuthController.getLineAuthUrl);

// Handle LINE callback
router.get('/callback', lineAuthController.lineCallback);

// Protected routes
router.use(protect);

// Link existing account with LINE
router.post('/link', lineAuthController.linkLineAccount);

// Unlink LINE account
router.delete('/unlink', lineAuthController.unlinkLineAccount);

module.exports = router;
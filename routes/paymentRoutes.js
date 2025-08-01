const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  createPaymentIntent,
  handleStripeWebhook,
  getPaymentStatus,
  cancelBooking,
  createPayPayPayment,
  checkPayPayPaymentStatus,
  cancelPayPayPayment,
} = require('../controllers/paymentController');

// Create payment intent for Stripe
router.post('/create-payment-intent', protect, createPaymentIntent);

// Stripe webhook (raw body needed)
router.post('/stripe/webhook', express.raw({type: 'application/json'}), handleStripeWebhook);

// Get payment status
router.get('/booking/:bookingId/status', protect, getPaymentStatus);

// Cancel booking
router.post('/booking/:bookingId/cancel', protect, cancelBooking);

// PayPay routes
router.post('/create-paypay-payment', protect, createPayPayPayment);
router.get('/paypay/status/:merchantPaymentId', protect, checkPayPayPaymentStatus);
router.post('/paypay/cancel', protect, cancelPayPayPayment);

module.exports = router;
// Initialize Stripe only if API key is provided
const stripe = process.env.STRIPE_SECRET_KEY 
  ? require('stripe')(process.env.STRIPE_SECRET_KEY)
  : null;

const payPayRestSDK = require('@paypayopa/paypayopa-sdk-node');
const { Booking, Workshop, User } = require('../models');

// Configure PayPay SDK only if credentials are provided
if (process.env.PAYPAY_CLIENT_ID && process.env.PAYPAY_CLIENT_SECRET && process.env.PAYPAY_MERCHANT_ID) {
  payPayRestSDK.Configure({
    clientId: process.env.PAYPAY_CLIENT_ID,
    clientSecret: process.env.PAYPAY_CLIENT_SECRET,
    merchantId: process.env.PAYPAY_MERCHANT_ID,
    productionMode: false, // Set to true for production
  });
}

// Create Stripe Payment Intent
const createPaymentIntent = async (req, res) => {
  try {
    const { workshopId, participantCount = 1 } = req.body;
    const userId = req.user.id;

    // Get workshop details
    const workshop = await Workshop.findByPk(workshopId);
    if (!workshop) {
      return res.status(404).json({ message: 'Workshop not found' });
    }

    // Check availability
    if (workshop.currentParticipants + participantCount > workshop.capacity) {
      return res.status(400).json({ message: 'Not enough capacity for this booking' });
    }

    const totalAmount = workshop.price * participantCount;

    // Check if Stripe is configured
    if (!stripe) {
      return res.status(503).json({
        success: false,
        message: 'Stripe決済は現在利用できません',
      });
    }

    // Create Stripe Payment Intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: totalAmount, // Amount in yen (Stripe uses smallest currency unit)
      currency: 'jpy',
      metadata: {
        workshopId,
        userId,
        participantCount: participantCount.toString(),
      },
    });

    // Create booking record with pending payment
    const booking = await Booking.create({
      userId,
      workshopId,
      participantCount,
      totalAmount,
      paymentStatus: 'pending',
      paymentMethod: 'stripe',
      paymentIntentId: paymentIntent.id,
    });

    res.json({
      clientSecret: paymentIntent.client_secret,
      bookingId: booking.id,
      totalAmount,
    });
  } catch (error) {
    console.error('Payment intent creation error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Handle Stripe webhook
const handleStripeWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    switch (event.type) {
      case 'payment_intent.succeeded':
        await handlePaymentSuccess(event.data.object);
        break;
      case 'payment_intent.payment_failed':
        await handlePaymentFailure(event.data.object);
        break;
      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Webhook handler error:', error);
    res.status(500).json({ message: 'Webhook handler failed' });
  }
};

// Handle successful payment
const handlePaymentSuccess = async (paymentIntent) => {
  try {
    const booking = await Booking.findOne({
      where: { paymentIntentId: paymentIntent.id },
      include: [{ model: Workshop, as: 'workshop' }],
    });

    if (!booking) {
      throw new Error('Booking not found for payment intent');
    }

    // Update booking status
    await booking.update({
      paymentStatus: 'completed',
      status: 'confirmed',
    });

    // Update workshop participant count
    await booking.workshop.increment('currentParticipants', {
      by: booking.participantCount,
    });

    console.log(`Payment successful for booking ${booking.id}`);
  } catch (error) {
    console.error('Error handling payment success:', error);
    throw error;
  }
};

// Handle failed payment
const handlePaymentFailure = async (paymentIntent) => {
  try {
    const booking = await Booking.findOne({
      where: { paymentIntentId: paymentIntent.id },
    });

    if (booking) {
      await booking.update({
        paymentStatus: 'failed',
        status: 'cancelled',
      });

      console.log(`Payment failed for booking ${booking.id}`);
    }
  } catch (error) {
    console.error('Error handling payment failure:', error);
    throw error;
  }
};

// Get payment status
const getPaymentStatus = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const booking = await Booking.findOne({
      where: {
        id: bookingId,
        userId: req.user.id,
      },
      include: [
        {
          model: Workshop,
          as: 'workshop',
          attributes: ['title', 'price'],
        },
      ],
    });

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    res.json({
      bookingId: booking.id,
      paymentStatus: booking.paymentStatus,
      status: booking.status,
      totalAmount: booking.totalAmount,
      paymentMethod: booking.paymentMethod,
      workshop: booking.workshop,
    });
  } catch (error) {
    console.error('Get payment status error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Cancel booking
const cancelBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const booking = await Booking.findOne({
      where: {
        id: bookingId,
        userId: req.user.id,
      },
      include: [{ model: Workshop, as: 'workshop' }],
    });

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.paymentStatus === 'completed') {
      return res.status(400).json({ message: 'Cannot cancel completed booking. Please request a refund.' });
    }

    // Cancel Stripe payment intent if it exists
    if (booking.paymentIntentId && booking.paymentStatus === 'pending') {
      await stripe.paymentIntents.cancel(booking.paymentIntentId);
    }

    await booking.update({
      status: 'cancelled',
      paymentStatus: booking.paymentStatus === 'pending' ? 'failed' : booking.paymentStatus,
    });

    res.json({ message: 'Booking cancelled successfully' });
  } catch (error) {
    console.error('Cancel booking error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Create PayPay payment
const createPayPayPayment = async (req, res) => {
  try {
    const { workshopId, participantCount = 1 } = req.body;
    const userId = req.user.id;

    // Get workshop details
    const workshop = await Workshop.findByPk(workshopId);
    if (!workshop) {
      return res.status(404).json({ message: 'Workshop not found' });
    }

    // Check availability
    if (workshop.currentParticipants + participantCount > workshop.capacity) {
      return res.status(400).json({ message: 'Not enough capacity for this booking' });
    }

    const totalAmount = workshop.price * participantCount;

    // Create booking record with pending payment
    const booking = await Booking.create({
      userId,
      workshopId,
      participantCount,
      totalAmount,
      paymentStatus: 'pending',
      paymentMethod: 'paypay',
    });

    // Create PayPay payment request
    const paymentRequest = {
      merchantPaymentId: `booking_${booking.id}_${Date.now()}`,
      codeType: 'ORDER_QR',
      amount: {
        amount: totalAmount,
        currency: 'JPY',
      },
      orderDescription: `ワークショップ予約: ${workshop.title}`,
      isAuthorization: false,
      redirectUrl: `${process.env.FRONTEND_URL}/bookings/${booking.id}/success`,
      redirectType: 'WEB_LINK',
      userAgent: 'MOBILE_WEB',
    };

    const response = await payPayRestSDK.QRCodeCreate(paymentRequest);

    if (response.resultInfo.code === 'SUCCESS') {
      // Update booking with PayPay order ID
      await booking.update({
        paypayOrderId: response.data.merchantPaymentId,
      });

      res.json({
        paymentUrl: response.data.url,
        bookingId: booking.id,
        totalAmount,
        paymentId: response.data.merchantPaymentId,
      });
    } else {
      throw new Error(`PayPay payment creation failed: ${response.resultInfo.message}`);
    }
  } catch (error) {
    console.error('PayPay payment creation error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Check PayPay payment status
const checkPayPayPaymentStatus = async (req, res) => {
  try {
    const { merchantPaymentId } = req.params;

    const response = await payPayRestSDK.GetPaymentDetails(merchantPaymentId);

    if (response.resultInfo.code === 'SUCCESS') {
      const paymentStatus = response.data.status;
      
      // Find booking by PayPay order ID
      const booking = await Booking.findOne({
        where: { paypayOrderId: merchantPaymentId },
        include: [{ model: Workshop, as: 'workshop' }],
      });

      if (booking) {
        let newStatus = 'pending';
        let bookingStatus = 'confirmed';

        switch (paymentStatus) {
          case 'COMPLETED':
            newStatus = 'completed';
            // Update workshop participant count
            await booking.workshop.increment('currentParticipants', {
              by: booking.participantCount,
            });
            break;
          case 'FAILED':
          case 'CANCELED':
            newStatus = 'failed';
            bookingStatus = 'cancelled';
            break;
          case 'CREATED':
          case 'AUTHORIZED':
            newStatus = 'processing';
            break;
        }

        await booking.update({
          paymentStatus: newStatus,
          status: bookingStatus,
        });
      }

      res.json({
        status: paymentStatus,
        paymentDetails: response.data,
      });
    } else {
      res.status(400).json({ message: response.resultInfo.message });
    }
  } catch (error) {
    console.error('PayPay status check error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Cancel PayPay payment
const cancelPayPayPayment = async (req, res) => {
  try {
    const { merchantPaymentId } = req.body;

    const response = await payPayRestSDK.CancelPayment(merchantPaymentId);

    if (response.resultInfo.code === 'SUCCESS') {
      // Update booking status
      const booking = await Booking.findOne({
        where: { paypayOrderId: merchantPaymentId },
      });

      if (booking) {
        await booking.update({
          paymentStatus: 'failed',
          status: 'cancelled',
        });
      }

      res.json({ message: 'PayPay payment cancelled successfully' });
    } else {
      res.status(400).json({ message: response.resultInfo.message });
    }
  } catch (error) {
    console.error('PayPay cancellation error:', error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createPaymentIntent,
  handleStripeWebhook,
  getPaymentStatus,
  cancelBooking,
  createPayPayPayment,
  checkPayPayPaymentStatus,
  cancelPayPayPayment,
};
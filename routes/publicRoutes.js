const express = require('express');
const router = express.Router();
const { SystemSetting } = require('../models');

// Get public system settings (payment methods availability)
router.get('/settings/payment-methods', async (req, res) => {
  try {
    const settings = await SystemSetting.findAll({
      where: {
        key: ['paypay_enabled', 'stripe_enabled'],
      },
    });

    const paymentMethods = {
      stripe: true,
      paypay: true,
    };

    settings.forEach(setting => {
      if (setting.key === 'stripe_enabled') {
        paymentMethods.stripe = setting.value === 'true';
      } else if (setting.key === 'paypay_enabled') {
        paymentMethods.paypay = setting.value === 'true';
      }
    });

    res.json(paymentMethods);
  } catch (error) {
    console.error('Get payment methods error:', error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
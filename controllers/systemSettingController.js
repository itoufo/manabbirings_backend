const { SystemSetting } = require('../models');

// Get all system settings
const getSystemSettings = async (req, res) => {
  try {
    const settings = await SystemSetting.findAll({
      order: [['key', 'ASC']],
    });

    // Convert to key-value object
    const settingsObject = {};
    settings.forEach(setting => {
      let value = setting.value;
      
      // Parse value based on dataType
      switch (setting.dataType) {
        case 'boolean':
          value = value === 'true';
          break;
        case 'number':
          value = Number(value);
          break;
        case 'json':
          try {
            value = JSON.parse(value);
          } catch (e) {
            console.error('Failed to parse JSON setting:', setting.key);
          }
          break;
      }
      
      settingsObject[setting.key] = {
        value,
        description: setting.description,
        dataType: setting.dataType,
      };
    });

    res.json(settingsObject);
  } catch (error) {
    console.error('Get system settings error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Update a system setting
const updateSystemSetting = async (req, res) => {
  try {
    const { key } = req.params;
    const { value } = req.body;

    // Find or create the setting
    let setting = await SystemSetting.findOne({ where: { key } });
    
    if (!setting) {
      // Create default settings if they don't exist
      const defaultSettings = {
        paypay_enabled: {
          value: 'true',
          description: 'PayPay決済を有効にする',
          dataType: 'boolean',
        },
        stripe_enabled: {
          value: 'true',
          description: 'Stripe決済を有効にする',
          dataType: 'boolean',
        },
      };

      if (defaultSettings[key]) {
        setting = await SystemSetting.create({
          key,
          value: String(value),
          description: defaultSettings[key].description,
          dataType: defaultSettings[key].dataType,
        });
      } else {
        return res.status(404).json({ message: 'Setting not found' });
      }
    } else {
      // Update existing setting
      await setting.update({ value: String(value) });
    }

    res.json({
      key: setting.key,
      value: setting.dataType === 'boolean' ? value === true || value === 'true' : value,
      description: setting.description,
      dataType: setting.dataType,
    });
  } catch (error) {
    console.error('Update system setting error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Initialize default settings
const initializeSettings = async () => {
  try {
    const defaultSettings = [
      {
        key: 'paypay_enabled',
        value: 'true',
        description: 'PayPay決済を有効にする',
        dataType: 'boolean',
      },
      {
        key: 'stripe_enabled',
        value: 'true',
        description: 'Stripe決済を有効にする',
        dataType: 'boolean',
      },
    ];

    for (const setting of defaultSettings) {
      await SystemSetting.findOrCreate({
        where: { key: setting.key },
        defaults: setting,
      });
    }

    console.log('System settings initialized');
  } catch (error) {
    console.error('Failed to initialize system settings:', error);
  }
};

module.exports = {
  getSystemSettings,
  updateSystemSetting,
  initializeSettings,
};
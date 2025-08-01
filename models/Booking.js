const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Booking = sequelize.define('Booking', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id',
    },
  },
  workshopId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'workshops',
      key: 'id',
    },
  },
  scheduleId: {
    type: DataTypes.UUID,
    allowNull: true, // WorkshopScheduleを使用しない場合はnull
    references: {
      model: 'workshop_schedules',
      key: 'id',
    },
  },
  participantCount: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
    validate: {
      min: 1,
    },
  },
  totalAmount: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 0,
    },
  },
  paymentStatus: {
    type: DataTypes.ENUM('pending', 'processing', 'completed', 'failed', 'refunded'),
    defaultValue: 'pending',
  },
  paymentMethod: {
    type: DataTypes.ENUM('stripe', 'paypay', 'bank_transfer', 'cash'),
    allowNull: false,
  },
  paymentIntentId: {
    type: DataTypes.STRING,
    allowNull: true, // Stripe Payment Intent ID
  },
  paypayOrderId: {
    type: DataTypes.STRING,
    allowNull: true, // PayPay Order ID
  },
  status: {
    type: DataTypes.ENUM('confirmed', 'cancelled', 'attended', 'no_show'),
    defaultValue: 'confirmed',
  },
  bookingDate: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  tableName: 'bookings',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      fields: ['userId'],
    },
    {
      fields: ['workshopId'],
    },
    {
      fields: ['paymentStatus'],
    },
    {
      fields: ['status'],
    },
  ],
});

module.exports = Booking;
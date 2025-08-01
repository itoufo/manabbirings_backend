const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Workshop = sequelize.define('Workshop', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  organizerId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id',
    },
  },
  organizationId: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'organizations',
      key: 'id',
    },
  },
  title: {
    type: DataTypes.STRING(200),
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  category: {
    type: DataTypes.ENUM('cooking', 'crafts', 'art', 'expression', 'kids', 'business', 'other'),
    allowNull: false,
  },
  price: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 0,
    },
  },
  location: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  onlineUrl: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  imageUrl: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  startDatetime: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  endDatetime: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  capacity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 10,
  },
  currentParticipants: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  status: {
    type: DataTypes.ENUM('draft', 'published', 'cancelled'),
    defaultValue: 'published',
  },
}, {
  tableName: 'workshops',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      fields: ['category'],
    },
    {
      fields: ['location'],
    },
    {
      fields: ['organizer_id'],
    },
    {
      fields: ['organization_id'],
    },
    {
      fields: ['status'],
    },
    {
      fields: ['start_datetime'],
    },
    {
      fields: ['price'],
    },
    {
      fields: ['status', 'start_datetime'], // 複合インデックス
    },
  ],
});

module.exports = Workshop;
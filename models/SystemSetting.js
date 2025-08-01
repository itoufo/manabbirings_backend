const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const SystemSetting = sequelize.define('SystemSetting', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  key: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  value: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  dataType: {
    type: DataTypes.ENUM('string', 'boolean', 'number', 'json'),
    defaultValue: 'string',
  },
}, {
  tableName: 'system_settings',
  timestamps: true,
  underscored: true,
});

module.exports = SystemSetting;
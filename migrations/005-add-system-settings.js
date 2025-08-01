const { DataTypes } = require('sequelize');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('system_settings', {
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
      data_type: {
        type: DataTypes.ENUM('string', 'boolean', 'number', 'json'),
        defaultValue: 'string',
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      updated_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
    });

    // Add indexes
    await queryInterface.addIndex('system_settings', ['key']);

    // Insert default settings
    await queryInterface.bulkInsert('system_settings', [
      {
        id: Sequelize.literal('UUID()'),
        key: 'paypay_enabled',
        value: 'true',
        description: 'PayPay決済を有効にする',
        data_type: 'boolean',
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: Sequelize.literal('UUID()'),
        key: 'stripe_enabled',
        value: 'true',
        description: 'Stripe決済を有効にする',
        data_type: 'boolean',
        created_at: new Date(),
        updated_at: new Date(),
      },
    ]);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('system_settings');
  },
};
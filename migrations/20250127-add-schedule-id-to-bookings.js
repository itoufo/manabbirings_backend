'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // schedule_idカラムを追加
    await queryInterface.addColumn('bookings', 'schedule_id', {
      type: Sequelize.UUID,
      allowNull: true,
      references: {
        model: 'workshop_schedules',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    });
  },

  down: async (queryInterface, Sequelize) => {
    // schedule_idカラムを削除
    await queryInterface.removeColumn('bookings', 'schedule_id');
  }
};
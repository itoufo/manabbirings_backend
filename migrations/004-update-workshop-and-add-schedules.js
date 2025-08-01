'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // First, create the workshop_schedules table
    await queryInterface.createTable('workshop_schedules', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      workshopId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'workshops',
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      startDatetime: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      endDatetime: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      capacity: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 10,
      },
      bookedCount: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      status: {
        type: Sequelize.ENUM('active', 'cancelled', 'full'),
        defaultValue: 'active',
      },
      notes: {
        type: Sequelize.TEXT,
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });

    // Add indexes
    await queryInterface.addIndex('WorkshopSchedules', ['workshopId']);
    await queryInterface.addIndex('WorkshopSchedules', ['startDatetime']);
    await queryInterface.addIndex('WorkshopSchedules', ['status']);

    // Update Workshop table - add imageUrl and requirements fields
    await queryInterface.addColumn('Workshops', 'imageUrl', {
      type: Sequelize.STRING(500),
      allowNull: true,
    });

    await queryInterface.addColumn('Workshops', 'requirements', {
      type: Sequelize.TEXT,
      allowNull: true,
    });

    // Migrate existing workshop dates to the schedules table
    const workshops = await queryInterface.sequelize.query(
      'SELECT id, startDatetime, endDatetime, capacity FROM Workshops WHERE startDatetime IS NOT NULL',
      { type: Sequelize.QueryTypes.SELECT }
    );

    for (const workshop of workshops) {
      await queryInterface.bulkInsert('WorkshopSchedules', [{
        workshopId: workshop.id,
        startDatetime: workshop.startDatetime,
        endDatetime: workshop.endDatetime,
        capacity: workshop.capacity || 10,
        bookedCount: 0,
        status: 'active',
        createdAt: new Date(),
        updatedAt: new Date(),
      }]);
    }

    // Update Bookings table to add scheduleId
    await queryInterface.addColumn('Bookings', 'scheduleId', {
      type: Sequelize.INTEGER,
      references: {
        model: 'workshop_schedules',
        key: 'id',
      },
      onDelete: 'CASCADE',
    });

    // Migrate existing bookings to use scheduleId
    const bookings = await queryInterface.sequelize.query(
      'SELECT b.id, b.workshopId FROM Bookings b',
      { type: Sequelize.QueryTypes.SELECT }
    );

    for (const booking of bookings) {
      const schedule = await queryInterface.sequelize.query(
        'SELECT id FROM WorkshopSchedules WHERE workshopId = ? LIMIT 1',
        { 
          replacements: [booking.workshopId],
          type: Sequelize.QueryTypes.SELECT 
        }
      );
      
      if (schedule[0]) {
        await queryInterface.sequelize.query(
          'UPDATE Bookings SET scheduleId = ? WHERE id = ?',
          { replacements: [schedule[0].id, booking.id] }
        );
      }
    }

    // Make scheduleId not null after migration
    await queryInterface.changeColumn('Bookings', 'scheduleId', {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: 'workshop_schedules',
        key: 'id',
      },
      onDelete: 'CASCADE',
    });

    // Remove the unique constraint on workshop_id + participant_id
    await queryInterface.removeIndex('Bookings', ['workshopId', 'participantId']);
    
    // Add new unique constraint on scheduleId + participantId
    await queryInterface.addIndex('Bookings', {
      fields: ['scheduleId', 'participantId'],
      unique: true,
    });

    // Remove date columns from Workshop table
    await queryInterface.removeColumn('Workshops', 'startDatetime');
    await queryInterface.removeColumn('Workshops', 'endDatetime');
    await queryInterface.removeColumn('Workshops', 'capacity');
    await queryInterface.removeColumn('Workshops', 'currentParticipants');
  },

  down: async (queryInterface, Sequelize) => {
    // Add back columns to Workshops
    await queryInterface.addColumn('Workshops', 'startDatetime', {
      type: Sequelize.DATE,
      allowNull: true,
    });
    await queryInterface.addColumn('Workshops', 'endDatetime', {
      type: Sequelize.DATE,
      allowNull: true,
    });
    await queryInterface.addColumn('Workshops', 'capacity', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });
    await queryInterface.addColumn('Workshops', 'currentParticipants', {
      type: Sequelize.INTEGER,
      defaultValue: 0,
    });

    // Remove added columns
    await queryInterface.removeColumn('Workshops', 'imageUrl');
    await queryInterface.removeColumn('Workshops', 'requirements');

    // Remove scheduleId from Bookings
    await queryInterface.removeColumn('Bookings', 'scheduleId');

    // Drop WorkshopSchedules table
    await queryInterface.dropTable('WorkshopSchedules');
  }
};
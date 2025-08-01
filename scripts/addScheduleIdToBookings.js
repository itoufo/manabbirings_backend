const { Sequelize } = require('sequelize');
const sequelize = require('../config/database');

async function addScheduleIdToBookings() {
  try {
    console.log('🔧 Adding schedule_id column to bookings table...');
    
    // まず、カラムが既に存在するか確認
    const [columns] = await sequelize.query(`
      SELECT COLUMN_NAME 
      FROM information_schema.COLUMNS 
      WHERE TABLE_NAME = 'bookings' 
      AND COLUMN_NAME = 'schedule_id'
    `);
    
    if (columns.length > 0) {
      console.log('✅ schedule_id column already exists');
      return;
    }
    
    // schedule_idカラムを追加
    await sequelize.query(`
      ALTER TABLE bookings 
      ADD COLUMN schedule_id CHAR(36) BINARY NULL
    `);
    console.log('✅ Added schedule_id column');
    
    // 外部キー制約を追加
    await sequelize.query(`
      ALTER TABLE bookings
      ADD CONSTRAINT bookings_schedule_id_fk
      FOREIGN KEY (schedule_id) 
      REFERENCES workshop_schedules(id) 
      ON DELETE SET NULL 
      ON UPDATE CASCADE
    `);
    console.log('✅ Added foreign key constraint');
    
    // 結果を確認
    const [newColumns] = await sequelize.query(`
      SELECT COLUMN_NAME, IS_NULLABLE, DATA_TYPE, COLUMN_TYPE 
      FROM information_schema.COLUMNS 
      WHERE TABLE_NAME = 'bookings' 
      AND COLUMN_NAME = 'schedule_id'
    `);
    console.log('Column info:', newColumns);
    
    console.log('✅ Successfully added schedule_id to bookings table');
    
  } catch (error) {
    console.error('❌ Error:', error);
    throw error;
  } finally {
    await sequelize.close();
  }
}

// Run the script
addScheduleIdToBookings()
  .then(() => {
    console.log('🎉 Script completed successfully');
    process.exit(0);
  })
  .catch(error => {
    console.error('💥 Script failed:', error);
    process.exit(1);
  });
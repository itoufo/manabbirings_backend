const sequelize = require('../config/database');

async function simpleAddScheduleId() {
  try {
    console.log('🔧 Simple add schedule_id to bookings...');
    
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
    
    // schedule_idカラムを追加（外部キーなし）
    await sequelize.query(`
      ALTER TABLE bookings 
      ADD COLUMN schedule_id CHAR(36) BINARY NULL
    `);
    console.log('✅ Added schedule_id column without foreign key');
    
    console.log('✅ Successfully added schedule_id to bookings table');
    
  } catch (error) {
    console.error('❌ Error:', error);
    throw error;
  } finally {
    await sequelize.close();
  }
}

// Run the script
simpleAddScheduleId()
  .then(() => {
    console.log('🎉 Script completed successfully');
    process.exit(0);
  })
  .catch(error => {
    console.error('💥 Script failed:', error);
    process.exit(1);
  });
const sequelize = require('../config/database');

async function createWorkshopSchedules() {
  try {
    console.log('🔧 Creating workshop_schedules table...');
    
    // まず、テーブルが既に存在するか確認
    const [tables] = await sequelize.query(`
      SELECT TABLE_NAME 
      FROM information_schema.TABLES 
      WHERE TABLE_NAME = 'workshop_schedules'
    `);
    
    if (tables.length > 0) {
      console.log('✅ workshop_schedules table already exists');
      return;
    }
    
    // workshop_schedulesテーブルを作成
    await sequelize.query(`
      CREATE TABLE workshop_schedules (
        id CHAR(36) BINARY PRIMARY KEY,
        workshop_id CHAR(36) BINARY NOT NULL,
        start_datetime DATETIME NOT NULL,
        end_datetime DATETIME NOT NULL,
        capacity INT NOT NULL DEFAULT 10,
        current_participants INT NOT NULL DEFAULT 0,
        location VARCHAR(255),
        address TEXT,
        online_url VARCHAR(255),
        notes TEXT,
        is_active BOOLEAN DEFAULT true,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (workshop_id) REFERENCES workshops(id) ON DELETE CASCADE ON UPDATE CASCADE,
        INDEX idx_workshop_id (workshop_id),
        INDEX idx_start_datetime (start_datetime),
        INDEX idx_is_active (is_active)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✅ Created workshop_schedules table');
    
    // bookingsテーブルに外部キー制約を追加（既に存在する場合はスキップ）
    try {
      await sequelize.query(`
        ALTER TABLE bookings
        ADD CONSTRAINT bookings_schedule_id_fk
        FOREIGN KEY (schedule_id) 
        REFERENCES workshop_schedules(id) 
        ON DELETE SET NULL 
        ON UPDATE CASCADE
      `);
      console.log('✅ Added foreign key constraint to bookings table');
    } catch (err) {
      if (err.message.includes('Duplicate foreign key constraint')) {
        console.log('ℹ️  Foreign key constraint already exists');
      } else {
        console.log('⚠️  Warning: Could not add foreign key constraint:', err.message);
      }
    }
    
    console.log('✅ Successfully created workshop_schedules table');
    
  } catch (error) {
    console.error('❌ Error:', error);
    throw error;
  } finally {
    await sequelize.close();
  }
}

// Run the script
createWorkshopSchedules()
  .then(() => {
    console.log('🎉 Script completed successfully');
    process.exit(0);
  })
  .catch(error => {
    console.error('💥 Script failed:', error);
    process.exit(1);
  });
const sequelize = require('../config/database');

async function refactorWorkshopFields() {
  const t = await sequelize.transaction();
  
  try {
    console.log('🔧 Starting workshop fields refactoring...');
    
    // 1. 既存のワークショップデータを取得
    const [workshops] = await sequelize.query(`
      SELECT id, start_datetime, end_datetime, capacity, current_participants, 
             location, address, online_url 
      FROM workshops
    `, { transaction: t });
    
    console.log(`Found ${workshops.length} workshops to migrate`);
    
    // 2. 各ワークショップに対してデフォルトのスケジュールを作成
    for (const workshop of workshops) {
      if (workshop.start_datetime) {
        await sequelize.query(`
          INSERT INTO workshop_schedules 
          (id, workshop_id, start_datetime, end_datetime, capacity, 
           current_participants, location, address, online_url, is_active)
          VALUES 
          (UUID(), :workshopId, :startDatetime, :endDatetime, :capacity, 
           :currentParticipants, :location, :address, :onlineUrl, true)
        `, {
          replacements: {
            workshopId: workshop.id,
            startDatetime: workshop.start_datetime,
            endDatetime: workshop.end_datetime,
            capacity: workshop.capacity || 10,
            currentParticipants: workshop.current_participants || 0,
            location: workshop.location,
            address: workshop.address,
            onlineUrl: workshop.online_url
          },
          transaction: t
        });
      }
    }
    
    console.log('✅ Created default schedules for existing workshops');
    
    // 3. workshopsテーブルから重複カラムを削除
    // 注意: 本番環境では慎重に実行する必要があります
    console.log('⚠️  Removing duplicate columns from workshops table...');
    
    const columnsToRemove = [
      'start_datetime',
      'end_datetime',
      'capacity',
      'current_participants',
      'location',
      'address',
      'online_url'
    ];
    
    for (const column of columnsToRemove) {
      try {
        await sequelize.query(`
          ALTER TABLE workshops DROP COLUMN ${column}
        `, { transaction: t });
        console.log(`✅ Dropped column: ${column}`);
      } catch (error) {
        console.log(`⚠️  Could not drop ${column}: ${error.message}`);
      }
    }
    
    await t.commit();
    console.log('✅ Successfully refactored workshop fields');
    
  } catch (error) {
    await t.rollback();
    console.error('❌ Error:', error);
    throw error;
  } finally {
    await sequelize.close();
  }
}

// Run the script
refactorWorkshopFields()
  .then(() => {
    console.log('🎉 Script completed successfully');
    process.exit(0);
  })
  .catch(error => {
    console.error('💥 Script failed:', error);
    process.exit(1);
  });
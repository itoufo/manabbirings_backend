const sequelize = require('../config/database');

async function fixOrganizationId() {
  try {
    console.log('🔧 Fixing organization_id constraints...');
    
    // まず、現在の制約を確認
    const [constraints] = await sequelize.query(`
      SELECT CONSTRAINT_NAME 
      FROM information_schema.KEY_COLUMN_USAGE 
      WHERE TABLE_NAME = 'workshops' 
      AND COLUMN_NAME = 'organization_id' 
      AND REFERENCED_TABLE_NAME = 'organizations'
    `);
    
    console.log('Found constraints:', constraints);
    
    // すべての外部キー制約を削除
    for (const constraint of constraints) {
      const constraintName = constraint.CONSTRAINT_NAME;
      console.log(`Dropping constraint: ${constraintName}`);
      try {
        await sequelize.query(`ALTER TABLE workshops DROP FOREIGN KEY \`${constraintName}\``);
        console.log(`✅ Dropped ${constraintName}`);
      } catch (err) {
        console.log(`Warning: Could not drop ${constraintName}:`, err.message);
      }
    }
    
    // カラムをNULL許容に変更
    console.log('Modifying column to allow NULL...');
    await sequelize.query(`
      ALTER TABLE workshops 
      MODIFY COLUMN organization_id CHAR(36) BINARY NULL
    `);
    console.log('✅ Column modified to allow NULL');
    
    // 新しい外部キー制約を追加（NULL許容）
    console.log('Adding new foreign key constraint...');
    await sequelize.query(`
      ALTER TABLE workshops 
      ADD CONSTRAINT workshops_organization_id_nullable_fk 
      FOREIGN KEY (organization_id) 
      REFERENCES organizations(id) 
      ON DELETE SET NULL 
      ON UPDATE CASCADE
    `);
    console.log('✅ New constraint added');
    
    // 結果を確認
    const [newConstraints] = await sequelize.query(`
      SELECT CONSTRAINT_NAME, COLUMN_NAME, REFERENCED_TABLE_NAME 
      FROM information_schema.KEY_COLUMN_USAGE 
      WHERE TABLE_NAME = 'workshops' 
      AND COLUMN_NAME = 'organization_id'
    `);
    console.log('Final constraints:', newConstraints);
    
    // カラム情報を確認
    const [columnInfo] = await sequelize.query(`
      SELECT COLUMN_NAME, IS_NULLABLE, DATA_TYPE, COLUMN_TYPE 
      FROM information_schema.COLUMNS 
      WHERE TABLE_NAME = 'workshops' 
      AND COLUMN_NAME = 'organization_id'
    `);
    console.log('Column info:', columnInfo);
    
    console.log('✅ Successfully fixed organization_id to allow NULL values');
    
  } catch (error) {
    console.error('❌ Error:', error);
    throw error;
  } finally {
    await sequelize.close();
  }
}

// Run the script
fixOrganizationId()
  .then(() => {
    console.log('🎉 Script completed successfully');
    process.exit(0);
  })
  .catch(error => {
    console.error('💥 Script failed:', error);
    process.exit(1);
  });
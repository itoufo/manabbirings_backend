const sequelize = require('../config/database');

async function fixOrganizationConstraint() {
  try {
    console.log('🔧 Fixing organization_id constraint...');
    
    // Drop the existing foreign key constraint
    await sequelize.query(`
      ALTER TABLE workshops 
      DROP FOREIGN KEY workshops_ibfk_2
    `).catch(err => {
      console.log('Foreign key might not exist, continuing...');
    });
    
    // Modify the column to allow NULL
    await sequelize.query(`
      ALTER TABLE workshops 
      MODIFY COLUMN organization_id CHAR(36) BINARY NULL
    `);
    
    // Re-add the foreign key constraint with SET NULL
    await sequelize.query(`
      ALTER TABLE workshops 
      ADD CONSTRAINT workshops_organization_id_fk 
      FOREIGN KEY (organization_id) 
      REFERENCES organizations(id) 
      ON DELETE SET NULL 
      ON UPDATE CASCADE
    `);
    
    console.log('✅ Successfully updated organization_id constraint to allow NULL values');
    
  } catch (error) {
    console.error('❌ Error fixing constraint:', error);
    throw error;
  } finally {
    await sequelize.close();
  }
}

// Run the script
fixOrganizationConstraint()
  .then(() => {
    console.log('🎉 Constraint fix completed successfully');
    process.exit(0);
  })
  .catch(error => {
    console.error('💥 Failed to fix constraint:', error);
    process.exit(1);
  });
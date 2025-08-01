const { Workshop } = require('./models');
const sequelize = require('./config/database');

async function cleanupInvalidWorkshops() {
  try {
    console.log('Connecting to database...');
    
    // Find workshops with empty ID
    const invalidWorkshops = await sequelize.query(
      'SELECT * FROM workshops WHERE id = "" OR id IS NULL',
      { type: sequelize.QueryTypes.SELECT }
    );
    
    console.log('Found invalid workshops:', invalidWorkshops.length);
    invalidWorkshops.forEach((workshop, index) => {
      console.log(`Workshop ${index}:`, {
        id: workshop.id,
        title: workshop.title,
        organizer_id: workshop.organizer_id
      });
    });
    
    if (invalidWorkshops.length > 0) {
      // Delete workshops with empty or null IDs
      const result = await sequelize.query(
        'DELETE FROM workshops WHERE id = "" OR id IS NULL'
      );
      console.log('Deleted invalid workshops. Affected rows:', result[1]);
    } else {
      console.log('No invalid workshops found');
    }
    
    console.log('Cleanup completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

cleanupInvalidWorkshops();
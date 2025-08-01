require('dotenv').config();
const { sequelize } = require('../config/database');
require('../models');

async function reset() {
  try {
    console.log('Resetting database...');
    
    // This will drop all tables and recreate them
    await sequelize.sync({ force: true });
    
    console.log('Database reset completed!');
    console.log('All tables have been dropped and recreated.');
    process.exit(0);
  } catch (error) {
    console.error('Reset failed:', error);
    process.exit(1);
  }
}

reset();
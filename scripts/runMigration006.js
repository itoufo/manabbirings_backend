require('dotenv').config();
const { Sequelize } = require('sequelize');
const migration = require('../migrations/006-create-bookings-table');

let sequelize;

// Use JAWSDB_URL if available (Heroku), otherwise use individual env vars
if (process.env.JAWSDB_URL) {
  sequelize = new Sequelize(process.env.JAWSDB_URL, {
    dialect: 'mysql',
    protocol: 'mysql',
    logging: console.log,
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false
      }
    },
  });
} else {
  sequelize = new Sequelize(
    process.env.DB_NAME || 'manabilink',
    process.env.DB_USER || 'root',
    process.env.DB_PASSWORD || '',
    {
      host: process.env.DB_HOST || 'localhost',
      dialect: 'mysql',
      logging: console.log,
    }
  );
}

async function runMigration() {
  try {
    console.log('Running migration: 006-create-bookings-table');
    
    // Check if bookings table already exists and drop it
    const queryInterface = sequelize.getQueryInterface();
    const tables = await queryInterface.showAllTables();
    
    if (tables.includes('bookings')) {
      console.log('Dropping existing bookings table...');
      await queryInterface.dropTable('bookings');
    }
    
    await migration.up(queryInterface, Sequelize);
    
    console.log('Migration completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

runMigration();
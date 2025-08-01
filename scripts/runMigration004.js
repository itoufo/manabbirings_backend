require('dotenv').config();
const { Sequelize } = require('sequelize');
const migrationFile = require('../migrations/004-update-workshop-and-add-schedules');

const sequelize = new Sequelize(
  process.env.DB_NAME || 'manabilink',
  process.env.DB_USER || 'root',
  process.env.DB_PASSWORD || '',
  {
    host: process.env.DB_HOST || 'localhost',
    dialect: 'mysql',
    logging: console.log,
  }
);

async function runMigration() {
  try {
    console.log('Running migration 004...');
    await migrationFile.up(sequelize.getQueryInterface(), Sequelize);
    console.log('Migration completed successfully!');
  } catch (error) {
    console.error('Migration failed:', error);
  } finally {
    await sequelize.close();
  }
}

runMigration();
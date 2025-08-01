require('dotenv').config();
const { sequelize } = require('../config/database');
require('../models');

async function migrate() {
  try {
    console.log('Starting database migration...');
    
    // This will create tables if they don't exist
    // alter: true will update existing tables to match the model
    // In production, use alter: false for safety
    const options = process.env.NODE_ENV === 'production' 
      ? { alter: false } 
      : { alter: true };
    
    await sequelize.sync(options);
    
    console.log('Database migration completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

migrate();
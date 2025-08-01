require('dotenv').config();
const { Sequelize } = require('sequelize');
const migration = require('../migrations/008-add-performance-indexes');

const run = async () => {
  let sequelize;
  
  try {
    // HerokuではJAWSDB_URLを使用
    const connectionString = process.env.JAWSDB_URL || process.env.DATABASE_URL;
    
    if (!connectionString) {
      throw new Error('No database connection string found');
    }
    
    sequelize = new Sequelize(connectionString, {
      dialect: 'mysql',
      protocol: 'mysql',
      logging: console.log,
      dialectOptions: {
        ssl: {
          require: true,
          rejectUnauthorized: false
        }
      }
    });

    await sequelize.authenticate();
    console.log('Database connected successfully');

    console.log('Running migration: 008-add-performance-indexes');
    
    const queryInterface = sequelize.getQueryInterface();
    await migration.up(queryInterface, Sequelize);
    
    console.log('Migration completed successfully!');
    
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  } finally {
    if (sequelize) {
      await sequelize.close();
    }
    process.exit(0);
  }
};

run();
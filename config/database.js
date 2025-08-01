const { Sequelize } = require('sequelize');

let sequelize;

// Heroku JawsDB MySQL の接続文字列をパース
if (process.env.JAWSDB_URL) {
  sequelize = new Sequelize(process.env.JAWSDB_URL, {
    dialect: 'mysql',
    protocol: 'mysql',
    logging: false, // パフォーマンス向上のため無効化
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false
      }
    },
    pool: {
      max: 20,
      min: 5,
      acquire: 10000,
      idle: 10000,
    },
  });
} else {
  // ローカル開発環境
  sequelize = new Sequelize(
    process.env.DB_NAME || 'manabilink',
    process.env.DB_USER || 'root',
    process.env.DB_PASSWORD || '',
    {
      host: process.env.DB_HOST || 'localhost',
      dialect: 'mysql',
      logging: false, // パフォーマンス向上のため無効化
      pool: {
        max: 5,
        min: 0,
        acquire: 30000,
        idle: 10000,
      },
    }
  );
}

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('MySQL Connected Successfully');
    
    // Only sync in development mode with explicit migrate
    if (process.env.DB_SYNC === 'true') {
      await sequelize.sync({ alter: true });
      console.log('Database synchronized');
    }
  } catch (error) {
    console.error('Unable to connect to the database:', error);
    process.exit(1);
  }
};

module.exports = sequelize;
module.exports.sequelize = sequelize;
module.exports.connectDB = connectDB;
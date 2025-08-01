// 安全なマイグレーション（エラーを無視）
require('dotenv').config();
const { sequelize } = require('../config/database');

async function safeMigrate() {
  try {
    console.log('🔧 安全なマイグレーションを開始...\n');

    // line_user_idカラムを追加（既に存在する場合はエラーを無視）
    try {
      await sequelize.query(`
        ALTER TABLE users 
        ADD COLUMN line_user_id VARCHAR(100) UNIQUE
      `);
      console.log('✅ line_user_idカラムを追加しました');
    } catch (error) {
      if (error.message.includes('Duplicate column name')) {
        console.log('ℹ️  line_user_idカラムは既に存在します');
      } else {
        throw error;
      }
    }

    // notificationsテーブルを作成（既に存在する場合はエラーを無視）
    try {
      await sequelize.query(`
        CREATE TABLE notifications (
          id VARCHAR(36) PRIMARY KEY,
          user_id VARCHAR(36) NOT NULL,
          type VARCHAR(50) NOT NULL,
          title VARCHAR(255) NOT NULL,
          message TEXT NOT NULL,
          data JSON,
          \`read\` BOOLEAN DEFAULT FALSE,
          read_at DATETIME,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          INDEX idx_user_read (user_id, \`read\`),
          INDEX idx_created_at (created_at),
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
      `);
      console.log('✅ notificationsテーブルを作成しました');
    } catch (error) {
      if (error.message.includes('already exists')) {
        console.log('ℹ️  notificationsテーブルは既に存在します');
      } else {
        throw error;
      }
    }

    console.log('\n✨ マイグレーション完了！');

  } catch (error) {
    console.error('❌ エラー:', error.message);
  }
}

safeMigrate().then(() => process.exit(0));
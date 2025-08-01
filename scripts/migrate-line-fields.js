// LINE関連フィールドを追加するマイグレーション
require('dotenv').config();
const { sequelize } = require('../config/database');

async function migrate() {
  try {
    console.log('🔧 LINE関連フィールドのマイグレーションを開始...\n');

    // line_user_idカラムを追加
    await sequelize.query(`
      ALTER TABLE users 
      ADD COLUMN IF NOT EXISTS line_user_id VARCHAR(100) UNIQUE
    `);
    console.log('✅ line_user_idカラムを追加しました');

    // notificationsテーブルが存在しない場合は作成
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS notifications (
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

    console.log('\n✨ マイグレーション完了！');

  } catch (error) {
    console.error('❌ エラー:', error);
  }
}

migrate().then(() => process.exit(0));
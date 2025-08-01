const sequelize = require('../config/database');
const fs = require('fs').promises;
const path = require('path');

async function rebuildDatabase() {
  try {
    console.log('🔄 データベース再構築を開始します...');
    
    // 1. 全テーブルを削除（外部キー制約を無効化）
    console.log('📦 既存のテーブルを削除中...');
    await sequelize.query('SET FOREIGN_KEY_CHECKS = 0');
    
    const [tables] = await sequelize.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = DATABASE()
    `);
    
    for (const table of tables) {
      const tableName = table.table_name || table.TABLE_NAME;
      console.log(`  - ${tableName} を削除中...`);
      await sequelize.query(`DROP TABLE IF EXISTS \`${tableName}\``);
    }
    
    await sequelize.query('SET FOREIGN_KEY_CHECKS = 1');
    console.log('✅ 全テーブルの削除が完了しました');
    
    // 2. マイグレーションテーブルを作成
    console.log('🔧 マイグレーションテーブルを作成中...');
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS SequelizeMeta (
        name VARCHAR(255) NOT NULL,
        PRIMARY KEY (name)
      )
    `);
    
    // 3. マイグレーションを実行
    console.log('🚀 マイグレーションを実行中...');
    const migrationsPath = path.join(__dirname, '..', 'migrations');
    
    try {
      const files = await fs.readdir(migrationsPath);
      const migrationFiles = files.filter(f => f.endsWith('.js')).sort();
      
      for (const file of migrationFiles) {
        console.log(`  - ${file} を実行中...`);
        const migration = require(path.join(migrationsPath, file));
        
        if (migration.up) {
          await migration.up(sequelize.getQueryInterface(), sequelize.constructor);
          // マイグレーション記録を追加
          await sequelize.query(`INSERT INTO SequelizeMeta (name) VALUES ('${file}')`);
        }
      }
      console.log('✅ マイグレーションが完了しました');
    } catch (error) {
      console.log('⚠️  マイグレーションファイルが見つかりません。モデルから直接テーブルを作成します。');
    }
    
    // 4. モデルを同期（マイグレーションがない場合のフォールバック）
    console.log('🔄 モデルを同期中...');
    
    // モデルを正しい順序でロード
    const models = require('../models');
    
    // force: false で同期（既存のテーブルがある場合はスキップ）
    await sequelize.sync({ force: false });
    console.log('✅ モデルの同期が完了しました');
    
    // 5. 初期データを投入
    console.log('📝 初期データを投入中...');
    
    // 管理者アカウントを作成
    const Admin = models.Admin;
    const adminExists = await Admin.findOne({ where: { email: 'admin@manabilink.com' } });
    
    if (!adminExists) {
      await Admin.create({
        email: 'admin@manabilink.com',
        password: 'c7edf298dd701831',
        name: 'システム管理者',
        role: 'super_admin'
      });
      console.log('  - 管理者アカウントを作成しました');
    }
    
    // システム設定を初期化
    const SystemSetting = models.SystemSetting;
    const settingExists = await SystemSetting.findOne({ where: { key: 'organizerApplicationRequiresApproval' } });
    
    if (!settingExists) {
      await SystemSetting.create({
        key: 'organizerApplicationRequiresApproval',
        value: 'true',
        description: '主催者申請に管理者の承認が必要かどうか'
      });
      console.log('  - システム設定を初期化しました');
    }
    
    console.log('✅ データベースの再構築が完了しました！');
    
  } catch (error) {
    console.error('❌ エラーが発生しました:', error);
    throw error;
  } finally {
    await sequelize.close();
  }
}

// スクリプトを実行
rebuildDatabase()
  .then(() => {
    console.log('🎉 処理が正常に完了しました');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 処理中にエラーが発生しました:', error);
    process.exit(1);
  });
// Heroku環境でモックデータを投入するためのスクリプト
// 使用方法: heroku run node scripts/seed-heroku.js --app YOUR_APP_NAME

require('dotenv').config();

// 本番環境でのみ実行を許可
if (process.env.NODE_ENV !== 'production') {
  console.error('⚠️  このスクリプトは本番環境でのみ実行できます。');
  console.log('ローカル環境では scripts/seed-mock-data.js を使用してください。');
  process.exit(1);
}

// 確認プロンプト
const readline = require('readline');
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('⚠️  警告: このスクリプトは本番データベースにモックデータを投入します。');
console.log('既存のデータは削除されませんが、重複する可能性があります。');

rl.question('続行しますか？ (yes/no): ', async (answer) => {
  if (answer.toLowerCase() !== 'yes') {
    console.log('キャンセルしました。');
    rl.close();
    process.exit(0);
  }

  rl.close();
  
  // ここでseed-mock-data.jsの内容を実行
  require('./seed-mock-data');
});
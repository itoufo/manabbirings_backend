// データベースの状況を確認するスクリプト
require('dotenv').config();
const { User, Workshop, Booking, Review, Organization } = require('../models');

async function checkData() {
  try {
    console.log('📊 データベースの状況を確認中...\n');

    // ユーザー数
    const userCount = await User.count();
    const organizerCount = await User.count({ where: { role: 'organizer' } });
    const participantCount = await User.count({ where: { role: 'participant' } });
    
    console.log(`👥 ユーザー: ${userCount}人`);
    console.log(`   - 主催者: ${organizerCount}人`);
    console.log(`   - 参加者: ${participantCount}人`);

    // ワークショップ数
    const workshopCount = await Workshop.count();
    const publishedCount = await Workshop.count({ where: { status: 'published' } });
    
    console.log(`\n🎯 ワークショップ: ${workshopCount}件`);
    console.log(`   - 公開中: ${publishedCount}件`);

    // 組織数
    const orgCount = await Organization.count();
    console.log(`\n🏢 組織: ${orgCount}件`);

    // 予約数
    const bookingCount = await Booking.count();
    console.log(`\n📅 予約: ${bookingCount}件`);

    // レビュー数
    const reviewCount = await Review.count();
    console.log(`\n⭐ レビュー: ${reviewCount}件`);

    // サンプルユーザーを表示
    const sampleUsers = await User.findAll({
      limit: 5,
      attributes: ['email', 'name', 'role']
    });

    console.log('\n📧 サンプルユーザー:');
    sampleUsers.forEach(user => {
      console.log(`   - ${user.email} (${user.name}) - ${user.role}`);
    });

  } catch (error) {
    console.error('❌ エラー:', error.message);
  }
}

checkData().then(() => process.exit(0));
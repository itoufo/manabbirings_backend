// snake_case対応版モックデータ投入スクリプト
require('dotenv').config();
const { 
  User, 
  Workshop, 
  WorkshopSchedule, 
  Booking, 
  Review
} = require('../models');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

// 簡単なワークショップデータ
const simpleWorkshops = [
  {
    title: 'テスト料理教室',
    description: 'テスト用の料理教室です。',
    category: 'cooking',
    price: 3000,
    capacity: 10,
    duration: 120,
    location: '東京都渋谷区',
    address: '東京都渋谷区道玄坂1-1-1',
    imageUrl: 'https://via.placeholder.com/600x400?text=Cooking'
  },
  {
    title: 'テストヨガ教室',
    description: 'テスト用のヨガ教室です。',
    category: 'expression',
    price: 2500,
    capacity: 15,
    duration: 90,
    location: '東京都世田谷区',
    address: '東京都世田谷区三軒茶屋2-2-2',
    imageUrl: 'https://via.placeholder.com/600x400?text=Yoga'
  }
];

async function addMockDataSimple() {
  try {
    console.log('🌱 シンプルなモックデータ投入開始...\n');

    // 1. 新規ユーザー作成（1人だけ）
    console.log('👥 テストユーザーを作成中...');
    let testUser;
    
    try {
      const hashedPassword = await bcrypt.hash('test123', 10);
      testUser = await User.create({
        id: uuidv4(),
        name: 'テスト参加者',
        email: 'test@example.com',
        password: hashedPassword,
        role: 'participant',
        bio: 'テスト用アカウント',
        profileImage: 'https://via.placeholder.com/150?text=Test',
        isActive: true
      });
      console.log('  ✅ テスト参加者 (test@example.com)');
    } catch (error) {
      console.log('  ℹ️  test@example.com は既存');
      testUser = await User.findOne({ where: { email: 'test@example.com' } });
    }

    // 2. 既存主催者を取得（1人だけ）
    const organizer = await User.findOne({
      where: { role: 'organizer' }
    });
    
    if (!organizer) {
      console.log('❌ 主催者が見つかりません');
      return;
    }
    console.log(`\n📊 主催者: ${organizer.name}`);

    // 3. ワークショップを1つ作成
    console.log('\n🎯 ワークショップを作成中...');
    
    const workshopData = simpleWorkshops[0];
    const startDate = new Date();
    startDate.setDate(startDate.getDate() + 7);
    startDate.setHours(14, 0, 0, 0);
    
    const endDate = new Date(startDate);
    endDate.setHours(16, 0, 0, 0);

    const workshop = await Workshop.create({
      ...workshopData,
      id: uuidv4(),
      organizerId: organizer.id,
      status: 'published',
      currentParticipants: 0,
      startDatetime: startDate,
      endDatetime: endDate,
      requirements: '特になし',
      targetAudience: '初心者歓迎'
    });
    console.log(`  ✅ ${workshop.title}`);

    // 4. スケジュールを1つ作成（注意：underscoredのため実際のカラム名で指定）
    console.log('\n📅 スケジュールを作成中...');
    
    const scheduleData = {
      id: uuidv4(),
      workshop_id: workshop.id,  // snake_case
      start_datetime: startDate,  // snake_case
      end_datetime: endDate,      // snake_case
      capacity: workshop.capacity,
      current_participants: 0
    };

    // 生のSQLでinsert
    await WorkshopSchedule.sequelize.query(
      `INSERT INTO workshop_schedules (id, workshop_id, start_datetime, end_datetime, capacity, current_participants, created_at, updated_at) 
       VALUES (:id, :workshop_id, :start_datetime, :end_datetime, :capacity, :current_participants, NOW(), NOW())`,
      {
        replacements: scheduleData,
        type: WorkshopSchedule.sequelize.QueryTypes.INSERT
      }
    );
    console.log('  ✅ スケジュール作成完了');

    // 5. 作成したスケジュールを取得
    const schedule = await WorkshopSchedule.findOne({
      where: { workshop_id: workshop.id }
    });

    if (schedule && testUser) {
      // 6. 予約を作成
      console.log('\n📅 予約を作成中...');
      
      try {
        await Booking.create({
          id: uuidv4(),
          workshopId: workshop.id,
          scheduleId: schedule.id,
          userId: testUser.id,
          participantId: testUser.id,
          status: 'confirmed',
          paymentStatus: 'completed',
          paymentMethod: 'credit_card',
          totalAmount: workshop.price,
          participantCount: 1
        });
        console.log('  ✅ 予約作成完了');
      } catch (error) {
        console.log(`  ❌ 予約作成エラー: ${error.message}`);
      }
    }

    console.log('\n✨ 完了！');
    console.log('\n🔑 テストアカウント:');
    console.log('  - test@example.com / test123');
    console.log('\n📊 作成データ:');
    console.log(`  - ワークショップ: ${workshop.title}`);
    console.log(`  - 開催日: ${startDate.toLocaleDateString('ja-JP')}`);

  } catch (error) {
    console.error('❌ エラー:', error);
  }
}

addMockDataSimple().then(() => process.exit(0));
// 最小限のモックデータを投入する簡易スクリプト
require('dotenv').config();
const { User, Workshop, WorkshopSchedule } = require('../models');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

async function quickSeed() {
  try {
    console.log('🌱 クイックシードを開始...');

    // テストユーザーを作成
    const hashedPassword = await bcrypt.hash('password123', 10);
    
    const organizer = await User.create({
      id: uuidv4(),
      name: 'テスト主催者',
      email: 'organizer@test.com',
      password: hashedPassword,
      role: 'organizer',
      bio: 'テスト用の主催者アカウントです',
      isActive: true
    });

    const participant = await User.create({
      id: uuidv4(),
      name: 'テスト参加者',
      email: 'participant@test.com',
      password: hashedPassword,
      role: 'participant',
      bio: 'テスト用の参加者アカウントです',
      isActive: true
    });

    // 日時を設定
    const startDate = new Date();
    startDate.setDate(startDate.getDate() + 7);
    startDate.setHours(14, 0, 0, 0);
    
    const endDate = new Date(startDate);
    endDate.setHours(16, 0, 0, 0);

    // サンプルワークショップを作成
    const workshop = await Workshop.create({
      id: uuidv4(),
      title: 'サンプルワークショップ - 料理教室',
      description: 'これはテスト用のワークショップです。実際の内容とは異なります。',
      category: 'cooking',
      price: 3000,
      capacity: 10,
      currentParticipants: 0,
      duration: 120,
      location: '東京都渋谷区',
      address: 'テスト会場',
      organizerId: organizer.id,
      status: 'published',
      imageUrl: 'https://via.placeholder.com/600x400?text=Sample+Workshop',
      startDatetime: startDate,
      endDatetime: endDate
    });

    // スケジュールを追加
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(14, 0, 0, 0);

    await WorkshopSchedule.create({
      id: uuidv4(),
      workshopId: workshop.id,
      startDateTime: tomorrow,
      endDateTime: new Date(tomorrow.getTime() + 120 * 60 * 1000),
      capacity: 10,
      currentParticipants: 0
    });

    console.log('✅ クイックシード完了！');
    console.log('\nテストアカウント:');
    console.log('主催者: organizer@test.com / password123');
    console.log('参加者: participant@test.com / password123');
    
  } catch (error) {
    console.error('❌ エラー:', error);
  }
}

quickSeed().then(() => process.exit(0));
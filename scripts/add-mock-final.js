// 最終版：モックデータ投入スクリプト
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

// 新しいユーザー
const newUsers = [
  {
    name: '田村花子',
    email: 'tamura@example.com',
    password: 'password123',
    role: 'organizer',
    bio: 'フラワーアレンジメント教室を主催しています。',
    profileImage: 'https://via.placeholder.com/150?text=田村'
  },
  {
    name: '中村太一',
    email: 'nakamura@example.com',
    password: 'password123',
    role: 'organizer',
    bio: '写真撮影のワークショップを開催しています。',
    profileImage: 'https://via.placeholder.com/150?text=中村'
  },
  {
    name: '小林美咲',
    email: 'kobayashi@example.com',
    password: 'password123',
    role: 'participant',
    bio: '手作りが大好きな主婦です。',
    profileImage: 'https://via.placeholder.com/150?text=小林'
  },
  {
    name: '渡辺健司',
    email: 'watanabe@example.com',
    password: 'password123',
    role: 'participant',
    bio: '週末はワークショップで新しいスキルを学んでいます。',
    profileImage: 'https://via.placeholder.com/150?text=渡辺'
  },
  {
    name: '伊藤由美',
    email: 'ito@example.com',
    password: 'password123',
    role: 'participant',
    bio: 'アート系のワークショップが好きです。',
    profileImage: 'https://via.placeholder.com/150?text=伊藤'
  }
];

// ワークショップデータ
const workshops = [
  {
    title: 'フラワーアレンジメント基礎講座',
    description: '季節の花を使って、基本的なアレンジメントを学びます。',
    category: 'crafts',
    price: 4500,
    capacity: 12,
    duration: 120,
    location: '東京都目黒区',
    address: '東京都目黒区自由が丘2-11-16',
    imageUrl: 'https://via.placeholder.com/600x400?text=Flower+Arrangement'
  },
  {
    title: '初心者のための写真撮影講座',
    description: 'カメラの基本操作から構図まで学びます。',
    category: 'art',
    price: 3000,
    capacity: 15,
    duration: 150,
    location: '東京都渋谷区',
    address: '東京都渋谷区恵比寿1-10-8',
    imageUrl: 'https://via.placeholder.com/600x400?text=Photography'
  },
  {
    title: '親子でパン作り体験',
    description: '親子で楽しくパン作り！',
    category: 'kids',
    price: 3500,
    capacity: 10,
    duration: 180,
    location: '東京都世田谷区',
    address: '東京都世田谷区用賀4-10-1',
    imageUrl: 'https://via.placeholder.com/600x400?text=Kids+Baking'
  },
  {
    title: '和菓子作り体験',
    description: '本格的な和菓子作りを体験します。',
    category: 'cooking',
    price: 5000,
    capacity: 8,
    duration: 120,
    location: '東京都文京区',
    address: '東京都文京区本郷3-25-14',
    imageUrl: 'https://via.placeholder.com/600x400?text=Japanese+Sweets'
  },
  {
    title: 'マインドフルネス瞑想入門',
    description: 'ストレス解消のための瞑想法を学びます。',
    category: 'expression',
    price: 2500,
    capacity: 20,
    duration: 90,
    location: 'オンライン',
    address: 'Zoomにて開催',
    imageUrl: 'https://via.placeholder.com/600x400?text=Meditation',
    isOnline: true
  }
];

// レビューコメント
const reviewComments = [
  '素晴らしい体験でした！また参加したいです。',
  '先生の説明がとても分かりやすかったです。',
  '期待以上の内容で大満足です。',
  '楽しい時間を過ごせました。',
  '初心者でも安心して参加できました。'
];

async function addMockData() {
  try {
    console.log('🌱 モックデータ投入開始...\n');

    // 1. ユーザー作成
    console.log('👥 ユーザーを作成中...');
    const createdUsers = [];
    
    for (const userData of newUsers) {
      try {
        const hashedPassword = await bcrypt.hash(userData.password, 10);
        const user = await User.create({
          id: uuidv4(),
          ...userData,
          password: hashedPassword,
          isActive: true
        });
        createdUsers.push(user);
        console.log(`  ✅ ${userData.name} (${userData.email})`);
      } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
          console.log(`  ⚠️  ${userData.email} は既存`);
          // 既存ユーザーを取得
          const existingUser = await User.findOne({ where: { email: userData.email } });
          if (existingUser) createdUsers.push(existingUser);
        }
      }
    }

    // 2. 既存主催者を含めて取得
    const allOrganizers = await User.findAll({
      where: { role: 'organizer' },
      attributes: ['id', 'name'],
      limit: 10
    });
    console.log(`\n📊 主催者数: ${allOrganizers.length}人`);

    // 3. ワークショップ作成
    console.log('\n🎯 ワークショップを作成中...');
    const createdWorkshops = [];
    
    for (let i = 0; i < workshops.length; i++) {
      const workshopData = workshops[i];
      const organizer = allOrganizers[i % allOrganizers.length];
      
      // 日時設定
      const startDate = new Date();
      startDate.setDate(startDate.getDate() + (i + 1) * 3);
      startDate.setHours(14, 0, 0, 0);
      
      const endDate = new Date(startDate);
      endDate.setMinutes(endDate.getMinutes() + workshopData.duration);

      try {
        const workshop = await Workshop.create({
          ...workshopData,
          id: uuidv4(),
          organizerId: organizer.id,
          status: 'published',
          currentParticipants: 0,
          startDatetime: startDate,
          endDatetime: endDate,
          isOnline: workshopData.isOnline || false,
          requirements: '特になし',
          targetAudience: '初心者歓迎'
        });

        // スケジュール作成（注意：フィールド名が異なる可能性）
        for (let j = 0; j < 3; j++) {
          const scheduleStart = new Date();
          scheduleStart.setDate(scheduleStart.getDate() + (i + 1) * 3 + j * 7);
          scheduleStart.setHours(14, 0, 0, 0);
          
          const scheduleEnd = new Date(scheduleStart);
          scheduleEnd.setMinutes(scheduleEnd.getMinutes() + workshopData.duration);

          await WorkshopSchedule.create({
            id: uuidv4(),
            workshopId: workshop.id,
            startDateTime: scheduleStart,  // または start_date_time
            endDateTime: scheduleEnd,      // または end_date_time
            capacity: workshop.capacity,
            currentParticipants: 0
          });
        }

        createdWorkshops.push({ workshop, organizer });
        console.log(`  ✅ ${workshopData.title}`);
      } catch (error) {
        console.log(`  ❌ ${workshopData.title}: ${error.message}`);
      }
    }

    // 4. 参加者取得
    const participants = await User.findAll({
      where: { role: 'participant' },
      attributes: ['id', 'name']
    });
    console.log(`\n📊 参加者数: ${participants.length}人`);

    // 5. 過去のワークショップとレビュー
    console.log('\n⭐ レビューを作成中...');
    let reviewCount = 0;
    
    for (let i = 0; i < Math.min(3, createdWorkshops.length); i++) {
      const { workshop } = createdWorkshops[i];
      
      // 過去のスケジュール
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 7);
      
      const pastEnd = new Date(pastDate);
      pastEnd.setMinutes(pastEnd.getMinutes() + workshop.duration);

      const pastSchedule = await WorkshopSchedule.create({
        id: uuidv4(),
        workshopId: workshop.id,
        startDateTime: pastDate,
        endDateTime: pastEnd,
        capacity: workshop.capacity,
        currentParticipants: workshop.capacity
      });

      // レビュー作成
      for (let j = 0; j < Math.min(3, participants.length); j++) {
        const participant = participants[j];
        
        try {
          // 予約
          await Booking.create({
            id: uuidv4(),
            workshopId: workshop.id,
            scheduleId: pastSchedule.id,
            userId: participant.id,
            participantId: participant.id,
            status: 'confirmed',
            paymentStatus: 'completed',
            paymentMethod: 'credit_card',
            totalAmount: workshop.price,
            participantCount: 1
          });

          // レビュー
          await Review.create({
            id: uuidv4(),
            workshopId: workshop.id,
            participantId: participant.id,
            rating: Math.floor(Math.random() * 2) + 4,
            comment: reviewComments[Math.floor(Math.random() * reviewComments.length)]
          });

          reviewCount++;
        } catch (error) {
          // エラーは無視
        }
      }
    }

    // 6. 今後の予約
    console.log('\n📅 予約を作成中...');
    let bookingCount = 0;
    
    for (const participant of participants.slice(0, 5)) {
      const workshopsToBook = createdWorkshops.slice(0, 2);
      
      for (const { workshop } of workshopsToBook) {
        try {
          // 最初のスケジュールを取得
          const schedule = await WorkshopSchedule.findOne({
            where: { workshop_id: workshop.id },
            order: [['start_date_time', 'ASC']]
          });

          if (schedule) {
            await Booking.create({
              id: uuidv4(),
              workshopId: workshop.id,
              scheduleId: schedule.id,
              userId: participant.id,
              participantId: participant.id,
              status: 'confirmed',
              paymentStatus: 'completed',
              paymentMethod: 'credit_card',
              totalAmount: workshop.price,
              participantCount: 1
            });
            bookingCount++;
          }
        } catch (error) {
          // 重複は無視
        }
      }
    }

    console.log('\n✨ 完了！');
    console.log(`  - 新規ユーザー: ${createdUsers.length}人`);
    console.log(`  - ワークショップ: ${createdWorkshops.length}件`);
    console.log(`  - レビュー: ${reviewCount}件`);
    console.log(`  - 予約: ${bookingCount}件`);

    console.log('\n🔑 テストアカウント:');
    console.log('  - tamura@example.com / password123');
    console.log('  - kobayashi@example.com / password123');

  } catch (error) {
    console.error('❌ エラー:', error);
  }
}

addMockData().then(() => process.exit(0));
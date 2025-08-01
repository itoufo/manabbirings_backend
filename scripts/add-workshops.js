// 既存のユーザーにワークショップを追加するスクリプト
require('dotenv').config();
const { User, Workshop, WorkshopSchedule } = require('../models');
const { v4: uuidv4 } = require('uuid');

const workshops = [
  {
    title: '初心者向けヨガ教室',
    description: '体が硬い方でも安心！基本的なポーズから丁寧に指導します。',
    category: 'expression',
    price: 2500,
    capacity: 15,
    duration: 90,
    location: '東京都世田谷区',
    address: '東京都世田谷区三軒茶屋1-2-3',
    imageUrl: 'https://via.placeholder.com/600x400?text=Yoga+Class'
  },
  {
    title: '手作りパン教室',
    description: '本格的なフランスパンから始める、初心者歓迎のパン作り教室です。',
    category: 'cooking',
    price: 4000,
    capacity: 8,
    duration: 180,
    location: '東京都渋谷区',
    address: '東京都渋谷区道玄坂2-10-7',
    imageUrl: 'https://via.placeholder.com/600x400?text=Bread+Making'
  },
  {
    title: '陶芸体験 - お皿作り',
    description: '日常使いのお皿を作ります。初心者でも素敵な作品が作れます。',
    category: 'crafts',
    price: 3500,
    capacity: 10,
    duration: 120,
    location: '東京都練馬区',
    address: '東京都練馬区石神井町3-25-10',
    imageUrl: 'https://via.placeholder.com/600x400?text=Pottery'
  },
  {
    title: '親子で楽しむ絵画教室',
    description: '親子で一緒に楽しめる絵画教室。想像力を育みます。',
    category: 'kids',
    price: 3000,
    capacity: 20,
    duration: 90,
    location: '東京都杉並区',
    address: '東京都杉並区荻窪5-10-25',
    imageUrl: 'https://via.placeholder.com/600x400?text=Kids+Art'
  },
  {
    title: 'ビジネス英会話入門',
    description: 'ビジネスシーンで使える実践的な英会話を学びます。',
    category: 'business',
    price: 5000,
    capacity: 12,
    duration: 120,
    location: 'オンライン',
    address: 'Zoomにて開催',
    imageUrl: 'https://via.placeholder.com/600x400?text=Business+English',
    isOnline: true
  }
];

async function addWorkshops() {
  try {
    console.log('🎯 ワークショップを追加中...\n');

    // 主催者を取得
    const organizers = await User.findAll({
      where: { role: 'organizer' },
      limit: 5
    });

    if (organizers.length === 0) {
      console.error('❌ 主催者が見つかりません');
      return;
    }

    let addedCount = 0;

    for (let i = 0; i < workshops.length; i++) {
      const workshopData = workshops[i];
      const organizer = organizers[i % organizers.length];

      // デフォルトの日時を設定
      const startDate = new Date();
      startDate.setDate(startDate.getDate() + (i + 1) * 3);
      startDate.setHours(14, 0, 0, 0);
      
      const endDate = new Date(startDate);
      endDate.setMinutes(endDate.getMinutes() + workshopData.duration);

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

      // スケジュールを3つ作成
      for (let j = 0; j < 3; j++) {
        const scheduleDate = new Date();
        scheduleDate.setDate(scheduleDate.getDate() + (i + 1) * 3 + j * 7);
        scheduleDate.setHours(14, 0, 0, 0);
        
        const scheduleEndDate = new Date(scheduleDate);
        scheduleEndDate.setMinutes(scheduleEndDate.getMinutes() + workshopData.duration);

        await WorkshopSchedule.create({
          id: uuidv4(),
          workshopId: workshop.id,
          startDateTime: scheduleDate,
          endDateTime: scheduleEndDate,
          capacity: workshop.capacity,
          currentParticipants: 0
        });
      }

      console.log(`✅ ${workshopData.title} - 主催者: ${organizer.name}`);
      addedCount++;
    }

    console.log(`\n✨ ${addedCount}件のワークショップを追加しました！`);

  } catch (error) {
    console.error('❌ エラー:', error);
  }
}

addWorkshops().then(() => process.exit(0));
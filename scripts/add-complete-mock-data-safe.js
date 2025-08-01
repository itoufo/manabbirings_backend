// 既存のデータに加えて完全なモックデータを追加（エラーハンドリング付き）
require('dotenv').config();
const { 
  User, 
  Workshop, 
  WorkshopSchedule, 
  Booking, 
  Review, 
  Organization, 
  OrganizationMember,
  Notification 
} = require('../models');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

// 新しいユーザー（既存のメールと重複しないように）
const newUsers = [
  {
    name: '田村花子',
    email: 'tamura@example.com',
    password: 'password123',
    role: 'organizer',
    bio: 'フラワーアレンジメント教室を主催しています。季節の花を使った作品作りが得意です。',
    profileImage: 'https://via.placeholder.com/150?text=田村'
  },
  {
    name: '中村太一',
    email: 'nakamura@example.com',
    password: 'password123',
    role: 'organizer',
    bio: '写真撮影のワークショップを開催。初心者向けの構図講座が人気です。',
    profileImage: 'https://via.placeholder.com/150?text=中村'
  },
  {
    name: '小林美咲',
    email: 'kobayashi@example.com',
    password: 'password123',
    role: 'participant',
    bio: '手作りが大好きな主婦です。新しい趣味を探しています。',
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

// 新しいワークショップ
const newWorkshops = [
  {
    title: 'フラワーアレンジメント基礎講座',
    description: '季節の花を使って、基本的なアレンジメントを学びます。花の扱い方から丁寧に指導します。',
    category: 'crafts',
    price: 4500,
    capacity: 12,
    duration: 120,
    location: '東京都目黒区',
    address: '東京都目黒区自由が丘2-11-16',
    requirements: 'ハサミ、エプロン',
    targetAudience: '初心者歓迎',
    imageUrl: 'https://via.placeholder.com/600x400?text=Flower+Arrangement'
  },
  {
    title: '初心者のための写真撮影講座',
    description: 'カメラの基本操作から構図まで、写真撮影の基礎を学びます。スマホでの参加もOK！',
    category: 'art',
    price: 3000,
    capacity: 15,
    duration: 150,
    location: '東京都渋谷区',
    address: '東京都渋谷区恵比寿1-10-8',
    requirements: 'カメラまたはスマートフォン',
    targetAudience: 'カメラ初心者',
    imageUrl: 'https://via.placeholder.com/600x400?text=Photography'
  },
  {
    title: '親子でパン作り体験',
    description: '親子で楽しくパン作り！メロンパンとあんパンを作ります。',
    category: 'kids',
    price: 3500,
    capacity: 10,
    duration: 180,
    location: '東京都世田谷区',
    address: '東京都世田谷区用賀4-10-1',
    requirements: 'エプロン、手拭きタオル',
    targetAudience: '4歳以上の親子',
    imageUrl: 'https://via.placeholder.com/600x400?text=Kids+Baking'
  },
  {
    title: '和菓子作り体験 - 季節の上生菓子',
    description: '本格的な和菓子作りを体験。季節に合わせた美しい上生菓子を作ります。',
    category: 'cooking',
    price: 5000,
    capacity: 8,
    duration: 120,
    location: '東京都文京区',
    address: '東京都文京区本郷3-25-14',
    requirements: 'エプロン',
    targetAudience: '和菓子に興味がある方',
    imageUrl: 'https://via.placeholder.com/600x400?text=Japanese+Sweets'
  },
  {
    title: 'マインドフルネス瞑想入門',
    description: 'ストレス社会で心を整える瞑想法を学びます。初心者でも簡単に始められます。',
    category: 'expression',
    price: 2500,
    capacity: 20,
    duration: 90,
    location: 'オンライン',
    address: 'Zoomにて開催',
    requirements: '静かな環境',
    targetAudience: '瞑想初心者',
    imageUrl: 'https://via.placeholder.com/600x400?text=Meditation',
    isOnline: true
  },
  {
    title: 'エクセルVBA入門 - 業務自動化',
    description: 'ExcelのVBAを使った業務自動化の基礎を学びます。マクロ作成の第一歩。',
    category: 'business',
    price: 6000,
    capacity: 10,
    duration: 180,
    location: '東京都千代田区',
    address: '東京都千代田区丸の内1-9-2',
    requirements: 'ノートPC（Excel必須）',
    targetAudience: 'Excel中級者',
    imageUrl: 'https://via.placeholder.com/600x400?text=Excel+VBA'
  },
  {
    title: '天然石アクセサリー作り',
    description: '天然石を使ったオリジナルアクセサリーを作ります。ブレスレットとネックレスの2点制作。',
    category: 'crafts',
    price: 4000,
    capacity: 12,
    duration: 120,
    location: '東京都新宿区',
    address: '東京都新宿区西新宿2-8-1',
    requirements: '特になし',
    targetAudience: 'アクセサリー作り初心者',
    imageUrl: 'https://via.placeholder.com/600x400?text=Jewelry+Making'
  },
  {
    title: '書道入門 - 美しい文字を書こう',
    description: '基本的な筆の持ち方から始める書道教室。心を落ち着けて文字と向き合います。',
    category: 'art',
    price: 3000,
    capacity: 10,
    duration: 90,
    location: '東京都台東区',
    address: '東京都台東区浅草2-3-1',
    requirements: '汚れても良い服装',
    targetAudience: '書道初心者',
    imageUrl: 'https://via.placeholder.com/600x400?text=Calligraphy'
  }
];

// レビューコメントのテンプレート
const reviewTemplates = [
  '素晴らしい体験でした！先生の説明がとても分かりやすく、初心者でも楽しめました。',
  '期待以上の内容で大満足です。また参加したいと思います。',
  '丁寧な指導で安心して参加できました。作品も持ち帰れて嬉しいです。',
  '楽しい時間を過ごせました。他の友達にもおすすめしたいです。',
  'とても充実した内容でした。学んだことを家でも実践してみます。',
  '先生が親切で、質問にも丁寧に答えてくださいました。',
  '初めての体験でしたが、とても楽しかったです！',
  '参加者同士の交流もあり、新しい友達ができました。',
  '料金以上の価値がある内容だと思います。',
  '子供と一緒に参加しましたが、親子で楽しめました。'
];

async function addCompleteMockData() {
  try {
    console.log('🌱 完全なモックデータの投入を開始します...\n');

    // 1. 新しいユーザーを作成
    console.log('👥 新しいユーザーを作成中...');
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
          console.log(`  ⚠️  ${userData.email} は既に存在します`);
        } else {
          console.error(`  ❌ ${userData.email}: ${error.message}`);
        }
      }
    }

    // 2. 既存の主催者を取得
    const existingOrganizers = await User.findAll({
      where: { role: 'organizer' },
      attributes: ['id', 'name', 'email'],
      limit: 10
    });
    
    const allOrganizers = [...existingOrganizers, ...createdUsers.filter(u => u.role === 'organizer')];
    console.log(`\n📊 主催者数: ${allOrganizers.length}人`);

    // 3. ワークショップを作成
    console.log('\n🎯 ワークショップを作成中...');
    const createdWorkshops = [];
    
    for (let i = 0; i < newWorkshops.length; i++) {
      const workshopData = newWorkshops[i];
      const organizer = allOrganizers[i % allOrganizers.length];
      
      // デフォルトの日時を設定
      const defaultStartDate = new Date();
      defaultStartDate.setDate(defaultStartDate.getDate() + (i % 30) + 1);
      defaultStartDate.setHours(10 + (i % 4) * 2, 0, 0, 0);
      
      const defaultEndDate = new Date(defaultStartDate);
      defaultEndDate.setMinutes(defaultEndDate.getMinutes() + workshopData.duration);

      const workshop = await Workshop.create({
        ...workshopData,
        id: uuidv4(),
        organizerId: organizer.id,
        status: 'published',
        currentParticipants: Math.floor(Math.random() * workshopData.capacity * 0.7),
        startDatetime: defaultStartDate,
        endDatetime: defaultEndDate,
        isOnline: workshopData.isOnline || false
      });

      // スケジュールを作成（各ワークショップに3つ）
      const schedules = [];
      for (let j = 0; j < 3; j++) {
        const scheduleDate = new Date();
        scheduleDate.setDate(scheduleDate.getDate() + (i % 30) + 1 + (j * 7));
        scheduleDate.setHours(10 + (i % 4) * 2, 0, 0, 0);
        
        const scheduleEndDate = new Date(scheduleDate);
        scheduleEndDate.setMinutes(scheduleEndDate.getMinutes() + workshopData.duration);

        const schedule = await WorkshopSchedule.create({
          id: uuidv4(),
          workshopId: workshop.id,
          startDateTime: scheduleDate,
          endDateTime: scheduleEndDate,
          capacity: workshop.capacity,
          currentParticipants: j === 0 ? Math.floor(Math.random() * workshop.capacity * 0.7) : 0
        });
        schedules.push(schedule);
      }

      createdWorkshops.push({ workshop, schedules, organizer });
      console.log(`  ✅ ${workshopData.title} - 主催者: ${organizer.name}`);
    }

    // 4. 参加者を取得
    const allParticipants = await User.findAll({
      where: { role: 'participant' },
      attributes: ['id', 'name', 'email']
    });
    console.log(`\n📊 参加者数: ${allParticipants.length}人`);

    // 5. 過去のワークショップを作成（レビュー用）
    console.log('\n🕒 過去のワークショップとレビューを作成中...');
    let reviewCount = 0;
    
    for (let i = 0; i < Math.min(5, createdWorkshops.length); i++) {
      const { workshop, organizer } = createdWorkshops[i];
      
      // 過去の日付のスケジュールを作成
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - (7 + i * 2));
      pastDate.setHours(14, 0, 0, 0);
      
      const pastEndDate = new Date(pastDate);
      pastEndDate.setMinutes(pastEndDate.getMinutes() + workshop.duration);

      const pastSchedule = await WorkshopSchedule.create({
        id: uuidv4(),
        workshopId: workshop.id,
        startDateTime: pastDate,
        endDateTime: pastEndDate,
        capacity: workshop.capacity,
        currentParticipants: workshop.capacity
      });

      // 参加者の予約とレビューを作成
      const participantsForThisWorkshop = allParticipants.slice(0, Math.min(5, allParticipants.length));
      
      for (const participant of participantsForThisWorkshop) {
        try {
          // 予約を作成
          const booking = await Booking.create({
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

          // レビューを作成
          const rating = Math.floor(Math.random() * 2) + 4; // 4-5の評価
          const review = await Review.create({
            id: uuidv4(),
            workshopId: workshop.id,
            participantId: participant.id,
            rating: rating,
            comment: reviewTemplates[Math.floor(Math.random() * reviewTemplates.length)]
          });

          // 通知を作成（エラーを無視）
          try {
            await Notification.create({
              id: uuidv4(),
              userId: organizer.id,
              type: 'review_received',
              title: '新しいレビューが投稿されました',
              message: `${participant.name}さんが「${workshop.title}」に${rating}つ星のレビューを投稿しました。`,
              data: { workshopId: workshop.id, reviewId: review.id }
            });
          } catch (notifError) {
            console.log('  ℹ️  通知の作成をスキップ（テーブルが存在しない可能性）');
          }

          reviewCount++;
        } catch (error) {
          console.log(`  ⚠️  予約/レビューの作成でエラー: ${error.message}`);
        }
      }
    }

    // 6. 今後の予約を作成
    console.log('\n📅 今後の予約を作成中...');
    let futureBookingCount = 0;
    
    for (const participant of allParticipants) {
      // 各参加者は2-3個のワークショップを予約
      const numBookings = Math.floor(Math.random() * 2) + 2;
      const workshopsToBook = [...createdWorkshops]
        .sort(() => 0.5 - Math.random())
        .slice(0, Math.min(numBookings, createdWorkshops.length));

      for (const { workshop, schedules } of workshopsToBook) {
        const futureSchedule = schedules.find(s => new Date(s.startDateTime) > new Date());
        if (!futureSchedule) continue;

        try {
          const booking = await Booking.create({
            id: uuidv4(),
            workshopId: workshop.id,
            scheduleId: futureSchedule.id,
            userId: participant.id,
            participantId: participant.id,
            status: 'confirmed',
            paymentStatus: 'completed',
            paymentMethod: ['credit_card', 'bank_transfer', 'cash'][Math.floor(Math.random() * 3)],
            totalAmount: workshop.price,
            participantCount: 1
          });

          // 予約確認通知（エラーを無視）
          try {
            await Notification.create({
              id: uuidv4(),
              userId: participant.id,
              type: 'booking_confirmed',
              title: '予約が確定しました',
              message: `「${workshop.title}」の予約が確定しました。開催日: ${new Date(futureSchedule.startDateTime).toLocaleDateString('ja-JP')}`,
              data: { workshopId: workshop.id, bookingId: booking.id }
            });
          } catch (notifError) {
            // 通知エラーは無視
          }

          futureBookingCount++;
        } catch (error) {
          // 重複予約の場合はスキップ
          if (error.name !== 'SequelizeUniqueConstraintError') {
            console.log(`  ⚠️  予約作成エラー: ${error.message}`);
          }
        }
      }
    }

    console.log('\n✨ モックデータの投入が完了しました！');
    console.log('\n📊 作成されたデータ:');
    console.log(`  - 新規ユーザー: ${createdUsers.length}人`);
    console.log(`  - ワークショップ: ${createdWorkshops.length}件`);
    console.log(`  - レビュー: ${reviewCount}件`);
    console.log(`  - 今後の予約: ${futureBookingCount}件`);

    console.log('\n🔑 テスト用アカウント:');
    console.log('  新規主催者:');
    console.log('    - tamura@example.com / password123');
    console.log('    - nakamura@example.com / password123');
    console.log('  新規参加者:');
    console.log('    - kobayashi@example.com / password123');
    console.log('    - watanabe@example.com / password123');
    console.log('    - ito@example.com / password123');

  } catch (error) {
    console.error('❌ エラーが発生しました:', error);
  }
}

// スクリプトを実行
addCompleteMockData().then(() => {
  process.exit(0);
});
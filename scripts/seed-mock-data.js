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

const mockData = {
  // ユーザーデータ
  users: [
    {
      id: uuidv4(),
      name: '山田太郎',
      email: 'yamada@example.com',
      password: 'password123',
      role: 'organizer',
      bio: '料理教室を10年間運営しています。季節の食材を活かした家庭料理が得意です。',
      profileImageUrl: 'https://via.placeholder.com/150?text=山田'
    },
    {
      id: uuidv4(),
      name: '佐藤花子',
      email: 'sato@example.com',
      password: 'password123',
      role: 'organizer',
      bio: 'ヨガインストラクター歴5年。心と体のバランスを整えるレッスンを提供しています。',
      profileImageUrl: 'https://via.placeholder.com/150?text=佐藤'
    },
    {
      id: uuidv4(),
      name: '鈴木一郎',
      email: 'suzuki@example.com',
      password: 'password123',
      role: 'participant',
      bio: '趣味でワークショップに参加しています。新しいことを学ぶのが好きです。',
      profileImageUrl: 'https://via.placeholder.com/150?text=鈴木'
    },
    {
      id: uuidv4(),
      name: '田中美香',
      email: 'tanaka@example.com',
      password: 'password123',
      role: 'participant',
      bio: 'アート作品作りが趣味です。週末はワークショップで新しい技術を学んでいます。',
      profileImageUrl: 'https://via.placeholder.com/150?text=田中'
    },
    {
      id: uuidv4(),
      name: '高橋健太',
      email: 'takahashi@example.com',
      password: 'password123',
      role: 'organizer',
      bio: 'プロの陶芸家として活動しています。初心者向けの陶芸教室を開催中。',
      profileImageUrl: 'https://via.placeholder.com/150?text=高橋'
    }
  ],

  // 組織データ
  organizations: [
    {
      id: uuidv4(),
      name: '料理教室やまだ',
      description: '季節の食材を使った家庭料理を学べる料理教室です。初心者から上級者まで幅広く対応しています。',
      imageUrl: 'https://via.placeholder.com/400x300?text=料理教室',
      website: 'https://cooking-yamada.example.com',
      contactEmail: 'info@cooking-yamada.example.com'
    },
    {
      id: uuidv4(),
      name: 'ヨガスタジオSATO',
      description: '心と体のバランスを整えるヨガスタジオ。朝ヨガから夜ヨガまで、様々なクラスをご用意しています。',
      imageUrl: 'https://via.placeholder.com/400x300?text=ヨガスタジオ',
      website: 'https://yoga-sato.example.com',
      contactEmail: 'info@yoga-sato.example.com'
    },
    {
      id: uuidv4(),
      name: 'たかはし陶芸工房',
      description: '伝統的な技法と現代的なデザインを融合させた陶芸教室。土に触れる楽しさを体験できます。',
      imageUrl: 'https://via.placeholder.com/400x300?text=陶芸工房',
      website: 'https://pottery-takahashi.example.com',
      contactEmail: 'info@pottery-takahashi.example.com'
    }
  ],

  // ワークショップデータ
  workshops: [
    {
      title: '季節の野菜で作る和食料理教室',
      description: '旬の野菜を使った基本的な和食の作り方を学びます。だしの取り方から丁寧に指導します。',
      category: 'cooking',
      price: 3500,
      capacity: 12,
      currentParticipants: 8,
      duration: 180,
      location: '東京都渋谷区',
      address: '東京都渋谷区道玄坂1-2-3 料理スタジオ',
      requirements: 'エプロン、筆記用具をご持参ください',
      targetAudience: '料理初心者から中級者まで',
      imageUrl: 'https://via.placeholder.com/600x400?text=和食料理',
      isOnline: false
    },
    {
      title: '朝ヨガ - 1日を気持ちよくスタート',
      description: '朝の新鮮な空気の中で行うヨガレッスン。初心者でも参加できる優しいプログラムです。',
      category: 'expression',
      price: 2000,
      capacity: 20,
      currentParticipants: 15,
      duration: 60,
      location: '東京都世田谷区',
      address: '東京都世田谷区三軒茶屋2-15-8 ヨガスタジオ',
      requirements: 'ヨガマット（レンタル可）、動きやすい服装',
      targetAudience: '全年齢対象',
      imageUrl: 'https://via.placeholder.com/600x400?text=朝ヨガ',
      isOnline: false
    },
    {
      title: '初心者向け陶芸体験 - マグカップ作り',
      description: '電動ろくろを使って、オリジナルのマグカップを作ります。焼成後、約2週間でお渡しします。',
      category: 'crafts',
      price: 4500,
      capacity: 8,
      currentParticipants: 6,
      duration: 120,
      location: '東京都練馬区',
      address: '東京都練馬区石神井町3-25-10 陶芸工房',
      requirements: '汚れても良い服装、タオル',
      targetAudience: '陶芸初心者',
      imageUrl: 'https://via.placeholder.com/600x400?text=陶芸体験',
      isOnline: false
    },
    {
      title: 'イタリアン基礎 - 手打ちパスタ作り',
      description: '本格的な手打ちパスタの作り方を学びます。生地作りから茹で方まで、プロのテクニックを伝授。',
      category: 'cooking',
      price: 4000,
      capacity: 10,
      currentParticipants: 7,
      duration: 150,
      location: '東京都渋谷区',
      address: '東京都渋谷区道玄坂1-2-3 料理スタジオ',
      requirements: 'エプロン、筆記用具',
      targetAudience: '料理経験者',
      imageUrl: 'https://via.placeholder.com/600x400?text=パスタ作り',
      isOnline: false
    },
    {
      title: '夜のリラックスヨガ',
      description: '1日の疲れを癒やすリラックスヨガ。ゆったりとした動きで心身をリセットします。',
      category: 'expression',
      price: 2500,
      capacity: 15,
      currentParticipants: 12,
      duration: 75,
      location: '東京都世田谷区',
      address: '東京都世田谷区三軒茶屋2-15-8 ヨガスタジオ',
      requirements: 'ヨガマット、ブランケット',
      targetAudience: '初心者〜中級者',
      imageUrl: 'https://via.placeholder.com/600x400?text=リラックスヨガ',
      isOnline: true
    },
    {
      title: '子供向け陶芸教室 - 動物の置物作り',
      description: '粘土で好きな動物の置物を作ります。想像力を育む楽しいワークショップです。',
      category: 'kids',
      price: 3000,
      capacity: 12,
      currentParticipants: 10,
      duration: 90,
      location: '東京都練馬区',
      address: '東京都練馬区石神井町3-25-10 陶芸工房',
      requirements: '汚れても良い服装、飲み物',
      targetAudience: '5歳〜12歳',
      imageUrl: 'https://via.placeholder.com/600x400?text=子供陶芸',
      isOnline: false
    },
    {
      title: '薬膳料理入門 - 体に優しい中華料理',
      description: '薬膳の基本を学びながら、体に優しい中華料理を作ります。健康的な食生活のヒントが満載。',
      category: 'cooking',
      price: 5000,
      capacity: 8,
      currentParticipants: 5,
      duration: 180,
      location: '東京都渋谷区',
      address: '東京都渋谷区道玄坂1-2-3 料理スタジオ',
      requirements: 'エプロン、筆記用具',
      targetAudience: '健康志向の方',
      imageUrl: 'https://via.placeholder.com/600x400?text=薬膳料理',
      isOnline: false
    },
    {
      title: 'ビジネスパーソンのための瞑想入門',
      description: 'ストレス解消と集中力向上のための瞑想テクニックを学びます。忙しい日常に取り入れやすい方法を紹介。',
      category: 'business',
      price: 3000,
      capacity: 25,
      currentParticipants: 18,
      duration: 90,
      location: 'オンライン',
      address: 'Zoomにて開催',
      requirements: '静かな環境、椅子または座布団',
      targetAudience: 'ビジネスパーソン',
      imageUrl: 'https://via.placeholder.com/600x400?text=瞑想入門',
      isOnline: true
    }
  ]
};

async function seedMockData() {
  try {
    console.log('🌱 モックデータの投入を開始します...\n');

    // 1. ユーザーを作成
    console.log('👥 ユーザーを作成中...');
    const createdUsers = [];
    for (const userData of mockData.users) {
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      const user = await User.create({
        ...userData,
        password: hashedPassword,
        isActive: true
      });
      createdUsers.push(user);
      console.log(`  ✅ ${userData.name} (${userData.email})`);
    }

    // 2. 組織を作成
    console.log('\n🏢 組織を作成中...');
    const createdOrgs = [];
    for (let i = 0; i < mockData.organizations.length; i++) {
      const orgData = mockData.organizations[i];
      const owner = createdUsers.find(u => u.role === 'organizer');
      
      const org = await Organization.create({
        ...orgData,
        createdBy: owner.id,
        isActive: true
      });

      // 組織メンバーを追加
      await OrganizationMember.create({
        organizationId: org.id,
        userId: owner.id,
        role: 'owner',
        status: 'active'
      });

      createdOrgs.push(org);
      console.log(`  ✅ ${orgData.name}`);
    }

    // 3. ワークショップを作成
    console.log('\n🎯 ワークショップを作成中...');
    const createdWorkshops = [];
    const organizers = createdUsers.filter(u => u.role === 'organizer');
    
    for (let i = 0; i < mockData.workshops.length; i++) {
      const workshopData = mockData.workshops[i];
      const organizer = organizers[i % organizers.length];
      const organization = createdOrgs[i % createdOrgs.length];
      
      // デフォルトの日時を設定（最初のスケジュールの日時を使用）
      const defaultStartDate = new Date();
      defaultStartDate.setDate(defaultStartDate.getDate() + 7);
      defaultStartDate.setHours(10, 0, 0, 0);
      
      const defaultEndDate = new Date(defaultStartDate);
      defaultEndDate.setMinutes(defaultEndDate.getMinutes() + workshopData.duration);

      const workshop = await Workshop.create({
        ...workshopData,
        id: uuidv4(),
        organizerId: organizer.id,
        organizationId: Math.random() > 0.5 ? organization.id : null,
        status: 'published',
        startDatetime: defaultStartDate,
        endDatetime: defaultEndDate
      });

      // スケジュールを作成（今後1ヶ月の間にランダムに3つ）
      const schedules = [];
      for (let j = 0; j < 3; j++) {
        const daysFromNow = Math.floor(Math.random() * 30) + 1;
        const startDate = new Date();
        startDate.setDate(startDate.getDate() + daysFromNow);
        startDate.setHours(10 + (j * 3), 0, 0, 0);
        
        const endDate = new Date(startDate);
        endDate.setMinutes(endDate.getMinutes() + workshopData.duration);

        const schedule = await WorkshopSchedule.create({
          id: uuidv4(),
          workshopId: workshop.id,
          startDateTime: startDate,
          endDateTime: endDate,
          capacity: workshop.capacity,
          currentParticipants: Math.floor(Math.random() * workshop.capacity * 0.7)
        });
        schedules.push(schedule);
      }

      createdWorkshops.push({ workshop, schedules });
      console.log(`  ✅ ${workshopData.title}`);
    }

    // 4. 予約を作成
    console.log('\n📅 予約を作成中...');
    const participants = createdUsers.filter(u => u.role === 'participant');
    let bookingCount = 0;

    for (const participant of participants) {
      // 各参加者は2-4個のワークショップを予約
      const numBookings = Math.floor(Math.random() * 3) + 2;
      const workshopsToBook = [...createdWorkshops].sort(() => 0.5 - Math.random()).slice(0, numBookings);

      for (const { workshop, schedules } of workshopsToBook) {
        const schedule = schedules[0]; // 最初のスケジュールを予約
        
        const booking = await Booking.create({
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

        // 通知を作成
        await Notification.create({
          userId: participant.id,
          type: 'booking_confirmed',
          title: '予約が確定しました',
          message: `「${workshop.title}」の予約が確定しました。`,
          data: { workshopId: workshop.id, bookingId: booking.id }
        });

        bookingCount++;
      }
    }
    console.log(`  ✅ ${bookingCount}件の予約を作成`);

    // 5. レビューを作成（過去の日付のワークショップに対して）
    console.log('\n⭐ レビューを作成中...');
    let reviewCount = 0;
    
    // 過去の日付のスケジュールを作成
    for (const { workshop, schedules } of createdWorkshops.slice(0, 4)) {
      const pastSchedule = await WorkshopSchedule.create({
        id: uuidv4(),
        workshopId: workshop.id,
        startDateTime: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 1週間前
        endDateTime: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000 + workshop.duration * 60 * 1000),
        capacity: workshop.capacity,
        currentParticipants: workshop.capacity
      });

      // 参加者の予約とレビューを作成
      for (const participant of participants) {
        // 予約を作成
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

        // レビューを作成
        const reviewComments = [
          'とても楽しく学べました！また参加したいです。',
          '先生の説明がわかりやすく、初心者でも安心して参加できました。',
          '素晴らしい体験でした。他の友達にもおすすめしたいです。',
          '期待以上の内容で大満足です。ありがとうございました。',
          '楽しかったです！次回も楽しみにしています。'
        ];

        await Review.create({
          id: uuidv4(),
          workshopId: workshop.id,
          participantId: participant.id,
          rating: Math.floor(Math.random() * 2) + 4, // 4-5の評価
          comment: reviewComments[Math.floor(Math.random() * reviewComments.length)]
        });

        reviewCount++;
      }
    }
    console.log(`  ✅ ${reviewCount}件のレビューを作成`);

    // 6. 主催者への通知
    console.log('\n🔔 主催者への通知を作成中...');
    for (const organizer of organizers) {
      const workshops = createdWorkshops.filter(w => w.workshop.organizerId === organizer.id);
      for (const { workshop } of workshops) {
        const reviews = await Review.findAll({ where: { workshop_id: workshop.id } });
        if (reviews.length > 0) {
          await Notification.create({
            userId: organizer.id,
            type: 'review_received',
            title: '新しいレビューが投稿されました',
            message: `「${workshop.title}」に新しいレビューが投稿されました。`,
            data: { workshopId: workshop.id }
          });
        }
      }
    }

    console.log('\n✨ モックデータの投入が完了しました！');
    console.log('\n📊 作成されたデータ:');
    console.log(`  - ユーザー: ${createdUsers.length}人`);
    console.log(`  - 組織: ${createdOrgs.length}件`);
    console.log(`  - ワークショップ: ${createdWorkshops.length}件`);
    console.log(`  - 予約: ${bookingCount}件`);
    console.log(`  - レビュー: ${reviewCount}件`);

    console.log('\n🔑 テスト用アカウント:');
    console.log('  主催者:');
    console.log('    - yamada@example.com / password123');
    console.log('    - sato@example.com / password123');
    console.log('  参加者:');
    console.log('    - suzuki@example.com / password123');
    console.log('    - tanaka@example.com / password123');

  } catch (error) {
    console.error('❌ エラーが発生しました:', error);
    process.exit(1);
  }
}

// スクリプトを実行
seedMockData().then(() => {
  process.exit(0);
});
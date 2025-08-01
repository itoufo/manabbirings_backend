require('dotenv').config();
const { User, Workshop } = require('../models');
const { sequelize } = require('../config/database');
const bcrypt = require('bcryptjs');

async function seed() {
  try {
    console.log('Starting database seeding...');

    // Create sample users
    const participant = await User.create({
      email: 'participant@example.com',
      password: 'password123',
      name: '参加者太郎',
      role: 'participant',
    });

    const organizer = await User.create({
      email: 'organizer@example.com',
      password: 'password123',
      name: '主催者花子',
      role: 'organizer',
      bio: 'ワークショップを通じて、みなさんと楽しい時間を共有したいです！',
    });

    // Create sample workshops
    const workshops = await Workshop.bulkCreate([
      {
        organizerId: organizer.id,
        title: '初心者向け陶芸体験ワークショップ',
        description: '土に触れ、自分だけのオリジナル作品を作ってみませんか？\n\n初心者の方でも安心して参加できるよう、基礎から丁寧に指導します。',
        category: 'crafts',
        price: 3500,
        capacity: 10,
        currentParticipants: 3,
        location: '東京都渋谷区',
        address: '東京都渋谷区神宮前1-2-3 クラフトスタジオ',
        startDatetime: new Date('2024-02-15 10:00:00'),
        endDatetime: new Date('2024-02-15 12:00:00'),
        status: 'published',
      },
      {
        organizerId: organizer.id,
        title: '親子で楽しむパン作り教室',
        description: '親子で一緒にパンを作る楽しさを体験しましょう！\n\n小さなお子様でも参加できる簡単なレシピで、美味しいパンを作ります。',
        category: 'cooking',
        price: 4000,
        capacity: 8,
        currentParticipants: 5,
        location: '東京都世田谷区',
        address: '東京都世田谷区三軒茶屋2-3-4 キッチンスタジオ',
        startDatetime: new Date('2024-02-20 14:00:00'),
        endDatetime: new Date('2024-02-20 16:30:00'),
        status: 'published',
      },
      {
        organizerId: organizer.id,
        title: '水彩画で描く風景画入門',
        description: '水彩画の基本技法を学びながら、美しい風景画を描いてみましょう。\n\n画材はすべてこちらでご用意します。',
        category: 'art',
        price: 2800,
        capacity: 12,
        currentParticipants: 7,
        location: '東京都新宿区',
        address: '東京都新宿区西新宿3-4-5 アートスペース新宿',
        startDatetime: new Date('2024-02-25 13:00:00'),
        endDatetime: new Date('2024-02-25 15:00:00'),
        status: 'published',
      },
    ]);

    console.log('Database seeding completed!');
    console.log(`Created ${workshops.length} workshops`);
    console.log('\nTest accounts:');
    console.log('Participant: participant@example.com / password123');
    console.log('Organizer: organizer@example.com / password123');
    
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
}

seed();
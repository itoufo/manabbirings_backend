const express = require('express');
const cors = require('cors');
require('dotenv').config();

const sequelize = require('./config/database');
const { connectDB } = require('./config/database');
require('./models');
const { initializeSettings } = require('./controllers/systemSettingController');
const authRoutes = require('./routes/authRoutes');
const workshopRoutes = require('./routes/workshopRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const adminRoutes = require('./routes/adminRoutes');
const organizerApplicationRoutes = require('./routes/organizerApplicationRoutes');
const userRoutes = require('./routes/userRoutes');
const workshopScheduleRoutes = require('./routes/workshopScheduleRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const publicRoutes = require('./routes/publicRoutes');
const organizationRoutes = require('./routes/organizationRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const lineAuthRoutes = require('./routes/lineAuthRoutes');

const app = express();
const PORT = process.env.PORT || 3001;

connectDB().then(() => {
  initializeSettings();
});

// CORS設定
const corsOptions = {
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
};
app.use(cors(corsOptions));
app.use(express.json({ limit: '10mb' })); // リクエストサイズ制限を増加
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// タイムアウトミドルウェア
app.use((req, res, next) => {
  res.setTimeout(30000, () => {
    console.error('Request timeout:', req.url);
    res.status(408).json({ message: 'Request timeout' });
  });
  next();
});

app.get('/', (req, res) => {
  res.json({ message: 'Welcome to ManabiLink API' });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// データベース接続テスト
app.get('/api/db-test', async (req, res) => {
  try {
    const startTime = Date.now();
    await sequelize.authenticate();
    const duration = Date.now() - startTime;
    
    const poolStatus = sequelize.connectionManager.pool;
    res.json({ 
      status: 'connected',
      duration: `${duration}ms`,
      pool: {
        size: poolStatus.size,
        available: poolStatus.available,
        using: poolStatus.using,
        waiting: poolStatus.waiting
      }
    });
  } catch (error) {
    res.status(500).json({ 
      status: 'error',
      error: error.message 
    });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/workshops', workshopRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/organizer-applications', organizerApplicationRoutes);
app.use('/api/users', userRoutes);
app.use('/api', workshopScheduleRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/organizations', organizationRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/line', lineAuthRoutes);

app.use((err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode);
  res.json({
    message: err.message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
});

app.listen(PORT, () => {
  console.log('\n🚀 ManabiLink Backend Server Started!\n');
  console.log(`📡 API Server: \x1b[36mhttp://localhost:${PORT}\x1b[0m`);
  console.log(`📋 API Health: \x1b[36mhttp://localhost:${PORT}/api/health\x1b[0m`);
  console.log(`🌐 Frontend:   \x1b[36mhttp://localhost:3000\x1b[0m\n`);
  console.log('Available API Endpoints:');
  console.log('  Authentication:');
  console.log(`    POST \x1b[33mhttp://localhost:${PORT}/api/auth/register\x1b[0m`);
  console.log(`    POST \x1b[33mhttp://localhost:${PORT}/api/auth/login\x1b[0m`);
  console.log('  Workshops:');
  console.log(`    GET  \x1b[33mhttp://localhost:${PORT}/api/workshops\x1b[0m`);
  console.log('  Admin:');
  console.log(`    POST \x1b[33mhttp://localhost:${PORT}/api/admin/login\x1b[0m`);
  console.log(`    GET  \x1b[33mhttp://localhost:${PORT}/api/admin/dashboard/stats\x1b[0m`);
  console.log('\n💡 Tip: Command/Ctrl + Click on URLs to open in browser\n');
});
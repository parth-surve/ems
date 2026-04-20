const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const taskRoutes = require('./routes/task.routes');
const attendanceRoutes = require('./routes/attendance.routes');
const leaveRoutes = require('./routes/leave.routes');
const feedbackRoutes = require('./routes/feedback.routes');
const performanceRoutes = require('./routes/performance.routes');
const extensionRoutes = require('./routes/extension.routes');

const app = express();

// Security Middleware
app.use(helmet());
app.use(cookieParser());

// Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: { success: false, message: 'Too many requests, please try again later.' },
});
app.use('/api/', limiter);

// CORS
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));

// Body Parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Logger
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/leaves', leaveRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/performance', performanceRoutes);
app.use('/api/extensions', extensionRoutes);

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'EMS API is running', timestamp: new Date() });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// MongoDB Connection
const startServer = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB connected successfully');
  } catch (err) {
    if (err.message.includes('ECONNREFUSED')) {
      console.log('⚠️ Local MongoDB not found, falling back to In-Memory Database for testing...');
      try {
        const { MongoMemoryServer } = require('mongodb-memory-server');
        const mongoServer = await MongoMemoryServer.create();
        const mongoUri = mongoServer.getUri();
        await mongoose.connect(mongoUri);
        console.log('✅ In-Memory MongoDB connected successfully at ' + mongoUri);
        
        // Seed the in-memory database automatically
        const seedFunc = require('./utils/seedFunc');
        console.log('🌱 Trigerring in-memory seeder...');
        await seedFunc();
      } catch (memErr) {
        console.error('❌ In-Memory DB failed:', memErr.message);
        process.exit(1);
      }
    } else {
      console.error('❌ MongoDB connection error:', err.message);
      process.exit(1);
    }
  }

  app.listen(process.env.PORT || 5000, () => {
    console.log(`🚀 EMS Server running on port ${process.env.PORT || 5000}`);
  });
};

startServer();

module.exports = app;

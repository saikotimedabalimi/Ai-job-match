require('dotenv').config();
const http = require('http');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const path = require('path');
const mongoose = require('mongoose');
const { Server } = require('socket.io');

const { connectDB } = require('./config/db');
const { validateEnv } = require('./config/validateEnv');
const errorHandler = require('./middleware/error');
const { apiLimiter } = require('./middleware/rateLimiter');

// Validate critical security environment variables on boot
validateEnv();

// Import Route Handlers
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const resumeRoutes = require('./routes/resumeRoutes');
const jobRoutes = require('./routes/jobRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const careerAdvisorRoutes = require('./routes/careerAdvisorRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
const server = http.createServer(app);

// Trust first proxy hop (required on Render, Vercel, and Docker Nginx for rate limiting & HTTPS cookies)
app.set('trust proxy', 1);

const PORT = process.env.PORT || 5000;

const parseAllowedOrigins = () => {
  const defaults = [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'http://localhost',
  ];
  const envOrigins = [process.env.CLIENT_URL, process.env.CORS_ORIGINS]
    .filter(Boolean)
    .flatMap((val) => val.split(','))
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  return new Set([...defaults, ...envOrigins]);
};

const allowedOrigins = parseAllowedOrigins();

const corsOriginCheck = (origin, callback) => {
  // Allow non-browser clients (health checks, curl, mobile/server calls)
  if (!origin) return callback(null, true);

  const normalized = origin.replace(/\/+$/, '');
  if (allowedOrigins.has(normalized)) {
    return callback(null, true);
  }

  if (process.env.ALLOW_VERCEL_PREVIEWS === 'true' && /^https:\/\/[a-zA-Z0-9-]+\.vercel\.app$/.test(normalized)) {
    return callback(null, true);
  }

  return callback(new Error(`CORS policy blocked origin: ${origin}`));
};

const corsOptions = {
  origin: corsOriginCheck,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Refresh-Token'],
};

// Setup Socket.IO with synchronized CORS allowlist
const io = new Server(server, {
  cors: {
    origin: corsOriginCheck,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  },
});

// Attach io instance to express app for access in controllers
app.set('io', io);

// Socket.IO Connection and Room Management
io.on('connection', (socket) => {
  console.log(`[Socket.IO] Client connected: ${socket.id}`);

  // User joins their private notification room
  socket.on('join_user_room', (userId) => {
    if (userId) {
      socket.join(userId.toString());
      console.log(`[Socket.IO] User ${userId} joined private room.`);
    }
  });

  socket.on('disconnect', () => {
    console.log(`[Socket.IO] Client disconnected: ${socket.id}`);
  });
});

// Security Middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

// CORS Middleware
app.use(cors(corsOptions));

// Request Parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser(process.env.COOKIE_SECRET || 'jobmatch_cookie_secret_key_2026'));

// Static uploads directory for resume preview
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// General API Rate Limiter
app.use('/api', apiLimiter);

// Health check endpoint (used by Render & Docker HEALTHCHECK)
app.get('/api/health', (req, res) => {
  const readyStateMap = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  const dbState = mongoose.connection.readyState;

  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'JobMatch AI Backend Engine',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    uptimeSeconds: Math.round(process.uptime()),
    database: {
      readyState: dbState,
      status: readyStateMap[dbState] || 'unknown',
    },
  });
});

// Mount API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/career-advisor', careerAdvisorRoutes);
app.use('/api/admin', adminRoutes);

// 404 Handler for undefined API routes
app.all('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `API endpoint ${req.originalUrl} not found.`,
  });
});

// Centralized Error Handling Middleware
app.use(errorHandler);

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.log(`[Server] Notice: Port ${PORT} is already bound, reusing active listener.`);
  } else {
    console.error('[Server Socket Error]:', err);
  }
});

// Start Server and Database Connection
const startServer = async () => {
  try {
    await connectDB();

    // Auto-seed demo records if database is empty
    const User = require('./models/User');
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log('[Server] Database is empty. Running initial auto-seed...');
      const { autoSeed } = require('./seeders/seed');
      await autoSeed();
    }

    if (!server.listening) {
      server.listen(PORT, '0.0.0.0', () => {
        console.log(`====================================================`);
        console.log(`🚀 JobMatch AI Server running in ${process.env.NODE_ENV || 'development'} mode`);
        console.log(`📡 REST API endpoint: http://localhost:${PORT}/api`);
        console.log(`⚡ Real-time Socket.IO enabled on port: ${PORT}`);
        console.log(`====================================================`);
      });
    }
  } catch (error) {
    console.error('Fatal error starting server:', error);
    process.exit(1);
  }
};

startServer();

module.exports = { app, server };

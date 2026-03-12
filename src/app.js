require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connectDB } = require('./config/database');

// Import models to register associations
require('./models');

// Import routes
const authRoutes = require('./routes/auth');
const projectRoutes = require('./routes/projects');
const dprRoutes = require('./routes/dpr');

// Import middleware
const { errorHandler, notFound } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

// ─── Global Middleware ────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logger (development)
if (process.env.NODE_ENV === 'development') {
  app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
  });
}

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: '🏗️  Construction Management API is running',
    version: '1.0.0',
    endpoints: {
      auth: '/auth',
      projects: '/projects',
      dpr: '/projects/:id/dpr',
    },
    docs: 'See README.md for full API documentation',
  });
});

app.get('/health', (req, res) => {
  res.json({
    success: true,
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: `${Math.floor(process.uptime())}s`,
  });
});

// ─── API Routes ───────────────────────────────────────────────────────────────
app.use('/auth', authRoutes);
app.use('/projects', projectRoutes);
app.use('/projects/:id/dpr', dprRoutes);

// ─── Error Handling ───────────────────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ─── Start Server ─────────────────────────────────────────────────────────────
const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`\n🚀 Server running on http://localhost:${PORT}`);
    console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🗄️  Database: ${process.env.DB_NAME}@${process.env.DB_HOST}`);
    console.log(`\nAvailable endpoints:`);
    console.log(`  POST   /auth/register`);
    console.log(`  POST   /auth/login`);
    console.log(`  GET    /auth/me`);
    console.log(`  POST   /projects`);
    console.log(`  GET    /projects`);
    console.log(`  GET    /projects/:id`);
    console.log(`  PUT    /projects/:id`);
    console.log(`  DELETE /projects/:id`);
    console.log(`  POST   /projects/:id/dpr`);
    console.log(`  GET    /projects/:id/dpr`);
    console.log(`  GET    /projects/:id/dpr/:dprId`);
    console.log(`  PUT    /projects/:id/dpr/:dprId`);
    console.log(`  DELETE /projects/:id/dpr/:dprId\n`);
  });
};

startServer();

module.exports = app;

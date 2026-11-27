const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const { testConnection, ensureAuthRoles } = require('./config/db');
const authRoutes = require('./routes/auth');
const postsRoutes = require('./routes/posts');
const pagesRoutes = require('./routes/pages');
const uploadRoutes = require('./routes/upload');
const cvUploadRoutes = require('./routes/cvUpload');
const researchersRoutes = require('./routes/researchers');
const teamRoutes = require('./routes/team');
const contactRoutes = require('./routes/contact');
const activitiesRoutes = require('./routes/activities');

const PORT = process.env.PORT || 5000;
const uploadsDir = path.resolve(__dirname, process.env.UPLOAD_PATH || 'uploads');
let startupPromise;

function ensureUploadsDir() {
  try {
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    return true;
  } catch (error) {
    console.warn('Uploads directory unavailable in this environment:', error.message);
    return false;
  }
}

function mountApiRoute(app, routePath, handler) {
  app.use(routePath, handler);
  app.use(`/api${routePath}`, handler);
}

function createApp() {
  const app = express();
  const hasUploadsDir = ensureUploadsDir();

  app.use(cors({
    origin: process.env.FRONTEND_URL || '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }));

  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ extended: true, limit: '50mb' }));

  if (hasUploadsDir) {
    app.use('/uploads', express.static(uploadsDir));
  }

  mountApiRoute(app, '/auth', authRoutes);
  mountApiRoute(app, '/posts', postsRoutes);
  mountApiRoute(app, '/pages', pagesRoutes);
  mountApiRoute(app, '/upload', uploadRoutes);
  mountApiRoute(app, '/cv-upload', cvUploadRoutes);
  mountApiRoute(app, '/researchers', researchersRoutes);
  mountApiRoute(app, '/team', teamRoutes);
  mountApiRoute(app, '/contact', contactRoutes);
  mountApiRoute(app, '/activities', activitiesRoutes);

  const healthHandler = (req, res) => {
    res.json({ success: true, message: 'CoReCe API is running.', timestamp: new Date().toISOString() });
  };

  app.get('/health', healthHandler);
  app.get('/api/health', healthHandler);

  app.use((req, res) => {
    res.status(404).json({ success: false, message: 'Endpoint not found.' });
  });

  app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    if (err.message && err.message.includes('Only image files')) {
      return res.status(400).json({ success: false, message: err.message });
    }
    res.status(500).json({ success: false, message: 'Internal server error.' });
  });

  return app;
}

const app = createApp();

async function initializeApp() {
  if (!startupPromise) {
    startupPromise = (async () => {
      await testConnection();
      await ensureAuthRoles();
    })();
  }

  return startupPromise;
}

async function start() {
  await initializeApp();
  return new Promise((resolve) => {
    const server = app.listen(PORT, () => {
      console.log(` CoReCe API running at http://localhost:${PORT}`);
      console.log(` Uploads served at http://localhost:${PORT}/uploads`);
      resolve(server);
    });
  });
}

if (require.main === module) {
  start().catch((error) => {
    console.error('Failed to start CoReCe API:', error);
    process.exit(1);
  });
}

app.app = app;
app.start = start;
app.initializeApp = initializeApp;

module.exports = app;

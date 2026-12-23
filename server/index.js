const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');

dotenv.config();

const { query } = require('./db/pool');
const { initDb } = require('./db/initDb');
const authRoutes = require('./routes/authRoutes');
const sightingRoutes = require('./routes/sightingRoutes');
const userRoutes = require('./routes/userRoutes');
const riskZoneRoutes = require('./routes/riskZoneRoutes');
const chatRoutes = require('./routes/chatRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Allowed origins: Vercel deployment + local Vite dev + optional FRONTEND_URL env var
// (wildroute.app custom domain intentionally removed ahead of Jan 27, 2027 expiry)
const allowedOrigins = [
  'https://wildroute-pwa.vercel.app',
  'https://wildroute-pwa-raveen-abeydeeras-projects.vercel.app',
  'http://localhost:5173',
  'http://localhost:4173',
  'http://127.0.0.1:5173',
  ...(process.env.FRONTEND_URL
    ? process.env.FRONTEND_URL.split(',').map((u) => u.trim().replace(/\/$/, ''))
    : []),
];

app.use(
  cors({
    origin(origin, callback) {
      // Allow server-to-server, curl, mobile webviews, or whitelisted Vercel previews
      if (!origin) return callback(null, true);
      const cleanOrigin = origin.replace(/\/$/, '');
      if (
        allowedOrigins.includes(cleanOrigin) ||
        /^https:\/\/wildroute[a-z0-9-]*\.vercel\.app$/i.test(cleanOrigin)
      ) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  })
);

app.use(express.json());

// Ensure local uploads directory exists as fallback when Cloudinary is not set
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/sightings', sightingRoutes);
app.use('/api/users', userRoutes);
app.use('/api/risk-zones', riskZoneRoutes);
app.use('/api/chat', chatRoutes);

// Health Check (Render & local diagnostics)
app.get('/api/health', async (_req, res) => {
  try {
    const dbRes = await query('SELECT NOW() AS now, PostGIS_Version() AS postgis');
    res.json({
      status: 'ok',
      service: 'wildroute-ai-assist-api',
      database: 'postgresql+postgis',
      postgisVersion: dbRes.rows[0].postgis,
      aiServiceConfigured: Boolean(process.env.AI_SERVICE_URL),
      timestamp: dbRes.rows[0].now,
    });
  } catch (err) {
    res.status(503).json({
      status: 'degraded',
      service: 'wildroute-ai-assist-api',
      database: 'postgresql+postgis',
      error: err.message,
    });
  }
});

app.get('/', (_req, res) => {
  res.send('WildRoute AI Assist Backend (PostgreSQL + PostGIS) is Running! 🌿');
});

async function start() {
  try {
    await initDb();
  } catch (err) {
    console.error('❌ PostgreSQL startup initialization failed:', err.message);
  }

  app.listen(PORT, () => {
    console.log(`🚀 WildRoute AI Assist API running on port ${PORT}`);
  });
}

start();

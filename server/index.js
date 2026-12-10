import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { config } from './config.js';
import { seedDatabase } from './db/seed.js';
import { attachUser } from './middleware/auth.js';
import authRoutes from './routes/auth.js';
import eventRoutes from './routes/events.js';
import registrationRoutes from './routes/registrations.js';
import contactRoutes from './routes/contact.js';
import announcementRoutes from './routes/announcements.js';
import statsRoutes from './routes/stats.js';
import adminRoutes from './routes/admin.js';

const __dirname =
  typeof import.meta?.url === 'string'
    ? path.dirname(fileURLToPath(import.meta.url))
    : path.resolve(process.cwd(), 'server');
const rootDir = path.resolve(__dirname, '..');

let bootPromise = null;
export function ensureBooted() {
  if (!bootPromise) {
    bootPromise = seedDatabase();
  }
  return bootPromise;
}

const app = express();

app.set('trust proxy', 1);

app.use(async (_req, _res, next) => {
  try {
    await ensureBooted();
    next();
  } catch (err) {
    next(err);
  }
});

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
  })
);

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (
    origin &&
    (origin === config.clientOrigin ||
      origin.startsWith('http://localhost:') ||
      origin.endsWith('.netlify.app'))
  ) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  }
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  return next();
});

app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use(attachUser);

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'stepcone-2027-api', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/registrations', registrationRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/admin', adminRoutes);

// Serve built Vite SPA in production or standalone start
const distDir = path.join(rootDir, 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.use((err, _req, res, _next) => {
  console.error('[server error]', err);
  res.status(500).json({ error: 'An unexpected server error occurred.' });
});

if (!process.env.NETLIFY && !process.env.AWS_LAMBDA_FUNCTION_NAME) {
  ensureBooted().then(() => {
    app.listen(config.port, () => {
      console.log(`[server] STEPCONE 2027 API listening on http://localhost:${config.port}`);
    });
  });
}

export default app;

import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname =
  typeof import.meta?.url === 'string'
    ? path.dirname(fileURLToPath(import.meta.url))
    : path.resolve(process.cwd(), 'server');
const rootDir = path.resolve(__dirname, '..');

const isServerless = Boolean(process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME);

export const config = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  dbPath: process.env.DB_PATH
    ? path.resolve(rootDir, process.env.DB_PATH)
    : isServerless
      ? '/tmp/stepcone2027.db'
      : path.resolve(rootDir, './server/data/stepcone2027.db'),
  sessionSecret: process.env.SESSION_SECRET || 'stepcone-2027-dev-secret-change-in-prod',
  sessionCookieName: process.env.SESSION_COOKIE_NAME || 'stepcone_session',
  adminSeed: {
    email: process.env.ADMIN_EMAIL || 'admin@stepcone.local',
    password: process.env.ADMIN_PASSWORD || 'StepconeAdmin@2027!',
    name: process.env.ADMIN_NAME || 'STEPCONE Convenor',
  },
};

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getDb, initDb } from './connection.js';

const __dirname =
  typeof import.meta?.url === 'string'
    ? path.dirname(fileURLToPath(import.meta.url))
    : path.resolve(process.cwd(), 'server', 'db');

const FALLBACK_001_SQL = `
CREATE TABLE IF NOT EXISTS schema_migrations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  applied_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL DEFAULT '',
  college TEXT NOT NULL DEFAULT '',
  department TEXT NOT NULL DEFAULT '',
  year_of_study TEXT NOT NULL DEFAULT '',
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'participant' CHECK (role IN ('participant', 'admin')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Technical', 'Non-Technical', 'Workshop', 'Paper Presentation', 'Project Expo')),
  department TEXT NOT NULL,
  stage TEXT NOT NULL DEFAULT 'DISCOVER' CHECK (stage IN ('DISCOVER', 'DESIGN', 'DEVELOP', 'DECARBONIZE', 'DELIVER')),
  tagline TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL,
  rules_json TEXT NOT NULL DEFAULT '[]',
  eligibility TEXT NOT NULL DEFAULT 'Undergraduate & Postgraduate Engineering / Science students with valid college ID',
  team_min INTEGER NOT NULL DEFAULT 1,
  team_max INTEGER NOT NULL DEFAULT 4,
  fee_inr INTEGER NOT NULL DEFAULT 0,
  event_date TEXT NOT NULL DEFAULT '29–30 January 2027',
  event_time TEXT NOT NULL DEFAULT 'Schedule subject to official GMRIT circular',
  venue TEXT NOT NULL DEFAULT 'GMRIT Campus, Rajam (Block & Room TBA)',
  rounds_json TEXT NOT NULL DEFAULT '[]',
  coordinators_json TEXT NOT NULL DEFAULT '[]',
  registration_open INTEGER NOT NULL DEFAULT 1,
  featured INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS registrations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  registration_code TEXT NOT NULL UNIQUE,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  participant_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  college TEXT NOT NULL,
  department TEXT NOT NULL,
  year_of_study TEXT NOT NULL,
  participation_type TEXT NOT NULL CHECK (participation_type IN ('individual', 'team')),
  team_name TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'pending', 'cancelled')),
  consent_accepted INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_reg_unique_active
  ON registrations(event_id, lower(email))
  WHERE status != 'cancelled';

CREATE TABLE IF NOT EXISTS registration_members (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  registration_id INTEGER NOT NULL REFERENCES registrations(id) ON DELETE CASCADE,
  member_name TEXT NOT NULL,
  member_email TEXT NOT NULL DEFAULT '',
  member_phone TEXT NOT NULL DEFAULT '',
  member_department TEXT NOT NULL DEFAULT '',
  member_year TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'replied')),
  admin_reply TEXT NOT NULL DEFAULT '',
  replied_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS announcements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'General',
  pinned INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS site_stats (
  key TEXT PRIMARY KEY,
  value INTEGER NOT NULL DEFAULT 0
);
`;

export async function runMigrations() {
  await initDb();
  const db = getDb();

  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      applied_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  const applied = new Set(
    db.prepare('SELECT name FROM schema_migrations').all().map((row) => row.name)
  );

  const migDir = fs.existsSync(path.join(__dirname, 'migrations'))
    ? path.join(__dirname, 'migrations')
    : path.resolve(process.cwd(), 'server', 'db', 'migrations');

  const migrations = fs.existsSync(migDir)
    ? fs
        .readdirSync(migDir)
        .filter((f) => f.endsWith('.sql'))
        .sort()
        .map((file) => ({ name: file, sql: fs.readFileSync(path.join(migDir, file), 'utf8') }))
    : [{ name: '001_init.sql', sql: FALLBACK_001_SQL }];

  for (const mig of migrations) {
    if (applied.has(mig.name)) continue;
    db.exec('BEGIN');
    try {
      db.exec(mig.sql);
      db.prepare('INSERT INTO schema_migrations (name) VALUES (?)').run(mig.name);
      db.exec('COMMIT');
      console.log(`[db] Applied migration: ${mig.name}`);
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }
}

if (typeof import.meta?.url === 'string' && process.argv[1] === fileURLToPath(import.meta.url)) {
  runMigrations();
}

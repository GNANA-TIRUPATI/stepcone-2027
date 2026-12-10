import express from 'express';
import { getDb } from '../db/connection.js';

const router = express.Router();

router.get('/', (_req, res) => {
  const db = getDb();
  const visitsRow = db.prepare("SELECT value FROM site_stats WHERE key = 'visits'").get();
  const eventsCount = db.prepare('SELECT COUNT(*) AS c FROM events').get().c;
  const regCount = db.prepare("SELECT COUNT(*) AS c FROM registrations WHERE status != 'cancelled'").get().c;

  res.json({
    visits: visitsRow ? visitsRow.value : 1900,
    eventsCount,
    registrationsCount: regCount,
  });
});

router.post('/visit', (_req, res) => {
  const db = getDb();
  db.prepare("UPDATE site_stats SET value = value + 1 WHERE key = 'visits'").run();
  const row = db.prepare("SELECT value FROM site_stats WHERE key = 'visits'").get();
  res.json({ visits: row ? row.value : 1901 });
});

export default router;

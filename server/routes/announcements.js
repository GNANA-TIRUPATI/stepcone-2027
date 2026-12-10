import express from 'express';
import { getDb } from '../db/connection.js';

const router = express.Router();

router.get('/', (_req, res) => {
  const db = getDb();
  const rows = db
    .prepare('SELECT id, title, body, category, pinned, created_at FROM announcements WHERE active = 1 ORDER BY pinned DESC, id DESC')
    .all();
  res.json({ announcements: rows.map((r) => ({ ...r, pinned: Boolean(r.pinned) })) });
});

export default router;

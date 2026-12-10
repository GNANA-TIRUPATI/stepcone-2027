import express from 'express';
import { getDb } from '../db/connection.js';

const router = express.Router();

function formatEventRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category,
    department: row.department,
    stage: row.stage,
    tagline: row.tagline,
    description: row.description,
    rules: safeJson(row.rules_json, []),
    eligibility: row.eligibility,
    team_min: row.team_min,
    team_max: row.team_max,
    fee_inr: row.fee_inr,
    event_date: row.event_date,
    event_time: row.event_time,
    venue: row.venue,
    rounds: safeJson(row.rounds_json, []),
    coordinators: safeJson(row.coordinators_json, []),
    registration_open: Boolean(row.registration_open),
    featured: Boolean(row.featured),
    registration_count: row.registration_count ?? 0,
    created_at: row.created_at,
  };
}

function safeJson(str, fallback) {
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

router.get('/', (req, res) => {
  const { category, department, stage, q, sort } = req.query;
  const db = getDb();

  let sql = `
    SELECT e.*,
      (SELECT COUNT(*) FROM registrations r WHERE r.event_id = e.id AND r.status != 'cancelled') AS registration_count
    FROM events e
    WHERE 1=1
  `;
  const params = [];

  if (category && category !== 'All') {
    sql += ' AND e.category = ?';
    params.push(String(category));
  }
  if (stage && stage !== 'All') {
    sql += ' AND e.stage = ?';
    params.push(String(stage));
  }
  if (department && department !== 'All') {
    sql += ' AND lower(e.department) LIKE ?';
    params.push(`%${String(department).toLowerCase()}%`);
  }
  if (q && String(q).trim()) {
    const term = `%${String(q).trim().toLowerCase()}%`;
    sql += ' AND (lower(e.title) LIKE ? OR lower(e.tagline) LIKE ? OR lower(e.description) LIKE ? OR lower(e.department) LIKE ?)';
    params.push(term, term, term, term);
  }

  if (sort === 'title') {
    sql += ' ORDER BY e.title ASC';
  } else if (sort === 'popular') {
    sql += ' ORDER BY registration_count DESC, e.featured DESC, e.id ASC';
  } else {
    sql += ' ORDER BY e.featured DESC, e.id ASC';
  }

  const rows = db.prepare(sql).all(...params);
  res.json({ events: rows.map(formatEventRow) });
});

router.get('/:slug', (req, res) => {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT e.*,
        (SELECT COUNT(*) FROM registrations r WHERE r.event_id = e.id AND r.status != 'cancelled') AS registration_count
       FROM events e WHERE e.slug = ?`
    )
    .get(req.params.slug);

  if (!row) {
    return res.status(404).json({ error: 'Event not found.' });
  }
  return res.json({ event: formatEventRow(row) });
});

export { formatEventRow };
export default router;

import express from 'express';
import { getDb } from '../db/connection.js';
import { requireAdmin } from '../middleware/auth.js';
import { cleanStr } from '../middleware/validate.js';
import { formatEventRow } from './events.js';

const router = express.Router();

// Protect every admin endpoint server-side
router.use(requireAdmin);

router.get('/overview', (_req, res) => {
  const db = getDb();
  const totalParticipants = db.prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'participant'").get().c;
  const totalRegistrations = db.prepare('SELECT COUNT(*) AS c FROM registrations').get().c;
  const confirmedRegistrations = db.prepare("SELECT COUNT(*) AS c FROM registrations WHERE status = 'confirmed'").get().c;
  const pendingRegistrations = db.prepare("SELECT COUNT(*) AS c FROM registrations WHERE status = 'pending'").get().c;
  const totalEvents = db.prepare('SELECT COUNT(*) AS c FROM events').get().c;
  const openMessages = db.prepare("SELECT COUNT(*) AS c FROM contact_messages WHERE status = 'open'").get().c;

  const byCategory = db
    .prepare(
      `SELECT e.category, COUNT(r.id) AS count
       FROM events e
       LEFT JOIN registrations r ON r.event_id = e.id AND r.status != 'cancelled'
       GROUP BY e.category ORDER BY count DESC`
    )
    .all();

  const byEvent = db
    .prepare(
      `SELECT e.id, e.title, e.category, COUNT(r.id) AS count
       FROM events e
       LEFT JOIN registrations r ON r.event_id = e.id AND r.status != 'cancelled'
       GROUP BY e.id ORDER BY count DESC`
    )
    .all();

  res.json({
    metrics: {
      totalParticipants,
      totalRegistrations,
      confirmedRegistrations,
      pendingRegistrations,
      totalEvents,
      openMessages,
    },
    byCategory,
    byEvent,
  });
});

router.get('/registrations', (req, res) => {
  const { q, status, eventId } = req.query;
  const db = getDb();

  let sql = `
    SELECT r.*, e.title AS event_title, e.category AS event_category
    FROM registrations r
    JOIN events e ON e.id = r.event_id
    WHERE 1=1
  `;
  const params = [];

  if (status && status !== 'all') {
    sql += ' AND r.status = ?';
    params.push(String(status));
  }
  if (eventId && eventId !== 'all') {
    sql += ' AND r.event_id = ?';
    params.push(Number(eventId));
  }
  if (q && String(q).trim()) {
    const term = `%${String(q).trim().toLowerCase()}%`;
    sql += ' AND (lower(r.registration_code) LIKE ? OR lower(r.participant_name) LIKE ? OR lower(r.email) LIKE ? OR lower(r.college) LIKE ?)';
    params.push(term, term, term, term);
  }
  sql += ' ORDER BY r.created_at DESC';

  const rows = db.prepare(sql).all(...params);
  const memberStmt = db.prepare('SELECT * FROM registration_members WHERE registration_id = ?');
  const registrations = rows.map((row) => ({ ...row, members: memberStmt.all(row.id) }));
  res.json({ registrations });
});

router.patch('/registrations/:id/status', (req, res) => {
  const id = Number(req.params.id);
  const status = String(req.body?.status || '');
  if (!['confirmed', 'pending', 'cancelled'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status value.' });
  }
  const db = getDb();
  const info = db.prepare("UPDATE registrations SET status = ?, updated_at = datetime('now') WHERE id = ?").run(status, id);
  if (info.changes === 0) return res.status(404).json({ error: 'Registration not found.' });
  return res.json({ ok: true });
});

router.get('/registrations/export.csv', (_req, res) => {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT r.registration_code, e.title AS event_title, r.participant_name, r.email, r.phone,
              r.college, r.department, r.year_of_study, r.participation_type, r.team_name, r.status, r.created_at
       FROM registrations r
       JOIN events e ON e.id = r.event_id
       ORDER BY r.created_at DESC`
    )
    .all();

  const header = [
    'Registration Code',
    'Event',
    'Participant Name',
    'Email',
    'Phone',
    'College',
    'Department',
    'Year',
    'Type',
    'Team Name',
    'Status',
    'Created At',
  ];
  const escapeCsv = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [header.join(',')];
  for (const r of rows) {
    lines.push(
      [
        r.registration_code,
        r.event_title,
        r.participant_name,
        r.email,
        r.phone,
        r.college,
        r.department,
        r.year_of_study,
        r.participation_type,
        r.team_name,
        r.status,
        r.created_at,
      ]
        .map(escapeCsv)
        .join(',')
    );
  }
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="stepcone-2027-registrations.csv"');
  res.send(lines.join('\n'));
});

router.get('/participants', (_req, res) => {
  const db = getDb();
  const participants = db
    .prepare(
      `SELECT id, name, email, phone, college, department, year_of_study, role, created_at
       FROM users ORDER BY created_at DESC`
    )
    .all();
  res.json({ participants });
});

router.post('/events', (req, res) => {
  const title = cleanStr(req.body?.title, 160);
  const slug = cleanStr(req.body?.slug, 120)
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-|-$/g, '');
  const category = cleanStr(req.body?.category, 60);
  const department = cleanStr(req.body?.department, 120);
  const stage = cleanStr(req.body?.stage, 40) || 'DISCOVER';
  const tagline = cleanStr(req.body?.tagline, 240);
  const description = cleanStr(req.body?.description, 4000);
  const eligibility = cleanStr(req.body?.eligibility, 300) || 'Engineering & Science students';
  const team_min = Math.max(1, Number(req.body?.team_min) || 1);
  const team_max = Math.max(team_min, Number(req.body?.team_max) || 4);
  const fee_inr = Math.max(0, Number(req.body?.fee_inr) || 0);
  const event_date = cleanStr(req.body?.event_date, 80) || '29–30 January 2027';
  const event_time = cleanStr(req.body?.event_time, 120) || 'Subject to official GMRIT circular';
  const venue = cleanStr(req.body?.venue, 180) || 'GMRIT Campus, Rajam';
  const rules = Array.isArray(req.body?.rules) ? req.body.rules.map((x) => cleanStr(x, 300)).filter(Boolean) : [];
  const registration_open = req.body?.registration_open === false ? 0 : 1;

  if (!title || !slug || !category || !department || !description) {
    return res.status(400).json({ error: 'Title, slug, category, department, and description are required.' });
  }

  const db = getDb();
  const exists = db.prepare('SELECT id FROM events WHERE slug = ?').get(slug);
  if (exists) return res.status(409).json({ error: 'An event with this slug already exists.' });

  const info = db
    .prepare(
      `INSERT INTO events (
        slug, title, category, department, stage, tagline, description, rules_json,
        eligibility, team_min, team_max, fee_inr, event_date, event_time, venue,
        rounds_json, coordinators_json, registration_open, featured
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '[]', '[]', ?, 0)`
    )
    .run(
      slug,
      title,
      category,
      department,
      stage,
      tagline,
      description,
      JSON.stringify(rules),
      eligibility,
      team_min,
      team_max,
      fee_inr,
      event_date,
      event_time,
      venue,
      registration_open
    );

  const created = db.prepare('SELECT * FROM events WHERE id = ?').get(info.lastInsertRowid);
  return res.status(201).json({ event: formatEventRow(created) });
});

router.patch('/events/:id', (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  const existing = db.prepare('SELECT * FROM events WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Event not found.' });

  const registration_open =
    req.body?.registration_open !== undefined ? (req.body.registration_open ? 1 : 0) : existing.registration_open;
  const title = req.body?.title ? cleanStr(req.body.title, 160) : existing.title;
  const venue = req.body?.venue ? cleanStr(req.body.venue, 180) : existing.venue;
  const event_time = req.body?.event_time ? cleanStr(req.body.event_time, 120) : existing.event_time;

  db.prepare(
    "UPDATE events SET title = ?, venue = ?, event_time = ?, registration_open = ?, updated_at = datetime('now') WHERE id = ?"
  ).run(title, venue, event_time, registration_open, id);

  const updated = db.prepare('SELECT * FROM events WHERE id = ?').get(id);
  return res.json({ event: formatEventRow(updated) });
});

router.delete('/events/:id', (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  const info = db.prepare('DELETE FROM events WHERE id = ?').run(id);
  if (info.changes === 0) return res.status(404).json({ error: 'Event not found.' });
  return res.json({ ok: true });
});

router.get('/messages', (_req, res) => {
  const db = getDb();
  const messages = db.prepare('SELECT * FROM contact_messages ORDER BY created_at DESC').all();
  res.json({ messages });
});

router.patch('/messages/:id/reply', (req, res) => {
  const id = Number(req.params.id);
  const reply = cleanStr(req.body?.reply, 2000);
  if (reply.length < 2) return res.status(400).json({ error: 'Reply text is required.' });

  const db = getDb();
  const info = db
    .prepare("UPDATE contact_messages SET admin_reply = ?, status = 'replied', replied_at = datetime('now') WHERE id = ?")
    .run(reply, id);
  if (info.changes === 0) return res.status(404).json({ error: 'Message not found.' });
  return res.json({ ok: true });
});

router.get('/announcements', (_req, res) => {
  const db = getDb();
  const announcements = db.prepare('SELECT * FROM announcements ORDER BY id DESC').all();
  res.json({ announcements });
});

router.post('/announcements', (req, res) => {
  const title = cleanStr(req.body?.title, 180);
  const body = cleanStr(req.body?.body, 2000);
  const category = cleanStr(req.body?.category, 60) || 'General';
  const pinned = req.body?.pinned ? 1 : 0;

  if (!title || !body) return res.status(400).json({ error: 'Title and message body are required.' });
  const db = getDb();
  const info = db
    .prepare('INSERT INTO announcements (title, body, category, pinned, active) VALUES (?, ?, ?, ?, 1)')
    .run(title, body, category, pinned);

  const created = db.prepare('SELECT * FROM announcements WHERE id = ?').get(info.lastInsertRowid);
  return res.status(201).json({ announcement: created });
});

router.delete('/announcements/:id', (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  db.prepare('DELETE FROM announcements WHERE id = ?').run(id);
  return res.json({ ok: true });
});

export default router;

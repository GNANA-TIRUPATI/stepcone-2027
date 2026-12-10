import express from 'express';
import { getDb } from '../db/connection.js';
import { requireAuth } from '../middleware/auth.js';
import { writeLimiter } from '../middleware/rateLimit.js';
import { cleanStr, isValidEmail, isValidPhone } from '../middleware/validate.js';
import { generateRegistrationCode } from '../utils/crypto.js';

const router = express.Router();

function hydrateRegistration(db, reg) {
  if (!reg) return null;
  const members = db
    .prepare('SELECT id, member_name, member_email, member_phone, member_department, member_year FROM registration_members WHERE registration_id = ?')
    .all(reg.id);
  return { ...reg, consent_accepted: Boolean(reg.consent_accepted), members };
}

router.post('/', writeLimiter, (req, res) => {
  const eventId = Number(req.body?.event_id);
  const participant_name = cleanStr(req.body?.participant_name, 120);
  const email = cleanStr(req.body?.email, 160).toLowerCase();
  const phone = cleanStr(req.body?.phone, 24);
  const college = cleanStr(req.body?.college, 180);
  const department = cleanStr(req.body?.department, 80);
  const year_of_study = cleanStr(req.body?.year_of_study, 40);
  const participation_type = req.body?.participation_type === 'team' ? 'team' : 'individual';
  const team_name = participation_type === 'team' ? cleanStr(req.body?.team_name, 100) : '';
  const consent = Boolean(req.body?.consent_accepted);
  const rawMembers = Array.isArray(req.body?.members) ? req.body.members : [];

  if (!Number.isInteger(eventId) || eventId <= 0) {
    return res.status(400).json({ error: 'Please select a valid event.' });
  }
  if (participant_name.length < 2) return res.status(400).json({ error: 'Participant full name is required.' });
  if (!isValidEmail(email)) return res.status(400).json({ error: 'Enter a valid email address.' });
  if (!isValidPhone(phone)) return res.status(400).json({ error: 'Enter a valid 10–15 digit mobile number.' });
  if (college.length < 2) return res.status(400).json({ error: 'College / Institution name is required.' });
  if (department.length < 2) return res.status(400).json({ error: 'Department is required.' });
  if (!year_of_study) return res.status(400).json({ error: 'Year of study is required.' });
  if (!consent) return res.status(400).json({ error: 'You must accept the event guidelines and local portal consent.' });

  const db = getDb();
  const event = db.prepare('SELECT * FROM events WHERE id = ?').get(eventId);
  if (!event) {
    return res.status(404).json({ error: 'Selected event does not exist.' });
  }
  if (!event.registration_open) {
    return res.status(400).json({ error: 'Registrations for this event are currently closed.' });
  }

  // Validate team constraints
  const members = rawMembers
    .map((m) => ({
      member_name: cleanStr(m?.member_name, 120),
      member_email: cleanStr(m?.member_email, 160).toLowerCase(),
      member_phone: cleanStr(m?.member_phone, 24),
      member_department: cleanStr(m?.member_department, 80),
      member_year: cleanStr(m?.member_year, 40),
    }))
    .filter((m) => m.member_name.length > 0);

  const totalTeamCount = 1 + (participation_type === 'team' ? members.length : 0);
  if (participation_type === 'team' && team_name.length < 2) {
    return res.status(400).json({ error: 'Team name is required for team participation.' });
  }
  if (totalTeamCount < event.team_min || totalTeamCount > event.team_max) {
    return res.status(400).json({
      error: `This event requires between ${event.team_min} and ${event.team_max} total participant(s) (currently ${totalTeamCount}).`,
    });
  }

  // Duplicate prevention
  const duplicate = db
    .prepare("SELECT id, registration_code FROM registrations WHERE event_id = ? AND lower(email) = ? AND status != 'cancelled'")
    .get(eventId, email);
  if (duplicate) {
    return res.status(409).json({
      error: `This email is already registered for ${event.title} (Registration ID: ${duplicate.registration_code}).`,
    });
  }

  const registration_code = generateRegistrationCode();
  const userId = req.user ? req.user.id : null;

  db.exec('BEGIN');
  try {
    const info = db
      .prepare(
        `INSERT INTO registrations (
          registration_code, user_id, event_id, participant_name, email, phone,
          college, department, year_of_study, participation_type, team_name, status, consent_accepted
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'confirmed', 1)`
      )
      .run(
        registration_code,
        userId,
        eventId,
        participant_name,
        email,
        phone,
        college,
        department,
        year_of_study,
        participation_type,
        team_name
      );

    const regId = info.lastInsertRowid;
    if (participation_type === 'team' && members.length > 0) {
      const insertMember = db.prepare(
        `INSERT INTO registration_members (registration_id, member_name, member_email, member_phone, member_department, member_year)
         VALUES (?, ?, ?, ?, ?, ?)`
      );
      for (const m of members) {
        insertMember.run(regId, m.member_name, m.member_email, m.member_phone, m.member_department, m.member_year);
      }
    }
    db.exec('COMMIT');

    const created = db
      .prepare(
        `SELECT r.*, e.title AS event_title, e.slug AS event_slug, e.category AS event_category,
                e.event_date, e.event_time, e.venue
         FROM registrations r
         JOIN events e ON e.id = r.event_id
         WHERE r.id = ?`
      )
      .get(regId);

    return res.status(201).json({ registration: hydrateRegistration(db, created) });
  } catch (err) {
    db.exec('ROLLBACK');
    if (String(err.message).includes('UNIQUE')) {
      return res.status(409).json({ error: 'Duplicate registration detected for this email and event.' });
    }
    throw err;
  }
});

router.get('/my', requireAuth, (req, res) => {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT r.*, e.title AS event_title, e.slug AS event_slug, e.category AS event_category,
              e.event_date, e.event_time, e.venue
       FROM registrations r
       JOIN events e ON e.id = r.event_id
       WHERE r.user_id = ? OR lower(r.email) = lower(?)
       ORDER BY r.created_at DESC`
    )
    .all(req.user.id, req.user.email);

  res.json({ registrations: rows.map((row) => hydrateRegistration(db, row)) });
});

router.get('/code/:code', (req, res) => {
  const code = cleanStr(req.params.code, 40).toUpperCase();
  const db = getDb();
  const row = db
    .prepare(
      `SELECT r.*, e.title AS event_title, e.slug AS event_slug, e.category AS event_category,
              e.event_date, e.event_time, e.venue
       FROM registrations r
       JOIN events e ON e.id = r.event_id
       WHERE r.registration_code = ?`
    )
    .get(code);

  if (!row) {
    return res.status(404).json({ error: 'Registration record not found.' });
  }
  return res.json({ registration: hydrateRegistration(db, row) });
});

router.patch('/:id/cancel', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  const existing = db.prepare('SELECT * FROM registrations WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Registration not found.' });

  if (existing.user_id !== req.user.id && existing.email.toLowerCase() !== req.user.email.toLowerCase() && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Not authorized to modify this registration.' });
  }

  db.prepare("UPDATE registrations SET status = 'cancelled', updated_at = datetime('now') WHERE id = ?").run(id);
  return res.json({ ok: true });
});

export default router;

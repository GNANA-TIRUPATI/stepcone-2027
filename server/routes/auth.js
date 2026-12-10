import express from 'express';
import { getDb } from '../db/connection.js';
import { config } from '../config.js';
import { hashPassword, verifyPassword, signToken } from '../utils/crypto.js';
import { requireAuth } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimit.js';
import { cleanStr, isValidEmail, isValidPhone } from '../middleware/validate.js';

const router = express.Router();

function setSessionCookie(res, user) {
  const token = signToken({ sub: user.id, role: user.role });
  res.cookie(config.sessionCookieName, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: config.nodeEnv === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

router.get('/me', (req, res) => {
  res.json({ user: req.user || null });
});

router.post('/signup', authLimiter, (req, res) => {
  const name = cleanStr(req.body?.name, 120);
  const email = cleanStr(req.body?.email, 160).toLowerCase();
  const phone = cleanStr(req.body?.phone, 24);
  const college = cleanStr(req.body?.college, 180);
  const department = cleanStr(req.body?.department, 80);
  const year_of_study = cleanStr(req.body?.year_of_study, 40);
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (name.length < 2) return res.status(400).json({ error: 'Full name is required (at least 2 characters).' });
  if (!isValidEmail(email)) return res.status(400).json({ error: 'Enter a valid email address.' });
  if (!isValidPhone(phone)) return res.status(400).json({ error: 'Enter a valid 10–15 digit mobile number.' });
  if (college.length < 2) return res.status(400).json({ error: 'College / Institution name is required.' });
  if (department.length < 2) return res.status(400).json({ error: 'Department is required.' });
  if (!year_of_study) return res.status(400).json({ error: 'Year of study is required.' });
  if (password.length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters.' });

  const db = getDb();
  const existing = db.prepare('SELECT id FROM users WHERE lower(email) = ?').get(email);
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists. Please log in.' });
  }

  const info = db
    .prepare(
      `INSERT INTO users (name, email, phone, college, department, year_of_study, password_hash, role)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'participant')`
    )
    .run(name, email, phone, college, department, year_of_study, hashPassword(password));

  const user = db
    .prepare(
      'SELECT id, name, email, phone, college, department, year_of_study, role, created_at FROM users WHERE id = ?'
    )
    .get(info.lastInsertRowid);

  setSessionCookie(res, user);
  return res.status(201).json({ user });
});

router.post('/login', authLimiter, (req, res) => {
  const email = cleanStr(req.body?.email, 160).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!isValidEmail(email) || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const db = getDb();
  const userRow = db.prepare('SELECT * FROM users WHERE lower(email) = ?').get(email);
  if (!userRow || !verifyPassword(password, userRow.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const { password_hash: _ignored, ...user } = userRow;
  setSessionCookie(res, user);
  return res.json({ user });
});

router.post('/logout', (_req, res) => {
  res.clearCookie(config.sessionCookieName, { path: '/' });
  return res.json({ ok: true });
});

router.patch('/profile', requireAuth, (req, res) => {
  const name = cleanStr(req.body?.name, 120);
  const phone = cleanStr(req.body?.phone, 24);
  const college = cleanStr(req.body?.college, 180);
  const department = cleanStr(req.body?.department, 80);
  const year_of_study = cleanStr(req.body?.year_of_study, 40);

  if (name.length < 2) return res.status(400).json({ error: 'Name must be at least 2 characters.' });
  if (!isValidPhone(phone)) return res.status(400).json({ error: 'Enter a valid mobile number.' });

  const db = getDb();
  db.prepare(
    `UPDATE users SET name = ?, phone = ?, college = ?, department = ?, year_of_study = ?, updated_at = datetime('now') WHERE id = ?`
  ).run(name, phone, college, department, year_of_study, req.user.id);

  const user = db
    .prepare(
      'SELECT id, name, email, phone, college, department, year_of_study, role, created_at FROM users WHERE id = ?'
    )
    .get(req.user.id);
  return res.json({ user });
});

router.post('/change-password', requireAuth, (req, res) => {
  const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
  const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

  if (!currentPassword || newPassword.length < 8) {
    return res.status(400).json({ error: 'Current password and new password (min 8 chars) are required.' });
  }

  const db = getDb();
  const row = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(req.user.id);
  if (!row || !verifyPassword(currentPassword, row.password_hash)) {
    return res.status(401).json({ error: 'Current password is incorrect.' });
  }

  db.prepare("UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?").run(
    hashPassword(newPassword),
    req.user.id
  );
  return res.json({ ok: true, message: 'Password updated successfully.' });
});

router.post('/reset-info', authLimiter, (req, res) => {
  const email = cleanStr(req.body?.email, 160).toLowerCase();
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Enter a valid email address.' });
  }
  return res.json({
    ok: true,
    message:
      'Password reset emails require an active SMTP configuration. In this local preview, please sign up with a new email or contact the local administrator.',
  });
});

export default router;

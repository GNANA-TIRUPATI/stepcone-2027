import express from 'express';
import { getDb } from '../db/connection.js';
import { writeLimiter } from '../middleware/rateLimit.js';
import { cleanStr, isValidEmail, isValidPhone } from '../middleware/validate.js';

const router = express.Router();

router.post('/', writeLimiter, (req, res) => {
  // Honeypot anti-spam field
  if (req.body?.website && String(req.body.website).trim() !== '') {
    return res.status(200).json({ ok: true, message: 'Message received.' });
  }

  const name = cleanStr(req.body?.name, 120);
  const email = cleanStr(req.body?.email, 160).toLowerCase();
  const phone = cleanStr(req.body?.phone, 24);
  const subject = cleanStr(req.body?.subject, 160);
  const message = cleanStr(req.body?.message, 2500);

  if (name.length < 2) return res.status(400).json({ error: 'Your name is required.' });
  if (!isValidEmail(email)) return res.status(400).json({ error: 'Please enter a valid email address.' });
  if (phone && !isValidPhone(phone)) return res.status(400).json({ error: 'Please enter a valid phone number.' });
  if (subject.length < 3) return res.status(400).json({ error: 'Subject must be at least 3 characters.' });
  if (message.length < 10) return res.status(400).json({ error: 'Message must be at least 10 characters.' });

  const db = getDb();
  const info = db
    .prepare('INSERT INTO contact_messages (name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)')
    .run(name, email, phone, subject, message);

  return res.status(201).json({
    ok: true,
    id: info.lastInsertRowid,
    message: 'Your inquiry has been saved to the STEPCONE 2027 helpdesk queue.',
  });
});

export default router;

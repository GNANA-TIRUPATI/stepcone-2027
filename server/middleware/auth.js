import { config } from '../config.js';
import { verifyToken } from '../utils/crypto.js';
import { getDb } from '../db/connection.js';

export function attachUser(req, _res, next) {
  req.user = null;
  const token = req.cookies?.[config.sessionCookieName];
  if (!token) return next();

  const decoded = verifyToken(token);
  if (!decoded?.sub) return next();

  const db = getDb();
  const user = db
    .prepare(
      'SELECT id, name, email, phone, college, department, year_of_study, role, created_at FROM users WHERE id = ?'
    )
    .get(decoded.sub);

  if (user) {
    req.user = user;
  }
  return next();
}

export function requireAuth(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required. Please log in.' });
  }
  return next();
}

export function requireAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Admin authentication required.' });
  }
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden: administrator privileges required.' });
  }
  return next();
}

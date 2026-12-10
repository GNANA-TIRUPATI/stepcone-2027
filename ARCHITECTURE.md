# Architecture & API Documentation — STEPCONE 2027

## 1. System Overview

- **Frontend:** React 18 + TypeScript + Vite SPA (`src/`) using Bootstrap 5.3 grid/utilities, self-hosted `Orbitron` & `Mulish` fonts, dual `classic` (dark teal) / `light` theme tokens (`src/styles/`), and GSAP + ScrollTrigger + Canvas Aurora animations (`src/animations/`).
- **Backend:** Node.js + Express (`server/index.js`) with Helmet headers, CORS, `cookie-parser`, `express-rate-limit`, HMAC-SHA256 signed HTTP-only cookies, and `scrypt` password hashing (`server/utils/crypto.js`).
- **Database:** Embedded relational SQLite via Node 24's built-in `node:sqlite` (`DatabaseSync`) with WAL mode and foreign keys enabled (`server/db/`). Migrations are tracked in `schema_migrations`.

---

## 2. Database Schema (`server/db/migrations/001_init.sql`)

| Table | Purpose |
| --- | --- |
| `users` | Participant and Admin accounts (`role IN ('participant','admin')`, salted `scrypt` `password_hash`) |
| `events` | Symposium tracks (`slug`, `category`, `department`, `stage`, `rules_json`, `rounds_json`, `coordinators_json`, `team_min`, `team_max`) |
| `registrations` | Event registrations (`registration_code` e.g. `SC27-A1B2C3`, `event_id`, `status`, unique active `(event_id, lower(email))` index) |
| `registration_members` | Additional team members linked to `registrations.id` (`ON DELETE CASCADE`) |
| `contact_messages` | Inquiries submitted from the About/Helpdesk contact form with `status` & `admin_reply` |
| `announcements` | Pinned and general updates displayed on Home and Participant Dashboard |
| `site_stats` | Persistent portal visit counter (`visits`) |
| `schema_migrations` | Tracks applied SQL migrations |

---

## 3. REST API Reference

### Health & Public Stats
- `GET /api/health` — Returns `{ ok: true, service, timestamp }`
- `GET /api/stats` — Returns `{ visits, eventsCount, registrationsCount }`
- `POST /api/stats/visit` — Increments local portal visit counter

### Authentication (`/api/auth`)
- `GET /api/auth/me` — Returns `{ user }` or `{ user: null }`
- `POST /api/auth/signup` — Creates participant account, hashes password with `scrypt`, sets HTTP-only cookie
- `POST /api/auth/login` — Verifies password and sets HTTP-only session cookie
- `POST /api/auth/logout` — Clears session cookie
- `PATCH /api/auth/profile` *(Auth)* — Updates authenticated user profile
- `POST /api/auth/change-password` *(Auth)* — Verifies current password and updates hash
- `POST /api/auth/reset-info` — Returns SMTP configuration status / reset instructions

### Events & Announcements
- `GET /api/events?category=&department=&stage=&q=&sort=` — Filters and sorts events
- `GET /api/events/:slug` — Single event detail with rules, rounds, coordinators, and active count
- `GET /api/announcements` — Active announcements

### Registrations (`/api/registrations`)
- `POST /api/registrations` — Validates participant/team bounds, prevents duplicate active email per event (`409`), persists lead + `registration_members` inside a transaction, returns `registration_code`
- `GET /api/registrations/my` *(Auth)* — Returns registrations linked to authenticated user
- `GET /api/registrations/code/:code` — Looks up confirmation pass by `registration_code`
- `PATCH /api/registrations/:id/cancel` *(Auth)* — Cancels user's own registration

### Contact Helpdesk (`/api/contact`)
- `POST /api/contact` — Validates fields, checks honeypot field `website`, persists inquiry

### Admin Console (`/api/admin/*`, *Requires `role === 'admin'`*)
- `GET /api/admin/overview` — Aggregated counts and per-event breakdown
- `GET /api/admin/registrations?q=&status=` — Search/filter registrations + team members
- `PATCH /api/admin/registrations/:id/status` — Set `confirmed` / `pending` / `cancelled`
- `GET /api/admin/registrations/export.csv` — Streams RFC-4180 CSV download
- `GET /api/admin/participants` — Lists user accounts (without password hashes)
- `POST /api/admin/events` / `PATCH /api/admin/events/:id` / `DELETE /api/admin/events/:id` — Event CRUD
- `GET /api/admin/messages` / `PATCH /api/admin/messages/:id/reply` — View and reply to contact messages
- `GET /api/admin/announcements` / `POST /api/admin/announcements` / `DELETE /api/admin/announcements/:id` — Announcement CRUD

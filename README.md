# STEPCONE 2027 — Genesis to Regenesis (Full-Stack Web Application)

Reconstruction and full-stack implementation of the **STEPCONE 2027 (19th Edition)** national-level technical symposium portal for **GMR Institute of Technology (Deemed to be University), Rajam, Andhra Pradesh** (29–30 January 2027).

> **Local Portal Notice:** This application runs its own local Express + SQLite backend and is not connected to the external GMRIT production registration or payment gateway. Event dates, theme, venue, and 10 student chapters reflect verified GMRIT details; unconfirmed 2027 room numbers, final timetable slots, and coordinator rosters are labeled as subject to official GMRIT circular.

---

## Required Software

- **Node.js** `v22.5+` or `v24+` (tested on `v24.12.0` — uses built-in `node:sqlite`)
- **npm** `v10+`
- **Google Chrome** (optional, for running Playwright E2E browser verification)

---

## Installation & Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env` (already initialized for local dev):
   ```bash
   cp .env.example .env
   ```
   Review `.env` to customize `PORT`, `SESSION_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`.

3. **Run database migrations & seed initial data**
   ```bash
   npm run db:migrate
   npm run db:seed
   ```
   *(The server also runs migrations and seeding automatically on startup.)*

---

## Running Locally

### Development Mode (Vite HMR + Express Watch)
```bash
npm run dev
```
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000` (proxied automatically via Vite `/api`)

### Production Build & Single-Server Start
```bash
npm run build
npm start
```
Serves both the compiled React application (`dist/`) and `/api/*` endpoints from `http://localhost:5000`.

---

## Default Local Seeded Admin Credentials

Configured via `.env` (`ADMIN_EMAIL` / `ADMIN_PASSWORD`, seeded only on local database initialization):
- **Admin Login URL:** `/admin/login`
- **Email:** `admin@stepcone.local`
- **Password:** `StepconeAdmin@2027!`

Change these in `.env` before deploying.

---

## Running Tests (Playwright E2E)

```bash
npm run build
npm run test:e2e
```
See [TESTING.md](./TESTING.md) and [TECH_STACK_ANALYSIS.md](./TECH_STACK_ANALYSIS.md) for full inspection and QA reports.

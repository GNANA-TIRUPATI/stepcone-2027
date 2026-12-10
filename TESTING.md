# Testing & Quality Assurance Report — STEPCONE 2027

**Test Command:** `npm run build && npm run test:e2e`  
**Browser:** Headless Google Chrome via `playwright-core`  
**Database:** Isolated SQLite database (`server/data/stepcone2027_e2e.db`, cleaned after run)

---

## Verified Test Coverage

| # | Test Area | Assertions & Observed Result |
| --- | --- | --- |
| 1 | **Build & Typecheck** | `tsc --noEmit && vite build` passed cleanly (`0` TypeScript errors, `dist/` generated) |
| 2 | **Intro Curtain (`#boot`) & Home** | `#boot` aurora, SVG infinity loop, progress bar, Skip button, and curtain exit verified; Hero `STEPCONE 2027` + live `Asia/Kolkata` countdown + 4-stat bar rendered; all `<img>` assets loaded (`naturalWidth > 0`) |
| 3 | **Theme Switcher & 5-Stage Flow** | Interactive `Discover → Design → Develop → Decarbonize → Deliver` stage tabs verified; `Dark` / `Light` theme toggle verified (`data-mode="light"`) |
| 4 | **Events Search, Filters & Details** | Search (`Hackathon` -> 1 card), reset filters, `Departments` flow view toggle, `Grid` view toggle, and Event Detail view (`/events/:slug`) verified |
| 5 | **Event Registration & Persistence** | Empty submission validation alert verified; valid registration persisted in SQLite (`SC27-*` confirmation page rendered); duplicate email registration rejected with HTTP `409 Conflict` |
| 6 | **Participant Auth & Dashboard** | 2-step `/signup` persisted participant account, `/profile` displayed the user's matching `SC27-*` registration, logout cleared session cookie |
| 7 | **RBAC & Admin Console** | Participant role received `403 Forbidden` on `/api/admin/overview`; Admin login at `/admin/login` loaded `/admin` analytics, replied to Contact query, and exported RFC-4180 CSV (`200 OK`) |
| 8 | **Contact Form** | About page contact form validated inputs and persisted message in `contact_messages` |
| 9 | **Responsive Viewports** | Zero horizontal overflow (`scrollWidth <= clientWidth`) verified at `1920x1080`, `1440x900`, `1366x768`, `1024x768`, `768x1024`, `390x844`, and `360x800`; mobile drawer `#mobile-nav-sheet` toggled cleanly |
| 10 | **Runtime Hygiene** | Zero unexpected console errors, zero uncaught page errors, zero 404/500 responses |

---

## Visual Inspection Screenshots

Screenshots captured during the latest verified run are stored in `tests/e2e/screenshots/`:
- `01_intro_curtain.png`
- `02_home_dark_1440.png`
- `03_home_light_1440.png`
- `04_event_detail.png`
- `05_registration_success.png`
- `06_admin_dashboard.png`
- `07_tablet_768.png`
- `08_mobile_390.png`
- `09_mobile_drawer_390.png`

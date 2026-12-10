# Technology Stack Analysis — STEPCONE 2027 (`https://gmrit.edu.in/stepcone/`)

**Inspection Date:** 10 December 2026  
**Reference URL:** `https://gmrit.edu.in/stepcone/`  
**Event:** STEPCONE 2027 (19th Edition — *Genesis to Regenesis*, 29–30 January 2027, GMRIT Deemed to be University, Rajam, Andhra Pradesh)

---

## 1. Detected Technologies

| Layer | Technology | Status / Confidence |
| --- | --- | --- |
| **Document Standard** | HTML5 (`<!doctype html>`) | Verified |
| **Frontend Framework** | React (code-split via Vite) | Verified (`react-Drw_hj5y.js`, `#root` mount) |
| **Build Tool / Bundler** | Vite (ES Module chunks + `modulepreload` + content-hashed `/bundle/*` assets) | Verified |
| **CSS Framework & Tokens** | Bootstrap 5.3 (`--bs-*` variables & grid/utility classes) + Custom Dual-Theme CSS (`data-theme="classic"` & `data-mode="light"`) | Verified (`index-xCHYZDC9.css`, 210,217 bytes) |
| **Typography** | Self-hosted `Orbitron` (weight 700, `orbitron-700.woff2`) & `Mulish` (variable weight 200–1000, `mulish.woff2`) | Verified |
| **Animation & Visuals** | Custom inline CSS Keyframe Boot Curtain (`#boot`), CSS Scroll-Reveal (`.rv` / `.rv-in`), SVG Path/Gradient Animations (`.inf-hero`, `.fl-svg`, `.theme-divider`), Canvas Background (`.lc-canvas`), Lite-mode & `prefers-reduced-motion` support | Verified |
| **Web Server / Hosting** | Apache HTTP Server with gzip compression, HSTS, `X-Frame-Options: SAMEORIGIN`, and SPA rewrite fallback to `index.html` | Verified (HTTP response headers) |
| **Image Formats** | WebP (`STEPCONE[1].webp`, `stud_chapterLogos/*.webp`) and PNG (`stepcone_favicon.png`) | Verified |
| **Routing & SEO** | Client-side SPA routing (`sitemap.xml` lists `/`, `/events`, `/about`, `/team`, `/register`, `/signup`, `/login`; CSS reveals `/events/:slug`, `/profile`, `/admin`, `/coordinator`, `/queries`, `/checkout`, `/gallery`, `/terms`, `/privacy`) + `robots.txt` + Open Graph & Twitter meta tags | Verified |

---

## 2. Evidence for Each Technology

1. **HTML5 & Metadata (`raw_source.html`)**:
   - `<!doctype html>` with `<meta charset="UTF-8" />`, Open Graph (`og:title`, `og:description`, `og:image`, `og:url`), Twitter Card tags, and `<meta name="theme-color" content="#06151c" />`.
   - `Last-Modified: Thu, 10 Dec 2026 08:09:55 GMT`, `Content-Length: 26332` (8,477 bytes gzipped).
2. **React + Vite Bundling**:
   - `<link rel="modulepreload" crossorigin href="/stepcone/bundle/react-Drw_hj5y.js">` (163,471 bytes, `Content-Type: application/javascript`, `Cache-Control: public, max-age=31536000, immutable`).
   - `<script type="module" crossorigin src="/stepcone/bundle/index-a1Zx0PN5.js"></script>`.
   - `<div id="root"></div>` mount point referenced by the inline `#boot` readiness check (`document.getElementById('root').firstElementChild`).
3. **Bootstrap 5.3 + Custom Dual-Theme CSS (`bundle/index-xCHYZDC9.css`)**:
   - First ~54 KB defines Bootstrap `:root` CSS variables (`--bs-blue`, `--bs-border-color`, `--bs-body-font-family`) and utility classes (`.d-flex`, `.justify-content-between`, `.btn-outline-light`, `.table-dark`, `.form-control`, etc.).
   - Remaining ~155 KB defines the STEPCONE 2027 design system:
     - **Classic Dark Teal Mode (`html[data-theme="classic"]`)**: `--t-bg: #06151c`, `--t-surface: #0b1f29`, `--t-raised: #112a36`, `--t-ink: #e9f3f1`, `--t-text-2: #a3bcbd`, `--t-blue: #5cc0ff`, `--t-green: #6fdc7a`, `--t-gold: #f2c14e`.
     - **Light Mode (`html[data-theme="classic"][data-mode="light"]`)**: `--t-bg: #f3f8f8`, `--t-surface: #ffffff`, `--t-ink: #0b1f29`, `--t-blue: #1d6fb8` / `#2563eb`, `--t-green: #1a7a34` / `#16a34a`, `--t-gold: #a8730a` / `#f59e0b`.
     - Theme bootstrap script in `<head>` persists preference under `localStorage.getItem("sc-theme")`.
4. **Self-Hosted Fonts**:
   - Preloaded in `<head>`: `/stepcone/fonts/mulish.woff2` (29,968 bytes) and `/stepcone/fonts/orbitron-700.woff2` (6,528 bytes).
5. **Inline Boot Screen (`#boot`) & Theme Animations**:
   - Plain HTML+CSS+JS inline preloader in `index.html` renders before React hydrates: aurora glow (`.aur`), 32 particle dots (`.px`), light-streak lines (`.bg`), SVG infinity loop with blue (`#5cc0ff`) and green (`#6fdc7a`) half-strokes + orbiting comet (`.cm`), letter-by-letter 3D rise for `STEPCONE`, rolling odometer digits for `2027`, theme line `Genesis to Regenesis`, progress bar synced to `#root` mount, `Skip` button, and warp/split-curtain exit (`.seam`, `.bp1`, `.bp2`).
   - Also supports `/lite` and `?lite=1` and `prefers-reduced-motion: reduce`.
6. **Student Chapter Logos (`Assets/stud_chapterLogos/*.webp`)**:
   - Referenced in `index-xCHYZDC9.css` rules `.incircle1` through `.incircle10`: `acm.webp`, `csi.webp`, `iiche.webp`, `saeindia.webp`, `acm-w.webp`, `iste.webp`, `iete.webp`, `iic.webp`, `ie.webp`, `igbc.webp`.
7. **Apache Hosting & Security Headers**:
   - `Server: Apache`, `Strict-Transport-Security: max-age=15552000`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`.
   - Directory browsing on `/stepcone/Assets/` and `/stepcone/bundle/` returns `403 Forbidden`.

---

## 3. Unidentified / Inaccessible Technologies & Live Site Observation

1. **Main JS Bundle Unavailable on Live Server (`index-a1Zx0PN5.js`)**:
   - During Playwright and `curl` inspection on 10 Dec 2026, `https://gmrit.edu.in/stepcone/bundle/index-a1Zx0PN5.js` returned HTTP 200 with `Content-Type: text/html` and `Content-Length: 26332` (the Apache SPA rewrite served `index.html` instead of the JS module).
   - Chrome rejected the script with: `Failed to load module script: Expected a JavaScript-or-Wasm module script but the server responded with a MIME type of "text/html"`.
   - Consequently, `#root` did not mount on the live site during inspection, leaving the `#boot` intro curtain visible at 50% progress.
2. **Backend & Database Stack**:
   - Because the client JS bundle did not execute and `/stepcone/api/*` probes returned the SPA HTML fallback, the original production backend language (e.g., PHP or Node.js) and database (e.g., MySQL) could not be directly observed from network traffic.
   - CSS classes (`.auth-page`, `.su-steps`, `.rf-page`, `.co-page`, `.pf-page`, `.cd-page`, `.adm-shell`, `.queries-main`, `.otp-btn`, `.payment-btn`) prove the original application supports participant signup/login, event registration, team registration, participant profiles, coordinator approvals, query/contact management, and an admin console.

---

## 4. Recommended Implementation (Reconstructed Architecture)

- **Frontend:** React 18 + React Router v6 + Vite + TypeScript, preserving the exact STEPCONE 2027 design system (`Orbitron` + `Mulish` self-hosted `.woff2` fonts, dual `classic` dark teal & `light` theme toggle, `#boot` intro curtain, Bootstrap 5.3 layout utilities + custom design tokens).
- **Animation Engine:** GSAP (`gsap` + `ScrollTrigger`) paired with high-performance CSS keyframe animations and an interactive HTML5 Canvas particle/aurora field (`.lc-canvas`) with full `prefers-reduced-motion` and Lite-mode support.
- **Backend:** Node.js + Express (`server/`) with Helmet security headers, `express-rate-limit`, `cookie-parser`, HMAC/JWT HTTP-only cookies, `crypto.scrypt` password hashing, and parameterized validation (`zod` or strict schema validators).
- **Database:** Built-in `node:sqlite` (`DatabaseSync` in Node 24) with normalized relational schema (`users`, `events`, `registrations`, `registration_members`, `contact_messages`, `announcements`, `site_stats`), migration runner, and automatic seed data — portable to MySQL/PostgreSQL via standard SQL migrations.
- **Testing & QA:** Playwright E2E test suite verifying navigation, themes, registration persistence, auth flows, admin authorization, filtering/search, contact form, and responsive viewports (`1920x1080` down to `360x800`).

---

## 5. Differences Between Original and Reconstructed Architecture

| Aspect | Original Reference (`gmrit.edu.in/stepcone/`) | Reconstructed Application |
| --- | --- | --- |
| **Client Entry Bundle** | `bundle/index-a1Zx0PN5.js` currently fails to load (returns `text/html`) | Cleanly bundled React + TypeScript + Vite SPA that boots smoothly after `#boot` curtain |
| **Backend & Database** | Hosted on GMRIT institutional server (inaccessible externally) | Complete local Express REST API + SQLite relational database with migrations & CRUD |
| **Event & Team Data** | Partial data unavailable due to broken JS bundle | Verified GMRIT details, 10 official student chapters, and structured STEPCONE event tracks; items awaiting official 2027 circular (e.g., final room numbers, 2027 coordinator names) are clearly labeled *"Subject to official GMRIT confirmation"* |
| **Authentication & Admin** | Institutional portal routes (`/login`, `/signup`, `/admin`, `/queries`) | Full local participant auth (`scrypt` + HTTP-only cookies), participant dashboard, and role-protected Admin console with CSV export & query replies |
| **Theme & Motion** | Inline `#boot` + custom CSS + `.lc-canvas` | Preserves `#boot`, dual `classic`/`light` themes, `.lc-canvas`, and upgrades scroll/stage transitions with GSAP ScrollTrigger & the 5-stage *Discover → Design → Develop → Decarbonize → Deliver* progression |

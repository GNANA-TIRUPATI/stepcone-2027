import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const ROOT = process.cwd();
const SCREENSHOT_DIR = path.join(ROOT, 'tests', 'e2e', 'screenshots');
fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 5055;
const BASE_URL = `http://localhost:${PORT}`;

const TEST_DB = path.join(ROOT, 'server', 'data', 'stepcone2027_e2e.db');
if (fs.existsSync(TEST_DB)) fs.unlinkSync(TEST_DB);

console.log('[e2e] Starting isolated test server on port', PORT);
const serverProc = spawn('node', ['server/index.js'], {
  cwd: ROOT,
  env: {
    ...process.env,
    PORT: String(PORT),
    DB_PATH: TEST_DB,
    NODE_ENV: 'development',
  },
  stdio: ['ignore', 'pipe', 'pipe'],
});

serverProc.stdout.on('data', (d) => process.stdout.write(`[api] ${d}`));
serverProc.stderr.on('data', (d) => process.stderr.write(`[api-err] ${d}`));

async function waitForHealth() {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`${BASE_URL}/api/health`);
      if (res.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error('Server failed to become healthy in time');
}

let browser;
try {
  await waitForHealth();
  browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox'],
  });

  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];

  let expectHttpError = false;
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      const txt = msg.text();
      if (expectHttpError && (txt.includes('409 (Conflict)') || txt.includes('403 (Forbidden)'))) {
        return;
      }
      consoleErrors.push(txt);
    }
  });
  page.on('pageerror', (err) => pageErrors.push(err.message));
  page.on('response', (res) => {
    const status = res.status();
    const url = res.url();
    // Intentional negative-test endpoints (401/403/409) are excluded from unexpected network failures
    if (status >= 500 || (status === 404 && !url.includes('nonexistent'))) {
      failedRequests.push(`${status} ${url}`);
    }
  });

  // 1. Load Home & verify #boot curtain + skip/transition + countdown + hero
  console.log('[e2e] 1. Testing Home page, intro curtain, theme toggle, stages...');
  await page.goto(`${BASE_URL}/?intro=1`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '01_intro_curtain.png') });

  const skipBtn = page.locator('#boot .sk');
  if (await skipBtn.isVisible()) {
    await skipBtn.click();
  }
  await page.waitForSelector('#boot', { state: 'detached', timeout: 8000 });
  await page.waitForTimeout(800);

  await assert.doesNotReject(async () => {
    const h1 = await page.locator('h1').textContent();
    assert.ok(h1 && h1.includes('STEPCONE') && h1.includes('2027'));
  });

  // Scroll down through Home so lazy images load and ScrollTrigger animations fire
  const docHeight = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y <= docHeight; y += 700) {
    await page.evaluate((pos) => window.scrollTo(0, pos), y);
    await page.waitForTimeout(250);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);

  // Verify images loaded cleanly on Home
  const brokenHomeImgs = await page.evaluate(() =>
    Array.from(document.querySelectorAll('img')).filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.src)
  );
  assert.equal(brokenHomeImgs.length, 0, `Broken home images: ${brokenHomeImgs.join(', ')}`);

  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '02_home_dark_1440.png') });

  // Test 5-stage Genesis -> Regenesis interaction
  await page.getByRole('tab', { name: /DECARBONIZE/i }).click();
  const stagePanelText = await page.getByRole('tabpanel').textContent();
  assert.ok(stagePanelText && stagePanelText.includes('Clean Energy'));

  // Test Theme Toggle (Dark -> Light -> Dark)
  await page.locator('button.ts').click();
  await page.waitForTimeout(350);
  const isLight = await page.evaluate(() => document.documentElement.getAttribute('data-mode') === 'light');
  assert.equal(isLight, true, 'Light mode attribute should be active');
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '03_home_light_1440.png') });
  await page.locator('button.ts').click();
  await page.waitForTimeout(300);

  // 2. Events Page: Search, Filters, Department Flow, Event Detail
  console.log('[e2e] 2. Testing Events search, filters, view toggle & Event Detail...');
  await page.getByRole('link', { name: 'Events', exact: true }).first().click();
  await page.waitForSelector('.events-grid');
  await page.fill('input[type="search"]', 'Hackathon');
  await page.waitForTimeout(400);
  const filteredCards = await page.locator('.event-card').count();
  assert.equal(filteredCards, 1, 'Search for Hackathon should show 1 card');

  await page.getByRole('button', { name: 'Reset filters' }).click();
  await page.waitForTimeout(300);
  await page.getByRole('button', { name: 'Departments', exact: true }).click();
  await page.waitForSelector('.flow-root-node');
  await page.getByRole('button', { name: 'Grid', exact: true }).click();

  await page.locator('.event-card a', { hasText: 'Details' }).first().click();
  await page.waitForSelector('.ed-facts-grid');
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '04_event_detail.png') });

  // 3. Registration Workflow + Validation + Persistence + Duplicate check
  console.log('[e2e] 3. Testing Event Registration, persistence & duplicate prevention...');
  await page.goto(`${BASE_URL}/register`, { waitUntil: 'networkidle' });
  await page.click('button[type="submit"]');
  await page.waitForSelector('[role="alert"]');

  const testEmail = `e2e_${Date.now()}@gmrit.edu.in`;
  await page.fill('#reg-name', 'Ananya Rao');
  await page.fill('#reg-email', testEmail);
  await page.fill('#reg-phone', '9876543210');
  await page.fill('#reg-college', 'GMR Institute of Technology');
  await page.fill('#reg-dept', 'CSE');
  await page.check('#reg-consent');
  await page.click('button[type="submit"]');

  await page.waitForURL(/\/registration\/SC27-/);
  const regCode = (await page.locator('.display-font').first().textContent())?.trim();
  assert.ok(regCode && regCode.startsWith('SC27-'), `Expected SC27-* code, got ${regCode}`);
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '05_registration_success.png') });

  // Duplicate check
  expectHttpError = true;
  await page.goto(`${BASE_URL}/register`, { waitUntil: 'networkidle' });
  await page.fill('#reg-name', 'Ananya Rao');
  await page.fill('#reg-email', testEmail);
  await page.fill('#reg-phone', '9876543210');
  await page.fill('#reg-college', 'GMR Institute of Technology');
  await page.fill('#reg-dept', 'CSE');
  await page.check('#reg-consent');
  await page.click('button[type="submit"]');
  await page.waitForSelector('[role="alert"]');
  expectHttpError = false;
  const dupAlert = await page.locator('[role="alert"]').textContent();
  assert.ok(dupAlert && dupAlert.includes('already registered'), 'Duplicate registration should return conflict alert');

  // 4. Participant Signup -> Dashboard -> Logout -> Login
  console.log('[e2e] 4. Testing Participant Signup, Dashboard, Logout & Login...');
  await page.goto(`${BASE_URL}/signup`, { waitUntil: 'networkidle' });
  await page.fill('#su-name', 'Ananya Rao');
  await page.fill('#su-email', testEmail);
  await page.fill('#su-phone', '9876543210');
  await page.click('button:has-text("Continue to Step 2")');
  await page.fill('#su-college', 'GMRIT Rajam');
  await page.fill('#su-dept', 'CSE');
  await page.fill('#su-pass', 'Participant@2027');
  await page.fill('#su-pass2', 'Participant@2027');
  await page.click('button[type="submit"]');

  await page.waitForURL(`${BASE_URL}/profile`);
  await page.waitForSelector(`text=${regCode}`, { timeout: 6000 });
  const profileBody = await page.locator('main').textContent();
  assert.ok(profileBody && profileBody.includes(regCode), 'Participant dashboard should show matching registration code');

  // Verify RBAC: Participant cannot access /api/admin/overview
  expectHttpError = true;
  const unauthAdminStatus = await page.evaluate(async () => {
    const r = await fetch('/api/admin/overview');
    return r.status;
  });
  expectHttpError = false;
  assert.equal(unauthAdminStatus, 403, 'Participant role must receive 403 on admin API');

  await page.getByRole('button', { name: /Logout/i }).click();
  await page.waitForURL(`${BASE_URL}/`);

  // 5. About & Contact Form persistence
  console.log('[e2e] 5. Testing About page & Contact Form persistence...');
  await page.goto(`${BASE_URL}/about`, { waitUntil: 'networkidle' });
  await page.fill('#c-name', 'Karthik Sharma');
  await page.fill('#c-email', 'karthik@example.edu');
  await page.fill('#c-subject', 'Accommodation Query');
  await page.fill('#c-msg', 'Will hostel accommodation be available for outstation teams on 28 January?');
  await page.click('button:has-text("Send Message")');
  await page.waitForSelector('[role="status"]');

  // 6. Admin Login & Console verification
  console.log('[e2e] 6. Testing Admin Login, Overview, Query Reply & CSV Export...');
  await page.goto(`${BASE_URL}/admin/login`, { waitUntil: 'networkidle' });
  await page.fill('#adm-email', 'admin@stepcone.local');
  await page.fill('#adm-pass', 'StepconeAdmin@2027!');
  await page.click('button[type="submit"]');
  await page.waitForURL(`${BASE_URL}/admin`);
  await page.waitForSelector('table tbody tr');
  await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '06_admin_dashboard.png') });

  await page.getByRole('button', { name: /Queries/i }).click();
  await page.waitForSelector('input[placeholder="Write official reply..."]');
  await page.fill('input[placeholder="Write official reply..."]', 'Accommodation details will be published in the official circular.');
  await page.click('button:has-text("Save Reply")');
  await page.waitForSelector('[role="status"]');

  const csvStatus = await page.evaluate(async () => {
    const r = await fetch('/api/admin/registrations/export.csv');
    const txt = await r.text();
    return { status: r.status, hasHeader: txt.includes('Registration Code') };
  });
  assert.equal(csvStatus.status, 200);
  assert.equal(csvStatus.hasHeader, true);

  // 7. Responsive checks across all 7 required viewports
  console.log('[e2e] 7. Checking responsive viewports (1920x1080 down to 360x800)...');
  const viewports = [
    [1920, 1080],
    [1440, 900],
    [1366, 768],
    [1024, 768],
    [768, 1024],
    [390, 844],
    [360, 800],
  ];

  await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
  for (const [w, h] of viewports) {
    await page.setViewportSize({ width: w, height: h });
    await page.waitForTimeout(250);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    assert.equal(overflow, false, `Horizontal overflow detected at ${w}x${h}`);
    if (w === 768) {
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, '07_tablet_768.png') });
    }
    if (w === 390) {
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, '08_mobile_390.png') });
      await page.click('.nb-toggle');
      await page.waitForSelector('#mobile-nav-sheet');
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, '09_mobile_drawer_390.png') });
      await page.click('.nb-toggle');
    }
  }

  assert.equal(consoleErrors.length, 0, `Console errors found: ${consoleErrors.join(' | ')}`);
  assert.equal(pageErrors.length, 0, `Page errors found: ${pageErrors.join(' | ')}`);
  assert.equal(failedRequests.length, 0, `Unexpected 404/500 responses: ${failedRequests.join(' | ')}`);

  console.log('[e2e] ALL E2E CHECKS PASSED CLEANLY!');
} finally {
  if (browser) await browser.close();
  serverProc.kill();
  if (fs.existsSync(TEST_DB)) {
    try { fs.unlinkSync(TEST_DB); } catch {}
  }
}

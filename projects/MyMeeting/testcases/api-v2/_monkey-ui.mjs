/**
 * Monkey / exploratory UI — integration-sandbox.ddns.net
 * Timebox ~15–20 phút · ghi quan sát, không chấm PASS/FAIL cứng.
 * Prefix tạo: QA-AUTOTEST-MONKEY-
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const evidenceDir = path.resolve(dir, '..', '..', 'results', 'mymeeting-monkey', '20260827', 'evidence');
const reportDir = path.resolve(dir, '..', '..', 'results', 'mymeeting-monkey', '20260827');
fs.mkdirSync(evidenceDir, { recursive: true });

const accountText = fs.readFileSync(path.resolve(dir, '..', '..', 'account.md'), 'utf8');
function cred(alias) {
  const re = new RegExp(
    alias + '(?:\\s*\\([^)]*\\))?\\s*:\\s*\\n\\s*Username:\\s*([^\\n]+)\\s*\\n\\s*Password:\\s*([^\\n]+)',
  );
  const m = accountText.match(re);
  if (!m) throw new Error('missing ' + alias);
  return { user: m[1].trim(), pass: m[2].trim() };
}

const findings = [];
function note(kind, title, detail) {
  findings.push({ kind, title, detail, at: new Date().toISOString() });
  console.log(`[${kind}] ${title} — ${detail.slice(0, 160)}`);
}

const consoleErrors = [];
const network5xx = [];

async function shot(page, name) {
  const p = path.join(evidenceDir, `${name}.png`);
  await page.screenshot({ path: p, fullPage: true }).catch(() => {});
  return p;
}

async function loginMock(page, user, pass) {
  await page.goto('https://integration-sandbox.ddns.net/login', { waitUntil: 'networkidle' });
  await page.fill('input[name=username], input[type=text], input[placeholder*=user i]', user).catch(async () => {
    const inputs = page.locator('input:visible');
    await inputs.nth(0).fill(user);
  });
  await page.fill('input[type=password]', pass);
  await page.locator('button[type=submit], button:has-text("Đăng nhập"), button:has-text("Login")').first().click();
  await page.waitForURL(/meetings|admin|lab/i, { timeout: 30000 }).catch(() => {});
}

async function clickRandomVisible(page, n = 8) {
  for (let i = 0; i < n; i++) {
    const buttons = page.locator('button:visible, a:visible, [role=button]:visible');
    const count = await buttons.count();
    if (!count) break;
    const idx = Math.floor(Math.random() * Math.min(count, 25));
    const el = buttons.nth(idx);
    const text = ((await el.innerText().catch(() => '')) || '').trim().slice(0, 60);
    // tránh đăng xuất / xoá fixture thật
    if (/đăng xuất|logout|xoá tất cả|xóa tất cả|delete all/i.test(text)) continue;
    try {
      await el.click({ timeout: 2000 });
      await page.waitForTimeout(400 + Math.random() * 600);
      note('NAV', `click #${i}`, `"${text || '(no text)'}" → ${page.url()}`);
    } catch (e) {
      note('ISSUE', `click fail #${i}`, `${text} · ${e.message.slice(0, 80)}`);
    }
  }
}

async function fillWeirdInputs(page) {
  const inputs = page.locator('input:visible:not([type=password]):not([type=file]):not([type=hidden]), textarea:visible');
  const count = await inputs.count();
  const payloads = [
    'QA-AUTOTEST-MONKEY-' + Date.now(),
    'A'.repeat(500),
    '<script>alert(1)</script>',
    "'; DROP TABLE--",
    '🎉🚀' + 'x'.repeat(50),
    '   ',
    '../../etc/passwd',
  ];
  for (let i = 0; i < Math.min(count, 6); i++) {
    const el = inputs.nth(i);
    const payload = payloads[i % payloads.length];
    try {
      await el.fill(payload, { timeout: 2000 });
      note('INPUT', `filled input ${i}`, payload.slice(0, 80));
    } catch (e) {
      note('ISSUE', `fill fail ${i}`, e.message.slice(0, 80));
    }
  }
}

async function main() {
  const admin = cred('hkg_admin');
  const staff = cred('hkg_staff');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1400, height: 900 } });
  const page = await context.newPage();
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push({ url: page.url(), text: msg.text().slice(0, 200) });
  });
  page.on('response', (res) => {
    if (res.status() >= 500) network5xx.push({ url: res.url(), status: res.status() });
  });

  // ── 1. Login admin + roam ──
  await loginMock(page, admin.user, admin.pass);
  await shot(page, '01-admin-home');
  note('INFO', 'login admin', page.url());

  const navLinks = [
    '/meetings',
    '/admin/connection',
    '/admin/users',
    '/admin/settings',
    '/lab',
  ];
  for (const pathUrl of navLinks) {
    await page.goto('https://integration-sandbox.ddns.net' + pathUrl, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(800);
    const body = await page.locator('body').innerText().catch(() => '');
    note('NAV', pathUrl, `status-ish ok · body ${body.length} chars · title snippet: ${body.slice(0, 80).replace(/\n/g, ' ')}`);
    await shot(page, `02-nav-${pathUrl.replace(/\//g, '_')}`);
    await fillWeirdInputs(page);
    await clickRandomVisible(page, 5);
  }

  // ── 2. Tạo cuộc họp monkey rồi xoá ──
  await page.goto('https://integration-sandbox.ddns.net/meetings', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  const createBtn = page.getByRole('button', { name: /tạo|thêm|new|create/i }).first();
  if (await createBtn.count()) {
    await createBtn.click();
    await page.waitForTimeout(800);
    const title = `QA-AUTOTEST-MONKEY-${Date.now()}`;
    const code = `MONKEY-${Date.now().toString(36).toUpperCase()}`;
    // fill any visible text fields
    const fields = page.locator('input:visible:not([type=password]):not([type=file]), textarea:visible');
    const fc = await fields.count();
    if (fc >= 1) await fields.nth(0).fill(title);
    if (fc >= 2) await fields.nth(1).fill(code);
    await shot(page, '03-create-form');
    const submit = page.locator('button[type=submit], button:has-text("Lưu"), button:has-text("Tạo"), button:has-text("OK")').first();
    if (await submit.count()) {
      await submit.click();
      await page.waitForTimeout(1500);
      await shot(page, '04-after-create');
      note('MUTATE', 'create meeting', `${title} / ${code} → ${page.url()}`);
    }
    // try delete / cleanup by searching title
    const del = page.getByRole('button', { name: /xoá|xóa|delete/i }).first();
    if (await del.count()) {
      await del.click().catch(() => {});
      await page.waitForTimeout(500);
      const confirm = page.getByRole('button', { name: /đồng ý|xác nhận|ok|yes|xoá|xóa/i }).first();
      if (await confirm.count()) await confirm.click().catch(() => {});
      note('CLEANUP', 'attempt delete', title);
    }
  } else {
    note('ISSUE', 'no create button', 'Không thấy nút tạo cuộc họp trên /meetings');
  }

  // ── 3. /lab monkey actions ──
  await page.goto('https://integration-sandbox.ddns.net/lab', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  await shot(page, '05-lab');
  await clickRandomVisible(page, 12);
  await shot(page, '06-lab-after-monkey');

  // ── 4. Staff role — nav thu hẹp? ──
  await context.clearCookies();
  await page.goto('https://integration-sandbox.ddns.net/login', { waitUntil: 'networkidle' });
  await loginMock(page, staff.user, staff.pass);
  await shot(page, '07-staff-home');
  const staffBody = await page.locator('body').innerText();
  const staffNav = {
    meetings: /cuộc họp|meetings/i.test(staffBody),
    users: /người dùng|users/i.test(staffBody),
    connection: /kết nối|connection/i.test(staffBody),
    lab: /thử nghiệm|lab/i.test(staffBody),
  };
  note('INFO', 'staff nav signals', JSON.stringify(staffNav));
  // staff thử vào URL admin thẳng
  for (const forbidden of ['/admin/users', '/admin/connection', '/lab']) {
    await page.goto('https://integration-sandbox.ddns.net' + forbidden, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(600);
    const u = page.url();
    const t = await page.locator('body').innerText();
    const denied = /403|forbidden|không có quyền|unauthorized|đăng nhập/i.test(t) || !u.includes(forbidden);
    note(denied ? 'INFO' : 'BUG?', `staff direct ${forbidden}`, `url=${u} · deniedish=${denied} · snippet=${t.slice(0, 100).replace(/\n/g, ' ')}`);
    await shot(page, `08-staff${forbidden.replace(/\//g, '_')}`);
  }

  await browser.close();

  const out = {
    runId: '20260827-monkey',
    started: findings[0]?.at,
    ended: new Date().toISOString(),
    findings,
    consoleErrors: consoleErrors.slice(0, 30),
    network5xx: network5xx.slice(0, 30),
  };
  fs.writeFileSync(path.join(reportDir, 'monkey-ui.json'), JSON.stringify(out, null, 2), 'utf8');
  console.log('\n=== SUMMARY ===');
  console.log('findings', findings.length, 'consoleErrors', consoleErrors.length, '5xx', network5xx.length);
}

main().catch((e) => {
  console.error(e);
  process.exit(2);
});

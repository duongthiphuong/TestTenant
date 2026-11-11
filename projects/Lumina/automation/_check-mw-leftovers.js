'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const BASE = 'https://lumina-qctechnology.ddns.me';
const ROOT = path.join(__dirname, '..');

function loadAccount(which) {
  const raw = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  if (which === 'admin') {
    const admin = raw.split(/User:/i)[0] || raw;
    return {
      email: (admin.match(/Email:\s*(\S+)/i) || [])[1],
      password: (admin.match(/Password:\s*(\S+)/i) || [])[1],
    };
  }
  const user = raw.split(/User:/i)[1] || '';
  return {
    email: (user.match(/Email:\s*(\S+)/i) || [])[1],
    password: (user.match(/Password:\s*(\S+)/i) || [])[1],
  };
}

async function login(page, acc) {
  await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1500);
  const email = page.locator('input[type="email"], input[name="email"], [data-testid="auth-email"]').first();
  const pass = page.locator('input[type="password"], [data-testid="auth-password"]').first();
  const submit = page.locator('button[type="submit"], [data-testid="auth-submit"]').first();
  await email.waitFor({ state: 'visible', timeout: 20000 });
  await email.fill(acc.email);
  await pass.fill(acc.password);
  await Promise.all([
    page.waitForResponse((r) => r.url().includes('/api/v1/auth/login'), { timeout: 20000 }).catch(() => null),
    submit.click(),
  ]);
  await page.waitForTimeout(2500);
  const token = await page.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'));
  if (!token) throw new Error('login fail ' + acc.email);
  return token.startsWith('Bearer') ? token : `Bearer ${token}`;
}

async function api(page, auth, urlPath) {
  const res = await page.request.get(`${BASE}${urlPath}`, { headers: { Authorization: auth } });
  return { status: res.status(), json: await res.json().catch(() => ({})) };
}

async function inventory(label, acc) {
  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const page = await browser.newPage();
  try {
    const auth = await login(page, acc);
    const ds = await api(page, auth, '/api/v1/datasets?page=1&page_size=100');
    const ch = await api(page, auth, '/api/v1/chats?page=1&page_size=100');
    const datasets = Array.isArray(ds.json?.data) ? ds.json.data : ds.json?.data?.datasets || [];
    const chats = Array.isArray(ch.json?.data) ? ch.json.data : ch.json?.data?.chats || [];
    const hitD = datasets.filter((d) => /QA-AUTOTEST|QA-XEM-MW|MW-|Mẫu Word|mau.?word/i.test(d.name || ''));
    const hitC = chats.filter((c) => /QA-AUTOTEST|QA-XEM-MW|MW-|Mẫu Word|mau.?word/i.test(c.name || ''));
    console.log(`\n=== ${label} (${acc.email}) ===`);
    console.log('datasets total', datasets.length, 'hit', hitD.length);
    hitD.forEach((d) => console.log('  DS:', d.name));
    console.log('chats total', chats.length, 'hit', hitC.length);
    hitC.slice(0, 40).forEach((c) => console.log('  CH:', c.name));
    return { ok: true, hitD, hitC };
  } catch (e) {
    console.log(`\n=== ${label} FAIL ===`, e.message);
    return { ok: false, error: e.message };
  } finally {
    await browser.close();
  }
}

(async () => {
  await inventory('ADMIN', loadAccount('admin'));
  // user from account.md (có thể lệch mật khẩu user vừa gửi)
  await inventory('USER_account.md', loadAccount('user'));
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

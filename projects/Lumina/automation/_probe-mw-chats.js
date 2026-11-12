'use strict';
const { chromium } = require('playwright');
const BASE = (process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me').replace(/\/$/, '');
const EMAIL = process.env.LUMINA_EMAIL;
const PASSWORD = process.env.LUMINA_PASSWORD;

async function login(page) {
  await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.getByTestId('auth-email').fill(EMAIL);
  await page.getByTestId('auth-password').fill(PASSWORD);
  await page
    .waitForFunction(() => {
      const b = document.querySelector('[data-testid="auth-submit"]');
      return b && !b.disabled;
    }, { timeout: 20000 })
    .catch(() => null);
  await Promise.all([
    page.waitForResponse((r) => r.url().includes('/api/v1/auth/login'), { timeout: 25000 }).catch(() => null),
    page.getByTestId('auth-submit').click({ force: true }),
  ]);
  await page.waitForTimeout(2500);
  const token = await page.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'));
  if (!token) throw new Error('LOGIN_FAIL');
  return token.startsWith('Bearer') ? token : `Bearer ${token}`;
}

(async () => {
  if (!EMAIL || !PASSWORD) throw new Error('thiếu credential');
  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const page = await browser.newPage();
  const auth = await login(page);
  const listRes = await page.request.get(`${BASE}/api/v1/chats?page=1&page_size=100`, {
    headers: { Authorization: auth },
  });
  const j = await listRes.json();
  const arr = j?.data?.items || j?.data || j?.items || [];
  const chats = Array.isArray(arr) ? arr : [];
  const qa = chats.filter((c) => /QA-XEM-MW|MW-(PICKER|A|B|C2?|D|E|F|G|H|CV|BC|BB|NQ|QD|CD|HC)\b/i.test(c.name || ''));
  const recent = chats.slice(0, 20).map((c) => ({
    id: c.id,
    name: (c.name || '').slice(0, 100),
    updated: c.updated_at || c.update_time || c.modified_at,
  }));
  console.log(JSON.stringify({ total: chats.length, qaCount: qa.length, qa: qa.map((c) => ({ id: c.id, name: c.name })), recent }, null, 2));

  const checkIds = [
    'ead009d0de7011f19c5cbf5447f8751a', // MW-CV
    'e7ac96f6de7011f1b668f7f24a3c43c1', // MW-A
    'ec6c724cde7011f18012dbff432bea54', // MW-QD
  ];
  for (const id of checkIds) {
    const detail = await page.request.get(`${BASE}/api/v1/chats/${id}`, { headers: { Authorization: auth } });
    const msgs = await page.request.get(`${BASE}/api/v1/chats/${id}/messages?page=1&page_size=50`, {
      headers: { Authorization: auth },
    });
    const dTxt = await detail.text();
    const mTxt = await msgs.text();
    console.log('\n===', id, 'detail', detail.status(), 'msgs', msgs.status());
    console.log('detail_snip', dTxt.slice(0, 400));
    console.log('msgs_snip', mTxt.slice(0, 500));
  }

  // Open one chat in UI and dump visible text length
  await page.goto(`${BASE}/tro-chuyen/e7ac96f6de7011f1b668f7f24a3c43c1`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(3000);
  const body = await page.evaluate(() => (document.body?.innerText || '').slice(0, 1500));
  console.log('\n=== UI MW-A body ===\n', body);
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

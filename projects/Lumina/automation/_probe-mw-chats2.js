'use strict';
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const BASE = (process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me').replace(/\/$/, '');
const EMAIL = process.env.LUMINA_EMAIL;
const PASSWORD = process.env.LUMINA_PASSWORD;
const OUT = path.join(__dirname, '..', 'results', 'mw-rebuild-2026-11-12T08-08-53');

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
  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const page = await browser.newPage();
  const auth = await login(page);

  // Dump MW-A chat detail name
  const detail = await (await page.request.get(`${BASE}/api/v1/chats/e7ac96f6de7011f1b668f7f24a3c43c1`, { headers: { Authorization: auth } })).json();
  console.log('MW-A name:', detail?.data?.name);
  console.log('MW-A keys:', Object.keys(detail?.data || {}));

  // Try session endpoints
  const id = 'e7ac96f6de7011f1b668f7f24a3c43c1';
  const candidates = [
    `/api/v1/chats/${id}/sessions?page=1&page_size=50`,
    `/api/v1/chats/${id}/dialogs?page=1&page_size=50`,
    `/api/v1/chats/${id}/conversation?page=1&page_size=50`,
    `/api/v1/dialogs?chat_id=${id}&page=1&page_size=50`,
    `/api/v1/sessions?chat_id=${id}&page=1&page_size=50`,
    `/api/v1/chats?keywords=QA-XEM-MW&page=1&page_size=50`,
    `/api/v1/chats?page=1&page_size=100&keywords=QA-XEM-MW`,
    `/api/v1/chats?page=1&page_size=100&name=QA-XEM-MW`,
  ];
  for (const p of candidates) {
    const r = await page.request.get(`${BASE}${p}`, { headers: { Authorization: auth } });
    const t = await r.text();
    console.log('\n', p, r.status(), t.slice(0, 280).replace(/\s+/g, ' '));
  }

  // Capture network while opening recent list UI
  const seen = [];
  page.on('response', async (res) => {
    const u = res.url();
    if (!/api\/v1/i.test(u)) return;
    if (!/chat|session|dialog|conversation|history|recent/i.test(u)) return;
    let body = '';
    try {
      body = (await res.text()).slice(0, 200);
    } catch {}
    seen.push({ status: res.status(), u, body });
  });
  await page.goto(`${BASE}/tro-chuyen`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(4000);
  // click Xem tất cả if present
  const xem = page.getByText(/Xem tất cả/i).first();
  if (await xem.count()) {
    await xem.click().catch(() => null);
    await page.waitForTimeout(2500);
  }
  const search = page.locator('input[placeholder*="Tìm" i], input[type="search"]').first();
  if (await search.count()) {
    await search.fill('QA-XEM-MW');
    await page.waitForTimeout(2000);
  }
  await page.screenshot({ path: path.join(OUT, 'evidence', 'PROBE-list.png'), fullPage: false }).catch(() => null);
  const text = await page.evaluate(() => (document.body?.innerText || '').slice(0, 2500));
  console.log('\n=== UI list ===\n', text);
  console.log('\n=== API seen ===\n', JSON.stringify(seen.slice(0, 40), null, 2));
  fs.writeFileSync(path.join(OUT, 'probe-apis.json'), JSON.stringify(seen, null, 2));
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

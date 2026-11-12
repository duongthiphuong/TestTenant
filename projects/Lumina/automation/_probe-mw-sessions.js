'use strict';
const { chromium } = require('playwright');
const seed = require('../results/mw-rebuild-2026-11-12T08-08-53/seed.json');
const BASE = (process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me').replace(/\/$/, '');
const EMAIL = process.env.LUMINA_EMAIL;
const PASSWORD = process.env.LUMINA_PASSWORD;

(async () => {
  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const page = await browser.newPage();
  let token = null;
  for (let attempt = 1; attempt <= 4; attempt++) {
    await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(800 * attempt);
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
    await page.waitForTimeout(2800);
    token = await page.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'));
    if (token) break;
    await page.waitForTimeout(3000 * attempt);
  }
  if (!token) throw new Error('LOGIN_FAIL');
  const auth = token.startsWith('Bearer') ? token : `Bearer ${token}`;

  const rows = [];
  for (const [caseId, chat] of Object.entries(seed.chatMap)) {
    const r = await page.request.get(`${BASE}/api/v1/chats/${chat.id}/sessions?page=1&page_size=20`, {
      headers: { Authorization: auth },
    });
    const j = await r.json();
    const sessions = j?.data || [];
    const summary = sessions.map((s) => {
      const msgs = s.messages || [];
      const userMsgs = msgs.filter((m) => /user/i.test(m.role || ''));
      const firstUser = (userMsgs[0]?.content || '').replace(/\s+/g, ' ').slice(0, 70);
      return { sid: s.id, msgCount: msgs.length, firstUser };
    });
    rows.push({ caseId, chatId: chat.id, sessions: summary.length, detail: summary });
  }
  console.log(JSON.stringify(rows, null, 2));
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

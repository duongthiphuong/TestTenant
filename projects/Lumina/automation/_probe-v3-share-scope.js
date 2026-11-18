'use strict';
const { chromium } = require('playwright');
const BASE = 'https://lumina-qctechnology.ddns.me';

(async () => {
  const b = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto(BASE + '/login-next', { waitUntil: 'domcontentloaded' });
  await p.getByTestId('auth-email').fill('admin.video.hd@lumina.local');
  await p.getByTestId('auth-password').fill('VideoHd@2026');
  await Promise.all([
    p.waitForResponse((r) => r.url().includes('/api/v1/auth/login'), { timeout: 20000 }).catch(() => null),
    p.getByTestId('auth-submit').click(),
  ]);
  await p.waitForTimeout(1200);
  await p.goto(BASE + '/tro-chuyen', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(1200);
  const close = p.getByRole('button', { name: /^Đóng$/i }).first();
  if (await close.isVisible().catch(() => false)) await close.click().catch(() => null);

  await p.getByRole('button', { name: /Tạo trợ lý AI/i }).first().click();
  const dlg = p.getByRole('dialog');
  await dlg.waitFor({ state: 'visible' });
  await dlg.getByText(/^Nhóm$/).first().click();
  await p.waitForTimeout(700);
  console.log('MODAL_GROUP', (await dlg.innerText()).replace(/\n+/g, ' | ').slice(0, 1000));
  await p.keyboard.press('Escape');
  await p.waitForTimeout(500);

  const icons = await p.evaluate(() =>
    [...document.querySelectorAll('button,a,[role=button]')]
      .filter((e) => {
        const t = (
          (e.getAttribute('aria-label') || '') +
          ' ' +
          (e.getAttribute('title') || '') +
          ' ' +
          (e.innerText || '')
        ).toLowerCase();
        return /chia sẻ|share/.test(t);
      })
      .map((e) => ({
        t: (e.getAttribute('aria-label') || e.getAttribute('title') || e.innerText || '').slice(0, 80),
        visible: !!e.offsetParent,
      })),
  );
  console.log('SHARE_ICONS', icons.slice(0, 20));

  // open first assistant then look share in chat header
  const card = p.locator('main').getByText(/\[AI\]|Hỏi đáp|pháp chế|hướng dẫn/i).first();
  if (await card.count()) {
    await card.click();
    await p.waitForTimeout(1500);
    console.log('CHAT_URL', p.url());
    const shareInChat = await p.evaluate(() =>
      [...document.querySelectorAll('button,a,[role=button]')]
        .filter((e) => {
          const t = (
            (e.getAttribute('aria-label') || '') +
            ' ' +
            (e.getAttribute('title') || '') +
            ' ' +
            (e.innerText || '')
          ).toLowerCase();
          return /chia sẻ|share/.test(t);
        })
        .map((e) => (e.getAttribute('aria-label') || e.getAttribute('title') || e.innerText || '').slice(0, 80)),
    );
    console.log('SHARE_IN_CHAT', shareInChat);
    if (shareInChat.length) {
      const btn = p.getByRole('button', { name: /Chia sẻ/i }).or(p.locator('[aria-label*="Chia sẻ" i]')).first();
      if (await btn.count()) {
        await btn.click({ force: true });
        await p.waitForTimeout(1000);
        const body = (await p.locator('body').innerText()).replace(/\n+/g, ' | ').slice(0, 900);
        console.log('SHARE_UI', body);
      }
    }
  }

  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

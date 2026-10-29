'use strict';
const fs = require('fs');
const path = require('path');
const L = require('./w5-lib');
const { chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright'));
const FX = path.join(__dirname, '..', '..', 'shared', 'upload-fixtures', 'data', 'valid', 'valid_pdf_1KB.pdf');

(async () => {
  const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const browser = await chromium.launch({ headless: true, executablePath: fs.existsSync(edge) ? edge : undefined });
  const adm = await L.login(browser, 'admin_A');
  const p = adm.page;
  await p.goto(L.BASE + '/admin/votings/surveys', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await p.waitForTimeout(2500);
  const add = p.locator('button').filter({ hasText: /Thêm mới/ });
  for (let i = (await add.count()) - 1; i >= 0; i--) {
    if (await add.nth(i).isVisible().catch(() => false)) { await add.nth(i).click({ timeout: 8000 }); break; }
  }
  await p.waitForTimeout(3000);
  const d = p.locator('.ant-modal-container, .ant-modal-content').filter({ hasText: /phiếu biểu quyết/i }).last();
  await d.locator('input[maxlength="256"]').first().fill('QA-AUTOTEST VIEW4 ' + Date.now());
  await d.locator('button').filter({ hasText: /Thêm tài liệu/ }).last().click({ force: true });
  await p.waitForTimeout(1200);
  const pop = p.locator('.ant-modal-container, .ant-modal-content').filter({ hasText: /Kéo file|Xác nhận/i }).last();
  await pop.locator('input[type=file]').last().setInputFiles({
    name: 'QA-AUTOTEST VIEW4 A.pdf', mimeType: 'application/pdf', buffer: fs.readFileSync(FX),
  });
  await p.waitForTimeout(1000);
  await pop.locator('button').filter({ hasText: /^Xác nhận$/ }).last().click({ force: true });
  await p.waitForTimeout(2000);

  // Click đúng aria-label="Xem" trong modal form (có thể Playwright coi không visible → DOM click)
  const clicked = await p.evaluate(() => {
    const form = [...document.querySelectorAll('.ant-modal-container, .ant-modal-content')]
      .find((e) => /phiếu biểu quyết|Tạo mới/i.test(e.innerText || ''));
    const root = form || document;
    const btns = [...root.querySelectorAll('button[aria-label="Xem"]')];
    const t = btns.find((b) => b.getClientRects().length) || btns[btns.length - 1];
    if (!t) return { ok: false, n: btns.length };
    t.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
    return { ok: true, n: btns.length, aria: t.getAttribute('aria-label') };
  });
  console.log('clicked', clicked);
  await p.waitForTimeout(4000);
  console.log('url after', p.url());

  const dump = await p.evaluate(() => {
    const vis = (e) => e.getClientRects().length > 0;
    return {
      url: location.href,
      titles: [...document.querySelectorAll('.ant-modal-title, .ant-drawer-title, [class*="viewer"] h1, [class*="viewer"] h2, .ant-modal-container')]
        .filter(vis).map((e) => (e.innerText || '').replace(/\s+/g, ' ').slice(0, 120)),
      modals: [...document.querySelectorAll('.ant-modal-container, .ant-modal-content, .ant-drawer-content')]
        .filter(vis).map((e) => ({
          cls: (e.className || '').toString().slice(0, 60),
          t: (e.innerText || '').replace(/\s+/g, ' ').slice(0, 300),
          btns: [...e.querySelectorAll('button')].map((b) => (b.getAttribute('aria-label') || b.innerText || '').replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, 20),
        })),
      iframes: [...document.querySelectorAll('iframe')].filter(vis).map((e) => e.src || e.getAttribute('src') || '(no src)'),
      bodySlice: document.body.innerText.replace(/\s+/g, ' ').slice(0, 500),
      anyViewer: !!document.querySelector('[class*="viewer"], [class*="Viewer"], [class*="pdf"], canvas, embed, object'),
      viewerEls: [...document.querySelectorAll('[class*="viewer"], [class*="Viewer"], canvas, embed, object, .react-pdf')]
        .filter(vis).map((e) => ({ tag: e.tagName, cls: (e.className || '').toString().slice(0, 80) })).slice(0, 10),
    };
  });
  console.log(JSON.stringify(dump, null, 2));
  await p.screenshot({ path: path.join(__dirname, 'results', '_tmp-view4.png'), fullPage: false }).catch(() => null);
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });

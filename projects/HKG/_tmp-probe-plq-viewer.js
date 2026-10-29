'use strict';
/** Probe: gắn PDF trên form phiếu → dump DOM quanh icon mắt → click → xem có viewer không. */
const fs = require('fs');
const path = require('path');
const L = require('./w5-lib');
const { chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright'));

const FX = path.join(__dirname, '..', '..', 'shared', 'upload-fixtures', 'data', 'valid', 'valid_pdf_1KB.pdf');

(async () => {
  const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const browser = await chromium.launch({
    headless: true,
    executablePath: fs.existsSync(edge) ? edge : undefined,
  });
  const ct = await L.login(browser, 'admin_A');
  const p = ct.page;
  await p.goto(L.BASE + '/admin/votings/surveys', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(2000);
  await p.getByRole('button', { name: /Thêm mới/ }).last().click();
  await p.waitForTimeout(3000);
  const d = p.locator('.ant-modal-container, .ant-modal-content').filter({ hasText: /phiếu biểu quyết/i }).last();
  await d.locator('input[maxlength="256"]').first().fill('QA-AUTOTEST VIEWPROBE ' + Date.now());
  // chọn người tối thiểu nếu bắt buộc
  for (const lab of [/Người điều hành/, /biểu quyết/]) {
    const sel = d.locator('.ant-form-item').filter({ hasText: lab }).locator('.ant-select').first();
    if (await sel.count()) {
      await sel.click().catch(() => null);
      await p.waitForTimeout(500);
      await p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option').first().click().catch(() => null);
      await p.keyboard.press('Escape').catch(() => null);
    }
  }
  await d.getByRole('button', { name: /Thêm tài liệu/ }).click();
  await p.waitForTimeout(1500);
  const pop = p.locator('.ant-modal-content').filter({ hasText: /Thêm tài liệu|Kéo file|Xác nhận/ }).last();
  const name = 'QA-AUTOTEST VIEWPROBE A.pdf';
  await pop.locator('input[type=file]').last().setInputFiles({ name, mimeType: 'application/pdf', buffer: fs.readFileSync(FX) });
  await p.waitForTimeout(1500);
  await pop.getByRole('button', { name: /^Xác nhận$/ }).click().catch(() => null);
  await p.waitForTimeout(2000);

  const dump = await d.evaluate((root) => {
    const text = root.innerText.replace(/\s+/g, ' ').slice(0, 500);
    const eyes = [...root.querySelectorAll('.anticon-eye, [aria-label*="Xem"], [title*="Xem"], button')]
      .filter((e) => e.getClientRects().length)
      .slice(0, 30)
      .map((e) => ({
        tag: e.tagName,
        cls: (e.className || '').toString().slice(0, 80),
        aria: e.getAttribute('aria-label') || e.getAttribute('title') || '',
        txt: (e.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 40),
        html: e.outerHTML.slice(0, 180),
      }));
    const fileBits = [...root.querySelectorAll('*')].filter((e) => /VIEWPROBE A\.pdf|\.pdf/i.test(e.innerText || '') && e.children.length < 8)
      .slice(0, 10)
      .map((e) => ({ tag: e.tagName, cls: (e.className || '').toString().slice(0, 60), t: (e.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 80) }));
    return { text, eyes, fileBits };
  });
  console.log('DUMP', JSON.stringify(dump, null, 2));

  // thử click mọi ứng viên mắt
  for (const sel of [
    'button:has(.anticon-eye)',
    '.anticon-eye',
    '[aria-label*="Xem" i]',
    '[title*="Xem" i]',
    'span.anticon-eye',
  ]) {
    const n = await d.locator(sel).count();
    console.log('count', sel, n);
    if (!n) continue;
    await d.locator(sel).first().click({ force: true, timeout: 5000 }).catch((e) => console.log('click fail', sel, e.message.split('\n')[0]));
    await p.waitForTimeout(2000);
    const after = await p.evaluate(() => ({
      mods: [...document.querySelectorAll('.ant-modal-content, .ant-drawer-content, iframe, [class*="viewer"], [class*="Viewer"]')]
        .filter((e) => e.getClientRects().length)
        .map((e) => ({ tag: e.tagName, cls: (e.className || '').toString().slice(0, 60), t: (e.innerText || e.getAttribute('src') || '').replace(/\s+/g, ' ').trim().slice(0, 100) })),
      url: location.href,
    }));
    console.log('AFTER', sel, JSON.stringify(after));
    if (after.mods.length > 1 || after.mods.some((m) => /iframe|viewer|pdf/i.test(m.tag + m.cls + m.t))) break;
  }

  const shot = path.join(__dirname, 'results', '_probe-plq-viewer.png');
  fs.mkdirSync(path.dirname(shot), { recursive: true });
  await p.screenshot({ path: shot, fullPage: true }).catch(() => null);
  console.log('shot', shot);
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });

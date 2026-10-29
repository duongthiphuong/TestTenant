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
  await p.waitForTimeout(3000);
  console.log('url', p.url());

  // clickBtn style: visible Thêm mới from bottom
  const add = p.locator('button').filter({ hasText: /Thêm mới/ });
  const n = await add.count();
  console.log('them moi count', n);
  let clicked = false;
  for (let i = n - 1; i >= 0; i--) {
    const b = add.nth(i);
    if (await b.isVisible().catch(() => false)) {
      const box = await b.boundingBox().catch(() => null);
      console.log('click them moi idx', i, box);
      await b.click({ timeout: 8000 });
      clicked = true;
      break;
    }
  }
  console.log('clicked add', clicked);
  await p.waitForTimeout(4000);

  const dump = await p.evaluate(() => ({
    url: location.href,
    modals: [...document.querySelectorAll('.ant-modal-content, .ant-drawer-content, .ant-modal-container')]
      .map((e) => ({
        vis: !!e.getClientRects().length,
        t: (e.innerText || '').replace(/\s+/g, ' ').slice(0, 200),
        cls: (e.className || '').toString().slice(0, 60),
      })),
    titles: [...document.querySelectorAll('.ant-modal-title, .ant-drawer-title, h1, h2')]
      .filter((e) => e.getClientRects().length)
      .map((e) => (e.innerText || '').replace(/\s+/g, ' ').slice(0, 80)),
  }));
  console.log(JSON.stringify(dump, null, 2));

  // Ant Design 5: form nằm trong .ant-modal-container (không phải .ant-modal-content)
  const d = p.locator('.ant-modal-container, .ant-modal-content, .ant-drawer-content')
    .filter({ hasText: /phiếu biểu quyết/i }).last();
  console.log('form modal count', await d.count());
  if (!(await d.count())) {
    await browser.close();
    return;
  }

  await d.locator('input[maxlength="256"]').first().fill('QA-AUTOTEST VIEW3 ' + Date.now());
  await d.locator('button').filter({ hasText: /Thêm tài liệu/ }).last().click({ force: true, timeout: 8000 }).catch((e) => console.log('them tl err', e.message));
  await p.waitForTimeout(1500);
  const pop = p.locator('.ant-modal-container, .ant-modal-content').filter({ hasText: /Xác nhận|Kéo file|tài liệu/i }).last();
  console.log('upload pop', await pop.count(), (await pop.innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 120));
  if (await pop.count()) {
    const fileInp = pop.locator('input[type=file]').last();
    console.log('file input', await fileInp.count());
    if (await fileInp.count()) {
      await fileInp.setInputFiles({
        name: 'QA-AUTOTEST VIEW3 A.pdf',
        mimeType: 'application/pdf',
        buffer: fs.readFileSync(FX),
      });
      await p.waitForTimeout(1200);
      await pop.locator('button').filter({ hasText: /^Xác nhận$/ }).last().click({ force: true }).catch(() => null);
      await p.waitForTimeout(2000);
    }
  }

  const info = await p.evaluate(() => {
    const eyes = [...document.querySelectorAll('.anticon-eye, [class*="eye"], [aria-label*="Xem"], [title*="Xem"]')]
      .filter((e) => e.getClientRects().length)
      .map((e) => ({
        tag: e.tagName,
        cls: (e.className || '').toString().slice(0, 80),
        aria: e.getAttribute('aria-label') || e.getAttribute('title') || '',
        parent: (e.parentElement && e.parentElement.outerHTML || '').slice(0, 200),
        near: ((e.closest('tr,li,div') || e).innerText || '').replace(/\s+/g, ' ').slice(0, 100),
      }));
    return {
      eyes: eyes.length,
      eyeDetail: eyes.slice(0, 5),
      pdf: /VIEW3 A\.pdf/.test(document.body.innerText),
      bodyHit: (document.body.innerText.match(/VIEW3[^\n]{0,40}/) || [])[0] || null,
    };
  });
  console.log(JSON.stringify(info, null, 2));

  p.once('popup', (pg) => console.log('POPUP', pg.url()));
  const ctxPromise = p.context().waitForEvent('page', { timeout: 4000 }).catch(() => null);
  const did = await p.evaluate(() => {
    const eye = document.querySelector('.anticon-eye');
    if (!eye) return { ok: false };
    const t = eye.closest('button,a,[role=button]') || eye;
    t.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
    return { ok: true, html: (t.outerHTML || '').slice(0, 180) };
  });
  console.log('clicked eye', did);
  const newPage = await ctxPromise;
  await p.waitForTimeout(2500);
  if (newPage) console.log('NEW PAGE', newPage.url());

  const after = await p.evaluate(() => ({
    url: location.href,
    mods: [...document.querySelectorAll('.ant-modal-content, .ant-drawer-content, iframe, [class*="viewer"], [class*="Viewer"]')]
      .filter((e) => e.getClientRects().length)
      .map((e) => ({
        tag: e.tagName,
        cls: (e.className || '').toString().slice(0, 80),
        t: (e.innerText || e.src || '').replace(/\s+/g, ' ').slice(0, 150),
      })),
  }));
  console.log(JSON.stringify(after, null, 2));
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

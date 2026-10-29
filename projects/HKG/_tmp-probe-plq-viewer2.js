'use strict';
/** Dùng đúng openCreate/ganTep handler → dump + click mắt + bắt popup/viewer. */
const fs = require('fs');
const path = require('path');
const L = require('./w5-lib');
const { chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright'));
const H0 = require('./w5-handlers');
const HB = require('./w5-handlers-plq-b')(H0);

(async () => {
  const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const browser = await chromium.launch({ headless: true, executablePath: fs.existsSync(edge) ? edge : undefined });
  const S = await L.bootWave5(browser).catch(async () => {
    // fallback minimal ctx
    const adm = await L.login(browser, 'admin_A');
    const ids = {};
    for (const a of ['chu_tri', 'thu_ky', 'thanh_vien']) {
      ids[a] = ((await adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(L.loadAlias(a).user))).json || {}).id;
    }
    return { adm, sess: { chu_tri: await L.login(browser, 'chu_tri'), thanh_vien: await L.login(browser, 'thanh_vien') }, ids, browser };
  });
  const ctx = {
    S, code: 'VIEW2', title: (s) => `QA-AUTOTEST VIEW2 ${L.RUN_ID}${s ? ' ' + s : ''}`,
    blocked: (c, m) => { throw Object.assign(new Error(m), { blocked: c }); },
    part: () => {}, lesson: () => {}, shot: async () => null, evDir: path.join(__dirname, 'results'),
  };
  // nếu bootWave5 không có — tự gắn
  if (!S.adm) {
    ctx.S = S;
  }
  const handlerOpen = HB.PLQ_81;
  // gọi nội bộ: tái dùng bằng cách require lại đoạn dien — chạy PLQ_81 logic rút
  const FX = path.join(__dirname, '..', '..', 'shared', 'upload-fixtures', 'data', 'valid', 'valid_pdf_1KB.pdf');
  // Minimal: login admin, open surveys, Thêm mới via clickVisible pattern
  const adm = ctx.S.adm || ctx.S;
  const p = adm.page;
  await p.goto(L.BASE + '/admin/votings/surveys', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await p.waitForTimeout(2500);
  console.log('url', p.url());
  const btns = await p.locator('button').evaluateAll((els) => els.filter((e) => e.getClientRects().length).map((e) => (e.innerText || '').replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, 40));
  console.log('buttons', btns);
  const add = p.locator('button').filter({ hasText: /Thêm mới/ });
  console.log('Thêm mới count', await add.count());
  for (let i = (await add.count()) - 1; i >= 0; i--) {
    if (await add.nth(i).isVisible().catch(() => false)) {
      await add.nth(i).click({ timeout: 8000 }).catch((e) => console.log('click them moi', e.message.split('\n')[0]));
      break;
    }
  }
  await p.waitForTimeout(3000);
  const d = p.locator('.ant-modal-content').filter({ hasText: /phiếu/i }).last();
  console.log('modal', await d.count(), (await d.innerText().catch(() => '')).slice(0, 120));
  if (!(await d.count())) { await browser.close(); return; }
  await d.locator('input[maxlength="256"]').first().fill('QA-AUTOTEST VIEW2 ' + Date.now()).catch(() => null);
  // gắn file
  const them = d.locator('button').filter({ hasText: /Thêm tài liệu/ });
  await them.last().click({ force: true, timeout: 8000 }).catch((e) => console.log('them tl', e.message.split('\n')[0]));
  await p.waitForTimeout(1500);
  const pop = p.locator('.ant-modal-content').filter({ hasText: /Xác nhận|Kéo file|Thêm tài liệu/ }).last();
  await pop.locator('input[type=file]').last().setInputFiles({ name: 'QA-AUTOTEST VIEW2 A.pdf', mimeType: 'application/pdf', buffer: fs.readFileSync(FX) });
  await p.waitForTimeout(1500);
  await pop.locator('button').filter({ hasText: /^Xác nhận$/ }).last().click({ force: true }).catch(() => null);
  await p.waitForTimeout(2000);
  const html = await d.evaluate(() => {
    const eyes = [...document.querySelectorAll('.anticon-eye, [class*="eye"]')].map((e) => ({
      vis: !!e.getClientRects().length, parent: e.parentElement && e.parentElement.outerHTML.slice(0, 200),
    }));
    return { eyes, snippet: document.body.innerHTML.includes('anticon-eye'), textHasPdf: /VIEW2 A\.pdf/.test(document.body.innerText) };
  });
  console.log('eyes', JSON.stringify(html));
  const popP = p.waitForEvent('popup', { timeout: 5000 }).catch(() => null);
  const clicked = await p.evaluate(() => {
    const eye = document.querySelector('.anticon-eye');
    if (!eye) return false;
    (eye.closest('button') || eye).click();
    return true;
  });
  console.log('clicked', clicked);
  const popup = await popP;
  console.log('popup', popup && popup.url());
  await p.waitForTimeout(2500);
  const after = await p.evaluate(() => [...document.querySelectorAll('.ant-modal-content, iframe, [class*="viewer"]')].filter((e) => e.getClientRects().length).map((e) => ({ tag: e.tagName, t: (e.innerText || e.src || '').slice(0, 100) })));
  console.log('after', JSON.stringify(after));
  await p.screenshot({ path: path.join(__dirname, 'results', '_probe-view2.png') }).catch(() => null);
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });

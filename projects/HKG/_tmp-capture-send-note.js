'use strict';
/** Vào phòng → Bắt đầu → mở Ghi chú → gửi 1 dòng → in mọi /api/ liên quan. */
const fs = require('fs');
const path = require('path');
const L = require('./w3-lib');
const { chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright'));

(async () => {
  const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const browser = await chromium.launch({
    headless: true,
    executablePath: fs.existsSync(edge) ? edge : undefined,
  });
  const adm = await L.login(browser, 'admin_A');
  const ids = {};
  for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) {
    ids[a] = ((await adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(L.loadAlias(a).user))).json || {}).id;
  }
  const tpl = await L.findTemplate(adm);
  const meeting = await L.seedMeeting(adm, ids, tpl, { tag: 'NOTEPROBE', startInMin: 0, durMin: 90 });
  console.log('meeting', meeting.id, meeting.title);

  const ct = await L.login(browser, 'chu_tri');
  const apiCalls = [];
  ct.page.on('response', async (res) => {
    const u = res.url();
    if (!u.includes('/api/')) return;
    let body = '';
    try { body = (await res.text()).slice(0, 500); } catch (_) {}
    apiCalls.push({
      status: res.status(),
      method: res.request().method(),
      path: u.replace(L.BASE, '').split('?')[0],
      qs: u.includes('?') ? u.split('?')[1].slice(0, 120) : '',
      req: (res.request().postData() || '').slice(0, 300),
      body,
    });
  });

  await ct.page.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${meeting.id}`, { waitUntil: 'domcontentloaded' });
  await ct.page.waitForTimeout(3000);
  await ct.page.getByRole('button', { name: /Xác nhận tham gia/ }).first().click({ timeout: 5000 }).catch(() => null);
  await ct.page.waitForTimeout(800);
  await ct.page.getByRole('button', { name: /Tham gia phiên họp/ }).first().click({ timeout: 12000 }).catch(() => null);
  await ct.page.waitForTimeout(4000);
  console.log('after join', ct.page.url());

  const sb = ct.page.locator('button').filter({ hasText: /Bắt đầu phiên họp/ });
  if (await sb.count()) {
    await sb.last().click();
    await ct.page.waitForTimeout(800);
    await ct.page.getByRole('button', { name: /Đồng ý|Xác nhận|OK|Bắt đầu/ }).last().click().catch(() => null);
    await ct.page.waitForTimeout(4000);
  }
  console.log('after start', ct.page.url());

  // open notes dock
  const loc = ct.page.locator('button:has([aria-label="edit"])');
  const n = await loc.count();
  const vh = (ct.page.viewportSize() || { height: 900 }).height;
  let best = null; let y = -1;
  for (let i = 0; i < n; i++) {
    const b = loc.nth(i);
    if (!(await b.isVisible().catch(() => false))) continue;
    const box = await b.boundingBox();
    if (box && box.y > vh - 180 && box.y >= y) { y = box.y; best = b; }
  }
  if (!best && n) best = loc.last();
  if (best) await best.click();
  await ct.page.waitForTimeout(2000);
  const hasSend = await ct.page.getByRole('button', { name: /Gửi ghi chú/ }).count();
  console.log('hasSend', hasSend, 'editButtons', n);

  const before = apiCalls.length;
  if (hasSend) {
    const marker = 'QA-AUTOTEST NOTEPROBE ' + Date.now();
    const ta = ct.page.locator('textarea:visible').last();
    if (await ta.count()) await ta.fill(marker);
    else {
      await ct.page.locator('[contenteditable="true"]:visible').last().click().catch(() => null);
      await ct.page.keyboard.insertText(marker);
    }
    await ct.page.getByRole('button', { name: /Gửi ghi chú/ }).first().click();
    await ct.page.waitForTimeout(4000);
    console.log('marker', marker);
    console.log('UI has marker', await ct.page.evaluate((m) => document.body.innerText.includes(m), marker));
  } else {
    await ct.page.screenshot({ path: path.join(__dirname, 'results', '_note-probe-no-send.png') }).catch(() => null);
  }

  const after = apiCalls.slice(before);
  console.log('API during/after send:');
  for (const c of after) {
    console.log(JSON.stringify(c));
  }
  console.log('ALL api paths unique:', [...new Set(apiCalls.map((c) => c.method + ' ' + c.path))].join('\n'));

  await L.cleanupMeeting(adm, meeting.id, meeting.title).catch(() => null);
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

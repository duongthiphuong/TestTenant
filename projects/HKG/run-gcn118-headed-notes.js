'use strict';
/**
 * Headed GCN_118 — Ghi chú cần phiên Đang diễn ra (QA 29/10).
 * Seed API → chu_tri vào phòng → Bắt đầu phiên → 2 tab Ghi chú → pause.
 *   node --use-system-ca projects/HKG/run-gcn118-headed-notes.js
 */
const path = require('path');
const fs = require('fs');
const L = require('./w3-lib');
const { chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright'));

const OUT = path.join(__dirname, 'results', 'gcn118-headed-' + new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19));
fs.mkdirSync(OUT, { recursive: true });

async function goScheduler(page, meetingId) {
  await page.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${meetingId}`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
  await page.waitForTimeout(2500);
}

async function tryJoin(page) {
  await page.getByText('Thông tin người tham dự').first().waitFor({ timeout: 15000 }).catch(() => null);
  await page.getByRole('button', { name: /Xác nhận tham gia/ }).first().click({ timeout: 5000 }).catch(() => null);
  await page.waitForTimeout(800);
  await page.getByRole('button', { name: /Tham gia phiên họp/ }).first().click({ timeout: 10000 }).catch(() => null);
  await page.waitForTimeout(3500);
  if (!/join=1/.test(page.url())) {
    await page.getByRole('button', { name: /Tham gia phiên họp|Vào phòng|Vào phiên/ }).first().click({ timeout: 8000 }).catch(() => null);
    await page.waitForTimeout(3000);
  }
  return /join=1/.test(page.url());
}

async function startMeeting(page) {
  const sb = page.locator('button').filter({ hasText: /Bắt đầu phiên họp/ });
  if (!(await sb.count())) {
    console.log('không thấy nút «Bắt đầu phiên họp» — có thể đã bắt đầu hoặc chưa vào phòng');
    return false;
  }
  await sb.last().click().catch(() => null);
  await page.waitForTimeout(1000);
  await page.getByRole('button', { name: /Đồng ý|Xác nhận|OK|Bắt đầu/ }).last().click().catch(() => null);
  await page.waitForTimeout(4000);
  const txt = await page.evaluate(() => document.body.innerText.slice(0, 2000));
  return /Đang diễn ra|Bắt đầu phiên họp/.test(txt);
}

async function openNotes(page) {
  if (await page.getByRole('button', { name: /Gửi ghi chú/ }).count()) return true;
  const loc = page.locator('button:has([aria-label="edit"])');
  const n = await loc.count();
  const vh = (page.viewportSize() || { height: 900 }).height;
  let best = null; let y = -1;
  for (let i = 0; i < n; i++) {
    const b = loc.nth(i);
    if (!(await b.isVisible().catch(() => false))) continue;
    const box = await b.boundingBox();
    if (box && box.y > vh - 180 && box.y >= y) { y = box.y; best = b; }
  }
  if (!best && n) best = loc.last();
  if (best) await best.click({ timeout: 5000 }).catch(() => null);
  await page.waitForTimeout(1500);
  if (await page.getByRole('button', { name: /Gửi ghi chú/ }).count()) return true;
  await page.getByText(/^\s*Ghi chú\s*$/).first().click({ timeout: 3000 }).catch(() => null);
  await page.waitForTimeout(1000);
  return (await page.getByRole('button', { name: /Gửi ghi chú/ }).count()) > 0;
}

async function sendNote(page, text) {
  const ta = page.locator('textarea:visible').last();
  if (await ta.count()) await ta.fill(text);
  else {
    const ce = page.locator('[contenteditable="true"]:visible').last();
    await ce.click().catch(() => null);
    await page.keyboard.insertText(text);
  }
  await page.getByRole('button', { name: /Gửi ghi chú/ }).first().click().catch(() => null);
  await page.waitForTimeout(1500);
}

(async () => {
  console.log('OUT', OUT);
  console.log('QA: Ghi chú chỉ gửi được khi phiên Đang diễn ra → sẽ bấm «Bắt đầu phiên họp».');
  const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const browser = await chromium.launch({
    headless: false,
    slowMo: 60,
    executablePath: fs.existsSync(edge) ? edge : undefined,
  });
  const adm = await L.login(browser, 'admin_A');
  const ids = {};
  for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) {
    ids[a] = ((await adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(L.loadAlias(a).user))).json || {}).id;
  }
  const tpl = await L.findTemplate(adm);
  // Khung giờ bắt đầu ≈ ngay bây giờ → chu_tri Bắt đầu được (không chờ 1 phút).
  const meeting = await L.seedMeeting(adm, ids, tpl, { tag: 'GCN118H', startInMin: 0, durMin: 120 });
  console.log('phiên', meeting.id, meeting.title);
  await adm.page.close().catch(() => null);

  const ct = await L.login(browser, 'chu_tri');
  await goScheduler(ct.page, meeting.id);
  await ct.page.waitForTimeout(3000);
  let inRoom = await tryJoin(ct.page);
  console.log('tab1 inRoom', inRoom, ct.page.url());
  const started = await startMeeting(ct.page);
  console.log('đã Bắt đầu phiên', started);
  await ct.page.screenshot({ path: path.join(OUT, '01-sau-bat-dau.png') }).catch(() => null);

  const p2 = await ct.ctx.newPage();
  await goScheduler(p2, meeting.id);
  const in2 = await tryJoin(p2);
  console.log('tab2 inRoom', in2, p2.url());

  await ct.page.bringToFront().catch(() => null);
  let notes = await openNotes(ct.page);
  console.log('panel tab1', notes);
  if (notes) {
    const goc = `QA-AUTOTEST GCN_118 ${L.RUN_ID} GC-gốc`;
    await sendNote(ct.page, goc);
    console.log('đã gửi ghi chú gốc');
  }
  await openNotes(p2).catch(() => null);

  await ct.page.screenshot({ path: path.join(OUT, 'tab1.png') }).catch(() => null);
  await p2.screenshot({ path: path.join(OUT, 'tab2.png') }).catch(() => null);

  console.log('\n========== HƯỚNG DẪN ==========');
  console.log('Phiên đã cố Bắt đầu. 1 cửa sổ chu_tri · 2 TAB.');
  console.log('1) Tab nào chưa vào phòng: Tham gia phiên họp.');
  console.log('2) Dock dưới → icon bút → Gửi ghi chú (chỉ khi Đang diễn ra).');
  console.log('3) Sửa/lưu đè cùng 1 ghi chú 2 tab → F5 → còn 1 dòng?');
  console.log('4) Resume Inspector.');
  console.log('===============================\n');
  await ct.page.pause();

  await ct.page.screenshot({ path: path.join(OUT, 'sau-manual-tab1.png') }).catch(() => null);
  await p2.screenshot({ path: path.join(OUT, 'sau-manual-tab2.png') }).catch(() => null);

  try {
    const adm2 = await L.login(browser, 'admin_A');
    console.log('dọn', await L.cleanupMeeting(adm2, meeting.id, meeting.title));
  } catch (e) {
    console.log('dọn lỗi', String(e.message || e).slice(0, 200));
  }
  await browser.close();
  console.log('Xong. Ảnh:', OUT);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

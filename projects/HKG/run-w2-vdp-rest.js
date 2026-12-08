/** Vòng đời phiên còn thiếu — HKG_VDP_* chưa có kết quả đo.
 *  Bỏ lane security (VDP_76, 77, 78).
 *  Case cần Đang diễn ra / Hoàn thành (NEED_START): chạy riêng
 *    node --use-system-ca projects/HKG/run-w2-vdp-start.js
 *  (Q-HKG-106 đã đóng D-32 — seed Công bố → Bắt đầu, dọn SC_CHAY).
 *  node --use-system-ca projects/HKG/run-w2-vdp-rest.js [ID,ID…]
 */
const fs = require('fs'), path = require('path'), cp = require('child_process');
const W = require('./run-w2-lib.js');

const self = W.SELFTEST();
const sm = String(self).match(/(\d+)\/(\d+).*?(\d+)\/(\d+)/);
if (!sm || sm[1] !== sm[2] || sm[3] !== sm[4]) {
  console.error('[Casey] Cổng dụng cụ đo: KHÔNG ĐẠT. Self-test ' + self + ' — dừng, không chạy batch.');
  process.exit(2);
}
if (!fs.existsSync(path.join(__dirname, 'account.md'))) {
  console.error('[Casey] Thiếu tài khoản test — chưa chạy được case nào cần đăng nhập. Cần account.md (không commit).');
  process.exit(2);
}
const yml = fs.readFileSync(path.join(__dirname, 'testproject.yml'), 'utf8');
// FE 2026-11+: imeeting.ddns.net (yml liệt kê); không còn khóa cứng hopkhonggiay
const allowed = [...yml.matchAll(/https:\/\/[^\s"']+/g)].map((m) => m[0].replace(/\/$/, ''));
if (!allowed.includes(W.BASE.replace(/\/$/, ''))) {
  console.error('[Casey] Target thực tế lệch testproject.yml. BASE=' + W.BASE + ' · allowed=' + allowed.join(','));
  process.exit(2);
}
let commit = 'không đọc được';
try { commit = cp.execSync('git rev-parse --short HEAD', { cwd: __dirname, encoding: 'utf8' }).trim(); } catch (_) {}

const OUT = W.startRun('w2-vdp-rest');
const only = (process.argv[2] || '').split(',').filter(Boolean);
const MA = (id) => id.replace('HKG_', '');
const T = (id, hau = '') => `QA-AUTOTEST ${MA(id)} ${W.RUN_ID}${hau}`;
const R = []; const cleanup = []; const lessons = [];
const FP = {
  url: W.BASE, commit, runId: W.RUN_ID, start: new Date().toISOString(),
  accounts: ['admin_A', 'quan_ly', 'chu_tri', 'thu_ky', 'thanh_vien'],
  selfTest: self, tier: 'T2', lane: 'ui', env: 'stag',
};
console.log('[Casey] Cổng dụng cụ đo: ĐẠT. Self-test ' + self);
console.log('[Casey] URL đã bắn vào: ' + W.BASE + ' · commit ' + commit + ' · RUN_ID ' + W.RUN_ID);

const shot = (p, id, n) => W.shot(p, OUT, id, n).catch(() => null);
function save() { fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ fingerprint: FP, cleanup, lessons, results: R }, null, 2)); }
function rec(id, status, actual, evidence, extra = {}) {
  const row = { id, status, actual, evidence, tier: 2, account: 'alias', ...extra };
  R.push(row); console.log(id, status, '|', String(actual).slice(0, 280)); save(); writeReport(); return row;
}
function finish(id, status, actual, ev, extra) {
  const text = id + ' — ' + actual;
  const x = extra || {};
  if ((status === 'PASS' || status === 'FAIL') && !ev) return ['BLOCKED', text + ' · thiếu ảnh bằng chứng, không chấm PASS/FAIL (E-03)', null, { ...x, blockedCause: x.blockedCause || 'TOOL' }];
  return [status, text, ev || null, x];
}

const NOT_RUN = [
  ['HKG_VDP_76', 'lane security (thanh_vien gọi API duyệt/hủy) — không chạy vì lượt này không gọi tên lane security'],
  ['HKG_VDP_77', 'lane security (chu_tri gọi API duyệt) — không chạy vì lượt này không gọi tên lane security'],
  ['HKG_VDP_78', 'lane security (API bắt đầu phiên Bản nháp) — không chạy vì lượt này không gọi tên lane security'],
];
const NEED_START = [
  ['HKG_VDP_36', 'Hủy phiên Đang diễn ra — phải bấm Bắt đầu phiên'],
  ['HKG_VDP_39', 'Thư ký bắt đầu phiên'],
  ['HKG_VDP_41', 'Bắt đầu trước giờ — phải bấm Bắt đầu phiên'],
  ['HKG_VDP_44', 'Chủ trì bắt đầu rồi kết thúc phiên'],
  ['HKG_VDP_45', 'Diễn biến lúc bắt đầu phiên'],
  ['HKG_VDP_46', 'Quá giờ kết thúc — phải bắt đầu phiên rồi chờ'],
  ['HKG_VDP_47', 'Sửa phiên Hoàn thành — phải bắt đầu và kết thúc'],
  ['HKG_VDP_48', 'Nút phiên Hoàn thành — phải bắt đầu và kết thúc'],
  ['HKG_VDP_49', 'Sửa địa điểm khi Đang diễn ra — phải bắt đầu phiên'],
  ['HKG_VDP_50', 'Kéo dài giờ khi Đang diễn ra — phải bắt đầu phiên'],
  ['HKG_VDP_51', 'Thêm nội dung khoảng đã qua — phải bắt đầu phiên'],
  ['HKG_VDP_52', 'Xóa nội dung đang diễn ra — phải bắt đầu phiên'],
  ['HKG_VDP_53', 'Xóa nội dung chưa diễn ra khi phiên đang chạy — phải bắt đầu phiên'],
  ['HKG_VDP_59', 'Xóa phiên Đang diễn ra — phải bắt đầu phiên'],
  ['HKG_VDP_60', 'Xóa phiên Hoàn thành — phải bắt đầu và kết thúc'],
  ['HKG_VDP_70', 'Footer admin khi Đang diễn ra — phải bắt đầu phiên'],
  ['HKG_VDP_79', 'Thêm khách khi Đang diễn ra — phải bắt đầu phiên'],
  ['HKG_VDP_80', 'Kéo dài giờ trùng phòng khi Đang diễn ra — phải bắt đầu phiên'],
  ['HKG_VDP_81', 'Thêm nội dung chưa diễn ra khi Đang diễn ra — phải bắt đầu phiên'],
];

let admin, quanly, browser;
const http5 = [];
let httpMark = 0;
const fives = () => http5.slice(httpMark);
function arm(page) {
  page.on('response', (r) => { if (r.status() >= 500 && /\/api\//.test(r.url())) http5.push(r.status() + ' ' + new URL(r.url()).pathname); });
}

async function dialog(p, reason) {
  await p.waitForTimeout(1000);
  const box = p.locator('.ant-modal-container:visible, .ant-popover:visible').last();
  const text = (await box.innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 400);
  const ta = box.locator('textarea, input[type=text]'); let filled = false; let len = 0; let max = null;
  if (reason != null && (await ta.count())) {
    const el = ta.last(); max = await el.getAttribute('maxlength');
    await el.fill(reason); filled = true; len = (await el.inputValue().catch(() => '')).length;
  }
  const w = W.watch(p);
  let b = box.locator('button.ant-btn-primary').last();
  if (!(await b.count())) b = box.locator('button').filter({ hasText: /Xác nhận|Đồng ý|Từ chối|Hủy phiên/ }).last();
  if (await b.count()) await b.click();
  const toast = await w; await p.waitForTimeout(1500);
  return { text, filled, len, max, toast };
}
async function clickBtn(p, re) {
  const box = p.locator('.ant-modal-container:visible, .ant-popover:visible').last();
  const b = box.locator('button').filter({ hasText: re }).last();
  const n = await b.count(); if (n) await b.click(); await p.waitForTimeout(1200); return n;
}
async function rowNow(p, t) {
  let r = await W.rowStatus(p, t).catch(() => ({ n: 0, text: '' }));
  if (r.n) return r;
  await p.goto(W.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded', timeout: 45000 }).catch(() => null);
  await p.waitForTimeout(1200);
  const i = p.locator('input[type=search]').first();
  await i.fill(t).catch(() => null); await i.press('Enter').catch(() => null); await p.waitForTimeout(1600);
  return W.rowStatus(p, t);
}
const st = rowNow;
async function openEditFast(p, t) { await rowNow(p, t); await W.rowOf(p, t).first().locator('button[aria-label="Sửa"]').click(); await p.waitForTimeout(2500); }
async function closeStuck(p) {
  for (let i = 0; i < 3; i++) {
    if (!(await p.locator(W.MODAL).count())) return;
    await W.footerBtn(p, 'Đóng').click().catch(() => null);
    await p.keyboard.press('Escape').catch(() => null);
    await p.waitForTimeout(600);
  }
}
async function chain(id, upTo, o = {}) {
  const title = o.title || T(id); const rooms = o.phong ? [o.phong] : [undefined, 'Ban Thường vụ', 'Chuyển đổi số'];
  const out = { title };
  for (const phong of rooms) {
    out.create = await W.createDraft(admin.page, { title, full: o.full === true, start: o.start, end: o.end, phong });
    const n = (await W.findLike(admin, title)).length;
    if (n === 1 && /thành công/i.test(out.create.toast || '')) break;
    if (n === 1) break;
    if (!/trùng|phòng/i.test(out.create.toast || '')) break;
    await closeStuck(admin.page);
  }
  if (!(await W.findLike(admin, title)).length) { out.fail = 'tạo nháp: ' + (out.create && out.create.toast); return out; }
  if (upTo === 'draft') return out;
  await openEditFast(admin.page, title); out.gui = await W.clickSave(admin.page, 'Gửi Duyệt');
  const s1 = await st(admin.page, title);
  if (!/Chờ duyệt/.test(s1.text)) { out.fail = 'sau Gửi Duyệt toast="' + out.gui + '" · dòng="' + s1.text.slice(0, 160) + '"'; return out; }
  if (upTo === 'pending') return out;
  await openEditFast(quanly.page, title); out.cb = await W.clickSave(quanly.page, 'Công bố');
  const s2 = await st(admin.page, title);
  if (!/Công bố/.test(s2.text)) { out.fail = 'sau Công bố toast="' + out.cb + '" · dòng="' + s2.text.slice(0, 160) + '"'; return out; }
  return out;
}
async function sweepPrefix(pre) {
  const log = [];
  const pub = (m) => m.status === 4 || m.status === '4' || m.status === 'ANNOUNCED';
  for (const m of await W.findLike(admin, pre)) {
    if (!pub(m)) continue;
    try {
      await openEditFast(admin.page, m.title);
      const btn = admin.page.locator(W.MODAL + ' button').filter({ hasText: 'Hủy phiên họp' }).last();
      if (await btn.count()) { await btn.click(); const d = await dialog(admin.page, 'QA-AUTOTEST dọn'); log.push({ step: 'ui-cancel', toast: d.toast }); }
      else log.push({ step: 'khong-co-nut-huy' });
    } catch (e) { log.push({ step: 'ui-cancel-err', e: String(e.message).slice(0, 140) }); }
    await closeStuck(admin.page);
  }
  const leftN = await W.sweepApi(admin, pre, log);
  const remain = await W.findLike(admin, pre);
  cleanup.push({ pre, left: remain.length, statuses: remain.map((m) => m.status + ':' + m.title.slice(-20)), log });
  return remain;
}
async function sweepId(id) { return sweepPrefix(`QA-AUTOTEST ${MA(id)} ${W.RUN_ID}`); }

async function openContent(p) {
  await p.locator('.ant-tabs-tab').filter({ hasText: 'Nội dung phiên họp' }).first().click();
  await p.waitForTimeout(800);
  return p.locator('.ant-tabs-tabpane-active');
}
async function addContent(p, title, fromT, toT) {
  const pane = await openContent(p);
  const labels = await pane.locator('button').allInnerTexts().catch(() => []);
  const fresh = labels.map((x) => x.replace(/\s+/g, ' ').trim()).filter((x) => x && !/Lưu|Đóng|Hủy|Gửi|Công bố|Từ chối/.test(x));
  if (fresh.length) lessons.push('Tab Nội dung, nút nhìn thấy: ' + [...new Set(fresh)].join(', '));
  await pane.locator('button').filter({ hasText: /Thêm nội dung/ }).first().click();
  await p.waitForTimeout(700);
  const ta = pane.locator('textarea'); const nTa = await ta.count();
  if (!nTa) return { ok: false, why: 'không thấy ô tiêu đề nội dung sau khi bấm Thêm nội dung' };
  await ta.last().fill(title);
  const day = W.fmtD(W.tomorrow(9));
  const picks = pane.locator('.ant-picker input'); const n = await picks.count();
  if (n < 4) return { ok: false, why: 'chỉ thấy ' + n + ' ô ngày giờ trong tab Nội dung' };
  const vals = [day, fromT, day, toT];
  for (let i = 0; i < 4; i++) {
    const inp = picks.nth(n - 4 + i);
    await inp.click().catch(() => null); await inp.fill('').catch(() => null);
    await inp.type(vals[i], { delay: 18 }).catch(() => null);
    await p.keyboard.press('Enter').catch(() => null); await p.waitForTimeout(280);
  }
  await ta.last().click().catch(() => null);
  return { ok: true, title: await ta.last().inputValue().catch(() => '') };
}
async function deleteContent(p, titlePart) {
  const pane = p.locator('.ant-tabs-tabpane-active');
  const clicked = await pane.locator('textarea').evaluateAll((els, part) => {
    const el = els.find((e) => (e.value || '').includes(part)) || els[els.length - 1];
    if (!el) return 'không có khối';
    let box = el.parentElement;
    for (let i = 0; i < 8 && box; i++) {
      const btn = [...box.querySelectorAll('button')].find((b) => b.querySelector('.anticon-delete') || /xóa/i.test(b.getAttribute('aria-label') || '') || /xóa/i.test(b.innerText || ''));
      if (btn && box.contains(el)) { btn.click(); return 'đã bấm xóa'; }
      box = box.parentElement;
    }
    return 'không thấy nút xóa trong khối ' + part;
  }, titlePart);
  await p.waitForTimeout(800);
  if (clicked !== 'đã bấm xóa') return clicked;
  await clickBtn(p, /^\s*(Xóa|Đồng ý|Xác nhận|OK)\s*$/);
  return clicked;
}
async function onCal(page, title) {
  await page.goto(W.BASE + '/admin/meetings/scheduler', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2500);
  const week = page.locator('.e-toolbar-item').filter({ hasText: /^\s*(Week|Tuần)\s*$/ }).first();
  if (await week.count()) { await week.click().catch(() => null); await page.waitForTimeout(1500); }
  let hit = page.locator('.e-appointment').filter({ hasText: title });
  if (!(await hit.count())) {
    const nxt = page.locator('.e-toolbar-item.e-next button, .e-next').first();
    if (await nxt.count()) { await nxt.click().catch(() => null); await page.waitForTimeout(1500); hit = page.locator('.e-appointment').filter({ hasText: title }); }
  }
  const text = (await hit.first().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 180);
  return { n: await hit.count(), text };
}
async function foot(p) {
  for (let i = 0; i < 4; i++) {
    const x = await p.evaluate(() => {
      const m = [...document.querySelectorAll('.ant-modal-container')].filter((e) => e.getClientRects().length).pop();
      if (!m) return [];
      const f = m.querySelector('.ant-modal-footer') || m;
      return [...f.querySelectorAll('button')].map((b) => b.innerText.replace(/\s+/g, ' ').trim()).filter((t) => t && t.length < 40);
    });
    if (x.length) return x;
    await p.waitForTimeout(800);
  }
  return [];
}
function misspell(labels) {
  return labels.filter((t) => /[A-Za-z]{4,}/.test(t) && !/[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(t) && !/^(OK|Email|SMS|Week|Day)$/i.test(t));
}

const CASES = {
  async HKG_VDP_03() {
    const id = 'HKG_VDP_03'; const t = T(id); const p = admin.page;
    await W.openAndFill(p, { title: t, full: false });
    await W.footerBtn(p, 'Gửi Duyệt').dblclick(); await p.waitForTimeout(3500);
    const n = (await W.findLike(admin, t)).length; const s = await st(p, t); const ev = await shot(p, id, 'ket-qua');
    const ok = n === 1 && /Chờ duyệt/.test(s.text) && !fives().length;
    return finish(id, ok ? 'PASS' : 'FAIL', `double-click Gửi Duyệt → ${n} phiên · dòng="${s.text.slice(0, 180)}" · 5xx=${fives().join(',') || 'không'}`, ev);
  },
  async HKG_VDP_17() {
    const id = 'HKG_VDP_17'; const t = T(id); const c = await chain(id, 'pending', { full: false }); if (c.fail) return finish(id, 'FAIL', c.fail, await shot(admin.page, id, 'dung-that-bai'));
    const q = quanly.page; await openEditFast(q, t);
    await q.locator(W.MODAL + ' button').filter({ hasText: /^\s*Từ chối\s*$/ }).last().click(); await q.waitForTimeout(1000);
    const box = (await q.locator('.ant-modal-container:visible').last().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 200);
    await clickBtn(q, /^\s*Hủy\s*$/);
    const s = await st(admin.page, t); const ev = await shot(admin.page, id, 'ket-qua');
    return finish(id, /Chờ duyệt/.test(s.text) ? 'PASS' : 'FAIL', `popup="${box}" · bấm Hủy · dòng="${s.text.slice(0, 180)}"`, ev);
  },
  async HKG_VDP_19() {
    const id = 'HKG_VDP_19'; const t = T(id); const c = await chain(id, 'pending', { full: true }); if (c.fail) return finish(id, 'FAIL', c.fail, await shot(admin.page, id, 'dung-that-bai'));
    await openEditFast(quanly.page, t); await quanly.page.locator(W.MODAL + ' button').filter({ hasText: /^\s*Từ chối\s*$/ }).last().click();
    await dialog(quanly.page, 'QA-AUTOTEST từ chối VDP_19');
    const u = await W.session(browser, 'thanh_vien'); await rowNow(u.page, t); const r = await W.rowStatus(u.page, t);
    const ev = await shot(u.page, id, 'ket-qua'); await u.ctx.close();
    return finish(id, r.n === 0 ? 'PASS' : 'FAIL', `sau Từ chối, thanh_vien thấy ${r.n} dòng · "${r.text.slice(0, 120)}"`, ev);
  },
  async HKG_VDP_20() {
    const id = 'HKG_VDP_20'; const t = T(id); const c = await chain(id, 'pending', { full: false }); if (c.fail) return finish(id, 'FAIL', c.fail, await shot(admin.page, id, 'dung-that-bai'));
    let reason = '<b>QA</b>'; const unit = 'Lý do '; while (reason.length + unit.length <= 1000) reason += unit; reason = reason.slice(0, 1000);
    const q = quanly.page; await openEditFast(q, t); await q.locator(W.MODAL + ' button').filter({ hasText: /^\s*Từ chối\s*$/ }).last().click();
    const d = await dialog(q, reason);
    const s = await st(admin.page, t);
    await openEditFast(admin.page, t).catch(() => null);
    const ui = await admin.page.locator(W.MODAL).last().innerText().catch(() => '');
    const bold = await admin.page.locator(W.MODAL + ' b, ' + W.MODAL + ' strong').filter({ hasText: 'QA' }).count().catch(() => 0);
    const rows = await W.findLike(admin, t); const gid = rows[0] && rows[0].id;
    let apiHas = false; let apiStatus = null;
    if (gid) { const cfg = await admin.api('GET', '/api/meeting-config/' + gid); apiStatus = cfg.status; const blob = JSON.stringify(cfg.json || {}); apiHas = blob.includes('<b>QA</b>'); }
    const ev = await shot(admin.page, id, 'ket-qua'); await closeStuck(admin.page);
    const literal = ui.includes('<b>QA</b>') || apiHas; const rejected = /Từ chối|Bị từ chối/.test(s.text) && !/Chờ duyệt/.test(s.text);
    let status, note;
    if (bold > 0) { status = 'FAIL'; note = 'thẻ in đậm thật đang bọc chữ QA — HTML không bị escape'; }
    else if (fives().length) { status = 'FAIL'; note = '5xx ' + fives().join(','); }
    else if (rejected && literal) { status = 'PASS'; note = 'lưu dạng text, không có thẻ b thật (R-5)'; }
    else if (rejected && !literal) { status = 'BLOCKED'; note = 'đã Từ chối nhưng không thấy chuỗi `<b>QA</b>` trên form/API — không đủ căn cứ chấm escape'; }
    else { status = 'BLOCKED'; note = 'chưa thành Từ chối. R-5: không có maxlength thì không tự chấm ngưỡng 1000'; }
    return finish(id, status, `maxlength=${d.max} · độ dài ô nhận=${d.len}/1000 · toast="${d.toast}" · dòng="${s.text.slice(0, 140)}" · API ${apiStatus} chứa literal=${apiHas} · UI literal=${ui.includes('<b>QA</b>')} · thẻ b=${bold} · ${note}`, ev, status === 'BLOCKED' ? { blockedCause: 'SPEC' } : {});
  },
  async HKG_VDP_25() {
    const id = 'HKG_VDP_25'; const t = T(id); const c = await chain(id, 'published', { full: false }); if (c.fail) return finish(id, 'FAIL', c.fail, await shot(admin.page, id, 'dung-that-bai'));
    const p = admin.page; await openEditFast(p, t); const add = await addContent(p, 'ND1 QA', '09:00', '10:00');
    if (!add.ok) return finish(id, 'BLOCKED', 'chưa thêm được nội dung: ' + add.why, await shot(p, id, 'tab-noi-dung'), { blockedCause: 'TOOL' });
    const toast = await W.clickSave(p, 'Lưu'); const s = await st(p, t); const ev = await shot(p, id, 'ket-qua');
    return scoreKeep(id, s.text, toast, ev, 'thêm ND1 QA 09:00–10:00 · ô tiêu đề="' + add.title + '"');
  },
  async HKG_VDP_26() {
    const id = 'HKG_VDP_26'; const t = T(id); const c = await chain(id, 'published', { full: false }); if (c.fail) return finish(id, 'FAIL', c.fail, await shot(admin.page, id, 'dung-that-bai'));
    const p = admin.page; await openEditFast(p, t);
    const a1 = await addContent(p, 'ND1 QA', '09:00', '10:00'); const a2 = await addContent(p, 'ND2 QA', '10:00', '11:00');
    if (!a1.ok || !a2.ok) return finish(id, 'BLOCKED', 'chưa thêm đủ 2 nội dung: ' + (a1.why || '') + ' | ' + (a2.why || ''), await shot(p, id, 'tab-noi-dung'), { blockedCause: 'TOOL' });
    const del = await deleteContent(p, 'ND2'); const toast = await W.clickSave(p, 'Lưu'); const s = await st(p, t); const ev = await shot(p, id, 'ket-qua');
    return scoreKeep(id, s.text, toast, ev, 'xóa ND2 (' + del + ') rồi Lưu');
  },
  async HKG_VDP_27() {
    const id = 'HKG_VDP_27'; const t = T(id); const c = await chain(id, 'published', { full: true }); if (c.fail) return finish(id, 'FAIL', c.fail, await shot(admin.page, id, 'dung-that-bai'));
    const tv = await W.session(browser, 'thanh_vien');
    await tv.page.goto(W.BASE + '/admin', { waitUntil: 'domcontentloaded' }); await tv.page.waitForTimeout(2000);
    const before = (await tv.page.locator('body').innerText()).includes(t);
    const p = admin.page; await openEditFast(p, t); await p.locator(W.MODAL + ' input[id^="title"]').fill(t + ' SUA');
    const toast = await W.clickSave(p, 'Lưu'); const s = await st(p, t + ' SUA');
    await tv.page.goto(W.BASE + '/admin', { waitUntil: 'domcontentloaded' }); await tv.page.waitForTimeout(2000);
    const bell = tv.page.locator('.ant-badge').first(); if (await bell.count()) { await bell.click().catch(() => null); await tv.page.waitForTimeout(1200); }
    const afterTxt = await tv.page.locator('body').innerText(); const ev = await shot(tv.page, id, 'ket-qua'); await tv.ctx.close();
    const stay = /Công bố/.test(s.text) && !/Chờ duyệt/.test(s.text);
    const note = `sửa tiêu đề thêm « SUA» · toast="${toast}" · dòng="${s.text.slice(0, 140)}" · thanh_vien thấy tiêu đề trước sửa=${before} · chuông/trang sau sửa chứa tiêu đề mới=${afterTxt.includes(t + ' SUA')} hoặc tiêu đề cũ=${afterTxt.includes(t)} · R-28: đổi tiêu đề (không đổi giờ/địa điểm) không duyệt lại; danh sách thông báo lại không gồm riêng tiêu đề`;
    if (stay && !fives().length) return finish(id, 'PASS', note, ev);
    if (/Chờ duyệt/.test(s.text)) return finish(id, 'BLOCKED', 'Spec mismatch R-28: sửa tiêu đề bị chuyển Chờ duyệt. ' + note, ev, { blockedCause: 'SPEC' });
    return finish(id, 'FAIL', note, ev);
  },
  async HKG_VDP_31() {
    const id = 'HKG_VDP_31'; const t = T(id); const c = await chain(id, 'published', { full: false }); if (c.fail) return finish(id, 'FAIL', c.fail, await shot(admin.page, id, 'dung-that-bai'));
    const p = admin.page; await openEditFast(p, t); await p.locator(W.MODAL + ' button').filter({ hasText: 'Hủy phiên họp' }).last().click(); await p.waitForTimeout(1000);
    const box = (await p.locator('.ant-modal-container:visible').last().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 220);
    await clickBtn(p, /^\s*(Hủy|Đóng)\s*$/);
    const s = await st(p, t); const ev = await shot(p, id, 'ket-qua');
    return finish(id, /Công bố/.test(s.text) && !/Đã hủy/.test(s.text) ? 'PASS' : 'FAIL', `popup="${box}" · bấm Hủy/Đóng · dòng="${s.text.slice(0, 180)}"`, ev);
  },
  async HKG_VDP_61() {
    const id = 'HKG_VDP_61'; const t = T(id); const c = await chain(id, 'draft', { full: false }); if (c.fail) return finish(id, 'FAIL', c.fail, await shot(admin.page, id, 'dung-that-bai'));
    const p = admin.page; await rowNow(p, t); await W.rowOf(p, t).first().locator('button[aria-label="Xóa"]').click(); await p.waitForTimeout(900);
    const pop = (await p.locator('.ant-popover:visible, .ant-modal-container:visible').last().innerText().catch(() => '')).replace(/\s+/g, ' ');
    await clickBtn(p, /^\s*Hủy\s*$/); const n = (await W.findLike(admin, t)).length; const ev = await shot(p, id, 'ket-qua');
    return finish(id, pop.includes(t) && n === 1 ? 'PASS' : 'FAIL', `popup="${pop.slice(0, 240)}" · bấm Hủy → còn ${n} phiên`, ev);
  },
  async HKG_VDP_62() {
    const id = 'HKG_VDP_62'; const t = T(id); const c = await chain(id, 'draft', { full: false }); if (c.fail) return finish(id, 'FAIL', c.fail, await shot(admin.page, id, 'dung-that-bai'));
    const p = admin.page; const notes = [];
    const open = async () => { await rowNow(p, t); await W.rowOf(p, t).first().locator('button[aria-label="Xóa"]').click(); await p.waitForTimeout(800); };
    const still = async () => (await W.findLike(admin, t)).length;
    const popCount = () => p.locator('.ant-popover:visible').count();
    await open();
    const x = p.locator('.ant-popover:visible .ant-popover-close, .ant-modal-close:visible').last();
    if (await x.count()) { await x.click(); await p.waitForTimeout(700); notes.push('X: popup còn=' + (await popCount()) + ', phiên=' + (await still())); }
    else notes.push('X: popup xóa không có nút X');
    if ((await still()) !== 1) return finish(id, 'FAIL', notes.join(' · '), await shot(p, id, 'ket-qua'));
    await open(); await p.keyboard.press('Escape'); await p.waitForTimeout(700);
    notes.push('Esc: popup còn=' + (await popCount()) + ', phiên=' + (await still()));
    if ((await still()) !== 1) return finish(id, 'FAIL', notes.join(' · '), await shot(p, id, 'ket-qua'));
    await open(); await p.locator('.ant-layout-header, .ant-layout-sider').first().click({ position: { x: 8, y: 8 } }).catch(() => null); await p.waitForTimeout(700);
    notes.push('click ngoài: popup còn=' + (await popCount()) + ', phiên=' + (await still()));
    const n = await still(); const ev = await shot(p, id, 'ket-qua');
    const closed = notes.filter((x2) => /popup còn=/.test(x2)).every((x2) => /popup còn=0/.test(x2));
    if (n !== 1) return finish(id, 'FAIL', notes.join(' · ') + ' · R-2: đóng popup không được xóa phiên', ev);
    if (!closed) return finish(id, 'FAIL', notes.join(' · ') + ' · R-2 (Q-HKG-68 đã đóng): Esc / click ngoài / X phải đóng như nút Đóng', ev);
    return finish(id, 'PASS', notes.join(' · ') + ' · phiên còn 1 (R-2)', ev);
  },
  async HKG_VDP_63() {
    const id = 'HKG_VDP_63'; const t = T(id); const c = await chain(id, 'draft', { full: false }); if (c.fail) return finish(id, 'FAIL', c.fail, await shot(admin.page, id, 'dung-that-bai'));
    const rows = await W.findLike(admin, t); const gid = rows[0] && rows[0].id;
    const p = admin.page; await rowNow(p, t); await W.rowOf(p, t).first().locator('button[aria-label="Xóa"]').click(); await p.waitForTimeout(600);
    const toast = await (async () => { const w = W.watch(p); await p.locator('.ant-popover:visible button.ant-btn-primary, .ant-modal-container:visible button.ant-btn-primary').last().click(); return w; })();
    await p.waitForTimeout(1200); const left = await W.findLike(admin, t); const s = await st(p, t);
    let api = 'không gọi'; let flags = '';
    if (gid) {
      const cfg = await admin.api('GET', '/api/meeting-config/' + gid); api = String(cfg.status);
      const j = cfg.json || {}; const mi = j.meetingInformation || {};
      flags = 'isDeleted=' + (j.isDeleted === true || mi.isDeleted === true) + ' · còn title trên API=' + String(mi.title || '').startsWith('QA-AUTOTEST');
    }
    const ev = await shot(p, id, 'ket-qua');
    if (s.n !== 0 || left.length) return finish(id, 'FAIL', `lưới còn ${s.n} dòng · OData còn ${left.length} · toast="${toast}" · GET ${api} · ${flags}`, ev);
    return finish(id, 'BLOCKED', `lưới 0 dòng (đạt vế «còn dòng thì Failed»). GET /api/meeting-config → ${api} · ${flags} · toast="${toast}". R-7 đóng Q-HKG-73 về chuyện tên đã xóa không tính trùng, không chốt xóa cứng hay xóa mềm — ghi mã API, không chấm hai nhánh đó`, ev, { blockedCause: 'SPEC' });
  },
  async HKG_VDP_64() {
    const id = 'HKG_VDP_64'; const t = T(id); const c = await chain(id, 'draft', { full: false }); if (c.fail) return finish(id, 'FAIL', c.fail, await shot(admin.page, id, 'dung-that-bai'));
    const p1 = admin.page; const p2 = await admin.ctx.newPage(); arm(p2);
    await rowNow(p1, t); await rowNow(p2, t);
    await W.rowOf(p1, t).first().locator('button[aria-label="Xóa"]').click(); await p1.waitForTimeout(600);
    const w1 = W.watch(p1); await p1.locator('.ant-popover:visible button.ant-btn-primary').last().click(); const t1 = await w1; await p1.waitForTimeout(1200);
    await W.rowOf(p2, t).first().locator('button[aria-label="Xóa"]').click().catch(() => null); await p2.waitForTimeout(800);
    let t2 = ''; const has = await p2.locator('.ant-popover:visible button.ant-btn-primary, .ant-modal-container:visible button.ant-btn-primary').count();
    if (has) { const w2 = W.watch(p2); await p2.locator('.ant-popover:visible button.ant-btn-primary, .ant-modal-container:visible button.ant-btn-primary').last().click(); t2 = await w2; }
    else t2 = (await p2.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 180);
    await p2.waitForTimeout(1000); const n = (await W.findLike(admin, t)).length; const ev = await shot(p2, id, 'ket-qua'); await p2.close().catch(() => null);
    const msg = /không còn|không tồn tại|đã xóa|không tìm thấy/i.test(t2); const bad = fives();
    const ok = n === 0 && msg && !bad.length;
    return finish(id, ok ? 'PASS' : 'FAIL', `tab1 toast="${t1}" · tab2="${String(t2).slice(0, 220)}" · còn ${n} · 5xx=${bad.join(',') || 'không'}`, ev);
  },
  async HKG_VDP_65() {
    const id = 'HKG_VDP_65'; const t = T(id); const c = await chain(id, 'published', { full: true }); if (c.fail) return finish(id, 'FAIL', c.fail, await shot(admin.page, id, 'dung-that-bai'));
    const p = admin.page; await openEditFast(p, t); await p.locator(W.MODAL + ' button').filter({ hasText: 'Hủy phiên họp' }).last().click();
    const d = await dialog(p, 'QA-AUTOTEST hủy VDP_65');
    await rowNow(p, t); const row = W.rowOf(p, t); let toast = d.toast;
    if (await row.count()) {
      await row.first().locator('button[aria-label="Xóa"]').click(); await p.waitForTimeout(600);
      const w = W.watch(p); await p.locator('.ant-popover:visible button.ant-btn-primary, .ant-modal-container:visible button.ant-btn-primary').last().click(); toast = await w;
    }
    await p.waitForTimeout(1200); const n = (await W.findLike(admin, t)).length;
    const u = await W.session(browser, 'thanh_vien'); const cal = await onCal(u.page, t);
    await u.page.goto(W.BASE + '/admin', { waitUntil: 'domcontentloaded' }); await u.page.waitForTimeout(2000);
    const home = (await u.page.locator('body').innerText()).includes(t); const ev = await shot(u.page, id, 'ket-qua'); await u.ctx.close();
    const ok = n === 0 && cal.n === 0 && !home;
    return finish(id, ok ? 'PASS' : 'FAIL', `Hủy toast="${d.toast}" · Xóa toast="${toast}" · OData còn ${n} · lịch cá nhân sự kiện=${cal.n} "${cal.text}" · trang chủ còn tiêu đề=${home}`, ev);
  },
  async HKG_VDP_66() {
    const id = 'HKG_VDP_66'; const t = T(id); const c = await chain(id, 'draft', { full: false }); if (c.fail) return finish(id, 'FAIL', c.fail, await shot(admin.page, id, 'dung-that-bai'));
    const q = quanly.page; await rowNow(q, t); const r = await W.rowStatus(q, t); let toast = ''; let clicked = false;
    if (r.n) {
      await W.rowOf(q, t).first().locator('.ant-checkbox-input').first().check().catch(() => null);
      const del = q.locator('button').filter({ hasText: /^\s*Xóa\s*$/ }).first();
      if (await del.count() && await del.isEnabled().catch(() => false)) { await del.click(); await q.waitForTimeout(800); const w = W.watch(q); const b = q.locator('.ant-popover:visible button.ant-btn-primary, .ant-modal-container:visible button.ant-btn-primary').last(); if (await b.count()) await b.click(); toast = await w; clicked = true; }
    }
    await q.waitForTimeout(1200); const n = (await W.findLike(admin, t)).length; const ev = await shot(q, id, 'ket-qua');
    if (fives().length) return finish(id, 'FAIL', `5xx ${fives().join(',')} · quan_ly thấy ${r.n} dòng · đã bấm Xóa=${clicked} · toast="${toast}" · còn ${n}`, ev);
    return finish(id, 'BLOCKED', `Q-HKG-94 đã đóng về phạm vi danh sách, chưa chốt quyền Xóa của quan_ly trên phiên người khác — ghi hành vi, không chấm. thấy ${r.n} dòng "${r.text.slice(0, 80)}" · bấm Xóa=${clicked} · toast="${toast}" · OData còn ${n}`, ev, { blockedCause: 'SPEC' });
  },
  async HKG_VDP_73() {
    const id = 'HKG_VDP_73'; const nhap = T(id, ' NHAP'); const cd = T(id, ' CD'); const cb = T(id, ' CB');
    const a = await chain(id, 'draft', { title: nhap, full: false }); if (a.fail) return finish(id, 'FAIL', 'nháp: ' + a.fail, await shot(admin.page, id, 'dung-that-bai'));
    const b = await chain(id, 'pending', { title: cd, full: false }); if (b.fail) return finish(id, 'FAIL', 'chờ duyệt: ' + b.fail, await shot(admin.page, id, 'dung-that-bai'));
    const c = await chain(id, 'published', { title: cb, full: false }); if (c.fail) return finish(id, 'FAIL', 'công bố: ' + c.fail, await shot(admin.page, id, 'dung-that-bai'));
    const u = await W.session(browser, 'chu_tri'); const rows = []; let bad = false; let ev = null;
    for (const [name, title] of [['Bản nháp', nhap], ['Chờ duyệt', cd], ['Công bố', cb]]) {
      await rowNow(u.page, title); const r = await W.rowStatus(u.page, title);
      if (!r.n) { rows.push(name + ': không thấy dòng'); continue; }
      await openEditFast(u.page, title); const f = await foot(u.page); rows.push(name + ': ' + JSON.stringify(f));
      if (JSON.stringify(f) !== JSON.stringify(['Đóng'])) bad = true;
      ev = await shot(u.page, id, name.replace(/ /g, '-')); await closeStuck(u.page);
    }
    if (!rows.some((x) => x.startsWith('Công bố:') && !x.includes('không thấy'))) bad = true;
    await u.ctx.close();
    return finish(id, bad ? 'FAIL' : 'PASS', 'chu_tri × form Sửa — ' + rows.join(' · ') + ' · kỳ vọng mỗi form thấy được chỉ có «Đóng», và phải thấy phiên Công bố', ev);
  },
  async HKG_VDP_74() {
    const id = 'HKG_VDP_74'; const p = admin.page; const labels = [];
    await p.goto(W.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(1500);
    const addBtn = (await p.locator('button').filter({ hasText: /^\s*Thêm mới\s*$/ }).allInnerTexts()).map((x) => x.trim());
    labels.push(...addBtn);
    await p.locator('button').filter({ hasText: /^\s*Thêm mới\s*$/ }).first().click(); await p.waitForTimeout(2000);
    labels.push(...await foot(p)); await closeStuck(p);
    const nhap = T(id, ' NHAP'); const cd = T(id, ' CD'); const cb = T(id, ' CB');
    const a = await chain(id, 'draft', { title: nhap, full: false }); if (a.fail) return finish(id, 'FAIL', a.fail, await shot(p, id, 'dung-that-bai'));
    const b = await chain(id, 'pending', { title: cd, full: false }); if (b.fail) return finish(id, 'FAIL', b.fail, await shot(p, id, 'dung-that-bai'));
    const c = await chain(id, 'published', { title: cb, full: false }); if (c.fail) return finish(id, 'FAIL', c.fail, await shot(p, id, 'dung-that-bai'));
    for (const [name, title] of [['Bản nháp', nhap], ['Chờ duyệt', cd], ['Công bố', cb]]) {
      await openEditFast(p, title); const f = await foot(p); labels.push(...f.map((x) => name + ':' + x)); await closeStuck(p);
    }
    await rowNow(p, cb); await W.rowOf(p, cb).first().locator('button[aria-label="Quản trị"]').click(); await p.waitForTimeout(2500);
    const panel = await p.evaluate(() => [...document.querySelectorAll('button')].filter((b) => b.getClientRects().length).map((b) => b.innerText.replace(/\s+/g, ' ').trim()).filter((t) => /Bắt đầu|Kết thúc|Hủy phiên/.test(t)));
    labels.push(...panel.map((x) => 'panel:' + x));
    const ev = await shot(p, id, 'ket-qua');
    await p.goto(W.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded' }).catch(() => null);
    const bad = misspell(labels.map((x) => x.replace(/^.*?:/, '')));
    const note = 'nhãn đọc được (Bản nháp / Chờ duyệt / Công bố + form Thêm mới): ' + [...new Set(labels)].join(' | ') + '. Không mở Đang diễn ra / Hoàn thành (Q-HKG-106), không bấm Bắt đầu phiên.';
    if (bad.length) return finish(id, 'FAIL', 'nhãn nghi mất dấu: ' + bad.join(', ') + '. ' + note, ev);
    return finish(id, 'BLOCKED', note + ' Cách viết hoa không thống nhất thì ghi nhận, không chấm Failed (TC). Chính tả có dấu trên các nhãn đã đọc.', ev, { blockedCause: 'SPEC' });
  },
  async HKG_VDP_75() {
    const id = 'HKG_VDP_75'; const t = T(id); const c = await chain(id, 'pending', { full: false }); if (c.fail) return finish(id, 'FAIL', c.fail, await shot(admin.page, id, 'dung-that-bai'));
    await openEditFast(quanly.page, t); await openEditFast(admin.page, t);
    const wq = W.watch(quanly.page); await quanly.page.locator(W.MODAL + ' button').filter({ hasText: /^\s*Công bố\s*$/ }).last().click(); const tq = await wq;
    await admin.page.locator(W.MODAL + ' button').filter({ hasText: /^\s*Từ chối\s*$/ }).last().click().catch(() => null); await admin.page.waitForTimeout(800);
    const d = await dialog(admin.page, 'QA-AUTOTEST từ chối VDP_75');
    const s = await st(admin.page, t); const ev = await shot(admin.page, id, 'ket-qua');
    const five = fives();
    if (five.length) return finish(id, 'FAIL', `5xx ${five.join(',')} · Công bố toast="${tq}" · Từ chối toast="${d.toast}" · dòng="${s.text.slice(0, 160)}"`, ev);
    const conflict = /đã (được )?(xử lý|công bố|thay đổi|cập nhật)|không còn|xung đột|đã tồn tại|thất bại/i.test(tq + ' ' + d.toast + ' ' + d.text);
    const bothOk = /thành công/i.test(tq) && /thành công/i.test(d.toast);
    if (bothOk && !conflict) return finish(id, 'BLOCKED', `hai thao tác đều báo thành công — ghi đè im lặng thì chỉ ghi nhận (R-7, Q-HKG-81). Công bố="${tq}" · Từ chối="${d.toast}" · dòng="${s.text.slice(0, 160)}"`, ev, { blockedCause: 'SPEC' });
    if (conflict || (/thành công/i.test(tq) && !/thành công/i.test(d.toast)) || (/thành công/i.test(d.toast) && !/thành công/i.test(tq))) return finish(id, 'PASS', `không ghi đè im lặng (R-7). Công bố="${tq}" · popup Từ chối="${d.text.slice(0, 120)}" · toast="${d.toast}" · dòng="${s.text.slice(0, 160)}"`, ev);
    return finish(id, 'BLOCKED', `chưa đủ chữ để chấm xung đột. Công bố="${tq}" · Từ chối="${d.toast}" · popup="${d.text.slice(0, 120)}" · dòng="${s.text.slice(0, 140)}"`, ev, { blockedCause: 'SPEC' });
  },
  async HKG_VDP_83() {
    const id = 'HKG_VDP_83'; const t = T(id); const c = await chain(id, 'published', { full: false }); if (c.fail) return finish(id, 'FAIL', c.fail, await shot(admin.page, id, 'dung-that-bai'));
    const bits = []; let ev = null; let bad = false;
    for (const a of ['chu_tri', 'thu_ky']) {
      const u = await W.session(browser, a); await rowNow(u.page, t); const r = await W.rowStatus(u.page, t); const cal = await onCal(u.page, t);
      const timeOk = /09:00/.test(cal.text) && /11:00/.test(cal.text); bits.push(`${a}: danh sách=${r.n} trạng tháiCôngBố=${/Công bố/.test(r.text)} · lịch=${cal.n} "${cal.text}" giờĐúng=${timeOk}`);
      if (!(r.n === 1 && /Công bố/.test(r.text) && cal.n >= 1 && timeOk)) bad = true;
      ev = await shot(u.page, id, a); await u.ctx.close();
    }
    const note = bits.join(' | ') + (bad && bits.some((x) => /lịch=0|giờĐúng=false/.test(x)) ? ' · giờ lệch hoặc không thấy sự kiện: cùng hướng HKG_TSP_77, không log bug riêng' : '');
    return finish(id, bad ? 'FAIL' : 'PASS', note, ev);
  },
  async HKG_VDP_84() {
    const id = 'HKG_VDP_84'; const t = T(id); const c = await chain(id, 'pending', { full: false }); if (c.fail) return finish(id, 'FAIL', c.fail, await shot(admin.page, id, 'dung-that-bai'));
    await openEditFast(quanly.page, t);
    const p = admin.page; await rowNow(p, t); await W.rowOf(p, t).first().locator('button[aria-label="Xóa"]').click(); await p.waitForTimeout(500);
    const w = W.watch(p); await p.locator('.ant-popover:visible button.ant-btn-primary').last().click(); const td = await w; await p.waitForTimeout(1200);
    const wq = W.watch(quanly.page); await quanly.page.locator(W.MODAL + ' button').filter({ hasText: /^\s*Công bố\s*$/ }).last().click().catch(() => null); const tq = await wq;
    await quanly.page.waitForTimeout(1500); const body = (await quanly.page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 240);
    await quanly.page.goto(W.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded' }); await rowNow(quanly.page, t);
    const n = (await W.findLike(admin, t)).length; const ev = await shot(quanly.page, id, 'ket-qua');
    const five = fives(); const alive = n > 0;
    if (five.length || alive) return finish(id, 'FAIL', `xóa toast="${td}" · Công bố toast="${tq}" · chữ="${body}" · còn ${n} phiên · 5xx=${five.join(',') || 'không'}`, ev);
    const told = /không còn|không tồn tại|đã xóa|không tìm thấy|thất bại/i.test(tq + ' ' + body);
    return finish(id, told ? 'PASS' : 'BLOCKED', `đã xóa, lưới còn ${n}. Công bố sau đó toast="${tq}" · chữ trang="${body}". ${told ? 'có báo không còn.' : 'chưa thấy câu báo không còn — không chấm đúng/sai chữ (Q-HKG-81 / R-7), không 5xx.'}`, ev, told ? {} : { blockedCause: 'SPEC' });
  },
};

function scoreKeep(id, row, toast, ev, note) {
  const cho = /Chờ duyệt/.test(row); const cb = /Công bố/.test(row) && !cho;
  const base = `${note} · toast="${toast}" · dòng="${row.slice(0, 180)}" · 5xx=${fives().join(',') || 'không'}`;
  if (fives().length) return finish(id, 'FAIL', base, ev);
  if (cb) return finish(id, 'PASS', base + ' · R-28 (Q-HKG-97 đã đóng, D-36): giữ giờ và địa điểm thì không duyệt lại', ev);
  if (cho) return finish(id, 'BLOCKED', base + ' · Spec mismatch: UI chuyển Chờ duyệt (khớp CHNND_174/176) nhưng R-28 nói đổi nội dung mà giữ giờ/địa điểm thì không duyệt lại. Không chấm FAIL', ev, { blockedCause: 'SPEC' });
  return finish(id, 'FAIL', base + ' · không còn Công bố và cũng không sang Chờ duyệt', ev);
}

function writeReport() {
  const cnt = (s) => R.filter((r) => r.status === s).length;
  const lines = [];
  lines.push('# Báo cáo kiểm thử — HKG · Phiên họp - Vòng đời (phần còn thiếu)');
  lines.push('');
  lines.push('## Dấu vân tay môi trường');
  lines.push(`- URL đã bắn vào: ${W.BASE}`);
  lines.push(`- Commit / phiên bản: ${commit}`);
  lines.push(`- Tài khoản: admin_A · quan_ly · chu_tri · thu_ky · thanh_vien (alias, không ghi bí mật)`);
  lines.push(`- Thời điểm: ${FP.start} → ${FP.end || '(đang chạy)'}`);
  lines.push(`- Run ID: ${W.RUN_ID} | Môi trường: stag`);
  lines.push(`- Tiến độ: ${R.length} đã ghi · PASS ${cnt('PASS')} · FAIL ${cnt('FAIL')} · BLOCKED ${cnt('BLOCKED')} · INVALIDATED ${cnt('INVALIDATED')}`);
  lines.push(`- Cổng dụng cụ đo: ĐẠT — self-test ${self} · Vệ sinh dữ liệu: ${FP.hygiene || 'chưa chốt'}`);
  lines.push('- Phân tầng đã dùng: T2 (Playwright, logic cố định)');
  lines.push('- Lane đã chạy: ui · api 0 · security 0 (không gọi tên) · perf 0 · et 0');
  lines.push('');
  if (FP.invalidated) lines.push('> **INVALIDATED (E-04).** Phép đo không đáng tin. Không trích số liệu lượt này sang báo cáo khác.\n');
  lines.push('## Giới hạn của phép đo này');
  lines.push('- Chỉ các `HKG_VDP_*` chưa có kết quả ở các lượt `w2-p0` / `w2-p1` / `w2-p2b` trước đó. Case đã có kết quả không chạy lại.');
  lines.push('- Không bấm «Bắt đầu phiên». Không kết thúc phiên. Không đổi vai trò, không seed quyền.');
  lines.push('- Lane security không chạy.');
  lines.push('- Chấm «đổi nội dung phiên Công bố» theo R-28 (D-36, Q-HKG-97 đã đóng): giữ giờ và địa điểm thì không duyệt lại. UI vẫn sang Chờ duyệt thì ghi Spec mismatch, không FAIL.');
  lines.push('');
  lines.push('## NOT-RUN');
  for (const [id, why] of NOT_RUN) lines.push(`- \`${id}\` — ${why}`);
  lines.push('');
  lines.push('## BLOCKED vì không được bắt đầu phiên (Q-HKG-106)');
  lines.push('Phiên Đang diễn ra / Hoàn thành không xóa được. Các case sau không được đo trên UI.');
  for (const [id, why] of NEED_START) lines.push(`- \`${id}\` — ${why}`);
  lines.push('');
  lines.push('## FAIL');
  for (const r of R.filter((x) => x.status === 'FAIL')) lines.push(`### ${r.id}\n- ${r.actual}\n- Bằng chứng: ${r.evidence || 'không có'}\n`);
  if (!cnt('FAIL')) lines.push('Không có.\n');
  lines.push('## BLOCKED');
  for (const r of R.filter((x) => x.status === 'BLOCKED')) lines.push(`### ${r.id}\n- ${r.blockedCause || '—'} · ${r.actual}\n- Bằng chứng: ${r.evidence || 'không thao tác UI'}\n`);
  lines.push('## PASS');
  lines.push(R.filter((x) => x.status === 'PASS').map((x) => '`' + x.id + '`').join(' · ') || 'Không có.');
  lines.push('');
  lines.push('## Dọn dẹp');
  const left = FP.sotSauDon;
  lines.push(`- Đã dọn theo đúng RUN_ID \`${W.RUN_ID}\`, chỉ phiên còn xóa được. Không xóa phiên của lượt khác.`);
  lines.push(`- Sau khi đọc lại, số phiên QA-AUTOTEST của RUN_ID này còn lại: ${left === undefined ? 'chưa quét cuối' : left}`);
  if (FP.sotChiTiet) lines.push('- Chi tiết còn lại: ' + FP.sotChiTiet);
  lines.push('');
  lines.push('## Bài học UI / TC đề xuất');
  if (!lessons.length) lines.push('Chưa thấy control mới ngoài những gì sheet Vòng đời và sheet Tạo/Sửa phiên đã có (tab Nội dung, nút Thêm nội dung).');
  else lessons.forEach((l, i) => lines.push(`| L${i + 1} | ${l} | — | chưa ghi CASE-LIST (lượt này chỉ được ghi báo cáo) |`));
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), lines.join('\n'));
}

(async () => {
  for (const [id, why] of NEED_START) {
    if (only.length && !only.includes(id)) continue;
    rec(id, 'BLOCKED', id + ' — ' + why + '. Q-HKG-106: phiên Đang diễn ra không xóa được, phiên Hoàn thành không xóa được. Không bấm «Bắt đầu phiên», không tạo phiên cho case này.', null, { blockedCause: 'DATA' });
  }
  fs.writeFileSync(path.join(OUT, 'CIRCUIT-BREAK.md'), [
    '# CIRCUIT-BREAK — Q-HKG-106',
    '',
    'Nguyên nhân: DATA. Phiên Đang diễn ra / Hoàn thành không có đường xóa (Q-HKG-106, D-32).',
    'Đã ghi BLOCKED cho mọi case vòng đời còn thiếu mà bước đo cần bấm Bắt đầu phiên hoặc Kết thúc phiên.',
    'Không bấm «Bắt đầu phiên».',
    'Nhóm còn lại (Bản nháp / Chờ duyệt / Công bố) không phụ thuộc nguyên nhân này — chạy tiếp.',
    'Case security ghi NOT-RUN, không nằm trong mẫu số chấm.',
  ].join('\n'));

  browser = await W.chromium.launch({ headless: true, args: ['--disable-gpu', '--disable-dev-shm-usage', '--no-sandbox'] });
  admin = await W.session(browser, 'admin_A'); quanly = await W.session(browser, 'quan_ly');
  arm(admin.page); arm(quanly.page);
  const home = await admin.page.goto(W.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded' }).catch(() => null);
  const code = home ? home.status() : 0;
  const onLogin = /\/auth\/login/.test(admin.page.url()) || /\/auth\/login/.test(quanly.page.url());
  if (!admin.bearer || !quanly.bearer || onLogin || (code && code >= 400)) {
    const msg = `Cổng môi trường KHÔNG ĐẠT. HTTP=${code} · bearer admin=${!!admin.bearer} quan_ly=${!!quanly.bearer} · kẹt trang đăng nhập=${onLogin}`;
    fs.writeFileSync(path.join(__dirname, 'results', 'ENV-GATE-FAILED-w2-vdp-rest.md'), '# ENV-GATE-FAILED\n\n' + msg + '\nURL: ' + W.BASE + '\n');
    console.error('[Casey] ' + msg); FP.envGate = 'KHÔNG ĐẠT'; save(); await browser.close(); process.exit(2);
  }
  const canaryTitle = `QA-AUTOTEST VDP-CANARY ${W.RUN_ID}`;
  const gateT0 = Date.now();
  let can = await W.createDraft(admin.page, { title: canaryTitle, full: false });
  if (!/thành công/i.test(can.toast || '') && !(await W.findLike(admin, canaryTitle)).length) {
    await closeStuck(admin.page);
    can = await W.createDraft(admin.page, { title: canaryTitle, full: false, phong: 'Ban Thường vụ' });
  }
  const canCreated = /thành công/i.test(can.toast || '') || (await W.findLike(admin, canaryTitle)).length > 0;
  await sweepPrefix(canaryTitle);
  const canLeft = await W.findLike(admin, canaryTitle);
  const canaryMs = Date.now() - gateT0;
  if (!canLeft.length && canCreated && canaryMs < 120000) {
    FP.envGate = 'ĐẠT'; FP.canary = 'tạo nháp rồi xóa · ' + canaryMs + 'ms · toast=' + can.toast;
    console.log('[Casey] Cổng môi trường: ĐẠT. Canary tạo nháp — ' + canaryMs + 'ms.');
  } else {
    const msg = `Canary không đạt trong ${canaryMs}ms. toast="${can.toast}" · tạo được=${canCreated} · còn ${canLeft.length}. Không chạy batch chính.`;
    fs.writeFileSync(path.join(__dirname, 'results', 'ENV-GATE-FAILED-w2-vdp-rest.md'), '# ENV-GATE-FAILED\n\n' + msg + '\n');
    console.error('[Casey] ' + msg); await browser.close(); process.exit(2);
  }

  let prev = '';
  for (const [id, fn] of Object.entries(CASES)) {
    if (only.length && !only.includes(id)) continue;
    if (FP.invalidated) break;
    httpMark = http5.length; await closeStuck(admin.page); await closeStuck(quanly.page);
    let pack;
    try {
      pack = await Promise.race([fn(), new Promise((_, rj) => setTimeout(() => rj(new Error('quá 5 phút')), 300000))]);
    } catch (e) {
      const ev = await shot(admin.page, id, 'loi').catch(() => null);
      const tool = /quá 5 phút|Timeout|locator/.test(String(e.message));
      pack = finish(id, 'BLOCKED', 'lỗi dụng cụ/UI: ' + String(e.message).split('\n')[0].slice(0, 220), ev, { blockedCause: tool ? 'TOOL' : 'ENV' });
    }
    let [status, actual, ev, extra] = pack;
    if (actual === prev || W.isBadSample(actual)) { status = 'INVALIDATED'; extra = { ...(extra || {}), hygiene: 'E-01b' }; FP.invalidated = true; FP.hygiene = 'INVALIDATED'; }
    else if (!FP.hygiene) FP.hygiene = 'SẠCH';
    prev = actual;
    const row = rec(id, status, actual, ev, extra || {});
    try { const left = await sweepId(id); row.cleanup = left.length ? 'CLEANUP_FAILED' : 'sạch (đọc lại 0)'; row.cleanupLeft = left.map((m) => m.status); }
    catch (e) { row.cleanup = 'lỗi dọn: ' + String(e.message).slice(0, 120); }
    save();
  }

  const remain = (await W.findLike(admin, 'QA-AUTOTEST VDP')).filter((m) => m.title.includes(W.RUN_ID));
  for (const m of remain.filter((x) => x.status === 4 || x.status === '4' || x.status === 'ANNOUNCED')) {
    try { await openEditFast(admin.page, m.title); const b = admin.page.locator(W.MODAL + ' button').filter({ hasText: 'Hủy phiên họp' }).last(); if (await b.count()) { await b.click(); await dialog(admin.page, 'QA-AUTOTEST dọn cuối'); } } catch (_) {}
  }
  await W.sweepApi(admin, 'QA-AUTOTEST VDP-CANARY ' + W.RUN_ID, []);
  const ids = (await W.findLike(admin, 'QA-AUTOTEST VDP')).filter((m) => m.title.includes(W.RUN_ID));
  if (ids.length) await admin.api('POST', '/api/meeting-config/deletes', ids.map((m) => m.id));
  const after = (await W.findLike(admin, 'QA-AUTOTEST VDP')).filter((m) => m.title.includes(W.RUN_ID));
  FP.end = new Date().toISOString(); FP.sotSauDon = after.length;
  FP.sotChiTiet = after.map((m) => m.status + ' ' + m.title).join(' | ') || '0';
  FP.hygiene = FP.invalidated ? 'INVALIDATED' : 'SẠCH';
  save(); writeReport();
  console.log('[Casey] Dọn dẹp: còn sót của RUN_ID này:', after.length, after.map((m) => m.status + ':' + m.title).join(' | ') || '0');
  console.log(OUT);
  await browser.close();
  process.exit(R.some((r) => r.status === 'FAIL') ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });

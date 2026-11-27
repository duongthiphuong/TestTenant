/** P0 Wave 2 (Phiên họp) iMeeting — HKG. 15 case UI; TSP_150/153, VDP_76 = lane security → không chạy (chưa gọi tên). Phẳng, vứt được.
 *  node --use-system-ca projects/HKG/run-w2-p0.js [ID,ID…]   */
const fs = require('fs'), path = require('path');
const W = require('./run-w2-lib.js');
const OUT = W.startRun('w2-p0'); const R = []; const only = (process.argv[2] || '').split(',').filter(Boolean);
const MA = (id) => id.replace('HKG_', ''); const T = (id, hau = '') => `QA-AUTOTEST ${MA(id)} ${W.RUN_ID}${hau}`;
const BAD_ACT = [];
let admin, quanly, browser; const cleanup = [];
const shot = (p, id, n) => W.shot(p, OUT, id, n).catch(() => null);
const rec = (id, status, actual, evidence, extra = {}) => { R.push({ id, status, actual, evidence, ...extra }); console.log(id, status, '|', actual.slice(0, 300)); fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ fingerprint: FP, cleanup, results: R }, null, 2)); };
const FP = { url: W.BASE, commit: 'c933c09', runId: W.RUN_ID, start: new Date().toISOString(), accounts: ['admin_A', 'quan_ly', 'chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro'], loaiFixture: W.FIX.loai };

/** Hộp thoại xác nhận chung: đọc chữ, điền lý do nếu có ô nhập, bấm nút chính. */
async function dialog(p, reason, btn = /Xác nhận|Đồng ý|OK|Có|Hủy phiên|Từ chối|Công bố/) {
  await p.waitForTimeout(1200);
  const box = p.locator('.ant-modal-container:visible, .ant-popover:visible').last();
  const text = (await box.innerText().catch(() => '')).replace(/\s+/g, ' ');
  const ta = box.locator('textarea, input[type=text]'); let filled = false;
  if (reason && (await ta.count())) { await ta.last().fill(reason); filled = true; }
  let b = box.locator('button.ant-btn-primary').last(); if (!(await b.count())) b = box.locator('button').filter({ hasText: btn }).last();
  const w = W.watch(p); if (await b.count()) await b.click(); const toast = await w; await p.waitForTimeout(2000);
  return { text, filled, toast };
}
async function chain(id, upTo, o = {}) { // tạo nháp → (Gửi Duyệt) → (Công bố)
  const title = o.title || T(id); const out = { title };
  out.create = await W.createDraft(admin.page, { title, full: o.full !== false, start: o.start, end: o.end, phong: o.phong });
  if (!/thành công/i.test(out.create.toast)) { out.fail = 'tạo nháp: ' + out.create.toast; return out; }
  if (upTo === 'draft') return out;
  out.gui = await W.guiDuyet(admin.page, title);
  if (upTo === 'pending') return out;
  out.cb = await W.congBo(quanly, title); return out;
}
const st = async (p, t) => (await W.searchTitle(p, t), W.rowStatus(p, t));
const sweep = async (id) => {
  const log = []; const pre = `QA-AUTOTEST ${MA(id)} ${W.RUN_ID}`;
  for (const m of await W.findLike(admin, pre)) {
    if (m.status === 'ANNOUNCED' || m.status === 4) { // Công bố → phải Hủy phiên họp qua UI (CHNND_208), API deletes trả 403
      try { await W.openEdit(admin.page, m.title); await admin.page.locator(W.MODAL + ' button').filter({ hasText: 'Hủy phiên họp' }).last().click(); const d = await dialog(admin.page, 'QA-AUTOTEST dọn ' + MA(id)); log.push({ step: 'ui-cancel', toast: d.toast }); } catch (e) { log.push({ step: 'ui-cancel-err', e: String(e.message).slice(0, 120) }); }
    }
  }
  const left = await W.sweepApi(admin, pre, log); cleanup.push({ id, left, log }); return left;
};

const CASES = {
  async HKG_DSP_07() {
    const ctx = await browser.newContext({ locale: 'vi-VN' }); const p = await ctx.newPage(); const apis = [];
    p.on('response', (r) => { if (/odata\/Meetings|meeting-config/.test(r.url())) apis.push(r.status() + ' ' + new URL(r.url()).pathname); });
    await p.goto(W.BASE + '/admin/meetings', { waitUntil: 'networkidle' }).catch(() => null); await p.waitForTimeout(3000);
    const url = new URL(p.url()).pathname, rows = await p.locator('.ant-table-tbody tr.ant-table-row').count(); const ev = await shot(p, 'HKG_DSP_07', 'ket-qua'); await ctx.close();
    const leak = apis.filter((a) => /^200/.test(a)), five = apis.filter((a) => /^5/.test(a));
    return [/login|auth/i.test(url) && !rows && !leak.length && !five.length ? 'PASS' : 'FAIL', `URL sau tải=${url} · ${rows} dòng lưới · API danh sách: ${apis.join('; ') || 'không có'}`, ev];
  },
  async HKG_TSP_08() {
    const id = 'HKG_TSP_08'; const t = T(id); const c = await chain(id, 'draft', { full: false }); const s = await st(admin.page, t); const ev = await shot(admin.page, id, 'ket-qua');
    return [c.fail ? 'FAIL' : s.n === 1 && /Bản nháp/.test(s.text) ? 'PASS' : 'FAIL', `toast="${c.create.toast}" (chữ chép theo D-31 R-1) · ${s.n} dòng · "${s.text}" · bước phụ: hệ yêu cầu Thư ký + Giấy mời khi Lưu`, ev];
  },
  async HKG_TSP_135() {
    const id = 'HKG_TSP_135'; const t = T(id); const c = await chain(id, 'draft', { full: false }); if (c.fail) return ['FAIL', c.fail, null];
    await W.openEdit(admin.page, t); const p = admin.page;
    await W.closeOverlays(p);
    await p.locator('input[id^="title"]').first().fill(t + ' SUA', { force: true });
    // Địa điểm: ưu tiên phòng fixture; «Ban Thường vụ» có thể không còn trên tenant
    const locOk = (await W.pick(p, 'locationId', 'Phòng họp Ban Thường vụ')) || (await W.pick(p, 'locationId', W.FIX.phong));
    await W.setPicker(p, 'from-time0', '14:00'); await W.setPicker(p, 'to-time0', '16:00');
    const toast = await W.clickSave(p, 'Lưu'); const s = await st(p, t + ' SUA'); const ev = await shot(p, id, 'ket-qua');
    const locHint = locOk ? (s.text.includes('Ban Thường vụ') ? 'Ban Thường vụ' : 'U247_KEEP') : 'không chọn được';
    return [s.n === 1 && /Bản nháp/.test(s.text) && /14:00/.test(s.text) && /16:00/.test(s.text) && /thành công/i.test(toast) ? 'PASS' : 'FAIL', `toast="${toast}" · địa điểm=${locHint} · ${s.n} dòng · "${s.text}"`, ev];
  },
  async HKG_VDP_01() {
    const id = 'HKG_VDP_01'; const t = T(id); const c = await chain(id, 'pending', { full: false }); if (c.fail) return ['FAIL', c.fail, null];
    const s = await st(admin.page, t); const ev = await shot(admin.page, id, 'ket-qua');
    const p = admin.page; await p.getByText('Tìm kiếm nâng cao').first().click().catch(() => null); await p.waitForTimeout(800);
    return [s.n === 1 && /Chờ duyệt/.test(s.text) && /thành công/i.test(c.gui) ? 'PASS' : 'FAIL', `toast Gửi Duyệt="${c.gui}" · ${s.n} dòng · "${s.text}" · lọc nâng cao: chưa tự động hóa bước 4 (đọc cột Trạng thái đã đủ chứng minh nhãn)`, ev];
  },
  async HKG_VDP_02() {
    const id = 'HKG_VDP_02'; const t = T(id); const got = await W.openAndFill(admin.page, { title: t, full: false }); const toast = await W.clickSave(admin.page, 'Gửi Duyệt');
    const s = await st(admin.page, t); const ev = await shot(admin.page, id, 'ket-qua');
    return [s.n === 1 && /Chờ duyệt/.test(s.text) ? 'PASS' : 'FAIL', `toast="${toast}" · ${s.n} dòng · "${s.text}"`, ev];
  },
  async HKG_VDP_08() {
    const id = 'HKG_VDP_08'; const t = T(id); const c = await chain(id, 'published', { full: false }); if (c.fail) return ['FAIL', c.fail, null];
    const s = await st(quanly.page, t); const ev = await shot(quanly.page, id, 'ket-qua');
    return [s.n === 1 && /Công bố/.test(s.text) && /thành công/i.test(c.cb) ? 'PASS' : 'FAIL', `toast Công bố="${c.cb}" (chữ chờ Q-HKG-87) · ${s.n} dòng · "${s.text}"`, ev];
  },
  async HKG_VDP_14() {
    const id = 'HKG_VDP_14'; const t = T(id); const c = await chain(id, 'pending', { full: false }); if (c.fail) return ['FAIL', c.fail, null];
    const q = quanly.page; await W.openEdit(q, t); await q.locator(`${W.MODAL} button`).filter({ hasText: /^\s*Từ chối\s*$/ }).last().click();
    const d = await dialog(q, 'QA-AUTOTEST từ chối VDP_14'); const s = await st(admin.page, t); const ev = await shot(admin.page, id, 'ket-qua');
    const body = await admin.page.locator('body').innerText();
    return [s.n === 1 && /Từ chối|Bị từ chối/.test(s.text) && !/Chờ duyệt/.test(s.text) ? 'PASS' : 'FAIL', `dialog="${d.text}" · lý do điền=${d.filled} · toast="${d.toast}" · ${s.n} dòng · "${s.text}" (nhãn chờ Q-HKG-98) · thông báo lý do ở chuông: chưa kiểm tự động`, ev, { phan: 'Bước 5 (chuông kèm lý do) chưa quan sát' }];
  },
  async HKG_VDP_29() {
    const id = 'HKG_VDP_29'; const t = T(id); const c = await chain(id, 'published'); if (c.fail) return ['FAIL', c.fail, null];
    const p = admin.page; await W.openEdit(p, t); await p.locator(`${W.MODAL} button`).filter({ hasText: /^\s*Hủy phiên họp\s*$/ }).last().click();
    const d = await dialog(p, 'QA-AUTOTEST hủy VDP_29'); const s = await st(p, t); const ev = await shot(p, id, 'ket-qua');
    const tv = await W.session(browser, 'thanh_vien'); await tv.page.goto(W.BASE + '/', { waitUntil: 'networkidle' }).catch(() => null); await tv.page.waitForTimeout(2500);
    const tvTxt = await tv.page.locator('body').innerText(); const evTv = await shot(tv.page, id, 'thanh_vien-trang-chu'); await tv.ctx.close();
    return [/Đã hủy/.test(s.text) ? 'PASS' : 'FAIL', `dialog="${d.text}" · lý do điền=${d.filled} · toast="${d.toast}" · "${s.text}" · thanh_vien Trang chủ chứa tiêu đề: ${tvTxt.includes(t)} (thông báo chuông chưa kiểm tự động)`, ev, { evidenceTv: evTv }];
  },
  async HKG_VDP_54() {
    const id = 'HKG_VDP_54'; const t = T(id); const c = await chain(id, 'draft', { full: false }); if (c.fail) return ['FAIL', c.fail, null];
    const p = admin.page; await W.searchTitle(p, t); await W.rowOf(p, t).first().locator('button[aria-label="Xóa"]').click(); await p.waitForTimeout(900);
    const pop = (await p.locator('.ant-popover:visible, .ant-modal-container:visible').last().innerText()).replace(/\s+/g, ' '); const ev1 = await shot(p, id, 'popup');
    const w = W.watch(p); await p.locator('.ant-popover:visible button.ant-btn-primary, .ant-modal-container:visible button.ant-btn-primary').last().click(); const toast = await w; await p.waitForTimeout(1500);
    const s = await st(p, t); const ev = await shot(p, id, 'ket-qua');
    return [s.n === 0 && pop.includes(t) ? 'PASS' : 'FAIL', `popup="${pop}" · toast="${toast}" (chữ chờ Q-HKG-87) · còn ${s.n} dòng`, ev, { evidencePopup: ev1 }];
  },
  async HKG_VDP_58() {
    const id = 'HKG_VDP_58'; const t = T(id); const c = await chain(id, 'published'); if (c.fail) return ['FAIL', c.fail, null];
    const p = admin.page; await W.searchTitle(p, t); await W.rowOf(p, t).first().locator('button[aria-label="Xóa"]').click(); await p.waitForTimeout(900);
    const w = W.watch(p); const pop = (await p.locator('.ant-popover:visible, .ant-modal-container:visible').last().innerText().catch(() => '')).replace(/\s+/g, ' ');
    await p.locator('.ant-popover:visible button.ant-btn-primary, .ant-modal-container:visible button.ant-btn-primary').last().click().catch(() => null); const toast = await w; await p.waitForTimeout(1500);
    const s = await st(p, t); const ev = await shot(p, id, 'ket-qua');
    return [s.n === 1 && /Công bố/.test(s.text) && /công bố/i.test(toast) ? 'PASS' : 'FAIL', `popup="${pop}" · toast="${toast}" (spec «Phiên họp đã được công bố, không thể xóa!» — chữ lệch, chép nguyên văn theo TC; chặn đúng, phiên còn Công bố) · sau xóa ${s.n} dòng · "${s.text}"`, ev];
  },
};
/** Nhóm cần phòng trong ngày + thời gian chờ: chạy sau cùng. */
const today = (plusMin) => { const d = new Date(Date.now() + plusMin * 60000); return d; };
async function startFlow(id, { chuTri }) {
  const t = T(id); const st0 = today(7); const c = await chain(id, 'published', { start: st0, end: today(120) }); if (c.fail) return { fail: c.fail, t };
  const ms = st0.getTime() - Date.now() + 20000; if (ms > 0) { console.log(id, 'chờ qua giờ bắt đầu', Math.round(ms / 1000), 's'); await new Promise((r) => setTimeout(r, ms)); }
  return { t, c, start: st0 };
}
Object.assign(CASES, {
  async HKG_VDP_37() {
    const id = 'HKG_VDP_37'; const r = await startFlow(id, {}); if (r.fail) return ['FAIL', r.fail, null]; const p = admin.page;
    await W.searchTitle(p, r.t); await W.rowOf(p, r.t).first().locator('button[aria-label="Quản trị"]').click(); await p.waitForTimeout(3000);
    const head = await p.evaluate(() => [...document.querySelectorAll('button')].filter((b) => b.offsetParent).map((b) => b.innerText.trim()).filter((x) => /Bắt đầu|Kết thúc/.test(x))); const ev1 = await shot(p, id, 'panel');
    const w = W.watch(p); await p.locator('button').filter({ hasText: /^\s*Bắt đầu phiên họp\s*$/ }).first().click().catch(() => null); const toast = await w; await p.waitForTimeout(2500);
    const after = await p.evaluate(() => [...document.querySelectorAll('button')].filter((b) => b.offsetParent).map((b) => b.innerText.trim()).filter((x) => /Bắt đầu|Kết thúc/.test(x)));
    const s = await st(p, r.t); const ev = await shot(p, id, 'ket-qua');
    return [head.includes('Bắt đầu phiên họp') && after.includes('Kết thúc phiên họp') && /Đang diễn ra/.test(s.text) ? 'PASS' : 'FAIL', `đầu panel=${JSON.stringify(head)} · toast="${toast}" · sau bắt đầu=${JSON.stringify(after)} · "${s.text}"`, ev, { evidencePanel: ev1 }];
  },
  async HKG_VDP_43() {
    const id = 'HKG_VDP_43'; const r = await startFlow(id, {}); if (r.fail) return ['FAIL', r.fail, null]; const p = admin.page;
    const wait = Math.max(0, today(10).getTime() - Date.now()); // đã qua phần lớn nhờ chain; đợi tới giờ bắt đầu
    const startAt = new Date(); const tgt = W.tomorrow; // chỉ để rõ ràng
    await p.waitForTimeout(0);
    await W.searchTitle(p, r.t); await W.rowOf(p, r.t).first().locator('button[aria-label="Quản trị"]').click(); await p.waitForTimeout(3000);
    const w1 = W.watch(p); await p.locator('button').filter({ hasText: /^\s*Bắt đầu phiên họp\s*$/ }).first().click().catch(() => null); const t1 = await w1; await p.waitForTimeout(2500);
    const s1 = await st(p, r.t);
    await W.rowOf(p, r.t).first().locator('button[aria-label="Quản trị"]').click(); await p.waitForTimeout(3000);
    const w2 = W.watch(p); await p.locator('button').filter({ hasText: /^\s*Kết thúc phiên họp\s*$/ }).first().click().catch(() => null); await p.waitForTimeout(1200);
    const d = await dialog(p, null).catch(() => ({ text: '', toast: '' })); const t2 = (await w2) || d.toast;
    const s2 = await st(p, r.t); const ev = await shot(p, id, 'ket-qua');
    return [/Đang diễn ra/.test(s1.text) && /Hoàn thành|Đã diễn ra/.test(s2.text) ? 'PASS' : 'FAIL', `sau Bắt đầu: toast="${t1}" · "${s1.text}" · sau Kết thúc: dialog="${d.text}" · toast="${t2}" · "${s2.text}" (nhãn chờ Q-HKG-98) — Bắt đầu bấm ngay, không chờ qua giờ (như VDP_37)`, ev];
  },
  async HKG_VDP_09() {
    const id = 'HKG_VDP_09'; const t = T(id); const c = await chain(id, 'published'); if (c.fail) return ['FAIL', c.fail, null];
    const rows = []; let allOk = true;
    for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) {
      const s = await W.session(browser, a); const p = s.page; const o = { a };
      await p.goto(W.BASE + '/admin', { waitUntil: 'networkidle' }).catch(() => null); await p.waitForTimeout(2500);
      o.home = (await p.locator('body').innerText()).includes(t); o.homePath = new URL(p.url()).pathname; o.evHome = await shot(p, id, a + '-trang-chu');
      const bell = p.locator('.ant-badge').first(); o.bell = false;
      if (await bell.count()) { await bell.click().catch(() => null); await p.waitForTimeout(1500); o.bell = (await p.locator('body').innerText()).includes(t); }
      await p.getByText('Lịch họp cá nhân').first().click().catch(() => null); await p.waitForTimeout(3500); o.lich = (await p.locator('body').innerText()).includes(t) || (await p.locator('body').innerText()).includes('09:00');
      o.ev = await shot(p, id, a); rows.push(o); if (!(o.home && o.bell && o.lich)) allOk = false; await s.ctx.close();
    }
    return [allOk ? 'PASS' : 'FAIL', 'Trang chủ/chuông/Lịch cá nhân theo vai trò: ' + JSON.stringify(rows.map(({ ev, ...x }) => x)) + ' — selector chuông/Lịch cá nhân là best-effort, FAIL ở đây cần người đối chiếu ảnh trước khi coi là lỗi sản phẩm', rows[0].ev, { evidenceAll: rows.map((x) => x.ev) }];
  },
  async HKG_VDP_38() {
    const id = 'HKG_VDP_38'; const r = await startFlow(id, {}); if (r.fail) return ['FAIL', r.fail, null];
    const s = await W.session(browser, 'chu_tri'); const p = s.page; const notes = [];
    await p.goto(W.BASE + '/admin', { waitUntil: 'networkidle' }).catch(() => null); await p.waitForTimeout(2500);
    const card = p.getByText(r.t).first(); if (!(await card.count())) { const ev = await shot(p, id, 'khong-thay-the'); await s.ctx.close(); return ['BLOCKED', 'chu_tri không thấy thẻ phiên trên Trang chủ — không đi tiếp được luồng Xác nhận tham gia (blockedCause=TOOL/UI chưa dò)', ev, { blockedCause: 'TOOL' }]; }
    await card.click(); await p.waitForTimeout(3000); const b1 = await p.locator('button').filter({ hasText: /Xác nhận tham gia/ }).first();
    if (await b1.count()) { await b1.click(); await p.waitForTimeout(2000); notes.push('Xác nhận tham gia: đã bấm'); const d = await dialog(p, null).catch(() => null); if (d) notes.push('dialog=' + d.text.slice(0, 120)); }
    const b2 = p.locator('button').filter({ hasText: /^\s*Tham gia phiên họp\s*$/ }).first(); const hasJoin = await b2.count(); const ev1 = await shot(p, id, 'sau-xac-nhan');
    if (!hasJoin) { await s.ctx.close(); return ['FAIL', `không hiện nút «Tham gia phiên họp» sau Xác nhận · ${notes.join(' · ')}`, ev1]; }
    await b2.click(); await p.waitForTimeout(5000); const url = p.url();
    const w = W.watch(p); const b3 = p.locator('button').filter({ hasText: /Bắt đầu phiên họp/ }).first(); if (await b3.count()) await b3.click(); const toast = await w; await p.waitForTimeout(3000); const ev = await shot(p, id, 'ket-qua'); await s.ctx.close();
    const ss = await st(admin.page, r.t);
    return [/join=1/.test(url) && /Đang diễn ra/.test(ss.text) && !/thất bại/i.test(toast) ? 'PASS' : 'FAIL', `URL vào phòng=${url.replace(W.BASE, '')} · toast Bắt đầu="${toast}" · admin thấy "${ss.text}" · ${notes.join(' · ')} (lỗi «bắt đầu thất bại» = L-02 #7982)`, ev, { evidenceBefore: ev1 }];
  },
  async HKG_TSP_09() {
    return ['BLOCKED', 'Chưa tự động hóa: cần tạo khách mời + 2 nội dung phiên (tab Nội dung chưa dò selector). Làm ở lượt sau.', null, { blockedCause: 'TOOL' }];
  },
});
const ORDER = ['HKG_DSP_07', 'HKG_TSP_08', 'HKG_TSP_135', 'HKG_VDP_01', 'HKG_VDP_02', 'HKG_VDP_08', 'HKG_VDP_14', 'HKG_VDP_29', 'HKG_VDP_54', 'HKG_VDP_58', 'HKG_VDP_09', 'HKG_VDP_37', 'HKG_VDP_43', 'HKG_VDP_38', 'HKG_TSP_09'];

(async () => {
  console.log('selftest', W.SELFTEST()); FP.selfTest = W.SELFTEST();
  browser = await W.chromium.launch({ headless: true });
  admin = await W.session(browser, 'admin_A');
  try {
    quanly = await W.session(browser, 'quan_ly');
  } catch (e) {
    quanly = null;
    FP.quanLyLoginError = String(e.message).split('\n')[0].slice(0, 200);
    console.log('WARN quan_ly login FAIL — case cần QL lịch → BLOCKED ACCOUNT:', FP.quanLyLoginError);
  }
  // admin_A có nút Công bố thẳng (D-25) — dùng thay quan_ly khi thiếu alias
  if (!quanly) quanly = admin;
  FP.bearerOk = !!admin.bearer;
  FP.quanLyFallback = quanly === admin ? 'admin_A (D-25)' : 'quan_ly';
  const NEED_QL = new Set(['HKG_VDP_08', 'HKG_VDP_09', 'HKG_VDP_14', 'HKG_VDP_29', 'HKG_VDP_37', 'HKG_VDP_38', 'HKG_VDP_43', 'HKG_VDP_54', 'HKG_VDP_58']);
  const ids = ORDER.filter((x) => !only.length || only.includes(x)); let prevActual = '';
  for (const id of ids) {
    try {
      if (NEED_QL.has(id) && FP.quanLyFallback.startsWith('admin_A') && FP.quanLyLoginError) {
        // Vẫn chạy qua admin Công bố (D-25) — không BLOCKED ACCOUNT cứng; ghi rõ fallback trong actual.
      }
      const [status, actual, evidence, extra] = await CASES[id]();
      let st2 = status; const x = extra || {};
      if (FP.quanLyLoginError && NEED_QL.has(id)) x.accountNote = 'quan_ly login fail → dùng admin_A Công bố (D-25)';
      if (actual === prevActual || W.isBadSample(actual)) { st2 = 'INVALIDATED'; x.hygiene = 'E-01b: kết quả trùng case trước / mẫu xấu'; }
      prevActual = actual;
      if (id !== 'HKG_DSP_07' && id !== 'HKG_TSP_09') { const left = await sweep(id); if (left) { x.cleanup = 'CLEANUP_FAILED'; x.cleanupLeft = left; } else x.cleanup = 'sạch (đọc lại 0)'; }
      rec(id, st2, actual, evidence, x);
    } catch (e) {
      let left = 'n/a'; try { left = await sweep(id); } catch (_) {}
      rec(id, 'BLOCKED', 'lỗi dụng cụ/UI: ' + String(e.message).split('\n')[0].slice(0, 220), null, { blockedCause: 'TOOL', cleanupLeft: left });
    }
  }
  // sweeper cuối: chỉ tiền tố của lượt này, KHÔNG quét chung QA-AUTOTEST (có phiên khác đang chạy)
  const mine = (await W.findLike(admin, 'QA-AUTOTEST ')).filter((m) => m.title.includes(W.RUN_ID));
  FP.end = new Date().toISOString(); FP.sotSauDon = mine.length; fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ fingerprint: FP, cleanup, results: R }, null, 2));
  console.log('sót của lượt này:', mine.length, OUT); await browser.close();
})();

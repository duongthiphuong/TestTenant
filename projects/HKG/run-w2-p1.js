/** P1 Wave 2 (Phiên họp) iMeeting — HKG. 15 case UI; TSP_150/153, VDP_76 = lane security → không chạy (chưa gọi tên). Phẳng, vứt được.
 *  node --use-system-ca projects/HKG/run-w2-p0.js [ID,ID…]   */
const fs = require('fs'), path = require('path');
const W = require('./run-w2-lib.js');
const OUT = W.startRun('w2-p1'); const R = []; const only = (process.argv[2] || '').split(',').filter(Boolean);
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

// ───────── helpers P1 ─────────
const SPEC = (actual, ev, extra) => ['BLOCKED', actual + ' · [ghi nhận hành vi — expected «ghi nhận»/PENDING, chưa chấm đúng/sai (K-01)]', ev, { blockedCause: 'SPEC', ...(extra || {}) }];
const inlineErr = (p) => p.evaluate(() => [...document.querySelectorAll('.ant-modal-container .ant-form-item-explain-error')].map((x) => x.innerText.trim()).filter(Boolean).join(' | '));
const made = async (t) => (await W.findLike(admin, t)).length;
// UI Revamp: footer nằm .meeting-config-footer-actions (Lưu nháp / Gửi duyệt / Công bố / Đóng), không còn .ant-modal-footer.
const foot = (p) => p.evaluate(() => {
  const zone = document.querySelector('.meeting-config-footer-actions');
  if (zone) return [...zone.querySelectorAll('button')].map((b) => b.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean);
  const m = [...document.querySelectorAll('.ant-modal-container, .meeting-page-shell-container')].filter((x) => x.offsetParent).pop();
  if (!m) return [];
  const fromClassic = [...m.querySelectorAll('.ant-modal-footer button')].map((b) => b.innerText.trim()).filter(Boolean);
  if (fromClassic.length) return fromClassic;
  return [...m.querySelectorAll('button')].map((b) => b.innerText.replace(/\s+/g, ' ').trim()).filter((t) => /Lưu|Gửi|Công bố|Đóng|Hủy/.test(t));
});
const rowBtns = (p, t) => W.rowOf(p, t).first().locator('button').evaluateAll((bs) => bs.map((b) => b.getAttribute('aria-label') || b.innerText.trim()));
const bellText = async (s) => { await s.page.goto(W.BASE + '/admin', { waitUntil: 'networkidle' }).catch(() => null); await s.page.waitForTimeout(2000); const b = s.page.locator('.ant-badge').first(); if (await b.count()) { await b.click().catch(() => null); await s.page.waitForTimeout(1500); } return s.page.locator('body').innerText(); };
const role = (alias) => W.session(browser, alias);
const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); d.setHours(9, 0, 0, 0); return d; };
async function validate(id, o, re, note = '') {
  const t = T(id); const p = admin.page; await W.openAndFill(p, { title: t, ...o });
  for (const [k, sel] of [['loai', 'typeId'], ['phong', 'locationId']]) { if ((o.skip || []).includes(k)) { const v = await p.locator(`${W.MODAL} input[id^="${sel}"]`).first().evaluate((i) => (i.closest('.ant-select') || i.parentElement).innerText.replace(/\s+/g, ' ').trim()); if (v && !/^Chọn/.test(v)) { const ev0 = await shot(p, id, 'tu-dien-san'); return ['BLOCKED', `ô ${k === 'loai' ? 'Loại phiên họp' : 'Địa điểm'} được hệ TỰ ĐIỀN SẴN «${v}» và không có nút xóa → không bỏ trống được bằng UI (khảo sát 06/10 ghi ô trống). Cần BA/PO xác nhận mặc định này; case chưa đo được`, ev0, { blockedCause: 'ENV' }]; } } }
  const toast = await W.clickSave(p, o.btn || 'Lưu'); const inl = await inlineErr(p); const n = await made(t); const ev = await shot(p, id, 'ket-qua');
  return [n === 0 && re.test(toast + ' ' + inl) ? 'PASS' : 'FAIL', `toast="${toast}" · inline="${inl}" · phiên được tạo=${n} (chữ chờ Q-HKG-87)${note} · [${id}]`, ev];
}
const V = (id, o, re, note) => () => validate(id, o, re, note);
let SHARED = null; // phiên Công bố dùng chung cho nhóm vai trò
async function shared() { if (!SHARED) { const id = 'HKG_DSP_78'; SHARED = { id, t: T(id), c: await chain(id, 'published') }; } return SHARED; }
const confirmDel = async (p) => { const w = W.watch(p); await p.locator('.ant-popover:visible button.ant-btn-primary, .ant-modal-container:visible button.ant-btn-primary').last().click(); return w; };
const openRow = async (p, t, label) => { await W.searchTitle(p, t); await W.rowOf(p, t).first().locator(`button[aria-label="${label}"]`).click(); await p.waitForTimeout(3000); };
const rej = async (q, t, reason) => { await W.openEdit(q, t); await q.locator(W.MODAL + ' button').filter({ hasText: /^\s*Từ chối\s*$/ }).last().click(); return dialog(q, reason); };
const huy = async (p, t, reason) => { await W.openEdit(p, t); await p.locator(W.MODAL + ' button').filter({ hasText: 'Hủy phiên họp' }).last().click(); return dialog(p, reason); };
const FAILC = (c) => ['FAIL', c.fail, null];

const P1 = {
  async HKG_DSP_01() {
    const p = admin.page; await p.goto(W.BASE + '/admin/meetings', { waitUntil: 'networkidle' }); await p.waitForTimeout(2500); const body = (await p.locator('body').innerText()).replace(/\s+/g, ' ');
    const heads = await p.locator('.ant-table-thead th').allInnerTexts(); const ev = await shot(p, 'HKG_DSP_01', 'ket-qua'); const ph = await p.locator('input[type=search]').first().getAttribute('placeholder');
    const ok = /Danh sách phiên họp/.test(body) && /Thêm mới/.test(body) && /Tìm kiếm nâng cao/.test(body) && ph === 'Tìm kiếm theo tiêu đề phiên họp' && ['Tiêu đề', 'Loại phiên họp', 'Thời gian bắt đầu', 'Thời gian kết thúc', 'Địa điểm', 'Trạng thái', 'Hành động'].every((h) => heads.some((x) => x.includes(h)));
    return [ok ? 'PASS' : 'FAIL', `URL=${new URL(p.url()).pathname} · cột=${JSON.stringify(heads.map((x) => x.trim()))} · placeholder="${ph}" · phân trang: ${/\/ trang/.test(body)}`, ev];
  },
  async HKG_DSP_08() { const id = 'HKG_DSP_08'; const t = T(id); const c = await chain(id, 'draft', { full: false }); if (c.fail) return FAILC(c); const s = await st(admin.page, t); const ev = await shot(admin.page, id, 'ket-qua');
    return [s.n === 1 && s.text.includes(W.FIX.loai) && /Phòng 202/.test(s.text) && /09:00 \d\d\/\d\d\/\d{4}/.test(s.text) && /Bản nháp/.test(s.text) ? 'PASS' : 'FAIL', `dòng="${s.text}"`, ev]; },
  async HKG_DSP_09() { const id = 'HKG_DSP_09'; const t = T(id); const c = await chain(id, 'draft', { full: false, start: W.tomorrow(8, 5), end: W.tomorrow(17, 45) }); if (c.fail) return FAILC(c); const s = await st(admin.page, t); const ev = await shot(admin.page, id, 'ket-qua');
    return [/08:05 \d\d\/\d\d\/\d{4}/.test(s.text) && /17:45 \d\d\/\d\d\/\d{4}/.test(s.text) ? 'PASS' : 'FAIL', `dòng="${s.text}" (kỳ vọng HH:mm DD/MM/YYYY)`, ev]; },
  async HKG_DSP_38() { const id = 'HKG_DSP_38'; const t = T(id); const c = await chain(id, 'draft', { full: false }); if (c.fail) return FAILC(c); const s = await st(admin.page, t); const ev = await shot(admin.page, id, 'ket-qua'); return [s.n === 1 ? 'PASS' : 'FAIL', `${s.n} dòng`, ev]; },
  async HKG_DSP_73() { const id = 'HKG_DSP_73'; const t = T(id); const c = await chain(id, 'draft', { full: false }); if (c.fail) return FAILC(c); await W.openEdit(admin.page, t); const m = (await admin.page.locator(W.MODAL).first().innerText()).replace(/\s+/g, ' '); const val = await admin.page.locator(W.MODAL + ' input[id^="title"]').first().inputValue(); const ev = await shot(admin.page, id, 'ket-qua');
    return [/Cập nhật phiên họp/.test(m) && val === t ? 'PASS' : 'FAIL', `modal="${m.slice(0, 40)}" · tiêu đề=${val}`, ev]; },
  async HKG_DSP_31() { const id = 'HKG_DSP_31'; const p = admin.page; for (const t of [T(id, ' A'), T(id, ' B')]) { const c = await W.createDraft(p, { title: t }); if (!/thành công/.test(c.toast)) return ['FAIL', 'tạo: ' + c.toast, null]; }
    await W.searchTitle(p, T(id)); const n0 = await W.rowOf(p, T(id)).count(); const tot = await p.locator('.ant-table-tbody tr.ant-table-row').count(); if (tot !== n0) return ['BLOCKED', `AN TOÀN: trang còn ${tot - n0} dòng không thuộc case`, null, { blockedCause: 'TOOL' }];
    await p.locator('.ant-table-thead .ant-checkbox-input').first().check(); await p.locator('button:has-text("Xóa"):not(:has-text("bộ lọc"))').first().click(); await p.waitForTimeout(900); const pop = (await p.locator('.ant-popover:visible, .ant-modal-container:visible').last().innerText()).replace(/\s+/g, ' ');
    const toast = await confirmDel(p); await p.waitForTimeout(1500); const left = await made(T(id)); const ev = await shot(p, id, 'ket-qua');
    return [n0 === 2 && left === 0 && /2/.test(pop) ? 'PASS' : 'FAIL', `chọn ${n0} dòng · popup="${pop}" · toast="${toast}" · còn ${left}`, ev]; },
  async HKG_DSP_77() { const s = await shared(); if (s.c.fail) return FAILC(s.c); const q = quanly.page; const r = await st(q, s.t); const btns = r.n ? await rowBtns(q, s.t) : []; const tb = await q.locator('button').allInnerTexts(); const ev = await shot(q, 'HKG_DSP_77', 'ket-qua');
    return [r.n === 1 && !tb.some((x) => /^\s*Thêm mới\s*$/.test(x)) && btns.includes('Quản trị') && btns.includes('Sửa') ? 'PASS' : 'FAIL', `${r.n} dòng · nút dòng=${JSON.stringify(btns)} · có Thêm mới=${tb.some((x) => /Thêm mới/.test(x))}`, ev]; },
  async HKG_DSP_78() { const s = await shared(); if (s.c.fail) return FAILC(s.c); const u = await role('chu_tri'); await W.searchTitle(u.page, s.t); const r = await W.rowStatus(u.page, s.t); const ev = await shot(u.page, 'HKG_DSP_78', 'ket-qua'); await u.ctx.close(); return [r.n === 1 ? 'PASS' : 'FAIL', `chu_tri thấy ${r.n} dòng · "${r.text}"`, ev]; },
  async HKG_DSP_79() { const s = await shared(); if (s.c.fail) return FAILC(s.c); const u = await role('thu_ky'); await W.searchTitle(u.page, s.t); const r = await W.rowStatus(u.page, s.t); const ev = await shot(u.page, 'HKG_DSP_79', 'ket-qua'); await u.ctx.close(); return [r.n === 1 ? 'PASS' : 'FAIL', `thu_ky thấy ${r.n} dòng · "${r.text}"`, ev]; },
  async HKG_DSP_80() { const s = await shared(); if (s.c.fail) return FAILC(s.c); const u = await role('thanh_vien'); await W.searchTitle(u.page, s.t); const r = await W.rowStatus(u.page, s.t); const ev = await shot(u.page, 'HKG_DSP_80', 'ket-qua'); await u.ctx.close(); return SPEC(`thanh_vien (thành phần phiên Công bố) thấy ${r.n} dòng ở danh sách · "${r.text}"`, ev); },
  async HKG_DSP_82() { const out = []; for (const a of ['quan_ly', 'chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) { const u = await role(a); await u.page.goto(W.BASE + '/admin/meetings', { waitUntil: 'networkidle' }).catch(() => null); await u.page.waitForTimeout(2000); const tb = await u.page.locator('button').allInnerTexts(); out.push(a + ':' + tb.some((x) => /^\s*Thêm mới\s*$/.test(x))); await u.ctx.close(); }
    return [out.every((x) => x.endsWith('false')) ? 'PASS' : 'FAIL', 'nút «Thêm mới» theo vai trò — ' + out.join(' · '), null]; },
  async HKG_DSP_83() { const out = []; for (const a of ['quan_ly', 'chu_tri', 'thu_ky', 'thanh_vien']) { const u = await role(a); await u.page.goto(W.BASE + '/admin/meetings', { waitUntil: 'networkidle' }).catch(() => null); await u.page.waitForTimeout(2000); const tb = await u.page.locator('button').allInnerTexts(); out.push(a + ':Xóa=' + tb.some((x) => /^\s*Xóa\s*$/.test(x))); await u.ctx.close(); }
    return SPEC('nút «Xóa» thanh công cụ theo vai trò — ' + out.join(' · ') + ' (survey wave 2: hiện với mọi vai trò; quyền xóa thật chưa có nguồn)', null); },
  async HKG_DSP_84() { const id = 'HKG_DSP_84'; const t = T(id); const c = await chain(id, 'draft', { full: true }); if (c.fail) return FAILC(c); const out = [];
    for (const a of ['chu_tri', 'thanh_vien']) { const u = await role(a); await W.searchTitle(u.page, t); out.push(a + ':' + (await W.rowStatus(u.page, t)).n); await u.ctx.close(); }
    return [out.every((x) => x.endsWith(':0')) ? 'PASS' : 'FAIL', 'phiên Bản nháp có chu_tri làm Chủ trì, số dòng thấy được — ' + out.join(' · '), null]; },
  // ── TSP: validation
  HKG_TSP_23: V('HKG_TSP_23', { skip: ['loai'] }, /Loại phiên họp không được để trống/i),
  HKG_TSP_28: V('HKG_TSP_28', { title: '' }, /Tiêu đề không được để trống/i),
  HKG_TSP_29: V('HKG_TSP_29', { title: '     ' }, /toàn bộ là ký tự khoảng trắng|không được để trống/i),
  HKG_TSP_49: V('HKG_TSP_49', { skip: ['phong'] }, /Địa điểm không được để trống/i),
  HKG_TSP_63: V('HKG_TSP_63', { skip: ['startDate'] }, /bắt đầu|không được để trống/i),
  HKG_TSP_84: V('HKG_TSP_84', { skip: ['chair'] }, /chủ trì/i),
  HKG_TSP_87: V('HKG_TSP_87', { skip: ['tk'] }, /thư ký/i, ' — spec bắt buộc, UI «Thư ký *» (Q-HKG-88)'),
  HKG_TSP_110: V('HKG_TSP_110', { emailOn: true }, /Tiêu đề email không được để trống/i),
  HKG_TSP_71: V('HKG_TSP_71', { start: W.tomorrow(9, 0), end: W.tomorrow(9, 0) }, /kết thúc không được nhỏ hơn hoặc bằng/i),
  HKG_TSP_72: V('HKG_TSP_72', { start: W.tomorrow(9, 0), end: W.tomorrow(8, 59) }, /kết thúc không được nhỏ hơn hoặc bằng/i),
  HKG_TSP_160: V('HKG_TSP_160', { skip: ['giay'], btn: 'Gửi Duyệt' }, /giấy mời/i, ' — spec bắt buộc (CHNND_158); hệ chặn'),
  HKG_VDP_04: V('HKG_VDP_04', { skip: ['loai'], btn: 'Gửi Duyệt' }, /Loại phiên họp không được để trống/i),
  async HKG_TSP_69() { const id = 'HKG_TSP_69'; const t = T(id); const p = admin.page; await W.openAndFill(p, { title: t, start: yesterday() }); const toast = await W.clickSave(p, 'Lưu'); const inl = await inlineErr(p); const n = await made(t); const ev = await shot(p, id, 'ket-qua');
    return [n === 0 ? 'PASS' : 'FAIL', `toast="${toast}" · inline="${inl}" · phiên được tạo=${n} (spec: không cho chọn quá khứ; khảo sát 2026-10-06: lịch không chặn ngày quá khứ)`, ev]; },
  async HKG_TSP_111() { const id = 'HKG_TSP_111'; const t = T(id); const p = admin.page; await W.openAndFill(p, { title: t }); const toast = await W.clickSave(p, 'Lưu'); const n = await made(t); const ev = await shot(p, id, 'ket-qua'); return [n === 1 && /thành công/.test(toast) ? 'PASS' : 'FAIL', `Gửi Email Tắt, không nhập Tiêu đề email: toast="${toast}" · tạo=${n}`, ev]; },
  async HKG_TSP_10() { const id = 'HKG_TSP_10'; const t = T(id); const p = admin.page; await W.openAndFill(p, { title: t, emailOn: true, emailSubject: 'QA-AUTOTEST thư mời' }); const toast = await W.clickSave(p, 'Lưu'); const n = await made(t); const ev = await shot(p, id, 'ket-qua'); return [n === 1 && /thành công/.test(toast) ? 'PASS' : 'FAIL', `Gửi Email Bật + Tiêu đề email: toast="${toast}" · tạo=${n}`, ev]; },
  async HKG_TSP_12() { const id = 'HKG_TSP_12'; const t = T(id); const p = admin.page; await W.openAndFill(p, { title: t }); await W.footerBtn(p, 'Lưu').dblclick(); await p.waitForTimeout(3500); const n = await made(t); const ev = await shot(p, id, 'ket-qua'); return [n === 1 ? 'PASS' : 'FAIL', `double-click Lưu → ${n} phiên`, ev]; },
  async HKG_TSP_01() { const p = admin.page; await p.goto(W.BASE + '/admin/meetings', { waitUntil: 'networkidle' }); await p.waitForTimeout(2000); await p.locator('button').filter({ hasText: /^\s*Thêm mới\s*$/ }).first().click(); await p.waitForTimeout(3000);
    const m = (await p.locator(`${W.MODAL}, body`).first().innerText()).replace(/\s+/g, ' '); const tabs = await p.locator('.ant-tabs-tab').allInnerTexts(); const f = await foot(p); const ev = await shot(p, 'HKG_TSP_01', 'ket-qua'); const mailOn = await p.locator(`${W.MODAL} .ant-switch-checked, .meeting-page-shell-container .ant-switch-checked, .ant-switch-checked`).count();
    const hasLuu = f.some((x) => /^Lưu( nháp)?$/i.test(x));
    const hasGui = f.some((x) => /^Gửi\s*duyệt$/i.test(x));
    const hasCb = f.some((x) => /^Công bố$/i.test(x));
    const hasDong = f.some((x) => /^Đóng$/i.test(x));
    return [/Tạo mới phiên họp/.test(m) && tabs.length >= 5 && (/Bản nháp/.test(m) || /Chưa lưu thay đổi/.test(m)) && hasLuu && hasGui && hasCb && hasDong ? 'PASS' : 'FAIL', `tab=${JSON.stringify(tabs)} · footer=${JSON.stringify(f)} · công tắc Bật=${mailOn}`, ev]; },
  async HKG_TSP_36() { const id = 'HKG_TSP_36'; const t = T(id); const p = admin.page; for (let i = 0; i < 2; i++) { const c = await W.createDraft(p, { title: t }); if (!/thành công/.test(c.toast)) return ['FAIL', `lần ${i + 1}: ${c.toast}`, null]; } const n = await made(t); const ev = await shot(p, id, 'ket-qua'); return [n === 2 ? 'PASS' : 'FAIL', `2 lần tạo cùng tiêu đề → ${n} phiên`, ev]; },
  async HKG_TSP_51() { const id = 'HKG_TSP_51'; const t = T(id); const p = admin.page; const r = []; for (let i = 0; i < 2; i++) { const c = await W.createDraft(p, { title: t + ' ' + (i + 1) }); r.push(c.toast); } const n = await made(t); const ev = await shot(p, id, 'ket-qua'); return SPEC(`2 phiên cùng phòng 202, cùng 09:00–11:00 ngày mai: toast=${JSON.stringify(r)} · tạo=${n} (Q-HKG-101)`, ev); },
  async HKG_TSP_82() {
    // UI Revamp: không còn #id-meeting-chair multi-select — Chủ trì trên card + «Chi tiết thành phần tham dự».
    // Kỳ vọng D-72 / #8535: đúng 1 dòng Vai trò=Chủ trì; không checkbox multi trên control Chủ trì.
    const id = 'HKG_TSP_82'; const t = T(id); const p = admin.page;
    await W.openAndFill(p, { title: t, skip: ['chair'] });
    // thử pick cũ nếu control còn (build cũ); bỏ qua nếu không có
    await W.pick(p, 'id-meeting-chair', 'QA-AUTOTEST Chủ trì').catch(() => null);
    await W.pick(p, 'id-meeting-chair', 'QA-AUTOTEST Hỗ trợ').catch(() => null);
    const legacy = await p.locator('input[id^="id-meeting-chair"]').count();
    let legacyTxt = '', legacyTags = 0;
    if (legacy) {
      legacyTxt = await p.locator('input[id^="id-meeting-chair"]').first().evaluate((i) => (i.closest('.ant-select') || i.parentElement).innerText.replace(/\s+/g, ' '));
      legacyTags = await p.locator('input[id^="id-meeting-chair"]').first().evaluate((i) => (i.closest('.ant-select') || i.parentElement).querySelectorAll('.ant-select-selection-item').length);
    }
    await p.locator('button').filter({ hasText: /Chi tiết thành phần tham dự/ }).first().click().catch(() => null);
    await p.waitForTimeout(2000);
    const detail = await p.evaluate(() => {
      const modal = [...document.querySelectorAll('.ant-modal-container')].find((m) => /Danh sách thành phần tham dự/.test(m.innerText || ''));
      if (!modal) return { chairs: 0, chairRows: [], hasMultiCb: false, rowCount: 0, modal: false };
      const rows = [...modal.querySelectorAll('.ant-table-tbody tr.ant-table-row, .ant-table-row')]
        .map((r) => r.innerText.replace(/\s+/g, ' ').trim())
        .filter(Boolean);
      // Đếm theo dòng bảng có Vai trò Chủ trì (không đếm mọi span «Chủ trì» — dễ ×2 với label).
      // Không dùng \\b — chữ Việt không phải \\w nên \\bChủ trì\\b luôn miss.
      const chairRows = rows.filter((t) => /Chủ trì/.test(t));
      const hasMultiCb = !!modal.querySelector('.ant-checkbox-wrapper');
      return { chairs: chairRows.length, chairRows: chairRows.slice(0, 5), hasMultiCb, rowCount: rows.length, modal: true };
    });
    const ev = await shot(p, id, 'ket-qua');
    await p.keyboard.press('Escape').catch(() => null);
    const okLegacy = legacy ? (legacyTags <= 1 && /Hỗ trợ|Chủ trì|NV |QA-AUTOTEST/.test(legacyTxt)) : true;
    const okDetail = detail.chairs === 1 && !detail.hasMultiCb;
    const ok = okLegacy && okDetail;
    return [ok ? 'PASS' : 'FAIL', `legacy#id-meeting-chair=${legacy} tags=${legacyTags} txt="${legacyTxt.slice(0, 80)}" · Chi tiết: chairs=${detail.chairs} multiCb=${detail.hasMultiCb} rows=${detail.rowCount} · ${JSON.stringify(detail.chairRows)}`, ev];
  },
  async HKG_TSP_134() { const id = 'HKG_TSP_134'; const t = T(id); const c = await chain(id, 'draft', { full: false }); if (c.fail) return FAILC(c); await W.openEdit(admin.page, t); const m = (await admin.page.locator(W.MODAL).first().innerText()).replace(/\s+/g, ' '); const f = await foot(admin.page); const ev = await shot(admin.page, id, 'ket-qua');
    return [/Cập nhật phiên họp/.test(m) && JSON.stringify(f) === JSON.stringify(['Lưu', 'Gửi Duyệt', 'Đóng']) ? 'PASS' : 'FAIL', `footer=${JSON.stringify(f)}`, ev]; },
  async HKG_TSP_77() { const id = 'HKG_TSP_77'; const t = T(id); const c = await chain(id, 'draft', { full: false }); if (c.fail) return FAILC(c); const s = await st(admin.page, t); await W.openEdit(admin.page, t); const v = await admin.page.evaluate(() => ['from-time', 'to-time'].map((k) => (document.querySelector(`.ant-modal-container input[id^="${k}"]`) || {}).value)); const ev = await shot(admin.page, id, 'ket-qua');
    return [/09:00 \d/.test(s.text) && /11:00 \d/.test(s.text) && v[0] === '09:00' && v[1] === '11:00' ? 'PASS' : 'FAIL', `đã nhập 09:00–11:00 · lưới="${s.text}" · form Sửa=${JSON.stringify(v)} · màn chờ người dự: CHƯA kiểm`, ev, { phan: 'chưa kiểm màn chờ' }]; },
  async HKG_TSP_144() {
    const id = 'HKG_TSP_144'; const t = T(id); const c = await chain(id, 'draft', { full: false }); if (c.fail) return FAILC(c);
    const p = admin.page; await openRow(p, t, 'Sao chép');
    // UI 2026-11: form shell / placeholder «Nhập tiêu đề phiên họp» — không chỉ input[id^=title]
    const titleInp = p.locator(`${W.MODAL} input[placeholder="Nhập tiêu đề phiên họp"], ${W.MODAL} input[id^="title"], input[placeholder="Nhập tiêu đề phiên họp"]`).first();
    await titleInp.waitFor({ state: 'visible', timeout: 15000 }).catch(() => null);
    let tv = '';
    try { tv = await titleInp.inputValue({ timeout: 3000 }); } catch (_) {
      tv = await p.evaluate(() => {
        const el = document.querySelector('input[placeholder="Nhập tiêu đề phiên họp"], input[id^="title"]');
        return el ? el.value : '(không thấy ô tiêu đề)';
      });
    }
    const m = (await p.locator(`${W.MODAL}, .meeting-page-shell-container`).first().innerText().catch(() => p.locator('body').innerText())).replace(/\s+/g, ' ');
    const ev = await shot(p, id, 'ket-qua');
    const okForm = /Tạo mới phiên họp/.test(m);
    const okTitle = tv === '';
    const okLoai = m.includes(W.FIX.loai);
    const okPhong = /Phòng 202|U247_KEEP Phòng|Phòng họp/.test(m);
    return [okForm && okTitle && okLoai ? 'PASS' : 'FAIL', `form «Tạo mới»=${okForm} · Tiêu đề="${tv}" · Loại giữ=${okLoai} · Địa điểm giữ=${okPhong}`, ev];
  },
  async HKG_TSP_145() { const id = 'HKG_TSP_145'; const t = T(id); const c = await chain(id, 'draft', { full: false }); if (c.fail) return FAILC(c); const p = admin.page; await openRow(p, t, 'Sao chép');
    await p.locator(W.MODAL + ' input[id^="title"]').first().fill(t); let toast = await W.clickSave(p, 'Lưu'); let extra = '';
    if (/giấy mời/i.test(toast)) { await W.addGiayMoi(p); toast = await W.clickSave(p, 'Lưu'); extra = ' (bản sao không chép giấy mời → phải thêm lại)'; }
    const n = await made(t); const ev = await shot(p, id, 'ket-qua'); return [n === 2 ? 'PASS' : 'FAIL', `toast="${toast}" · tiêu đề trùng nguồn → ${n} phiên (nguồn + bản sao)${extra}`, ev]; },
  // ── VDP
  async HKG_VDP_05() { const id = 'HKG_VDP_05'; const t = T(id); const c = await chain(id, 'pending', { full: false }); if (c.fail) return FAILC(c); const s = await bellText(quanly); const ev = await shot(quanly.page, id, 'ket-qua'); return [s.includes(t) ? 'PASS' : 'FAIL', `chuông quan_ly chứa tiêu đề phiên vừa Gửi Duyệt: ${s.includes(t)}`, ev]; },
  async HKG_VDP_06() { const id = 'HKG_VDP_06'; const t = T(id); const c = await chain(id, 'pending', { full: true }); if (c.fail) return FAILC(c); const out = []; for (const a of ['chu_tri', 'thanh_vien']) { const u = await role(a); const b = await bellText(u); await W.searchTitle(u.page, t); out.push(`${a}: chuông=${b.includes(t)} · danh sách=${(await W.rowStatus(u.page, t)).n}`); await u.ctx.close(); }
    return [out.every((x) => /chuông=false · danh sách=0/.test(x)) ? 'PASS' : 'FAIL', out.join(' | '), null]; },
  async HKG_VDP_07() { const id = 'HKG_VDP_07'; const t = T(id); const c = await chain(id, 'pending', { full: false }); if (c.fail) return FAILC(c); await W.openEdit(quanly.page, t); const f = await foot(quanly.page); const ev = await shot(quanly.page, id, 'ket-qua'); return [['Công bố', 'Từ chối', 'Đóng'].every((x) => f.includes(x)) ? 'PASS' : 'FAIL', `footer quan_ly=${JSON.stringify(f)}`, ev]; },
  async HKG_VDP_71() { const id = 'HKG_VDP_71'; const t = T(id); const c = await chain(id, 'pending', { full: false }); if (c.fail) return FAILC(c); await W.openEdit(quanly.page, t); const f = await foot(quanly.page); const ev = await shot(quanly.page, id, 'ket-qua'); return [['Công bố','Từ chối','Đóng','Lưu'].every(x=>f.includes(x)) ? 'PASS' : 'FAIL', `footer quan_ly × Chờ duyệt=${JSON.stringify(f)} (QA 20/10: có Lưu)`, ev]; },
  async HKG_VDP_10() { const id = 'HKG_VDP_10'; const t = T(id); const c = await chain(id, 'pending', { full: false }); if (c.fail) return FAILC(c); const toast = await W.congBo(admin, t); const s = await st(admin.page, t); const ev = await shot(admin.page, id, 'ket-qua'); return [/Công bố/.test(s.text) ? 'PASS' : 'FAIL', `admin Công bố: toast="${toast}" · "${s.text}"`, ev]; },
  async HKG_VDP_11() { const id = 'HKG_VDP_11'; const t = T(id); const p = admin.page; await W.openAndFill(p, { title: t }); const toast = await W.clickSave(p, 'Công bố'); const s = await st(p, t); const ev = await shot(p, id, 'ket-qua'); return [/Công bố/.test(s.text) ? 'PASS' : 'FAIL', `Công bố ngay từ form Thêm mới: toast="${toast}" · "${s.text}"`, ev]; },
  async HKG_VDP_12() { const id = 'HKG_VDP_12'; const t = T(id); const c = await chain(id, 'pending', { full: false }); if (c.fail) return FAILC(c); const u = await role('chu_tri'); await W.searchTitle(u.page, t); const r = await W.rowStatus(u.page, t); let f = []; if (r.n) { await W.openEdit(u.page, t); f = await foot(u.page); } const ev = await shot(u.page, id, 'ket-qua'); await u.ctx.close();
    return [!f.includes('Công bố') && !f.includes('Từ chối') ? 'PASS' : 'FAIL', `chu_tri thấy ${r.n} dòng Chờ duyệt · footer=${JSON.stringify(f)}`, ev]; },
  async HKG_VDP_13() { const id = 'HKG_VDP_13'; const t = T(id); const c = await chain(id, 'pending', { full: true }); if (c.fail) return FAILC(c); const out = []; for (const a of ['thu_ky', 'thanh_vien']) { const u = await role(a); await W.searchTitle(u.page, t); out.push(a + ':' + (await W.rowStatus(u.page, t)).n); await u.ctx.close(); } return [out.every((x) => x.endsWith(':0')) ? 'PASS' : 'FAIL', 'số dòng phiên Chờ duyệt thấy được — ' + out.join(' · '), null]; },
  async HKG_VDP_15() { const id = 'HKG_VDP_15'; const t = T(id); const c = await chain(id, 'pending', { full: false }); if (c.fail) return FAILC(c); const q = quanly.page; await W.openEdit(q, t); await q.locator(W.MODAL + ' button').filter({ hasText: /^\s*Từ chối\s*$/ }).last().click(); const d = await dialog(q, null); const s = await st(admin.page, t); const ev = await shot(q, id, 'ket-qua');
    return [/Chờ duyệt/.test(s.text) ? 'PASS' : 'FAIL', `dialog="${d.text}" · toast="${d.toast}" · trạng thái sau="${s.text}" (kỳ vọng báo lỗi, vẫn Chờ duyệt)`, ev]; },
  async HKG_VDP_18() { const id = 'HKG_VDP_18'; const t = T(id); const c = await chain(id, 'pending', { full: false }); if (c.fail) return FAILC(c); await rej(quanly.page, t, 'QA-AUTOTEST từ chối VDP_18'); const toast = await W.guiDuyet(admin.page, t); const s = await st(admin.page, t); const ev = await shot(admin.page, id, 'ket-qua'); return [/Chờ duyệt/.test(s.text) ? 'PASS' : 'FAIL', `sau Từ chối → admin Sửa → Gửi Duyệt: toast="${toast}" · "${s.text}"`, ev]; },
  async HKG_VDP_21() { const id = 'HKG_VDP_21'; const t = T(id); const c = await chain(id, 'published', { full: false }); if (c.fail) return FAILC(c); const p = admin.page; await W.openEdit(p, t); await p.locator(W.MODAL + ' input[id^="title"]').fill(t + ' SUA'); const toast = await W.clickSave(p, 'Lưu'); const s = await st(p, t + ' SUA'); const ev = await shot(p, id, 'ket-qua');
    return [/Công bố/.test(s.text) ? 'PASS' : 'FAIL', `sửa tiêu đề phiên Công bố: toast="${toast}" · "${s.text}" (kỳ vọng vẫn Công bố)`, ev]; },
  async HKG_VDP_22() { const id = 'HKG_VDP_22'; const t = T(id); const c = await chain(id, 'published', { full: false }); if (c.fail) return FAILC(c); const p = admin.page; await W.openEdit(p, t); await W.setPicker(p, 'from-time0', '10:00'); await W.setPicker(p, 'to-time0', '12:00'); const toast = await W.clickSave(p, 'Lưu'); const s = await st(p, t); const ev = await shot(p, id, 'ket-qua');
    return [/Chờ duyệt/.test(s.text) ? 'PASS' : 'FAIL', `sửa thời gian phiên Công bố: toast="${toast}" · "${s.text}" (kỳ vọng Chờ duyệt)`, ev]; },
  async HKG_VDP_23() { const id = 'HKG_VDP_23'; const t = T(id); const c = await chain(id, 'published', { full: false }); if (c.fail) return FAILC(c); const p = admin.page; await W.openEdit(p, t); await W.pick(p, 'locationId', 'Phòng họp Ban Thường vụ'); const toast = await W.clickSave(p, 'Lưu'); const s = await st(p, t); const ev = await shot(p, id, 'ket-qua');
    return [/Chờ duyệt/.test(s.text) ? 'PASS' : 'FAIL', `sửa địa điểm phiên Công bố: toast="${toast}" · "${s.text}" (kỳ vọng Chờ duyệt)`, ev]; },
  async HKG_VDP_24() { const id = 'HKG_VDP_24'; const t = T(id); const c = await chain(id, 'published', { full: false }); if (c.fail) return FAILC(c); const p = admin.page; await W.openEdit(p, t); const g = await W.pick(p, 'id-meeting-guest', ''); const toast = await W.clickSave(p, 'Lưu'); const s = await st(p, t); const ev = await shot(p, id, 'ket-qua');
    return SPEC(`thêm khách mời (chọn được=${g}) vào phiên Công bố: toast="${toast}" · trạng thái sau="${s.text}" (Q-HKG-97)`, ev); },
  async HKG_VDP_30() { const id = 'HKG_VDP_30'; const t = T(id); const c = await chain(id, 'published', { full: false }); if (c.fail) return FAILC(c); const d = await huy(admin.page, t, null); const s = await st(admin.page, t); const ev = await shot(admin.page, id, 'ket-qua'); return SPEC(`Hủy không nhập lý do: dialog="${d.text}" · toast="${d.toast}" · trạng thái="${s.text}" (Q-HKG-99)`, ev); },
  async HKG_VDP_32() { const id = 'HKG_VDP_32'; const t = T(id); const c = await chain(id, 'published', { full: false }); if (c.fail) return FAILC(c); await W.openEdit(quanly.page, t); const f = await foot(quanly.page); const ev = await shot(quanly.page, id, 'ket-qua'); return SPEC(`footer quan_ly × phiên Công bố=${JSON.stringify(f)}`, ev); },
  async HKG_VDP_33() { const id = 'HKG_VDP_33'; const t = T(id); const c = await chain(id, 'published', { full: false }); if (c.fail) return FAILC(c); await huy(admin.page, t, 'QA-AUTOTEST hủy VDP_33'); const p = admin.page; await W.openEdit(p, t); const f = await foot(p); await p.locator(W.MODAL + ' input[id^="title"]').fill(t + ' SUA').catch(() => null); const toast = f.includes('Lưu') ? await W.clickSave(p, 'Lưu') : ''; const s = await st(p, t + ' SUA'); const ev = await shot(p, id, 'ket-qua');
    return [!f.includes('Lưu') || s.n === 0 ? 'PASS' : 'FAIL', `phiên Đã hủy: footer=${JSON.stringify(f)} · toast="${toast}" · tìm theo tiêu đề mới → ${s.n} dòng (kỳ vọng không lưu được)`, ev]; },
  async HKG_VDP_34() { const id = 'HKG_VDP_34'; const t = T(id); const c = await chain(id, 'published', { full: false }); if (c.fail) return FAILC(c); await huy(admin.page, t, 'QA-AUTOTEST hủy VDP_34'); await W.openEdit(admin.page, t); const f = await foot(admin.page); const ev = await shot(admin.page, id, 'ket-qua'); return [!f.some((x) => /Gửi Duyệt|Công bố|Từ chối|Hủy phiên họp|Bắt đầu/.test(x)) ? 'PASS' : 'FAIL', `phiên Đã hủy: footer=${JSON.stringify(f)}`, ev]; },
  async HKG_VDP_42() { const id = 'HKG_VDP_42'; const t = T(id); const c = await chain(id, 'pending', { full: false }); if (c.fail) return FAILC(c); const out = []; const p = admin.page;
    for (const sub of ['Chờ duyệt']) { await openRow(p, t, 'Quản trị'); out.push(sub + ':' + JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('button')].filter((b) => b.offsetParent).map((b) => b.innerText.trim()).filter((x) => /Bắt đầu|Kết thúc/.test(x))))); }
    const ev = await shot(p, id, 'ket-qua'); return [out.every((x) => x.endsWith('[]')) ? 'PASS' : 'FAIL', 'nút Bắt đầu/Kết thúc trong panel Quản trị — ' + out.join(' · ') + ' (Bản nháp: xem khảo sát wave 2)', ev]; },
  async HKG_VDP_40() { const id = 'HKG_VDP_40'; const t = T(id); const c = await chain(id, 'published', { full: true }); if (c.fail) return FAILC(c); const u = await role('thanh_vien'); await W.searchTitle(u.page, t); const r = await W.rowStatus(u.page, t); const b = r.n ? await rowBtns(u.page, t) : []; const ev = await shot(u.page, id, 'ket-qua'); await u.ctx.close();
    return [!b.includes('Quản trị') ? 'PASS' : 'FAIL', `thanh_vien thấy ${r.n} dòng · nút hành động=${JSON.stringify(b)} (kỳ vọng không có Quản trị/Bắt đầu)`, ev]; },
  async HKG_VDP_55() { const id = 'HKG_VDP_55'; const t = T(id); const c = await chain(id, 'pending', { full: false }); if (c.fail) return FAILC(c); const p = admin.page; await openRow(p, t, 'Xóa'); const toast = await confirmDel(p); await p.waitForTimeout(1500); const n = await made(t); const ev = await shot(p, id, 'ket-qua'); return [n === 0 ? 'PASS' : 'FAIL', `xóa Chờ duyệt: toast="${toast}" · còn ${n}`, ev]; },
  async HKG_VDP_56() { const id = 'HKG_VDP_56'; const t = T(id); const c = await chain(id, 'pending', { full: false }); if (c.fail) return FAILC(c); await rej(quanly.page, t, 'QA-AUTOTEST từ chối VDP_56'); const p = admin.page; await openRow(p, t, 'Xóa'); const toast = await confirmDel(p); await p.waitForTimeout(1500); const n = await made(t); const ev = await shot(p, id, 'ket-qua'); return [n === 0 ? 'PASS' : 'FAIL', `xóa Từ chối: toast="${toast}" · còn ${n}`, ev]; },
  async HKG_VDP_57() { const id = 'HKG_VDP_57'; const t = T(id); const c = await chain(id, 'published', { full: false }); if (c.fail) return FAILC(c); await huy(admin.page, t, 'QA-AUTOTEST hủy VDP_57'); const p = admin.page; await openRow(p, t, 'Xóa'); const toast = await confirmDel(p); await p.waitForTimeout(1500); const n = await made(t); const ev = await shot(p, id, 'ket-qua'); return [n === 0 ? 'PASS' : 'FAIL', `xóa Đã hủy: toast="${toast}" · còn ${n}`, ev]; },
  async HKG_VDP_82() { const id = 'HKG_VDP_82'; const t = T(id); const c = await chain(id, 'published', { full: true }); if (c.fail) return FAILC(c); const p = admin.page; await W.openEdit(p, t); await W.setPicker(p, 'from-time0', '10:00'); await W.setPicker(p, 'to-time0', '12:00'); await W.clickSave(p, 'Lưu'); const s1 = await st(p, t);
    const cb = await W.congBo(quanly, t); const s2 = await st(p, t); const u = await role('chu_tri'); await W.searchTitle(u.page, t); const r = await W.rowStatus(u.page, t); const ev = await shot(u.page, id, 'ket-qua'); await u.ctx.close();
    return [/Chờ duyệt/.test(s1.text) && /Công bố/.test(s2.text) && /10:00/.test(r.text) ? 'PASS' : 'FAIL', `sau sửa giờ: "${s1.text}" · quan_ly Công bố lại: toast="${cb}" · "${s2.text}" · chu_tri thấy "${r.text}"`, ev]; },
};
// nhóm KHÔNG chạy được — ghi lý do (không im lặng)
const NOT_RUN = {
  TOOL: 'TSP_114 TSP_115 TSP_116 TSP_117 TSP_120 TSP_149 DSP_56 DSP_57 DSP_58 DSP_69 DSP_33 VDP_58x'.split(' ').filter((x) => !x.endsWith('x')),
};
const L5 = 'VDP_39 VDP_44 VDP_45 VDP_47 VDP_48 VDP_59 VDP_60 VDP_79 VDP_80 VDP_81'.split(' '); // cần đưa phiên sang Đang diễn ra/Hoàn thành → rác không xóa được (L5)
const SEC = 'DSP_85 DSP_86 TSP_151 TSP_152 TSP_154 VDP_77 VDP_78'.split(' ');
const ORDER = Object.keys(P1);
(async () => {
  console.log('selftest', W.SELFTEST()); FP.selfTest = W.SELFTEST(); FP.tier = 'P1';
  browser = await W.chromium.launch({ headless: true }); admin = await W.session(browser, 'admin_A'); quanly = await W.session(browser, 'quan_ly');
  const ids = ORDER.filter((x) => !only.length || only.includes(x)); let prev = '';
  for (const id of ids) {
    try {
      const [status, actual, evidence, extra] = await Promise.race([P1[id](), new Promise((_, rj) => setTimeout(() => rj(new Error('quá 4 phút')), 240000))]);
      let s2 = status; const x = extra || {}; if (actual === prev || W.isBadSample(actual)) { s2 = 'INVALIDATED'; x.hygiene = 'E-01b'; } prev = actual;
      rec(id, s2, actual, evidence, x);
    } catch (e) { rec(id, 'BLOCKED', 'lỗi dụng cụ/UI: ' + String(e.message).split('\n')[0].slice(0, 220), null, { blockedCause: 'TOOL' }); }
    if (id !== 'HKG_DSP_77' && !/^HKG_DSP_(78|79|80)$/.test(id)) { const rr = R[R.length - 1]; try { const left = await sweep(id); rr.cleanup = left ? 'CLEANUP_FAILED' : 'sạch (đọc lại 0)'; if (left) rr.cleanupLeft = left; } catch (e) { rr.cleanup = 'lỗi dọn: ' + String(e.message).slice(0, 80); } }
  }
  if (SHARED) { const left = await sweep('HKG_DSP_78'); cleanup.push({ id: 'nhóm vai trò DSP_77–80', left }); }
  const mine = (await W.findLike(admin, 'QA-AUTOTEST ')).filter((m) => m.title.includes(W.RUN_ID)); FP.end = new Date().toISOString(); FP.sotSauDon = mine.length; FP.khongChay = { L5, SEC, TOOL_hoac_SPEC: NOT_RUN.TOOL };
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ fingerprint: FP, cleanup, results: R }, null, 2)); console.log('sót của lượt này:', mine.length, OUT); await browser.close();
})();

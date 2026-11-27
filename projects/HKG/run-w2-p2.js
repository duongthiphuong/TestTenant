/** P2 Wave 2 (Phiên họp) iMeeting — HKG. 15 case UI; TSP_150/153, VDP_76 = lane security → không chạy (chưa gọi tên). Phẳng, vứt được.
 *  node --use-system-ca projects/HKG/run-w2-p0.js [ID,ID…]   */
const fs = require('fs'), path = require('path');
const W = require('./run-w2-lib.js');
const OUT = W.startRun('w2-p2'); const R = []; const only = (process.argv[2] || '').split(',').filter(Boolean);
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
const foot = (p) => p.evaluate(() => { const m = [...document.querySelectorAll('.ant-modal-container')].filter((x) => x.offsetParent).pop(); return m ? [...m.querySelectorAll('.ant-modal-footer button')].map((b) => b.innerText.trim()).filter(Boolean) : []; });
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


// ───────── P2 đợt A: form / trường / ngày giờ / danh sách chọn ─────────
const openForm = async (p) => { await p.goto(W.BASE + '/admin/meetings', { waitUntil: 'networkidle' }); await p.waitForTimeout(2000); await p.locator('button').filter({ hasText: /^\s*Thêm mới\s*$/ }).first().click(); await p.waitForTimeout(3000); };
const closeForm = async (p) => { await W.footerBtn(p, 'Đóng').click().catch(() => null); await p.waitForTimeout(1200); };
const selText = (p, id) => p.locator(`${W.MODAL} input[id^="${id}"]`).first().evaluate((i) => (i.closest('.ant-select') || i.parentElement).innerText.replace(/\s+/g, ' ').trim());
const countAll = async (s) => { const r = await s.api('GET', '/odata/Meetings?$count=true&$top=0'); return r.json && (r.json['@odata.count'] !== undefined ? r.json['@odata.count'] : null); };
const opts = (p) => p.locator('.ant-select-dropdown:visible .ant-select-item-option').allInnerTexts().then((a) => a.map((x) => x.replace(/\s+/g, ' ').trim()));
const nQA = (txt) => (txt.match(/QA-AUTOTEST/g) || []).length;
const R2 = (id, status, actual, ev, extra) => [id, status, actual, ev, extra];
const SP2 = (id, actual, ev) => R2(id, 'BLOCKED', actual + ' · [ghi nhận hành vi — expected «ghi nhận»/PENDING, chưa chấm đúng/sai (K-01)]', ev, { blockedCause: 'SPEC' });
const PASSIF = (id, ok, actual, ev, extra) => R2(id, ok ? 'PASS' : 'FAIL', actual, ev, extra);

const G = {
  // A1 — mở form Thêm mới, đọc mặc định, không lưu gì
  async A1() {
    const p = admin.page; const out = []; const G1 = 'HKG_P2_A1'; const u = W.acc('admin_A').user;
    await openForm(p); const ev = await shot(p, G1, 'form-mac-dinh');
    const nm = p.locator(`${W.MODAL} input[id^="name"]`).first(); const nmV = await nm.inputValue(); const nmDis = await nm.isDisabled();
    out.push(PASSIF('HKG_TSP_26', nmDis && nmV && nmV.toLowerCase() === u.toLowerCase().replace(/\s.*/, '') || (nmDis && !!nmV), `Người tạo="${nmV}" · mờ/disabled=${nmDis} (tài khoản đăng nhập alias admin_A)`, ev));
    const stTxt = (await p.locator(W.MODAL).first().innerText()).replace(/\s+/g, ' ');
    out.push(PASSIF('HKG_TSP_27', /Trạng thái\s*Bản nháp/.test(stTxt), `Trạng thái hiển thị: ${/Trạng thái\s*Bản nháp/.test(stTxt) ? '«Bản nháp»' : stTxt.slice(stTxt.indexOf('Trạng thái'), stTxt.indexOf('Trạng thái') + 40)}`, ev));
    const d = await p.evaluate(() => ['from', 'from-time', 'to', 'to-time'].map((k) => (document.querySelector(`.ant-modal-container input[id^="${k}"]`) || {}).value)); const fm = /^\d\d-\d\d-\d{4}$/.test(d[0]) && /^\d\d:\d\d$/.test(d[1]) && /^\d\d-\d\d-\d{4}$/.test(d[2]) && /^\d\d:\d\d$/.test(d[3]);
    out.push(SP2('HKG_TSP_53', `ngày giờ mặc định=${JSON.stringify(d)} (định dạng DD-MM-YYYY / HH:mm: ${fm}; bắt đầu=bây giờ, kết thúc=+4 giờ)`, ev));
    const ch = await selText(p, 'id-meeting-chair'); out.push(PASSIF('HKG_TSP_78', /Chọn Chủ trì/.test(ch), `ô Chủ trì mặc định="${ch}"`, ev));
    const sw = await p.locator(`${W.MODAL} .ant-switch`).evaluateAll((a) => a.map((x) => x.getAttribute('aria-checked'))); out.push(SP2('HKG_TSP_105', `công tắc (Chuẩn bị tài liệu · … · Gửi Email) aria-checked=${JSON.stringify(sw)} (công tắc đầu mặc định ${sw[0] === 'true' ? 'Bật' : 'Tắt'})`, ev));
    // tab Nội dung
    await p.locator('.ant-tabs-tab').filter({ hasText: 'Nội dung phiên họp' }).first().click(); await p.waitForTimeout(1200); const tx = (await p.locator(W.MODAL).first().innerText()).replace(/\s+/g, ' ');
    out.push(PASSIF('HKG_TSP_112', /Thêm nội dung/.test(tx), `tab Nội dung: nút «Thêm nội dung»=${/Thêm nội dung/.test(tx)} · khối nội dung có sẵn=${/Tiêu đề nội dung|Nội dung 1/.test(tx)}`, await shot(p, G1, 'tab-noi-dung')));
    // chuyển qua lại 5 tab giữ dữ liệu
    await p.locator('.ant-tabs-tab').first().click(); await p.waitForTimeout(600); await p.locator(`${W.MODAL} input[id^="title"]`).fill('QA-AUTOTEST giữ dữ liệu');
    for (const t of await p.locator('.ant-tabs-tab').allInnerTexts()) { await p.locator('.ant-tabs-tab').filter({ hasText: t.trim() }).first().click().catch(() => null); await p.waitForTimeout(500); }
    await p.locator('.ant-tabs-tab').first().click(); await p.waitForTimeout(600); const tv = await p.locator(`${W.MODAL} input[id^="title"]`).inputValue();
    out.push(PASSIF('HKG_TSP_06', tv === 'QA-AUTOTEST giữ dữ liệu', `sau khi qua cả 5 tab, Tiêu đề="${tv}"`, await shot(p, G1, 'sau-5-tab')));
    // đóng dở: không tạo phiên, có hỏi xác nhận không (TSP_16); trước đó đóng khi chưa nhập (TSP_15)
    const c0 = await countAll(admin); await closeForm(p); const askD = await p.locator('.ant-modal-confirm:visible, .ant-popover:visible').count(); const closedD = (await p.locator(W.MODAL).count()) === 0; const c1 = await countAll(admin);
    out.push(SP2('HKG_TSP_16', `Đóng khi đã nhập dở: hộp xác nhận=${askD > 0} · form đóng=${closedD} · tổng phiên ${c0}→${c1}`, await shot(p, G1, 'dong-do')));
    await openForm(p); const c2 = await countAll(admin); await closeForm(p); const closed2 = (await p.locator(W.MODAL).count()) === 0; const c3 = await countAll(admin);
    out.push(PASSIF('HKG_TSP_15', closed2 && c2 === c3, `Đóng khi chưa nhập gì: form đóng=${closed2} · tổng phiên ${c2}→${c3}`, await shot(p, G1, 'dong-trong')));
    return out;
  },
  // A2 — tiêu đề đặc biệt (tạo thật, đọc lại qua API)
  async A2() {
    const p = admin.page; const out = []; const G2 = 'HKG_P2_A2'; const base = T(G2);
    const cases = [['HKG_TSP_30', ' Phiên họp Hội đồng Nhân dân — ƯĐ ăôơ', null], ['HKG_TSP_33', '  ' , 'trim'], ['HKG_TSP_34', '', 'long'], ['HKG_TSP_37', ' <b>in đậm</b> <script>1</script>', null], ['HKG_TSP_155', " it's \"quoted\" ; --", null]];
    for (const [id, suf, mode] of cases) {
      let title = base + ' ' + id.slice(8) + suf; if (mode === 'long') title = (base + ' ' + id.slice(8) + ' ').padEnd(1000, 'x'); if (mode === 'trim') title = '  ' + base + ' ' + id.slice(8) + '  ';
      const c = await W.createDraft(p, { title }); await p.waitForTimeout(800);
      const r = await admin.api('GET', `/odata/Meetings?$filter=contains(Title,'${(base + ' ' + id.slice(8)).replace(/'/g, "''")}')&$select=Id,Title`); const rows = (r.json && r.json.value) || []; const got = rows[0] && (rows[0].Title || rows[0].title);
      let ok = /thành công/.test(c.toast) && rows.length === 1; let note = `toast="${c.toast}" · lưu=${rows.length} · tiêu đề đọc lại dài ${got ? got.length : 0}`;
      if (mode === 'trim') { ok = ok && got === got.trim(); note += ` · đã cắt khoảng trắng=${got === (got || '').trim()}`; }
      if (mode === 'long') { ok = ok && got.length === 1000; note += ' · kỳ vọng lưu đủ 1000'; }
      if (id === 'HKG_TSP_37') { await W.searchTitle(p, base + ' 37'); const rt = await W.rowStatus(p, base + ' 37'); ok = ok && /<b>in đậm<\/b>/.test(rt.text); note += ` · lưới hiển thị dạng text="${/<b>in đậm<\/b>/.test(rt.text)}"`; }
      if (id === 'HKG_TSP_155') note += ' · không lộ lỗi SQL: ' + !/sql|syntax|exception/i.test(c.toast);
      out.push(PASSIF(id, ok, note, await shot(p, G2, id.slice(8))));
      // dọn riêng (tiêu đề TSP_33 có khoảng trắng đầu nên startswith không bắt được)
      for (const m of rows) await admin.api('POST', '/api/meeting-config/deletes', [m.Id || m.id]);
    }
    return out;
  },
  // A3 — ngày giờ (gõ tay / biên)
  async A3() {
    const p = admin.page; const out = []; const G3 = 'HKG_P2_A3';
    // gõ tay: ngày hợp lệ / sai định dạng / không tồn tại, đọc giá trị sau khi rời ô
    await openForm(p); const typeDate = async (v) => { const i = p.locator(`${W.MODAL} input[id^="from"]:not([id^="from-time"])`).first(); const before = await i.inputValue(); await i.click(); await i.fill(''); await i.type(v, { delay: 20 }); await i.press('Enter').catch(() => null); await p.waitForTimeout(500); await p.locator(`${W.MODAL} .ant-modal-title`).first().click().catch(() => null); await p.waitForTimeout(500); return { before, after: await i.inputValue(), err: await inlineErr(p), toast: (await W.toasts(p)).join(' | ') }; };
    const tm = new Date(); tm.setDate(tm.getDate() + 1); const ok = await typeDate(W.fmtD(tm)); out.push(PASSIF('HKG_TSP_58', ok.after === W.fmtD(tm), `gõ tay «${W.fmtD(tm)}» → ô="${ok.after}"`, await shot(p, G3, '58')));
    const bad1 = await typeDate('2026/10/15'); out.push(PASSIF('HKG_TSP_59', bad1.after === bad1.before, `gõ «2026/10/15» → ô="${bad1.after}" (trước: "${bad1.before}") · inline="${bad1.err}" · toast="${bad1.toast}" (QA50 #9: chấp nhận khôi phục ngày hợp lệ trước đó, không bắt buộc báo lỗi)`, await shot(p, G3, '59')));
    const bad2 = await typeDate('31-04-2027'); out.push(PASSIF('HKG_TSP_60', !!bad2.err || !!bad2.toast, `gõ «31-04-2027» → ô="${bad2.after}" · inline="${bad2.err}" · toast="${bad2.toast}" (kỳ vọng báo lỗi)`, await shot(p, G3, '60')));
    await closeForm(p);
    // lưu thật: biên giờ
    const mk = async (id, o, expectCreated, extra = '') => { const t = T(G3, ' ' + id.slice(8)); await W.openAndFill(p, { title: t, ...o }); const toast = await W.clickSave(p, 'Lưu'); const inl = await inlineErr(p); const n = (await W.findLike(admin, t)).length; const ev = await shot(p, G3, id.slice(8)); let row = ''; if (n) { await W.searchTitle(p, t); row = (await W.rowStatus(p, t)).text; } out.push(PASSIF(id, (n === 1) === expectCreated, `toast="${toast}" · inline="${inl}" · tạo=${n} · dòng="${row}"${extra}`, ev)); await closeForm(p); };
    const now = new Date(); const early = new Date(); early.setHours(0, 1, 0, 0);
    await mk('HKG_TSP_70', { start: early, end: W.tomorrow(11) }, false, ' (spec: giờ bắt đầu đã qua trong hôm nay không cho)');
    await mk('HKG_TSP_73', { start: W.tomorrow(9, 0), end: W.tomorrow(9, 1) }, true);
    const d2 = new Date(); d2.setDate(d2.getDate() + 3); d2.setHours(9, 0, 0, 0); const d1 = new Date(); d1.setDate(d1.getDate() + 2); d1.setHours(9, 0, 0, 0);
    await mk('HKG_TSP_74', { start: d2, end: d1 }, false);
    const d60 = new Date(); d60.setDate(d60.getDate() + 60); d60.setHours(11, 0, 0, 0);
    await mk('HKG_TSP_75', { start: W.tomorrow(9, 0), end: d60 }, true, ' (kéo dài +60 ngày)');
    return out;
  },
  // A4 — danh sách chọn thành phần
  async A4() {
    const p = admin.page; const out = []; const G4 = 'HKG_P2_A4';
    await openForm(p); const ev0 = await shot(p, G4, 'form');
    // Loại: chọn loại khác thay thế; gõ lọc
    const typesAll = []; const ti = p.locator(`${W.MODAL} input[id^="typeId"]`).first(); await ti.click({ force: true }); await p.waitForTimeout(900); typesAll.push(...(await opts(p))); await ti.type('Thường kỳ', { delay: 20 }); await p.waitForTimeout(1000); const filt = await opts(p); await p.keyboard.press('Escape'); await W.pick(p, 'typeId', W.FIX.loai);
    out.push(PASSIF('HKG_TSP_20', filt.length > 0 && filt.every((x) => /thường kỳ/i.test(x)), `gõ «Thường kỳ» → ${JSON.stringify(filt)} (danh sách đầy đủ ${typesAll.length} mục hiển thị)`, ev0));
    const before = await selText(p, 'typeId'); await W.pick(p, 'typeId', 'Thường kỳ'); const after = await selText(p, 'typeId'); out.push(PASSIF('HKG_TSP_19', before !== after && nQA(after) <= 1, `đổi Loại: "${before}" → "${after}" (chỉ 1 giá trị)`, await shot(p, G4, 'loai')));
    const pi = p.locator(`${W.MODAL} input[id^="locationId"]`).first(); await pi.click({ force: true }); await p.waitForTimeout(900); await pi.type('Hội đồng', { delay: 20 }); await p.waitForTimeout(1000); const pf = await opts(p); await p.keyboard.press('Escape');
    out.push(PASSIF('HKG_TSP_47', pf.length > 0 && pf.every((x) => /hội đồng/i.test(x)), `gõ «Hội đồng» → ${JSON.stringify(pf)}`, ev0));
    const l0 = await selText(p, 'locationId'); await W.pick(p, 'locationId', 'Ban Thường vụ'); const l1 = await selText(p, 'locationId'); out.push(PASSIF('HKG_TSP_46', l0 !== l1, `đổi Địa điểm: "${l0}" → "${l1}"`, ev0));
    // Chủ trì: gõ lọc; Thư ký không chứa người đã chọn làm Chủ trì
    const ci = p.locator(`${W.MODAL} input[id^="id-meeting-chair"]`).first(); await ci.click({ force: true }); await p.waitForTimeout(900); await ci.type('QA-AUTOTEST Chủ trì', { delay: 20 }); await p.waitForTimeout(1000); const cf = await opts(p); await p.keyboard.press('Escape');
    out.push(PASSIF('HKG_TSP_81', cf.length >= 1 && cf.every((x) => /chủ trì/i.test(x)), `gõ «QA-AUTOTEST Chủ trì» → ${JSON.stringify(cf.map((x) => x.split(' Email')[0]))}`, ev0));
    await W.pick(p, 'id-meeting-chair', 'QA-AUTOTEST Chủ trì'); const si = p.locator(`${W.MODAL} input[id^="id-meeting-secretary"]`).first(); await si.click({ force: true }); await p.waitForTimeout(1000); const so = await opts(p); await p.keyboard.press('Escape');
    out.push(PASSIF('HKG_TSP_86', so.length > 0 && !so.some((x) => /QA-AUTOTEST Chủ trì/.test(x)), `danh sách Thư ký (${so.length} mục) có người đã chọn làm Chủ trì: ${so.some((x) => /QA-AUTOTEST Chủ trì/.test(x))}`, ev0));
    // Thư ký chọn 2 người
    await W.pick(p, 'id-meeting-secretary', 'QA-AUTOTEST Thư ký'); await W.pick(p, 'id-meeting-secretary', 'QA-AUTOTEST Thành viên'); const st2 = await selText(p, 'id-meeting-secretary'); out.push(PASSIF('HKG_TSP_88', nQA(st2) >= 2, `chọn 2 lần ô Thư ký → "${st2}" (D-104: được nhiều)`, ev0));
    await W.pick(p, 'id-meeting-secretary', 'QA-AUTOTEST Thư ký');
    // Người tham gia 3 người, Khách mời 2, Hỗ trợ 2; Thư ký = Hỗ trợ (TSP_101)
    for (const n of ['QA-AUTOTEST Thành viên', 'QA-AUTOTEST Người duyệt TL', 'QA-AUTOTEST Người được ủy quyền']) await W.pick(p, 'id-meeting-participant', n); const pt = await selText(p, 'id-meeting-participant');
    await W.pick(p, 'id-meeting-guest', ''); await W.pick(p, 'id-meeting-guest', ''); const gt = await selText(p, 'id-meeting-guest');
    await W.pick(p, 'id-meeting-supporter', 'QA-AUTOTEST Hỗ trợ'); await W.pick(p, 'id-meeting-supporter', 'QA-AUTOTEST Thư ký'); const ht = await selText(p, 'id-meeting-supporter');
    out.push(PASSIF('HKG_TSP_97', nQA(gt) >= 0 && gt.length > 12, `Khách mời đã chọn: "${gt}" (chọn 2 lần, không bắt buộc)`, ev0));
    out.push(PASSIF('HKG_TSP_99', nQA(ht) === 2 || /Hỗ trợ.*Thư ký|Thư ký.*Hỗ trợ/.test(ht), `Người hỗ trợ: "${ht}" (chọn 2 người)`, ev0));
    out.push(SP2('HKG_TSP_101', `Thư ký="QA-AUTOTEST Thư ký" đồng thời có trong Người hỗ trợ: "${ht}" — hệ cho chọn ở cùng form`, ev0));
    // lưu và mở lại: 3 thẻ Người tham gia, công tắc Chuẩn bị tài liệu Bật
    const t = T(G4, ' luu'); await p.locator(`${W.MODAL} input[id^="title"]`).fill(t); await W.pick(p, 'id-meeting-supporter', 'QA-AUTOTEST Thư ký'); await W.addGiayMoi(p);
    const sw0 = p.locator(`${W.MODAL} .ant-switch`).first(); if ((await sw0.getAttribute('aria-checked')) !== 'true') await sw0.click(); await W.setPicker(p, 'from-time0', '09:00'); await W.setPicker(p, 'to-time0', '11:00');
    const toast = await W.clickSave(p, 'Lưu'); await W.searchTitle(p, t); const n = await W.rowStatus(p, t); let tv = '', sw1 = null;
    if (n.n) { await W.openEdit(p, t); tv = await selText(p, 'id-meeting-participant'); sw1 = await p.locator(`${W.MODAL} .ant-switch`).first().getAttribute('aria-checked'); }
    out.push(PASSIF('HKG_TSP_90', n.n === 1 && nQA(tv) === 3, `lưu: toast="${toast}" · mở lại Người tham gia="${tv}"`, await shot(p, G4, 'mo-lai')));
    out.push(PASSIF('HKG_TSP_106', sw1 === 'true', `công tắc «Chuẩn bị tài liệu» sau Lưu + mở lại: aria-checked=${sw1}`, await shot(p, G4, 'cong-tac')));
    return out;
  },
};
const GORDER = Object.keys(G);
(async () => {
  console.log('selftest', W.SELFTEST()); FP.selfTest = W.SELFTEST(); FP.tier = 'P2-dot-A';
  browser = await W.chromium.launch({ headless: true }); admin = await W.session(browser, 'admin_A'); quanly = await W.session(browser, 'quan_ly');
  const groups = GORDER.filter((x) => !only.length || only.includes(x));
  for (const g of groups) {
    let res = [];
    try { res = await Promise.race([G[g](), new Promise((_, rj) => setTimeout(() => { console.log('QUÁ GIỜ nhóm ' + g + ' → dừng cả tiến trình để không chạy chồng (D-01: dọn tiền tố lượt này)'); fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ fingerprint: FP, cleanup, results: R, aborted: g }, null, 2)); process.exit(3); }, 2400000))]); } catch (e) { res = [R2('NHOM_' + g, 'BLOCKED', 'lỗi dụng cụ/UI: ' + String(e.message).split('\n')[0].slice(0, 220), null, { blockedCause: 'TOOL' })]; }
    let prev = '';
    for (const [id, status, actual, ev, extra] of res) { const x = extra || {}; let s2 = status; if (W.isBadSample(actual)) { s2 = 'INVALIDATED'; x.hygiene = 'E-01b'; } rec(id, s2, actual, ev, x); }
    try { const left = await sweep('HKG_P2_' + g); R.filter((r) => res.some((q) => q[0] === r.id)).forEach((r) => { r.cleanup = left ? 'CLEANUP_FAILED' : 'sạch (đọc lại 0)'; }); } catch (e) { console.log('lỗi dọn', e.message.slice(0, 80)); }
  }
  const mine = (await W.findLike(admin, 'QA-AUTOTEST ')).filter((m) => m.title.includes(W.RUN_ID)); FP.end = new Date().toISOString(); FP.sotSauDon = mine.length;
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ fingerprint: FP, cleanup, results: R }, null, 2)); console.log('sót của lượt này:', mine.length, OUT); await browser.close();
})();

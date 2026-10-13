/** P2 Wave 2 (Phiên họp) iMeeting — HKG. 15 case UI; TSP_150/153, VDP_76 = lane security → không chạy (chưa gọi tên). Phẳng, vứt được.
 *  node --use-system-ca projects/HKG/run-w2-p0.js [ID,ID…]   */
const fs = require('fs'), path = require('path');
const W = require('./run-w2-lib.js');
const OUT = W.startRun('w2-p2b'); const R = []; const only = (process.argv[2] || '').split(',').filter(Boolean);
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


// ───────── P2 đợt B: lưới/phân trang/chọn dòng/tìm kiếm + footer theo trạng thái & vai trò ─────────
const pageInfo = async (p) => ({ txt: (await p.locator('.ant-pagination').first().innerText().catch(() => '')).replace(/\s+/g, ' '), rows: await p.locator('.ant-table-tbody tr.ant-table-row').count(), pages: await p.locator('.ant-pagination-item').count() });
const search = async (p, kw) => { const i = p.locator('input[type=search]').first(); await i.fill(kw); await i.press('Enter'); await p.waitForTimeout(2200); };
const openList = async (p) => { await p.goto(W.BASE + '/admin/meetings', { waitUntil: 'networkidle' }); await p.waitForTimeout(1800); };
const gotoPage = async (p, n) => { await p.locator(`.ant-pagination-item-${n}`).first().click(); await p.waitForTimeout(1800); };
const delOne = async (p, t) => { await openRow(p, t, 'Xóa'); return confirmDel(p); };

let CUR = [];
const G = {
  // B1 — lưới: tạo 11 phiên tiền tố chung, kiểm phân trang / chọn dòng / tìm kiếm
  async B1() {
    const p = admin.page; const out = (CUR = []); const G1 = 'HKG_P2_B1'; const pre = T(G1); const mkT = (n) => pre + ' ' + String(n).padStart(2, '0');
    const long500 = (mkT(1) + ' ').padEnd(500, 'L');
    const titles = [long500, mkT(2) + ' Hội đồng nhân dân']; for (let i = 3; i <= 11; i++) titles.push(mkT(i));
    const created = []; let r16 = null;
    for (let i = 0; i < 11; i++) {
      const c = await W.createDraft(p, { title: titles[i] }); created.push(/thành công/.test(c.toast));
      if (i === 9) { await openList(p); await search(p, pre); const pi = await pageInfo(p); r16 = { ...pi, ev: await shot(p, G1, 'dsp16-10-phien') }; }
    }
    if (created.some((x) => !x)) return [R2('NHOM_B1', 'BLOCKED', `tạo phiên nền thất bại: ${JSON.stringify(created)}`, null, { blockedCause: 'TOOL' })];
    out.push(PASSIF('HKG_DSP_16', r16.rows === 10 && r16.pages === 1, `lọc tiền tố có đúng 10 phiên: ${r16.rows} dòng · ${r16.pages} trang · "${r16.txt}"`, r16.ev));
    await openList(p); await search(p, pre); const a = await pageInfo(p); const ev = await shot(p, G1, 'trang1');
    out.push(PASSIF('HKG_DSP_17', a.rows === 10 && a.pages === 2, `lọc 11 phiên: trang 1=${a.rows} dòng · ${a.pages} trang · "${a.txt}"`, ev));
    out.push(PASSIF('HKG_DSP_15', /1-10 \/ 11/.test(a.txt) && /10 \/ trang/.test(a.txt), `phân trang="${a.txt}" (kỳ vọng mặc định 10/trang, «1-10 / 11»)`, ev));
    const first = (await p.locator('.ant-table-tbody tr.ant-table-row').first().innerText()).replace(/\s+/g, ' '); out.push(PASSIF('HKG_DSP_13', first.includes(mkT(11)), `dòng đầu trang 1 (sau khi tạo 11 phiên) = "${first.slice(0, 70)}" (phiên vừa tạo ${mkT(11).slice(-14)})`, ev));
    // DSP_10: tiêu đề 500 ký tự — lưới không vỡ
    await search(p, mkT(1)); const cell = p.locator('.ant-table-tbody tr.ant-table-row').first().locator('td').nth(1); const m = await cell.evaluate((e) => { const c = getComputedStyle(e); const w = e.getBoundingClientRect().width; const tb = e.closest('.ant-table').getBoundingClientRect().width; const inner = e.querySelector('div,span'); return { w, tb, ell: c.textOverflow + '/' + (inner ? getComputedStyle(inner).textOverflow : ''), sh: e.scrollHeight, ch: e.clientHeight, txtLen: e.innerText.length }; });
    out.push(PASSIF('HKG_DSP_10', m.w < m.tb * 0.7 && m.ch < 140, `ô Tiêu đề rộng ${Math.round(m.w)}px / bảng ${Math.round(m.tb)}px · cao ${m.ch}px · text-overflow=${m.ell} · hiển thị ${m.txtLen} ký tự (kỳ vọng cắt «…»/tooltip, không vỡ)`, await shot(p, G1, 'dsp10-500')));
    // chọn dòng
    await search(p, pre); const hdr = p.locator('.ant-table-thead .ant-checkbox-input').first(); await hdr.check(); await p.waitForTimeout(500); const nChk = await p.locator('.ant-table-tbody .ant-checkbox-checked').count(); const tot = await p.locator('.ant-table-tbody tr.ant-table-row').count();
    out.push(PASSIF('HKG_DSP_23', nChk === tot && tot === 10, `check «Tất cả» → ${nChk}/${tot} dòng được chọn`, await shot(p, G1, 'dsp23')));
    await hdr.uncheck(); await p.waitForTimeout(500); const nChk2 = await p.locator('.ant-table-tbody .ant-checkbox-checked').count(); out.push(PASSIF('HKG_DSP_24', nChk2 === 0, `bỏ «Tất cả» → còn ${nChk2} dòng được chọn`, await shot(p, G1, 'dsp24')));
    await p.locator('.ant-table-tbody tr.ant-table-row .ant-checkbox-input').first().check(); await p.waitForTimeout(500); const ind = await p.locator('.ant-table-thead .ant-checkbox-indeterminate').count(); out.push(PASSIF('HKG_DSP_25', ind === 1, `check 1 dòng → ô «Tất cả» ở trạng thái một phần=${ind === 1}`, await shot(p, G1, 'dsp25')));
    await p.locator('.ant-table-tbody tr.ant-table-row .ant-checkbox-input').first().uncheck(); await p.waitForTimeout(400);
    const del = p.locator('button:has-text("Xóa"):not(:has-text("bộ lọc"))').first(); const vis = await del.isVisible().catch(() => false); const dis = vis ? await del.isDisabled() : null;
    out.push(PASSIF('HKG_DSP_28', !vis || dis === true, `chưa check dòng nào: nút Xóa thanh công cụ hiển thị=${vis} · disabled=${dis} (khảo sát 06/10: luôn enable)`, await shot(p, G1, 'dsp28')));
    // DSP_32: chọn 2 dòng → Xóa → Hủy → còn nguyên
    const cbs = p.locator('.ant-table-tbody tr.ant-table-row .ant-checkbox-input'); await cbs.nth(0).check(); await cbs.nth(1).check(); const keep = (await W.findLike(admin, pre)).length; await del.click(); await p.waitForTimeout(900);
    const pop = (await p.locator('.ant-popover:visible, .ant-modal-container:visible').last().innerText()).replace(/\s+/g, ' '); await p.locator('.ant-popover:visible button, .ant-modal-container:visible button').filter({ hasText: /^\s*Hủy\s*$/ }).last().click().catch(() => null); await p.waitForTimeout(1200);
    const after = (await W.findLike(admin, pre)).length; out.push(PASSIF('HKG_DSP_32', after === keep && /2/.test(pop), `popup="${pop}" · bấm Hủy → còn ${after}/${keep} phiên`, await shot(p, G1, 'dsp32')));
    // chuyển trang giữ từ khóa
    await openList(p); await search(p, pre); await gotoPage(p, 2); const kw = await p.locator('input[type=search]').first().inputValue(); const p2 = await pageInfo(p); const rowsOk = (await p.locator('.ant-table-tbody tr.ant-table-row').allInnerTexts()).every((x) => x.includes(pre));
    out.push(PASSIF('HKG_DSP_21', kw === pre && rowsOk && p2.rows === 1, `sang trang 2: ô tìm="${kw.slice(0, 30)}…" · ${p2.rows} dòng đều khớp tiền tố=${rowsOk}`, await shot(p, G1, 'dsp21')));
    // tìm kiếm
    await openList(p); await search(p, W.RUN_ID + ' 05'); const s1 = await pageInfo(p); out.push(PASSIF('HKG_DSP_39', s1.rows === 1, `tìm «${W.RUN_ID} 05» (từ cuối/một phần) → ${s1.rows} dòng`, await shot(p, G1, 'dsp39')));
    await search(p, 'Hoi dong nhan dan'); const s2 = await pageInfo(p); out.push(SP2('HKG_DSP_40', `tìm không dấu «Hoi dong nhan dan» → ${s2.rows} dòng (phiên có dấu «Hội đồng nhân dân» của case: ${s2.rows > 0 ? 'ra' : 'không ra'})`, await shot(p, G1, 'dsp40')));
    await search(p, '   ' + mkT(3) + '   '); const s3 = await pageInfo(p); out.push(PASSIF('HKG_DSP_42', s3.rows === 1, `từ khóa có khoảng trắng đầu/cuối → ${s3.rows} dòng`, await shot(p, G1, 'dsp42')));
    await search(p, 'khong-ton-tai-' + W.RUN_ID); const s4 = await pageInfo(p); const body = (await p.locator('.ant-table-tbody').innerText()).replace(/\s+/g, ' '); out.push(PASSIF('HKG_DSP_44', s4.rows === 0 && /không có dữ liệu/i.test(body + (await p.locator('body').innerText())), `chuỗi không tồn tại → ${s4.rows} dòng · thông báo rỗng="${body.slice(0, 40)}"`, await shot(p, G1, 'dsp44')));
    const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 80))); await search(p, '<b>x</b><img src=x onerror=alert(1)>'); const s5 = await pageInfo(p); const dlg = await p.evaluate(() => !!document.querySelector('img[src="x"]')); out.push(PASSIF('HKG_DSP_51', !dlg && !errs.length, `từ khóa thẻ HTML → ${s5.rows} dòng · phần tử <img> chèn vào DOM=${dlg} · lỗi trang=${errs.length}`, await shot(p, G1, 'dsp51')));
    // hành động dòng + Quản trị
    await openList(p); await search(p, mkT(4)); const btns = await rowBtns(p, mkT(4)); out.push(PASSIF('HKG_DSP_72', ['Quản trị', 'Sao chép', 'Sửa', 'Xóa'].every((x) => btns.includes(x)), `nút dòng admin=${JSON.stringify(btns)}`, await shot(p, G1, 'dsp72')));
    await W.rowOf(p, mkT(4)).first().locator('button[aria-label="Quản trị"]').click(); await p.waitForTimeout(3000); const u = p.url(); out.push(PASSIF('HKG_DSP_74', /administrationMeetingId=/.test(u), `URL panel=${u.replace(W.BASE, '')}`, await shot(p, G1, 'dsp74')));
    const id = (u.match(/administrationMeetingId=([^&]+)/) || [])[1]; const fake = (id || '').replace(/[0-9a-f]/g, (c, i) => (i < 6 ? '0' : c));
    await p.goto(W.BASE + '/admin/meetings?administrationMeetingId=' + (fake || '00000000-0000-0000-0000-000000000000'), { waitUntil: 'networkidle' }).catch(() => null); await p.waitForTimeout(3000); const bt = (await p.locator('body').innerText()).replace(/\s+/g, ' ');
    out.push(PASSIF('HKG_DSP_76', !/exception|stack|500|Internal/i.test(bt) && !bt.includes(mkT(4)), `id không tồn tại → trang: "${bt.slice(0, 80)}" · lộ dữ liệu phiên thật=${bt.includes(mkT(4))}`, await shot(p, G1, 'dsp76')));
    return out;
  },
  // B2 — footer/panel theo trạng thái và vai trò (dựng 4 phiên: Nháp, Chờ duyệt, Công bố, Từ chối)
  async B2() {
    const p = admin.page; const q = quanly.page; const out = (CUR = []); const G2 = 'HKG_P2_B2'; const t = (s) => T(G2, ' ' + s);
    const D = t('D'), P = t('P'), B = t('B'), X = t('X'), D2 = t('D2');
    for (const [title, up, full] of [[D, 'draft', true], [P, 'pending', true], [B, 'published', true], [X, 'pending', true], [D2, 'draft', false]]) { const c = await chain(G2, up, { title, full }); if (c.fail) return [R2('NHOM_B2', 'BLOCKED', 'dựng phiên nền thất bại: ' + c.fail, null, { blockedCause: 'TOOL' })]; }
    const f = async (pg, title) => { await W.openEdit(pg, title); let x = await foot(pg); for (let k = 0; k < 3 && !x.length; k++) { await pg.waitForTimeout(1500); x = await foot(pg); } const s = await shot(pg, G2, 'footer'); await closeForm(pg); return [x, s]; };
    let [fd, e1] = await f(p, D); out.push(PASSIF('HKG_VDP_67', JSON.stringify(fd) === JSON.stringify(['Lưu', 'Gửi Duyệt', 'Đóng']), `admin × Bản nháp: footer=${JSON.stringify(fd)}`, e1));
    let [fp, e2] = await f(p, P); out.push(PASSIF('HKG_VDP_68', JSON.stringify(fp) === JSON.stringify(['Lưu', 'Công bố', 'Từ chối', 'Đóng']), `admin × Chờ duyệt: footer=${JSON.stringify(fp)}`, e2));
    let [fb, e3] = await f(p, B); out.push(PASSIF('HKG_VDP_28', JSON.stringify(fb) === JSON.stringify(['Lưu', 'Hủy phiên họp', 'Đóng']), `admin × Công bố: footer=${JSON.stringify(fb)}`, e3));
    await openRow(p, B, 'Quản trị'); const pb = await p.evaluate(() => [...document.querySelectorAll('button')].filter((b) => b.offsetParent).map((b) => b.innerText.trim()).filter((x) => /Bắt đầu|Kết thúc/.test(x)));
    out.push(PASSIF('HKG_VDP_69', JSON.stringify(fb) === JSON.stringify(['Lưu', 'Hủy phiên họp', 'Đóng']) && pb.includes('Bắt đầu phiên họp'), `admin × Công bố: form=${JSON.stringify(fb)} · panel có=${JSON.stringify(pb)}`, await shot(p, G2, 'panel-b')));
    let [fq, e4] = await f(q, D); out.push(SP2('HKG_VDP_72', `quan_ly × Bản nháp: thấy phiên · footer=${JSON.stringify(fq)}`, e4));
    out.push(SP2('HKG_VDP_35', `Hủy phiên Bản nháp / Chờ duyệt: footer Bản nháp=${JSON.stringify(fd)} · Chờ duyệt=${JSON.stringify(fp)} → ${fd.includes('Hủy phiên họp') || fp.includes('Hủy phiên họp') ? 'có' : 'KHÔNG có'} nút «Hủy phiên họp» (CHNND_205–207: Bản nháp/Chờ duyệt xóa thẳng)`, e1));
    // VDP_17: Hủy ở popup Từ chối → vẫn Chờ duyệt ; VDP_16: lý do khoảng trắng
    await W.openEdit(q, X); await q.locator(W.MODAL + ' button').filter({ hasText: /^\s*Từ chối\s*$/ }).last().click(); await q.waitForTimeout(1200); const box = q.locator('.ant-modal-container:visible').last();
    await box.locator('textarea, input[type=text]').last().fill('     '); const w16 = W.watch(q); await box.locator('button.ant-btn-primary').last().click(); const t16 = await w16; await q.waitForTimeout(1500); const s16 = await st(p, X);
    out.push(PASSIF('HKG_VDP_16', /Chờ duyệt/.test(s16.text), `lý do toàn khoảng trắng → toast="${t16}" · trạng thái="${s16.text.slice(-30)}" (kỳ vọng như để trống: lỗi, vẫn Chờ duyệt)`, await shot(q, G2, 'vdp16')));
    await W.openEdit(q, P); await q.locator(W.MODAL + ' button').filter({ hasText: /^\s*Từ chối\s*$/ }).last().click(); await q.waitForTimeout(1200); await q.locator('.ant-modal-container:visible').last().locator('button').filter({ hasText: /^\s*Hủy\s*$/ }).last().click().catch(() => null); await q.waitForTimeout(1200);
    const s17 = await st(p, P); out.push(PASSIF('HKG_VDP_17', /Chờ duyệt/.test(s17.text), `bấm Hủy ở popup Từ chối → trạng thái="${s17.text.slice(-30)}"`, await shot(q, G2, 'vdp17')));
    // VDP_31: Bỏ qua popup Hủy → vẫn Công bố
    await W.openEdit(p, B); await p.locator(W.MODAL + ' button').filter({ hasText: 'Hủy phiên họp' }).last().click(); await p.waitForTimeout(1200); await p.locator('.ant-modal-container:visible').last().locator('button').filter({ hasText: /^\s*Hủy\s*$/ }).last().click().catch(() => null); await p.waitForTimeout(1200);
    const s31 = await st(p, B); out.push(PASSIF('HKG_VDP_31', /Công bố/.test(s31.text), `bấm Hủy ở popup «Hủy phiên họp» → trạng thái="${s31.text.slice(-30)}"`, await shot(p, G2, 'vdp31')));
    // VDP_61: popup xóa nêu đúng tên; Hủy → còn
    await openRow(p, D2, 'Xóa'); const pop = (await p.locator('.ant-popover:visible, .ant-modal-container:visible').last().innerText()).replace(/\s+/g, ' '); await p.locator('.ant-popover:visible button, .ant-modal-container:visible button').filter({ hasText: /^\s*Hủy\s*$/ }).last().click().catch(() => null); await p.waitForTimeout(1200);
    out.push(PASSIF('HKG_VDP_61', pop.includes(D2) && (await made(D2)) === 1, `popup="${pop}" · bấm Hủy → còn ${await made(D2)} phiên`, await shot(p, G2, 'vdp61')));
    // VDP_66: quan_ly Xóa trên thanh công cụ (ghi nhận quyền) — xóa D2
    await search(q, D2); await q.locator('.ant-table-tbody tr.ant-table-row .ant-checkbox-input').first().check(); const dq = q.locator('button:has-text("Xóa"):not(:has-text("bộ lọc"))').first(); const vq = await dq.isVisible().catch(() => false); let tq = '';
    if (vq) { await dq.click(); await q.waitForTimeout(900); tq = await confirmDel(q); }
    out.push(SP2('HKG_VDP_66', `quan_ly chọn phiên Bản nháp rồi bấm Xóa thanh công cụ: nút hiện=${vq} · toast="${tq}" · còn ${await made(D2)} phiên`, await shot(q, G2, 'vdp66')));
    // Từ chối X rồi kiểm người dự không thấy (VDP_19) ; VDP_73 chu_tri; VDP_83 chu_tri/thu_ky thấy phiên Công bố ở DS + Lịch
    const sx = await st(p, X); if (/Chờ duyệt/.test(sx.text)) { await W.openEdit(q, X); await q.locator(W.MODAL + ' button').filter({ hasText: /^\s*Từ chối\s*$/ }).last().click(); await dialog(q, 'QA-AUTOTEST từ chối B2'); }
    const vis = []; for (const a of ['chu_tri', 'thu_ky', 'thanh_vien']) { const u = await role(a); await W.searchTitle(u.page, X); const rx = await W.rowStatus(u.page, X); vis.push(`${a}:${rx.n}`); await u.ctx.close(); }
    out.push(PASSIF('HKG_VDP_19', vis.every((x) => x.endsWith(':0')), `phiên bị từ chối, số dòng thấy được — ${vis.join(' · ')}`, null));
    const rows73 = []; const uc = await role('chu_tri'); for (const [name, title] of [['Bản nháp', D], ['Chờ duyệt', P], ['Công bố', B]]) { await W.searchTitle(uc.page, title); const r = await W.rowStatus(uc.page, title); if (r.n) { await W.openEdit(uc.page, title); rows73.push(`${name}:${JSON.stringify(await foot(uc.page))}`); await closeForm(uc.page); } else rows73.push(`${name}:không thấy`); }
    out.push(PASSIF('HKG_VDP_73', rows73.every((x) => /không thấy|\["Đóng"\]/.test(x)), `chu_tri × trạng thái, footer form Sửa — ${rows73.join(' · ')}`, null)); await uc.ctx.close();
    const v83 = []; for (const a of ['chu_tri', 'thu_ky']) { const u = await role(a); await W.searchTitle(u.page, B); const inList = (await W.rowStatus(u.page, B)).n; await u.page.getByText('Lịch họp cá nhân').first().click().catch(() => null); await u.page.waitForTimeout(3500); const inCal = (await u.page.locator('body').innerText()).includes(B) || (await u.page.locator('body').innerText()).includes('09:00'); v83.push(`${a}: danh sách=${inList} · lịch=${inCal}`); await u.ctx.close(); }
    out.push(PASSIF('HKG_VDP_83', v83.every((x) => /danh sách=1 · lịch=true/.test(x)), `phiên Công bố — ${v83.join(' | ')}`, null));
    // VDP_65: Hủy rồi xóa → biến khỏi Lịch cá nhân của thành phần
    await huy(p, B, 'QA-AUTOTEST hủy B2'); await delOne(p, B); const gone = []; for (const a of ['thanh_vien', 'chu_tri']) { const u = await role(a); await u.page.getByText('Lịch họp cá nhân').first().click().catch(() => null); await u.page.waitForTimeout(3500); gone.push(`${a}:${(await u.page.locator('body').innerText()).includes(B)}`); await u.ctx.close(); }
    out.push(PASSIF('HKG_VDP_65', gone.every((x) => x.endsWith(':false')) && (await made(B)) === 0, `sau Hủy → Xóa: còn trong Lịch cá nhân — ${gone.join(' · ')} · phiên còn ${await made(B)}`, null));
    // VDP_03: Gửi Duyệt liên tiếp
    const t3 = t('S3'); await W.openAndFill(p, { title: t3 }); await W.footerBtn(p, 'Gửi Duyệt').dblclick(); await p.waitForTimeout(3500); const n3 = await made(t3); const s3 = await st(p, t3); out.push(PASSIF('HKG_VDP_03', n3 === 1 && /Chờ duyệt/.test(s3.text), `double-click «Gửi Duyệt» → ${n3} phiên · "${s3.text.slice(-30)}"`, await shot(p, G2, 'vdp03')));
    return out;
  },
};
const GORDER = Object.keys(G);
(async () => {
  console.log('selftest', W.SELFTEST()); FP.selfTest = W.SELFTEST(); FP.tier = 'P2-dot-B';
  const groups = GORDER.filter((x) => !only.length || only.includes(x));
  const startBrowser = async () => { browser = await W.chromium.launch({ headless: true, args: ['--disable-gpu', '--disable-dev-shm-usage', '--no-sandbox'] }); admin = await W.session(browser, 'admin_A'); quanly = await W.session(browser, 'quan_ly'); };
  for (const g of groups) {
    await startBrowser(); let res = [];
    let timer; const guard = new Promise((_, rj) => { timer = setTimeout(() => { console.log('QUÁ GIỜ nhóm ' + g + ' → dừng cả tiến trình để không chạy chồng (D-01: dọn tiền tố lượt này)'); fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ fingerprint: FP, cleanup, results: R, aborted: g }, null, 2)); process.exit(3); }, 2400000); });
    try { res = await Promise.race([G[g](), guard]); clearTimeout(timer); } catch (e) { clearTimeout(timer); console.log('STACK', String(e.stack).split(String.fromCharCode(10)).slice(0, 7).join(' | ').slice(0, 800)); res = [...CUR, R2('NHOM_' + g, 'BLOCKED', 'lỗi dụng cụ/UI: ' + String(e.message).split(String.fromCharCode(10))[0].slice(0, 220), null, { blockedCause: 'TOOL' })]; }
    let prev = '';
    for (const [id, status, actual, ev, extra] of res) { const x = extra || {}; let s2 = status; if (W.isBadSample(actual)) { s2 = 'INVALIDATED'; x.hygiene = 'E-01b'; } rec(id, s2, actual, ev, x); }
    try { const left = await sweep('HKG_P2_' + g); R.filter((r) => res.some((q) => q[0] === r.id)).forEach((r) => { r.cleanup = left ? 'CLEANUP_FAILED' : 'sạch (đọc lại 0)'; }); } catch (e) { console.log('lỗi dọn → mở lại trình duyệt', e.message.slice(0, 80)); try { try { await browser.close(); } catch (_) {} await startBrowser(); const left2 = await sweep('HKG_P2_' + g); console.log('dọn lại: còn', left2); R.filter((r) => res.some((q) => q[0] === r.id)).forEach((r) => { r.cleanup = left2 ? 'CLEANUP_FAILED' : 'sạch (đọc lại 0, sau mở lại trình duyệt)'; }); } catch (e2) { console.log('KHÔNG dọn được', e2.message.slice(0, 80)); } }
    try { await browser.close(); } catch (_) {}
  }
  await startBrowser();
  const mine = (await W.findLike(admin, 'QA-AUTOTEST ')).filter((m) => m.title.includes(W.RUN_ID)); FP.end = new Date().toISOString(); FP.sotSauDon = mine.length;
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ fingerprint: FP, cleanup, results: R }, null, 2)); console.log('sót của lượt này:', mine.length, OUT); await browser.close();
})();

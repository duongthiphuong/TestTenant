/** Thư viện chạy wave 2 (Phiên họp) iMeeting — HKG. Phẳng, dùng cho run-w2-*.js. Không ghi mật khẩu. */
const path = require('path'), fs = require('fs');
const L = require('./run-p0-lib.js');
const { BASE, RUN_ID } = L;
const MODAL = '.ant-modal-container:visible';
const FIX = { loai: 'QA-AUTOTEST-FIX-LOAI-W2', phong: 'Phòng họp Hội đồng Nhân dân', chuTri: 'QA-AUTOTEST Chủ trì', thuKy: 'QA-AUTOTEST Thư ký', thanhVien: 'QA-AUTOTEST Thành viên', hoTro: 'QA-AUTOTEST Hỗ trợ' };

/** Đăng nhập 1 vai trò, gắn bắt bearer để gọi API (đọc lại / dọn). */
async function session(browser, alias) {
  // đăng nhập riêng (không chờ networkidle — trang đăng nhập có lúc không bao giờ idle dù hệ vẫn sống)
  const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } }); const page = await ctx.newPage(); const a = L.acc(alias);
  await page.goto(BASE + '/auth/login', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForSelector('input[name="LoginInput.UserNameOrEmailAddress"]', { timeout: 60000 });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', a.user); await page.fill('input[type=password]', a.pass);
  await page.locator('button[type=submit]').click(); await page.waitForTimeout(6000);
  const s = { ctx, page, alias, bearer: null };
  page.on('request', (r) => { const h = r.headers()['authorization']; if (h && r.url().includes('/api/')) s.bearer = h; });
  await page.goto(BASE + '/admin/meetings', { waitUntil: 'networkidle' }).catch(() => null);
  await page.waitForTimeout(2500);
  if (!s.bearer) { await page.reload({ waitUntil: 'networkidle' }).catch(() => null); await page.waitForTimeout(2500); }
  s.api = (method, url, body) => page.evaluate(async ({ method, url, body, bearer }) => {
    const r = await fetch(url, { method, headers: { Authorization: bearer, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (_) {}
    return { status: r.status, json: j, text: j ? null : t.slice(0, 300) };
  }, { method, url, body, bearer: s.bearer });
  return s;
}
const ST = { 0: 'Bản nháp', 1: 'Chờ duyệt', 2: 'Đang diễn ra', 3: 'Hoàn thành', 4: 'Công bố', 5: 'Từ chối', 6: 'Đã hủy' };
async function findLike(s, prefix) {
  const r = await s.api('GET', `/odata/Meetings?$filter=startswith(Title,'${prefix.replace(/'/g, "''")}')&$select=Id,Title,Status`);
  return ((r.json && r.json.value) || []).map((m) => ({ id: m.Id || m.id, title: m.Title || m.title, status: m.Status !== undefined ? m.Status : m.status }));
}
const toasts = (p) => p.evaluate(() => [...document.querySelectorAll('.ant-message-notice, .ant-notification-notice')].map((x) => x.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean));
const watch = (p) => p.waitForSelector('.ant-message-notice, .ant-notification-notice', { timeout: 9000 }).then(async () => { const seen = new Set(); for (let i = 0; i < 6; i++) { (await toasts(p)).forEach((x) => seen.add(x)); await p.waitForTimeout(300); } return [...seen].join(' | '); }).catch(() => '');

const pad = (n) => String(n).padStart(2, '0');
const vn = (d) => new Date(d.getTime() + 7 * 3600 * 1000); // quy đổi giờ VN trên máy giờ UTC; máy chạy local → dùng local
const fmtD = (d) => `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()}`;
const fmtT = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const tomorrow = (h, m = 0) => { const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(h, m, 0, 0); return d; };

async function closeDd(p) { await p.locator(`${MODAL} .ant-modal-title`).first().click().catch(() => null); await p.waitForTimeout(400); }
/** Chọn trong ô select/tree-select theo text: gõ để lọc rồi bấm option khớp. */
async function pick(p, idPrefix, text) {
  const inp = p.locator(`${MODAL} input[id^="${idPrefix}"]`).first();
  await inp.click({ force: true }).catch(() => null); await p.waitForTimeout(900);
  if (text) { await inp.type(text, { delay: 25 }).catch(() => null); await p.waitForTimeout(1100); }
  const dd = p.locator('.ant-select-dropdown:visible, .ant-tree-select-dropdown:visible');
  const opt = dd.locator('.ant-select-item-option, .ant-select-tree-node-content-wrapper').filter({ hasText: text || '' }).first();
  const ok = await opt.count();
  if (ok) await opt.click().catch(() => null);
  await p.waitForTimeout(600); await closeDd(p); return !!ok;
}
async function setPicker(p, id, val) {
  const sel = { from0: 'input[id^="from"]:not([id^="from-time"])', 'from-time0': 'input[id^="from-time"]', to0: 'input[id^="to"]:not([id^="to-time"])', 'to-time0': 'input[id^="to-time"]' }[id] || `input[id^="${id}"]`;
  const inp = p.locator(`${MODAL} ${sel}`).first();
  await inp.click().catch(() => null); await inp.fill('').catch(() => null); await inp.type(val, { delay: 25 }).catch(() => null);
  await p.keyboard.press('Enter').catch(() => null); await p.waitForTimeout(500); await closeDd(p);
  return inp.inputValue().catch(() => null);
}
/** Giấy mời là bắt buộc khi Lưu (quan sát 2026-10-12, TC không ghi bước này) → tải 1 docx tổng hợp. */
async function ensureDocx() {
  const f = path.join(require('os').tmpdir(), 'QA-AUTOTEST-giay-moi.docx'); if (fs.existsSync(f)) return f;
  const JSZip = require(path.join(__dirname, '..', '..', 'node_modules', 'jszip')); const z = new JSZip();
  z.file('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
  z.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
  z.file('word/document.xml', '<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>QA-AUTOTEST giay moi</w:t></w:r></w:p></w:body></w:document>');
  fs.writeFileSync(f, await z.generateAsync({ type: 'nodebuffer' })); return f;
}
async function addGiayMoi(p) {
  await p.locator(MODAL + ' button').filter({ hasText: /^s*Tải lên giấy mờis*$/ }).click(); await p.waitForTimeout(1200);
  const up = p.locator('.ant-modal-container', { hasText: 'Thêm giấy mời' });
  await up.locator('input[type=file]').first().setInputFiles(await ensureDocx()); await p.waitForTimeout(1500);
  await up.locator('button').filter({ hasText: /^s*Xác nhậns*$/ }).click(); await p.waitForTimeout(2500);
  return (await p.locator(MODAL).first().innerText()).includes('QA-AUTOTEST-giay-moi');
}
/** Mở form Thêm mới → điền → (chưa bấm nút cuối). Trả về giá trị đọc lại từng ô. */
async function openAndFill(p, o) {
  await p.goto(BASE + '/admin/meetings', { waitUntil: 'networkidle' }); await p.waitForTimeout(2000);
  await p.locator('button').filter({ hasText: /^\s*Thêm mới\s*$/ }).first().click(); await p.waitForTimeout(3000);
  const got = {};
  const skip = (n) => (o.skip || []).includes(n);
  await p.locator(`${MODAL} input[id^="title"]`).fill(o.title);
  if (!skip('loai')) got.loai = await pick(p, 'typeId', FIX.loai);
  if (!skip('phong')) got.phong = await pick(p, 'locationId', o.phong || FIX.phong);
  const st = o.start || tomorrow(9), en = o.end || tomorrow(11);
  got.d = [await setPicker(p, 'from0', skip('startDate') ? '' : fmtD(st)), await setPicker(p, 'from-time0', fmtT(st)), await setPicker(p, 'to0', fmtD(en)), await setPicker(p, 'to-time0', fmtT(en))];
  if (!skip('chair')) got.chair = await pick(p, 'id-meeting-chair', o.chair || FIX.chuTri);
  if (!skip('tk')) got.tk = await pick(p, 'id-meeting-secretary', FIX.thuKy);
  if (o.full) { got.tv = await pick(p, 'id-meeting-participant', FIX.thanhVien); got.ht = await pick(p, 'id-meeting-supporter', FIX.hoTro); }
  if (o.guest) got.guest = await pick(p, 'id-meeting-guest', '');
  if (!skip('giay')) { got.giayMoi = await addGiayMoi(p); if (!got.giayMoi) got.giayMoi = await addGiayMoi(p); }
  // «Gửi Email» mặc định Bật: tắt trừ khi o.emailOn
  // công tắc «Gửi Email» là .ant-switch cuối; mặc định hiện là Tắt (2026-10-12) nhưng khảo sát 06/10 ghi Bật → đưa về đúng trạng thái yêu cầu
  const sw = p.locator(`${MODAL} .ant-switch`).last(); const swOn = (await sw.getAttribute('aria-checked')) === 'true';
  if (!!o.emailOn !== swOn) { await sw.click().catch(() => null); await p.waitForTimeout(600); }
  if (o.emailSubject !== undefined) await p.locator(`${MODAL} #emailSubject`).fill(o.emailSubject).catch(() => null);
  got.emailSwitchOn = (await sw.getAttribute('aria-checked')) === 'true';
  return got;
}
const footerBtn = (p, name) => p.locator(`${MODAL} button`).filter({ hasText: new RegExp(`^\\s*${name}\\s*$`) }).last();
async function clickSave(p, name = 'Lưu') { const w = watch(p); await footerBtn(p, name).click(); const t = await w; await p.waitForTimeout(2000); return t; }
async function searchTitle(p, t) {
  for (let k = 0; k < 3; k++) {
    await p.goto(BASE + '/admin/meetings', { waitUntil: 'networkidle' }); await p.waitForTimeout(1800);
    const i = p.locator('input[type=search]').first(); await i.fill(t); await i.press('Enter'); await p.waitForTimeout(2000);
    if (await p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: t }).count()) return;
  }
}
const rowOf = (p, t) => p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: t });
async function rowStatus(p, t) { const r = rowOf(p, t); const n = await r.count(); return { n, text: n ? (await r.first().innerText()).replace(/\s+/g, ' ') : '' }; }
async function openEdit(p, t) { await searchTitle(p, t); await rowOf(p, t).first().locator('button[aria-label="Sửa"]').click(); await p.waitForTimeout(3500); }

/** Tạo bản nháp bằng UI. Trả {toast, got}. */
async function createDraft(p, o) { let got = await openAndFill(p, o); let toast = await clickSave(p, 'Lưu'); let retried = 0; if (/thất bại/i.test(toast)) { retried = 1; await searchTitle(p, o.title); if (await rowOf(p, o.title).count()) return { toast, got, retried: 'đã tạo dù báo thất bại' }; got = await openAndFill(p, o); toast = await clickSave(p, 'Lưu'); } return { toast, got, retried }; }
async function guiDuyet(p, t) { await openEdit(p, t); return clickSave(p, 'Gửi Duyệt'); }
/** quan_ly công bố (session riêng). */
async function congBo(qs, t) { await openEdit(qs.page, t); return clickSave(qs.page, 'Công bố'); }

/** Dọn theo tiền tố: hủy-yêu-cầu-công-bố nếu cần, xóa bằng API, đọc lại (D-01/D-02). Trả số dòng còn lại. */
async function sweepApi(s, prefix, log = []) {
  for (let k = 0; k < 3; k++) {
    const left = await findLike(s, prefix); if (!left.length) return 0;
    const ids = left.map((m) => m.id);
    let d = await s.api('POST', '/api/meeting-config/deletes', ids); log.push({ step: 'delete', status: d.status, n: ids.length });
    if (d.status >= 400) { for (const id of ids) await s.api('PUT', `/api/meeting-config/${id}/cancel-request-publish`); d = await s.api('POST', '/api/meeting-config/deletes', ids); log.push({ step: 'delete-after-cancel', status: d.status }); }
  }
  return (await findLike(s, prefix)).length;
}
const SELFTEST = () => { const t = [['Chờ duyệt', ST[1] === 'Chờ duyệt'], ['Công bố', ST[4] === 'Công bố']]; return t.filter(([, ok]) => ok).length + '/' + t.length + ' · lọc mẫu ' + L.selfTest(); };
module.exports = { ...L, addGiayMoi, session, findLike, ST, toasts, watch, pad, fmtD, fmtT, tomorrow, pick, setPicker, openAndFill, footerBtn, clickSave, searchTitle, rowOf, rowStatus, openEdit, createDraft, guiDuyet, congBo, sweepApi, MODAL, FIX, SELFTEST };

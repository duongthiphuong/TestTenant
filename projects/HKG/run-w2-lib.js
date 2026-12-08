/** Thư viện chạy wave 2 (Phiên họp) iMeeting — HKG. Phẳng, dùng cho run-w2-*.js. Không ghi mật khẩu. */
const path = require('path'), fs = require('fs');
const L = require('./run-p0-lib.js');
const { BASE, RUN_ID } = L;
// 2026-12-07: Sửa → `/admin/meetings/{id}/config` (shell); `/edit` = 404 trên imeeting.ddns.net.
const MODAL = '.ant-modal.meeting-page-shell-container, .meeting-page-shell-container, .meeting-config-page, .ant-modal-container:visible, [role=dialog]';
const FIX = { loai: 'QA-AUTOTEST U247_KEEP Loại', phong: 'QA-AUTOTEST U247_KEEP Phòng', chuTri: 'QA-AUTOTEST Chủ trì', thuKy: 'QA-AUTOTEST Thư ký', thanhVien: 'QA-AUTOTEST Thành viên', hoTro: 'QA-AUTOTEST Hỗ trợ' };

/** Đăng nhập 1 vai trò, gắn bắt bearer để gọi API (đọc lại / dọn). */
async function session(browser,alias){const s=await require('./w3-lib').login(browser,alias);await s.page.goto(BASE+'/admin/meetings',{waitUntil:'networkidle'});return {ctx:s.ctx,page:s.page,alias,get bearer(){return s.bearer();},api:s.api};}

const ST = { 0: 'Bản nháp', 1: 'Chờ duyệt', 2: 'Đang diễn ra', 3: 'Hoàn thành', 4: 'Công bố', 5: 'Từ chối', 6: 'Đã hủy' };
async function findLike(s, prefix) {
  const r = await s.api('GET', `/odata/Meetings?$filter=startswith(Title,'${prefix.replace(/'/g, "''")}')&$select=Id,Title,Status`);
  return ((r.json && r.json.value) || []).map((m) => ({ id: m.Id || m.id, title: m.Title || m.title, status: m.Status !== undefined ? m.Status : m.status }));
}
const toasts = (p) => p.evaluate(() => [...document.querySelectorAll('.ant-message-notice, .ant-notification-notice')].map((x) => x.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean));
const watch = (p) => p.waitForSelector('.ant-message-notice, .ant-notification-notice', { timeout: 9000 }).then(async () => { const seen = new Set(); for (let i = 0; i < 6; i++) { (await toasts(p)).forEach((x) => seen.add(x)); await p.waitForTimeout(300); } return [...seen].join(' | '); }).catch(() => '');

const pad = (n) => String(n).padStart(2, '0');
const vn = (d) => new Date(d.getTime() + 7 * 3600 * 1000); // quy đổi giờ VN trên máy giờ UTC; máy chạy local → dùng local
// UI iMeeting dùng DD/MM/YYYY (readonly ant-picker) — không dùng dấu gạch
const fmtD = (d) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
const fmtT = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const tomorrow = (h, m = 0) => { const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(h, m, 0, 0); return d; };

async function closeDd(p) { await p.locator(`${MODAL} .ant-modal-title, .meeting-page-shell-container .ant-modal-title, h1, h2`).first().click({ force: true }).catch(() => null); await p.waitForTimeout(400); }
/** Đóng overlay chặn footer (dropdown / modal «Danh sách thành phần tham dự»). */
async function closeOverlays(p) {
  await p.keyboard.press('Escape').catch(() => null);
  await p.waitForTimeout(300);
  await p.keyboard.press('Escape').catch(() => null);
  await p.waitForTimeout(300);
  const wrap = p.locator('.ant-modal-wrap:visible').filter({ hasText: /Danh sách thành phần|Thành phần tham dự/ });
  if (await wrap.count()) {
    const x = wrap.locator('button.ant-modal-close, .ant-modal-close').first();
    if (await x.count()) await x.click({ force: true }).catch(() => null);
    else await p.keyboard.press('Escape').catch(() => null);
    await p.waitForTimeout(500);
  }
}
/** Chọn trong ô select/tree-select theo text.
 *  2026-11-20: gõ cả chuỗi dài (vd «QA-AUTOTEST U247_KEEP Phòng») làm dropdown ant-select lọc ra «Trống»;
 *  mở không gõ hoặc gõ token ngắn (KEEP / tên cuối) thì thấy option. */
async function pick(p, idPrefix, text) {
  let inp = p.locator(`input[id^="${idPrefix}"]`).first();
  // UI mới: Chủ trì/Thư ký nằm trong modal «Chi tiết thành phần» — ô id-meeting-* có thể không có trên form chính.
  if (!(await inp.count())) return false;
  const key = text
    ? (/U247_KEEP/.test(text) ? 'U247_KEEP' : /GATE-TPL/.test(text) ? 'GATE-TPL' : String(text).trim().split(/\s+/).slice(-2).join(' '))
    : '';
  const readSel = async () => p.evaluate((prefix) => {
    const el = document.querySelector(`input[id^="${prefix}"]`);
    const sel = el && el.closest('.ant-select, .ant-tree-select');
    return sel ? sel.innerText.replace(/\s+/g, ' ').trim() : '';
  }, idPrefix);
  const stuck = async () => {
    const s = await readSel();
    if (!text) return !!s && !/chọn|select/i.test(s);
    return s.includes(key) || s.includes(text);
  };
  const dd = p.locator('.ant-select-dropdown:visible, .ant-tree-select-dropdown:visible');
  const tryClick = async (q) => {
    const opt = dd.locator('.ant-select-item-option').filter({ hasText: q }).first();
    if (!(await opt.count())) return false;
    await opt.click();
    await p.waitForTimeout(800);
    return stuck();
  };
  // Mở list đầy đủ (không gõ — gõ chuỗi dài → «Trống»), chọn option
  await inp.click({ force: true });
  await p.waitForTimeout(1200);
  if (await tryClick(text)) return true;
  if (key && await tryClick(key)) return true;
  // Fallback: gõ token ngắn
  for (const t of [...new Set([key, text].filter(Boolean))]) {
    await inp.click({ force: true }).catch(() => null);
    await inp.fill('').catch(() => null);
    await inp.type(t.length > 24 ? key || t.slice(-16) : t, { delay: 20 }).catch(() => null);
    await p.waitForTimeout(1200);
    if (await tryClick(text) || (key && await tryClick(key))) return true;
  }
  await p.keyboard.press('Escape').catch(() => null);
  return stuck();
}
async function setPicker(p, id, val) {
  // id mới: from{guid} / from{guid}-time — input readonly, phải gỡ readonly hoặc gõ qua bàn phím
  const sel = {
    from0: 'input[id^="from"]:not([id$="-time"])',
    'from-time0': 'input[id^="from"][id$="-time"], input[id^="from-time"]',
    to0: 'input[id^="to"]:not([id$="-time"])',
    'to-time0': 'input[id^="to"][id$="-time"], input[id^="to-time"]',
  }[id] || `input[id^="${id}"]`;
  let inp = p.locator(sel).first();
  if (!(await inp.count())) return null;
  await inp.waitFor({ state: 'visible', timeout: 15000 }).catch(() => null);
  await inp.click({ force: true }).catch(() => null);
  await inp.evaluate((el) => el.removeAttribute('readonly')).catch(() => null);
  await inp.fill(val || '', { force: true, timeout: 5000 }).catch(async () => {
    await p.keyboard.press('Control+A').catch(() => null);
    await p.keyboard.type(val || '', { delay: 20 }).catch(() => null);
  });
  await p.keyboard.press('Enter').catch(() => null);
  await p.waitForTimeout(400);
  await p.keyboard.press('Escape').catch(() => null);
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
  const zone = p.locator(MODAL).getByText(/nhấn để chọn tệp|Tải lên giấy mời/);
  if (!(await zone.count())) {
    const adv = p.locator(MODAL).getByText(/Cấu hình nâng cao/).first();
    if (!(await adv.count())) return false;
    await adv.click();
    await p.waitForTimeout(800);
  }
  const named = p.locator(MODAL + ' button').filter({ hasText: /^\s*Tải lên giấy mời\s*$/ });
  if (await named.count()) {
    await named.first().click();
    await p.waitForTimeout(1200);
    const up = p.locator('.ant-modal-container', { hasText: 'Thêm giấy mời' });
    await up.locator('input[type=file]').first().setInputFiles(await ensureDocx());
    await p.waitForTimeout(1500);
    await up.locator('button').filter({ hasText: /^\s*Xác nhận\s*$/ }).click();
    await p.waitForTimeout(2500);
    return (await p.locator(MODAL).first().innerText()).includes('QA-AUTOTEST-giay-moi');
  }
  const file = p.locator(MODAL + ' input[type=file]').first();
  if (!(await file.count())) return false;
  await file.setInputFiles(await ensureDocx());
  await p.waitForTimeout(2000);
  return /Đã thêm 1 giấy mời|QA-AUTOTEST-giay-moi/.test(await p.locator(MODAL).first().innerText());
}
/** Mở form Thêm mới → điền → (chưa bấm nút cuối). Trả về giá trị đọc lại từng ô. */
async function openAndFill(p, o) {
  await p.goto(BASE + '/admin/meetings', { waitUntil: 'networkidle' }); await p.waitForTimeout(2000);
  // UI mới: nút primary «Thêm mới» thường là bản nhìn thấy (tránh .first() trúng bản ẩn).
  const addBtn = p.locator('button.ant-btn-primary').filter({ hasText: /^\s*Thêm mới\s*$/ }).first();
  if (await addBtn.count()) await addBtn.click({ force: true });
  else await p.locator('button').filter({ hasText: /^\s*Thêm mới\s*$/ }).last().click({ force: true });
  await p.waitForURL((u) => /\/admin\/meetings\/new/.test(u.pathname) || /\/admin\/meetings/.test(u.pathname), { timeout: 30000 }).catch(() => null);
  await p.waitForTimeout(3000);
  const got = {};
  const skip = (n) => (o.skip || []).includes(n);
  const titleInp = p.locator('input[placeholder="Nhập tiêu đề phiên họp"], input[id^="title"], input[placeholder*="tiêu đề" i]').first();
  await titleInp.waitFor({ state: 'visible', timeout: 30000 });
  await titleInp.click({ force: true }).catch(() => null);
  await titleInp.fill('').catch(() => null);
  await titleInp.fill(o.title, { force: true, timeout: 15000 }).catch(async () => {
    await titleInp.evaluate((el, v) => { el.focus(); el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }, o.title);
  });
  if (!skip('loai')) {
    // Xóa lựa chọn cũ (nếu SPA giữ typeId) rồi chọn lại — nếu không onChange không kéo thành phần → «Vui lòng chọn chủ trì»
    const typeInp = p.locator('input[id^="typeId"]').first();
    if (await typeInp.count()) {
      await typeInp.click({ force: true }).catch(() => null);
      await p.waitForTimeout(400);
      const clear = p.locator('.ant-select-clear').first();
      if (await clear.count()) await clear.click({ force: true }).catch(() => null);
      await p.keyboard.press('Escape').catch(() => null);
      await p.waitForTimeout(400);
    }
    got.loai = await pick(p, 'typeId', FIX.loai);
  }
  // Loại phiên kéo thành phần mặc định (Chủ trì/Thư ký) — đợi card hiện trước khi đụng ô khác
  if (got.loai) {
    await p.waitForTimeout(1500);
    for (let i = 0; i < 12; i++) {
      const hasChair = await p.evaluate(() => {
        const lab = [...document.querySelectorAll('.attendee-detail-role-label')].find((el) => /^Chủ trì$/.test((el.textContent || '').trim()));
        if (!lab) return false;
        const wrap = lab.parentElement;
        return !!(wrap && wrap.innerText && wrap.innerText.replace(/\s+/g, ' ').trim().length > 15);
      });
      if (hasChair) break;
      await p.waitForTimeout(500);
    }
  }
  if (!skip('phong')) got.phong = await pick(p, 'locationId', o.phong || FIX.phong);
  const st = o.start || tomorrow(9), en = o.end || tomorrow(11);
  got.d = [await setPicker(p, 'from0', skip('startDate') ? '' : fmtD(st)), await setPicker(p, 'from-time0', fmtT(st)), await setPicker(p, 'to0', fmtD(en)), await setPicker(p, 'to-time0', fmtT(en))];
  // UI 2026-11: Chủ trì/Thư ký không còn ô id-meeting-* trên form chính — lấy từ loại phiên / card thành phần.
  if (!skip('chair')) {
    got.chair = await pick(p, 'id-meeting-chair', o.chair || FIX.chuTri);
    if (!got.chair) {
      const has = await p.evaluate(() => {
        const labels = [...document.querySelectorAll('.attendee-detail-role-label')];
        const lab = labels.find((el) => /^Chủ trì$/.test(el.textContent.trim()));
        if (!lab) return false;
        const wrap = lab.closest('.ant-col, .ant-row, .attendee, section, div');
        const t = (wrap && wrap.innerText || '').replace(/\s+/g, ' ');
        return /Chủ trì/.test(t) && !/Chủ trì \*\s*$/.test(t) && t.length > 20;
      });
      got.chair = !!has;
    }
  }
  if (!skip('tk')) got.tk = await pick(p, 'id-meeting-secretary', FIX.thuKy);
  if (o.full) { got.tv = await pick(p, 'id-meeting-participant', FIX.thanhVien); got.ht = await pick(p, 'id-meeting-supporter', FIX.hoTro); }
  got.admin = await pick(p, 'id-meeting-participant', L.acc('admin_A').user);
  if (o.guest) got.guest = await pick(p, 'id-meeting-guest', '');
  // D-58: giấy mời không bắt buộc khi tạo phiên — chỉ upload khi o.withGiay (tránh setInputFiles gãy UI mới)
  if (!skip('giay') && o.withGiay) {
    got.giayMoi = await addGiayMoi(p);
    if (!got.giayMoi) got.giayMoi = await addGiayMoi(p);
  }
  // «Gửi Email» mặc định Bật: tắt trừ khi o.emailOn
  const sw = p.locator(`${MODAL} .ant-switch, .meeting-page-shell-container .ant-switch, .ant-switch`).last();
  if (await sw.count()) {
    const swOn = (await sw.getAttribute('aria-checked')) === 'true';
    if (!!o.emailOn !== swOn) { await sw.click().catch(() => null); await p.waitForTimeout(600); }
    got.emailSwitchOn = (await sw.getAttribute('aria-checked')) === 'true';
  }
  if (o.emailSubject !== undefined) await p.locator(`${MODAL} #emailSubject, #emailSubject`).fill(o.emailSubject).catch(() => null);
  await closeOverlays(p);
  return got;
}
const footerBtn = (p, name) => {
  // Revamp: «Lưu» → «Lưu nháp»; «Gửi Duyệt» → «Gửi duyệt»
  let re = new RegExp(`^\\s*${name}\\s*$`, 'i');
  if (/^Lưu$/i.test(name)) re = /^\s*Lưu(\s*nháp)?\s*$/i;
  if (/^Gửi\s*Duyệt$/i.test(name)) re = /^\s*Gửi\s*duyệt\s*$/i;
  const onPage = p.locator('.meeting-config-footer-actions button').filter({ hasText: re });
  const inModal = p.locator(`${MODAL} button`).filter({ hasText: re });
  return onPage.or(inModal).last();
};
async function clickSave(p, name = 'Lưu') {
  await closeOverlays(p);
  const w = watch(p);
  const btn = footerBtn(p, name);
  await btn.click({ force: true }).catch(async () => { await btn.click({ trial: false }); });
  const t = await w; await p.waitForTimeout(2000); return t;
}
async function searchTitle(p, t) {
  for (let k = 0; k < 3; k++) {
    await p.goto(BASE + '/admin/meetings', { waitUntil: 'networkidle' }); await p.waitForTimeout(1800);
    const i = p.locator('input[type=search], input[placeholder*="Tìm"], input[placeholder*="tìm"]').first();
    if (!(await i.count())) {
      // fallback OData-backed: không có ô search trên UI
      return;
    }
    await i.click({ force: true }).catch(() => null);
    await i.fill(t, { force: true, timeout: 8000 }).catch(async () => {
      await i.evaluate((el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); }, t);
    });
    await i.press('Enter').catch(() => null); await p.waitForTimeout(2000);
    if (await p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: t }).count()) return;
  }
}
const rowOf = (p, t) => p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: t });
async function rowStatus(p, t) { const r = rowOf(p, t); const n = await r.count(); return { n, text: n ? (await r.first().innerText()).replace(/\s+/g, ' ') : '' }; }
async function openEdit(p, t) {
  await searchTitle(p, t);
  const row = rowOf(p, t).first();
  const edit = row.locator('button[aria-label="Sửa"], button[aria-label="Edit"], button[title="Sửa"], button[title="Edit"]').first();
  await edit.waitFor({ state: 'visible', timeout: 15000 });
  await edit.click({ force: true });
  // Live: Sửa → `/config`. Nếu app vẫn đẩy `/edit` (404) thì deep-link lại `/config`.
  await p.waitForURL((u) => /\/admin\/meetings\/[^/]+/.test(u.pathname), { timeout: 30000 }).catch(() => null);
  const path = (() => { try { return new URL(p.url()).pathname; } catch { return ''; } })();
  const m = path.match(/\/admin\/meetings\/([^/]+)/);
  if (m && !/\/(config|new)$/.test(path)) {
    await p.goto(BASE + `/admin/meetings/${m[1]}/config`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
  }
  await p.waitForURL((u) => /\/admin\/meetings\/[^/]+\/config/.test(u.pathname), { timeout: 20000 }).catch(() => null);
  await p.locator(MODAL).first().waitFor({ state: 'visible', timeout: 20000 }).catch(() => null);
  await p.waitForTimeout(1500);
}

/** Tạo bản nháp bằng UI. Trả {toast, got}. */
async function createDraft(p, o) {
  let got = await openAndFill(p, o);
  let toast = await clickSave(p, 'Lưu');
  let retried = 0;
  const bad = /thất bại|không được để trống|Vui lòng chọn chủ trì|Vui lòng chọn/i;
  if (bad.test(toast)) {
    retried = 1;
    await searchTitle(p, o.title);
    if (await rowOf(p, o.title).count()) return { toast, got, retried: 'đã tạo dù báo lỗi' };
    got = await openAndFill(p, o);
    toast = await clickSave(p, 'Lưu');
  }
  return { toast, got, retried };
}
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
module.exports = { ...L, addGiayMoi, session, findLike, ST, toasts, watch, pad, fmtD, fmtT, tomorrow, pick, setPicker, openAndFill, footerBtn, clickSave, closeOverlays, searchTitle, rowOf, rowStatus, openEdit, createDraft, guiDuyet, congBo, sweepApi, MODAL, FIX, SELFTEST };

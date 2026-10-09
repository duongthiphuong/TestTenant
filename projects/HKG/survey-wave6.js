/**
 * Khảo sát UI wave 6 (Giấy mời & Email · Sơ đồ chỗ ngồi · Kết luận · Thư viện tài liệu) trên hệ iMeeting — trước khi dựng
 * blueprint wave 6. Chế độ dò: KHÔNG chấm PASS/FAIL, chỉ ghi nhãn, nút, câu thông báo, `accept` ô chọn file, API ghi.
 *  L — admin_A: `/admin/document-library` → tab/cây thư mục → Thư mục mới `QA-AUTOTEST W6KS <RUN> TM` → tải 1 PDF nhỏ
 *      → nút trên dòng (mở Chia sẻ / Đưa vào thư viện chung / menu … rồi đóng, không xác nhận).
 *  G — dựng phiên `QA-AUTOTEST W6KS <RUN>` (Công bố thẳng qua API — D-25, bắt đầu sau ~6 phút) → admin_A form Sửa:
 *      Giấy mời (Tạo mới giấy mời · Tải lên giấy mời + 1 docx) · Cấu hình gửi Email (Chọn mẫu email) · tab Sơ đồ chỗ ngồi
 *      (Sắp xếp chỗ ngồi · Chọn sơ đồ phòng họp — KHÔNG Lưu ở popup Quản lý phòng họp vì phòng là dữ liệu dùng chung) → Lưu
 *      phiên → mở lại đọc danh sách giấy mời.
 *  R — thanh_vien Xác nhận khi phiên còn Công bố; chu_tri Xác nhận → Tham gia → chờ qua giờ bắt đầu → Bắt đầu phiên họp →
 *      panel Điều hành › Kết luận (Lọc · Tạo kết luận 1 dòng · Tạo văn bản kết luận mở rồi Hủy) · Thành phần › Sơ đồ chỗ ngồi.
 *      thanh_vien vào phòng (&join=1) đọc Kết luận và Sơ đồ chỗ ngồi.
 *  Cuối: hủy + xóa phiên qua API, xóa thư mục / tệp W6KS ở Thư viện, đọc lại (D-01/D-02). Log chỉ alias (D-04).
 * Dữ liệu tải lên là dữ liệu thăm dò tự sinh (K-02).
 *
 * --lan2 (lấp chỗ lượt 1 chưa thấy): L2 — vào Thư viện cá nhân, Thư mục mới, tải 1 PDF, chọn tệp rồi mở từng nút thanh
 *      công cụ / menu chuột phải (đóng, không xác nhận) · E2 — bật Gửi Email trong form Sửa, Chọn mẫu email, xem trước,
 *      đóng form KHÔNG Lưu (không gửi mail thật) · K2 — chu_tri: kết luận rỗng → 1 kết luận → nút sửa / xóa → xóa ngay ·
 *      Tạo văn bản kết luận mở rồi đóng · Sơ đồ chỗ ngồi trong phòng. Không chờ «Bắt đầu phiên họp» (L-02).
 *
 *   node projects/HKG/survey-wave6.js [--lan2]
 */
const path = require('path');
const fs = require('fs');
let chromium;
try {
  ({ chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright')));
} catch (_) {
  ({ chromium } = require('playwright'));
}
const JSZip = require(path.join(__dirname, '..', '..', 'node_modules', 'jszip'));

const BASE = 'https://hopkhonggiay.ddns.net';
const LAN2 = process.argv.includes('--lan2');
const RUN_ID = new Date(Date.now() + 7 * 3600e3).toISOString().replace(/[-:T]/g, '').slice(0, 12);
const TAG = `W6KS ${RUN_ID}`;
const TITLE = `QA-AUTOTEST ${TAG}`;
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `survey-wave6${LAN2 ? 'b' : ''}-${STAMP}`);
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });

const ACC_FILE = path.join(__dirname, 'account.md');
if (!fs.existsSync(ACC_FILE)) { console.error('Thiếu projects/HKG/account.md — dừng (run-tc Phase 0).'); process.exit(2); }
const ACC = fs.readFileSync(ACC_FILE, 'utf8').split('\n');
const loadAlias = (a) => {
  const line = ACC.find((l) => l.includes('`' + a + '`'));
  if (!line) throw new Error('account.md thiếu alias ' + a);
  const c = line.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: c[1].replace(/`/g, ''), pass: c[2].replace(/`/g, '') };
};
const isoNoZ = (d) => d.toISOString().slice(0, 19);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const PDF = Buffer.from('%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n');
async function makeDocx(text) {
  const z = new JSZip();
  z.file('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
  z.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
  z.file('word/document.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>${text}</w:t></w:r></w:p></w:body></w:document>`);
  return z.generateAsync({ type: 'nodebuffer' });
}

async function shot(page, name) {
  const p = path.join(OUT, 'shots', `${name.replace(/[^\w-]+/g, '_')}.png`);
  await page.screenshot({ path: p, fullPage: true }).catch(() => null);
  return path.relative(__dirname, p).replace(/\\/g, '/');
}

function snap(page) {
  return page.evaluate(() => {
    const vis = (e) => e.offsetParent !== null || e.getClientRects().length > 0;
    const txt = (e) => (e.innerText || e.getAttribute('aria-label') || e.title || '').replace(/\s+/g, ' ').trim();
    const u = (a) => [...new Set(a.filter(Boolean))];
    const modal = [...document.querySelectorAll('.ant-modal-container,.ant-modal-content,.ant-drawer-content,.ant-popover-inner,.ant-popconfirm,.e-dialog.e-popup-open')].filter(vis).pop();
    const root = modal || document;
    return {
      url: location.pathname + location.search,
      headings: u([...document.querySelectorAll('h1,h2,h3,h4,h5,.ant-drawer-title,.ant-modal-title,.ant-card-head-title')].filter(vis).map(txt)).slice(0, 15),
      tabs: u([...document.querySelectorAll('.ant-tabs-tab')].filter(vis).map((t) => txt(t) + (t.classList.contains('ant-tabs-tab-active') ? ' *' : ''))),
      buttons: u([...root.querySelectorAll('button,a.btn,[role=button],[role=menuitem],[role=tab]')].filter(vis).map(txt))
        .filter((b) => b.length < 70 && !/^(Đăng xuất|Đóng menu|Previous|Next|Today|Day|Week|Month|Year|Agenda)$/.test(b)).slice(0, 90),
      iconButtons: u([...root.querySelectorAll('button')].filter(vis).filter((b) => !b.innerText.trim()).map((b) => b.getAttribute('aria-label') || b.title || (b.querySelector('[class*=anticon]') || {}).className || '')).slice(0, 40),
      inputs: [...root.querySelectorAll('input,textarea,[contenteditable=true]')].filter((e) => vis(e) || e.type === 'file').map((e) => ({ tag: e.tagName.toLowerCase(), type: e.type || '', id: e.id || '', ph: e.placeholder || e.getAttribute('aria-placeholder') || '', val: (e.type === 'checkbox' || e.type === 'radio') ? (e.checked ? 'checked' : '') : (e.value || '').slice(0, 60), accept: e.getAttribute('accept'), multiple: !!e.multiple, maxlength: e.getAttribute('maxlength'), dis: !!e.disabled })).slice(0, 50),
      radios: u([...root.querySelectorAll('.ant-radio-wrapper,.ant-checkbox-wrapper,.ant-segmented-item')].filter(vis).map((r) => txt(r) + (r.className.includes('checked') ? ' ✓' : ''))).slice(0, 40),
      selects: [...root.querySelectorAll('.ant-select')].filter(vis).map((s) => ({ txt: txt(s).slice(0, 80), dis: s.classList.contains('ant-select-disabled'), multi: s.classList.contains('ant-select-multiple') })).slice(0, 20),
      switches: [...root.querySelectorAll('.ant-switch')].filter(vis).map((s) => {
        const fi = s.closest('.ant-form-item, .ant-row, div');
        return { on: s.classList.contains('ant-switch-checked'), dis: s.classList.contains('ant-switch-disabled'), near: fi ? fi.innerText.replace(/\s+/g, ' ').trim().slice(0, 80) : null };
      }),
      formItems: [...root.querySelectorAll('.ant-form-item')].filter(vis).map((fi) => {
        const lab = fi.querySelector('.ant-form-item-label label');
        return lab ? (lab.classList.contains('ant-form-item-required') ? '* ' : '') + lab.innerText.trim() : null;
      }).filter(Boolean).slice(0, 40),
      tree: u([...document.querySelectorAll('.ant-tree-title, .ant-tree-node-content-wrapper')].filter(vis).map(txt)).slice(0, 30),
      tableHead: u([...document.querySelectorAll('.ant-table-thead th')].filter(vis).map(txt)),
      rows: [...document.querySelectorAll('.ant-table-tbody tr.ant-table-row')].filter(vis).slice(0, 6).map((r) => txt(r).slice(0, 200)),
      empty: u([...document.querySelectorAll('.ant-empty-description,.ant-table-placeholder')].filter(vis).map(txt)),
      toasts: u([...document.querySelectorAll('.ant-message-notice,.ant-notification-notice,[role=alert],.ant-form-item-explain-error,.e-toast,.e-upload-file-list .e-file-status,.e-dlg-content .e-error')].filter(vis).map(txt)),
      menu: u([...document.querySelectorAll('.ant-dropdown:not(.ant-dropdown-hidden) .ant-dropdown-menu-item, .e-contextmenu-wrapper li.e-menu-item, .ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item')].filter(vis).map(txt)),
      sfToolbar: u([...document.querySelectorAll('.e-filemanager .e-toolbar-item:not(.e-hidden)')].filter(vis).map(txt)),
      sfRows: [...document.querySelectorAll('.e-filemanager .e-row')].filter(vis).slice(0, 8).map((r) => txt(r).slice(0, 140)),
      sfTree: u([...document.querySelectorAll('.e-filemanager .e-treeview .e-list-text')].filter(vis).map(txt)),
      sfAddress: u([...document.querySelectorAll('.e-filemanager .e-address-list-item')].filter(vis).map(txt)),
      modal: modal ? modal.innerText.replace(/\s+/g, ' ').slice(0, 1500) : null,
      text: document.body.innerText.replace(/\s+/g, ' ').slice(0, 2000),
    };
  });
}

async function login(browser, alias) {
  const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  const page = await ctx.newPage();
  const a = loadAlias(alias);
  await page.goto(BASE + '/auth/login', { waitUntil: 'networkidle', timeout: 60000 });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', a.user);
  await page.fill('input[type=password]', a.pass);
  await page.locator('button[type=submit]').click();
  await page.waitForTimeout(7000);
  return { ctx, page };
}

const visibleLast = async (loc) => {
  for (let i = (await loc.count()) - 1; i >= 0; i--) if (await loc.nth(i).isVisible().catch(() => false)) return loc.nth(i);
  return null;
};
const btn = async (page, re, scope = page) => {
  const b = await visibleLast(scope.locator('button').filter({ hasText: re }));
  if (!b) return false;
  await b.click().catch(() => null);
  return true;
};
const clickText = async (page, re, sel = 'button, a, [role=button], [role=menuitem], [role=tab], li, .ant-menu-item, span') => {
  const b = await visibleLast(page.locator(sel).filter({ hasText: re }));
  if (!b) return false;
  await b.click().catch(() => null);
  return true;
};
const dlgBtn = async (page, re) => {
  for (const sc of ['.ant-modal-confirm', '.ant-popconfirm', '.ant-popover', '.e-dialog.e-popup-open', '[role=dialog]', '.ant-drawer-content']) {
    const box = await visibleLast(page.locator(sc).filter({ has: page.locator('button').filter({ hasText: re }) }));
    if (box) { await box.locator('button').filter({ hasText: re }).last().click().catch(() => null); return sc; }
  }
  return null;
};
const modalBy = (page, re, notRe = /Cập nhật phiên họp|Danh sách phiên họp/) => visibleLast(page.locator('.ant-modal-container, .ant-modal-content, .ant-drawer-content, .ant-drawer-content-wrapper').filter({ hasText: re }).filter({ hasNotText: notRe }));
const modalText = async (m) => (m ? (await m.innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 1500) : null);
const closeModal = async (page, m) => {
  if (!m) return false;
  if (!(await btn(page, /^(Hủy|Huỷ|Đóng)$/, m))) await m.locator('.ant-modal-close, .ant-drawer-close').first().click().catch(() => page.keyboard.press('Escape'));
  await page.waitForTimeout(1200);
  await dlgBtn(page, /^(Đồng ý|Xác nhận|OK|Có)$/);
  await page.waitForTimeout(800);
  return true;
};
const rowOf = (page, text) => page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: text });
const rowButtons = (row) => row.locator('button, a, [role=button], .anticon').evaluateAll((els) => [...new Set(els.map((b) => b.getAttribute('aria-label') || b.title || (b.innerText || '').trim() || (b.querySelector && (b.querySelector('[class*=anticon]') || {}).className) || b.className || ''))].slice(0, 20));
const tagToolbar = (page) => page.evaluate(() => {
  const bs = [...document.querySelectorAll('button')].filter((b) => { const r = b.getBoundingClientRect(); return r.top > 820 && r.width > 0 && !(b.innerText || '').trim(); });
  bs.forEach((b, i) => b.setAttribute('data-qa-tool', String(i)));
  return bs.map((b) => (b.querySelector('[aria-label]') || { getAttribute: () => null }).getAttribute('aria-label'));
});
const fileInputs = (page) => page.locator('input[type=file]').evaluateAll((els) => els.map((e) => ({ accept: e.getAttribute('accept'), multiple: e.multiple })));
const sfGo = async (page, name) => {
  const n = () => page.locator('.e-filemanager .e-treeview .e-list-text').filter({ hasText: new RegExp('^\\s*' + name + '\\s*$') });
  if (!(await n().count())) { await page.locator('.e-filemanager .e-treeview .e-icon-expandable').first().click().catch(() => null); await page.waitForTimeout(1500); }
  if (!(await n().count())) return false;
  await n().first().click().catch(() => null);
  await page.waitForTimeout(2500);
  return true;
};
const sfRow = (page, text) => page.locator('.e-filemanager .e-row').filter({ hasText: text });
const sfTool = (page, re) => clickText(page, re, '.e-filemanager .e-toolbar-item:not(.e-hidden)');
const sfDlg = (page) => visibleLast(page.locator('.e-dialog.e-popup-open'));
const sfClose = async (page) => {
  await page.keyboard.press('Escape').catch(() => null);
  await page.waitForTimeout(500);
  for (const sel of ['.e-dialog.e-popup-open .e-dlg-closeicon-btn', '.ant-modal-wrap:not([style*="none"]) .ant-modal-close', '.ant-drawer-open .ant-drawer-close']) {
    const b = await visibleLast(page.locator(sel));
    if (b) { await b.click().catch(() => null); await page.waitForTimeout(600); }
  }
};

(async () => {
  const browser = await chromium.launch({ headless: true });
  const report = { fingerprint: { url: BASE, time: new Date().toISOString(), tag: TAG, runId: RUN_ID, bundle: null }, steps: [], writes: [], notes: {}, errors: [] };
  const N = report.notes;
  const log = async (who, step, page, extra = {}) => {
    const s = await snap(page).catch((e) => ({ err: String(e).slice(0, 200) }));
    report.steps.push({ who, step, ...extra, ...s, text: (s.text || '').slice(0, 900), shot: await shot(page, `${report.steps.length + 1}-${who}-${step}`) });
    console.log('·', who, step, JSON.stringify(extra).slice(0, 140));
    return s;
  };
  const section = async (name, fn) => {
    try { await fn(); } catch (e) { report.errors.push({ section: name, err: String(e && e.message || e).slice(0, 300) }); console.log('! lỗi đoạn', name, String(e).slice(0, 200)); }
  };
  const watchWrites = (page, who) => page.on('response', async (r) => {
    const m = r.request().method();
    if (m === 'GET' || !/\/api\/|\/odata\//.test(r.url())) return;
    const w = { who, method: m, path: new URL(r.url()).pathname, status: r.status() };
    if (r.status() >= 400) w.err = (await r.text().catch(() => '')).slice(0, 300).replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+/g, '<email>');
    report.writes.push(w);
  });

  const adm = await login(browser, 'admin_A');
  report.fingerprint.bundle = await adm.page.evaluate(() => [...document.scripts].map((s) => s.src).filter((s) => /assets\/app-/.test(s))[0] || null).catch(() => null);
  let bearer = null;
  adm.page.on('request', (r) => { const h = r.headers()['authorization']; if (h && r.url().includes('/api/')) bearer = h; });
  watchWrites(adm.page, 'admin_A');
  await adm.page.goto(BASE + '/admin/meetings', { waitUntil: 'networkidle' });
  await adm.page.waitForTimeout(3000);
  const api = (method, url, body) => adm.page.evaluate(async ({ method, url, body, bearer }) => {
    const r = await fetch(url, { method, headers: { Authorization: bearer, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (_) {}
    return { status: r.status, json: j, text: j ? null : t.slice(0, 300) };
  }, { method, url, body, bearer });

  const FOLDER = `QA-AUTOTEST ${TAG} TM`;
  const LIBFILE = { name: `QA-AUTOTEST ${TAG} TV.pdf`, mimeType: 'application/pdf', buffer: PDF };
  const DOCX = { name: `QA-AUTOTEST ${TAG} GM.docx`, mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', buffer: await makeDocx('QA-AUTOTEST giấy mời ' + TAG) };
  let MEETING_ID = null;
  let from = null;
  let tv = null;
  let ct = null;

  try {
    // ───── L2 · Thư viện tài liệu, Syncfusion FileManager (admin_A) ─────
    if (LAN2) await section('L2', async () => {
      const page = adm.page;
      await page.goto(BASE + '/admin/document-library', { waitUntil: 'networkidle' });
      await page.waitForTimeout(4000);
      N.l2GoCaNhan = await sfGo(page, 'Thư viện cá nhân');
      await log('admin_A', 'l2-ca-nhan', page, { fileInputs: await fileInputs(page) });
      if (await sfTool(page, /Thư mục mới/)) {
        await page.waitForTimeout(1500);
        await log('admin_A', 'l2-thu-muc-moi', page);
        let d = await sfDlg(page);
        if (d) {
          await d.locator('.e-footer-content button').first().click().catch(() => null);
          await page.waitForTimeout(1200);
          await log('admin_A', 'l2-thu-muc-trong', page);
          d = await sfDlg(page);
          if (d) {
            await d.locator('input').first().fill(FOLDER).catch((e) => (N.l2FolderErr = String(e).slice(0, 120)));
            await d.locator('.e-footer-content button').first().click().catch(() => null);
            await page.waitForTimeout(2500);
            await log('admin_A', 'l2-thu-muc-sau-tao', page);
            await sfClose(page);
          }
        }
      }
      const fi = page.locator('.e-filemanager input[type=file]');
      N.l2FileInputs = await fileInputs(page);
      if (await fi.count()) {
        await fi.first().setInputFiles({ name: `QA-AUTOTEST ${TAG} sai.exe`, mimeType: 'application/octet-stream', buffer: Buffer.from('MZ') }).catch((e) => (N.l2ExeErr = String(e).slice(0, 120)));
        await page.waitForTimeout(3000);
        await log('admin_A', 'l2-tai-exe', page, { dlg: await modalText(await sfDlg(page)) });
        await sfClose(page);
        await fi.first().setInputFiles(LIBFILE).catch((e) => (N.l2UpErr = String(e).slice(0, 120)));
        await page.waitForTimeout(5000);
        await log('admin_A', 'l2-tai-pdf', page, { dlg: await modalText(await sfDlg(page)) });
        await sfClose(page);
        await sfTool(page, /Làm mới/);
        await page.waitForTimeout(2500);
        await log('admin_A', 'l2-sau-lam-moi', page);
      }
      const pick = async () => { const r = sfRow(page, 'TV.pdf').first(); if (!(await r.count())) return false; await r.click().catch(() => null); await page.waitForTimeout(1000); return true; };
      N.l2FileRow = await pick();
      if (N.l2FileRow) {
        await log('admin_A', 'l2-chon-tep', page);
        await sfRow(page, 'TV.pdf').first().click({ button: 'right' }).catch(() => null);
        await page.waitForTimeout(1200);
        await log('admin_A', 'l2-chuot-phai-tep', page);
        await page.keyboard.press('Escape').catch(() => null);
        for (const k of ['Đổi tên', 'Chia sẻ tài liệu', 'Chi tiết', 'Đưa vào thư viện chung', 'Duyệt', 'Hủy duyệt']) {
          await pick();
          if (!(await sfTool(page, new RegExp('^\\s*' + k + '\\s*$')))) { N['l2Thieu_' + k] = true; continue; }
          await page.waitForTimeout(2200);
          await log('admin_A', 'l2-' + k.replace(/\s+/g, '-'), page, { dlg: await modalText(await sfDlg(page)) });
          await sfClose(page);
        }
      }
      const fo = sfRow(page, 'TM').first();
      if (await fo.count()) {
        await fo.click({ button: 'right' }).catch(() => null);
        await page.waitForTimeout(1200);
        await log('admin_A', 'l2-chuot-phai-thu-muc', page);
        await page.keyboard.press('Escape').catch(() => null);
        await fo.dblclick().catch(() => null);
        await page.waitForTimeout(2500);
        await log('admin_A', 'l2-trong-thu-muc', page);
        await sfGo(page, 'Thư viện cá nhân');
      }
      const s = page.locator('.e-filemanager input[placeholder*="Tìm"]').first();
      if (await s.count()) {
        for (const q of ['W6KS', 'zzzkhongco']) { await s.fill(q); await s.press('Enter'); await page.waitForTimeout(2500); await log('admin_A', 'l2-tim-' + q, page); }
        await s.fill(''); await s.press('Enter'); await page.waitForTimeout(1500);
      }
      await sfGo(page, 'Thư viện dùng chung');
      await log('admin_A', 'l2-dung-chung', page);
    });

    // ───── L · Thư viện tài liệu (admin_A) ─────
    if (!LAN2) await section('L', async () => {
      const page = adm.page;
      await page.goto(BASE + '/admin/document-library', { waitUntil: 'networkidle' });
      await page.waitForTimeout(4000);
      await log('admin_A', 'tv-mo', page, { fileInputs: await fileInputs(page) });
      for (const t of ['Thư viện dùng chung', 'Thư viện cá nhân']) {
        if (await clickText(page, new RegExp('^\\s*' + t + '\\s*$'), '.ant-tabs-tab, [role=tab], .ant-tree-title, .ant-menu-item, span, div')) {
          await page.waitForTimeout(2500);
          await log('admin_A', 'tv-' + (t.includes('chung') ? 'chung' : 'ca-nhan'), page, { fileInputs: await fileInputs(page) });
        }
      }
      if (await btn(page, /Thư mục mới|Tạo thư mục|Thêm thư mục/)) {
        await page.waitForTimeout(1500);
        await log('admin_A', 'tv-thu-muc-moi-form', page);
        const m = await modalBy(page, /thư mục/i);
        if (m) {
          await btn(page, /^(Lưu|Đồng ý|Tạo|Xác nhận|OK)$/, m);
          await page.waitForTimeout(1500);
          await log('admin_A', 'tv-thu-muc-luu-trong', page);
          const inp = m.locator('input[type=text], input:not([type])').first();
          await inp.fill(FOLDER).catch((e) => (N.folderErr = String(e).slice(0, 120)));
          await btn(page, /^(Lưu|Đồng ý|Tạo|Xác nhận|OK)$/, m);
          await page.waitForTimeout(2500);
          await log('admin_A', 'tv-thu-muc-sau-luu', page);
          await closeModal(page, await modalBy(page, /thư mục/i));
        }
      }
      N.libFileInputsBefore = await fileInputs(page);
      if (!N.libFileInputsBefore.length) { if (await btn(page, /Tải lên|Tải tài liệu|Upload/)) { await page.waitForTimeout(1800); await log('admin_A', 'tv-mo-tai-len', page, { fileInputs: await fileInputs(page) }); } }
      const fi = page.locator('input[type=file]');
      if (await fi.count()) {
        await fi.last().setInputFiles(LIBFILE).catch((e) => (N.libUploadErr = String(e).slice(0, 160)));
        await page.waitForTimeout(3500);
        await log('admin_A', 'tv-sau-chon-file', page);
        const ok = await dlgBtn(page, /^(Xác nhận|Đồng ý|Tải lên|Lưu|OK)$/);
        N.libUploadConfirm = ok;
        await page.waitForTimeout(3000);
        await log('admin_A', 'tv-sau-tai-len', page);
      }
      const r = rowOf(page, TAG).first();
      N.libRows = await page.locator('.ant-table-tbody tr.ant-table-row').evaluateAll((rs) => rs.filter((x) => x.innerText.includes('W6KS')).map((x) => x.innerText.replace(/\s+/g, ' ').slice(0, 160))).catch(() => null);
      if (await r.count()) {
        N.libRowButtons = await rowButtons(r);
        await r.click({ button: 'right' }).catch(() => null);
        await page.waitForTimeout(1200);
        await log('admin_A', 'tv-chuot-phai', page);
        await page.keyboard.press('Escape').catch(() => null);
        const more = r.locator('[class*=ellipsis], [class*=more], button[aria-label*="Thêm"]').last();
        if (await more.count()) { await more.click().catch(() => null); await page.waitForTimeout(1200); await log('admin_A', 'tv-menu-them', page); await page.keyboard.press('Escape').catch(() => null); }
        for (const k of ['Chia sẻ', 'Đưa vào thư viện chung', 'Sửa', 'Đổi tên', 'Di chuyển', 'Tải xuống', 'Xem']) {
          const b = r.locator(`button[aria-label*="${k}"], button[title*="${k}"], a[title*="${k}"]`).first();
          const hit = (await b.count()) ? await b.click().then(() => true).catch(() => false) : await btn(page, new RegExp('^\\s*' + k + '\\s*$'), r);
          if (!hit) continue;
          await page.waitForTimeout(2200);
          await log('admin_A', 'tv-dong-' + k.replace(/\s+/g, '-'), page);
          const m = await modalBy(page, /./);
          if (m) await closeModal(page, m); else await page.keyboard.press('Escape').catch(() => null);
          await page.waitForTimeout(800);
        }
        await r.click().catch(() => null);
        await page.waitForTimeout(800);
        await log('admin_A', 'tv-chon-dong', page);
      }
      N.libToolbar = await page.locator('button').evaluateAll((bs) => bs.filter((b) => b.getClientRects().length).map((b) => b.innerText.trim() || b.getAttribute('aria-label') || '').filter(Boolean)).catch(() => null);
    });

    // ───── G · dựng phiên + form Sửa (admin_A) ─────
    const ids = {};
    for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) ids[a] = ((await api('GET', '/api/identity/users/by-username/' + encodeURIComponent(loadAlias(a).user))).json || {}).id;
    const demo = await api('GET', `/odata/Meetings?$filter=startswith(Title,'QA-AUTOTEST-FIX-QC')&$select=Id,Title`);
    const dc = await api('GET', '/api/meeting-config/' + (demo.json.value[0].Id || demo.json.value[0].id));
    const demoCfg = dc.json.meetingInformation;
    N.roomOfDemo = demoCfg.locationId ? 'có' : 'không';
    from = new Date(Date.now() + (LAN2 ? 4 : 6) * 60e3);
    const to = new Date(from.getTime() + 90 * 60e3);
    const c = await api('POST', '/api/meeting-config/create-and-approve-publish', {
      MeetingInformation: { Title: TITLE, TypeId: demoCfg.typeId, From: isoNoZ(from), To: isoNoZ(to), LocationId: demoCfg.locationId, Status: 0, RemindTime: 15, PrepareDocumentStatus: 1,
        NotificationSetting: { EnableSendEmail: false, EnableSendSMS: false, EnableAutoComposeContent: false, EnableSendToAll: false, EmailSubject: null, EmailContent: null } },
      NewMeetingContents: [{ MeetingContentInformation: { Title: `QA-AUTOTEST ND1 ${TAG}`, From: isoNoZ(from), To: isoNoZ(new Date(from.getTime() + 30 * 60e3)), ProgramContent: '<p>QA-AUTOTEST</p>', IsSendNotification: false, Order: 0, Status: 0 }, NewMeetingAttendees: [], Order: 0 }],
      NewMeetingAttendees: [['chu_tri', 4], ['thu_ky', 5], ['thanh_vien', 1], ['ho_tro', 9]].map(([a, t]) => ({ ParticipantType: t, ParticipantId: ids[a] })),
      UpdateType: 0,
    });
    const found = await api('GET', `/odata/Meetings?$filter=Title eq '${TITLE}'&$select=Id,Status`);
    MEETING_ID = found.json && found.json.value && found.json.value[0] && (found.json.value[0].Id || found.json.value[0].id);
    report.create = { status: c.status, found: !!MEETING_ID };
    if (!MEETING_ID) throw new Error('Không dựng được phiên khảo sát: ' + JSON.stringify(report.create));
    const status = async () => ((await api('GET', '/api/meeting-config/' + MEETING_ID)).json || {}).meetingInformation?.status;
    const cfgTop = (o) => (o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Array.isArray(v) ? '[' + v.length + ']' : v && typeof v === 'object' ? Object.keys(v).slice(0, 25).join(',') : typeof v])) : typeof o);
    report.cfgShape0 = cfgTop((await api('GET', '/api/meeting-config/' + MEETING_ID)).json);

    const openEdit = async (page) => {
      await page.goto(BASE + '/admin/meetings', { waitUntil: 'networkidle' });
      await page.waitForTimeout(3000);
      const s = page.locator('input[type=search], input[placeholder*="Tìm" i]').first();
      if (await s.count()) { await s.fill(TAG); await s.press('Enter'); await page.waitForTimeout(3000); }
      const ed = rowOf(page, TITLE).first().locator('button[aria-label="Sửa"]');
      if (await ed.count()) { await ed.first().click().catch(() => null); await page.waitForTimeout(4500); return true; }
      return false;
    };
    const editDlg = (page) => visibleLast(page.locator('[role=dialog].ant-modal, .ant-drawer-content').filter({ hasText: 'Cập nhật phiên họp' }));

    if (LAN2) await section('E2', async () => {
      const page = adm.page;
      N.e2Edit = await openEdit(page);
      const em = page.getByText(/Cấu hình gửi Email/).first();
      await em.scrollIntoViewIfNeeded().catch(() => null);
      await page.waitForTimeout(800);
      N.e2Switch = await page.evaluate(() => {
        const sw = [...document.querySelectorAll('.ant-switch')].filter((s) => s.getClientRects().length);
        const hit = sw.find((s) => { const c = s.closest('.ant-form-item, .ant-row') || s.parentElement; return /Gửi Email/i.test(c.innerText) && !/SMS/i.test(c.innerText); });
        if (!hit) return null;
        hit.setAttribute('data-qa-email', '1');
        return hit.classList.contains('ant-switch-checked');
      });
      if (N.e2Switch === false) {
        await page.locator('[data-qa-email="1"]').click().catch(() => null);
        await page.waitForTimeout(1500);
        await log('admin_A', 'e2-bat-email', page);
        N.e2EmailBlock = await page.evaluate(() => {
          const lab = [...document.querySelectorAll('span, div, label, h4, h5')].find((e) => /^\s*Cấu hình gửi Email\s*$/.test(e.innerText || ''));
          const box = lab ? (lab.closest('.ant-card, .ant-collapse-item') || lab.parentElement.parentElement) : null;
          return box ? box.innerText.replace(/\s+/g, ' ').slice(0, 900) : null;
        });
        N.e2EditorTools = await page.evaluate(() => [...document.querySelectorAll('.ql-toolbar button, .ql-toolbar .ql-picker-label, .tox-tbtn, .e-rte-toolbar .e-toolbar-item, [class*=toolbar] button')].filter((b) => b.getClientRects().length).map((b) => b.getAttribute('aria-label') || b.title || b.className).slice(0, 80));
        if (await btn(page, /Chọn mẫu email/)) {
          await page.waitForTimeout(2500);
          const m = await modalBy(page, /mẫu email/i);
          await log('admin_A', 'e2-chon-mau', page, { modal2: await modalText(m) });
          const sInp = m ? m.locator('input[type=search], input[placeholder*="Tìm" i]').first() : null;
          if (sInp && (await sInp.count())) {
            await sInp.fill('zzzkhongco'); await sInp.press('Enter'); await page.waitForTimeout(1800);
            await log('admin_A', 'e2-tim-khong-co', page, { modal2: await modalText(await modalBy(page, /mẫu email/i)) });
            await sInp.fill(''); await sInp.press('Enter'); await page.waitForTimeout(1500);
          }
          const m1 = await modalBy(page, /mẫu email/i);
          N.e2TplButtons = m1 ? await m1.locator('button, [role=button], .anticon').evaluateAll((bs) => [...new Set(bs.map((b) => b.getAttribute('aria-label') || b.title || b.innerText.trim()).filter(Boolean))].slice(0, 40)) : null;
          const eye = m1 ? m1.locator('[aria-label="eye"], .anticon-eye, button[title*="Xem"]').first() : null;
          if (eye && (await eye.count())) {
            await eye.click().catch(() => null); await page.waitForTimeout(1800);
            await log('admin_A', 'e2-xem-truoc', page, { modal2: await modalText(await modalBy(page, /./, /Cập nhật phiên họp|Danh sách mẫu email/)) });
            await page.keyboard.press('Escape').catch(() => null); await page.waitForTimeout(800);
          }
          await closeModal(page, await modalBy(page, /mẫu email/i));
        }
      }
      await closeModal(page, await editDlg(page));
      await page.waitForTimeout(1500);
      const ns = ((await api('GET', '/api/meeting-config/' + MEETING_ID)).json || {}).meetingInformation || {};
      N.e2SendEmailAfter = (ns.notificationSetting || {}).enableSendEmail;
    });

    if (!LAN2) await section('G-giay-moi', async () => {
      const page = adm.page;
      N.canEdit = await openEdit(page);
      await log('admin_A', 'sua-thong-tin', page);
      const gm = page.getByText(/Giấy mời/).first();
      await gm.scrollIntoViewIfNeeded().catch(() => null);
      await page.waitForTimeout(800);
      await log('admin_A', 'sua-khoi-giay-moi', page, { fileInputs: await fileInputs(page) });
      N.gmBlock = await page.evaluate(() => {
        const lab = [...document.querySelectorAll('label, .ant-form-item-label, span, div')].find((e) => /^\s*Giấy mời\s*\*?\s*$/.test(e.innerText || ''));
        const box = lab ? (lab.closest('.ant-form-item, .ant-row, .ant-card') || lab.parentElement) : null;
        return box ? box.innerText.replace(/\s+/g, ' ').slice(0, 500) : null;
      });
      if (await btn(page, /Tạo mới giấy mời/)) {
        await page.waitForTimeout(6000);
        const m = await modalBy(page, /giấy mời/i);
        await log('admin_A', 'gm-tao-moi', page, { modal2: await modalText(m) });
        N.gmCreateButtons = m ? await m.locator('button, [role=button]').evaluateAll((bs) => [...new Set(bs.map((b) => b.getAttribute('aria-label') || b.title || b.innerText.trim()).filter(Boolean))].slice(0, 60)) : null;
        if (m && (await btn(page, /^\s*Lưu\s*$/, m))) {
          await page.waitForTimeout(1500);
          await log('admin_A', 'gm-tao-moi-luu-khong-noi-dung', page, { modal2: await modalText(await modalBy(page, /giấy mời|tên/i)) });
          const m2 = await modalBy(page, /tên/i, /Cập nhật phiên họp|Tạo mới giấy mời/);
          if (m2) await closeModal(page, m2);
        }
        await closeModal(page, await modalBy(page, /giấy mời/i));
      }
      if (await btn(page, /Tải lên giấy mời/)) {
        await page.waitForTimeout(2500);
        const m = await modalBy(page, /giấy mời/i);
        await log('admin_A', 'gm-tai-len', page, { modal2: await modalText(m), fileInputs: await fileInputs(page) });
        const fi = (m || page).locator('input[type=file]');
        if (await fi.count()) {
          await fi.last().setInputFiles({ name: `QA-AUTOTEST ${TAG} sai.exe`, mimeType: 'application/octet-stream', buffer: Buffer.from('MZ') }).catch((e) => (N.gmExeErr = String(e).slice(0, 120)));
          await page.waitForTimeout(2000);
          await log('admin_A', 'gm-tai-len-exe', page, { modal2: await modalText(await modalBy(page, /giấy mời/i)) });
          await fi.last().setInputFiles(DOCX).catch((e) => (N.gmDocxErr = String(e).slice(0, 120)));
          await page.waitForTimeout(3500);
          await log('admin_A', 'gm-tai-len-docx', page, { modal2: await modalText(await modalBy(page, /giấy mời/i)) });
          const mm = await modalBy(page, /giấy mời/i);
          N.gmUploadRowButtons = mm ? await mm.locator('.ant-table-tbody tr, .ant-upload-list-item, li').filter({ hasText: 'W6KS' }).first().locator('button, a, .anticon').evaluateAll((bs) => bs.map((b) => b.getAttribute('aria-label') || b.title || b.innerText.trim() || b.className).slice(0, 15)).catch(() => null) : null;
          N.gmUploadConfirm = mm ? await btn(page, /^(Xác nhận|Đồng ý|Lưu|OK)$/, mm) : false;
          await page.waitForTimeout(2500);
          await log('admin_A', 'gm-sau-xac-nhan', page);
        } else await closeModal(page, m);
      }
      N.gmListAfterUpload = await page.evaluate(() => [...document.querySelectorAll('tr, li, .ant-list-item')].filter((e) => e.getClientRects().length && /W6KS/.test(e.innerText)).map((e) => e.innerText.replace(/\s+/g, ' ').slice(0, 160)).slice(0, 5));
      const gmRow = page.locator('tr, li, .ant-list-item').filter({ hasText: 'GM' }).filter({ hasText: 'W6KS' }).first();
      N.gmRowButtons = (await gmRow.count()) ? await rowButtons(gmRow) : null;
    });

    if (!LAN2) await section('G-email', async () => {
      const page = adm.page;
      const em = page.getByText(/Cấu hình gửi Email/).first();
      await em.scrollIntoViewIfNeeded().catch(() => null);
      await page.waitForTimeout(800);
      await log('admin_A', 'sua-khoi-email', page);
      N.emailBlock = await page.evaluate(() => {
        const lab = [...document.querySelectorAll('span, div, label, h4, h5')].find((e) => /^\s*Cấu hình gửi Email\s*$/.test(e.innerText || ''));
        const box = lab ? (lab.closest('.ant-card, .ant-collapse-item, .ant-form') || lab.parentElement.parentElement) : null;
        return box ? box.innerText.replace(/\s+/g, ' ').slice(0, 700) : null;
      });
      if (await btn(page, /Chọn mẫu email/)) {
        await page.waitForTimeout(2500);
        const m = await modalBy(page, /mẫu email/i);
        await log('admin_A', 'email-chon-mau', page, { modal2: await modalText(m) });
        const eye = m ? m.locator('[aria-label="eye"], .anticon-eye, button[title*="Xem"]').first() : null;
        if (eye && (await eye.count())) { await eye.click().catch(() => null); await page.waitForTimeout(1500); await log('admin_A', 'email-xem-truoc', page, { modal2: await modalText(await modalBy(page, /./, /Cập nhật phiên họp|Chọn mẫu email/)) }); await page.keyboard.press('Escape').catch(() => null); await page.waitForTimeout(800); }
        await closeModal(page, await modalBy(page, /mẫu email/i));
      }
    });

    if (!LAN2) await section('G-so-do', async () => {
      const page = adm.page;
      await clickText(page, /^\s*Sơ đồ chỗ ngồi\s*$/, '.ant-tabs-tab');
      await page.waitForTimeout(2500);
      await log('admin_A', 'sua-tab-so-do', page);
      if (await btn(page, /Sắp xếp chỗ ngồi|Chọn sơ đồ phòng họp/)) {
        await page.waitForTimeout(3000);
        const m = await modalBy(page, /Sắp xếp chỗ ngồi|sơ đồ/i);
        await log('admin_A', 'so-do-sap-xep', page, { modal2: await modalText(m) });
        if (m && (await btn(page, /Chọn sơ đồ phòng họp|Chọn sơ đồ khác/, m))) {
          await page.waitForTimeout(2500);
          const m2 = await modalBy(page, /Chọn sơ đồ phòng họp/, /Cập nhật phiên họp|Sắp xếp chỗ ngồi/);
          await log('admin_A', 'so-do-chon-so-do', page, { modal2: await modalText(m2) });
          if (m2 && (await btn(page, /Quản lý phòng họp/, m2))) {
            await page.waitForTimeout(2500);
            await log('admin_A', 'so-do-quan-ly-phong', page, { modal2: await modalText(await modalBy(page, /phòng họp/i, /Cập nhật phiên họp|Sắp xếp chỗ ngồi|Chọn sơ đồ phòng họp/)) });
            await closeModal(page, await modalBy(page, /phòng họp/i, /Cập nhật phiên họp|Sắp xếp chỗ ngồi|Chọn sơ đồ phòng họp/));
          }
          await closeModal(page, await modalBy(page, /Chọn sơ đồ phòng họp/, /Cập nhật phiên họp|Sắp xếp chỗ ngồi/));
        }
        await closeModal(page, await modalBy(page, /Sắp xếp chỗ ngồi/));
      }
      const d = await editDlg(page);
      if (d) {
        N.saveClicked = await btn(page, /^\s*Lưu\s*$/, d);
        await page.waitForTimeout(3500);
        await log('admin_A', 'sua-sau-luu', page);
      }
      report.cfgShape1 = cfgTop((await api('GET', '/api/meeting-config/' + MEETING_ID)).json);
      N.statusAfterSave = await status();
      if (await openEdit(page)) {
        await page.getByText(/Giấy mời/).first().scrollIntoViewIfNeeded().catch(() => null);
        await page.waitForTimeout(800);
        await log('admin_A', 'sua-mo-lai', page);
        N.gmListAfterReopen = await page.evaluate(() => [...document.querySelectorAll('tr, li, .ant-list-item')].filter((e) => e.getClientRects().length && /W6KS/.test(e.innerText)).map((e) => e.innerText.replace(/\s+/g, ' ').slice(0, 160)).slice(0, 5));
        await closeModal(page, await editDlg(page));
      }
    });

    // ───── R · phòng họp ─────
    tv = await login(browser, 'thanh_vien');
    watchWrites(tv.page, 'thanh_vien');
    ct = await login(browser, 'chu_tri');
    watchWrites(ct.page, 'chu_tri');
    const openMeeting = async (page, join = false) => {
      await page.goto(BASE + '/admin/scheduler?meetingId=' + MEETING_ID + (join ? '&join=1' : ''), { waitUntil: 'networkidle', timeout: 45000 }).catch(() => null);
      await page.waitForTimeout(6000);
    };
    if (!LAN2) await section('R-xac-nhan', async () => {
      for (const s of [tv, ct]) {
        await openMeeting(s.page);
        await btn(s.page, /^Xác nhận tham gia$/);
        await s.page.waitForTimeout(1500);
        await dlgBtn(s.page, /^(Đồng ý|Xác nhận|OK)$/);
        await s.page.waitForTimeout(2500);
      }
      await log('thanh_vien', 'man-cho-sau-xac-nhan', tv.page);
    });
    if (!LAN2) await section('R-bat-dau', async () => {
      const page = ct.page;
      await btn(page, /Tham gia phiên họp/);
      await page.waitForTimeout(6000);
      const wait = from.getTime() - Date.now() + 40e3;
      if (wait > 0) { console.log('… chờ', Math.round(wait / 1000), 's tới giờ bắt đầu'); await sleep(wait); }
      await page.reload({ waitUntil: 'networkidle' }).catch(() => null);
      await page.waitForTimeout(8000);
      const startBtn = page.locator('button').filter({ hasText: /Bắt đầu phiên họp/ });
      N.startBtn = await startBtn.count();
      await startBtn.last().scrollIntoViewIfNeeded().catch(() => null);
      await startBtn.last().click({ timeout: 5000 }).catch((e) => (N.startClickErr = String(e).slice(0, 160)));
      await page.waitForTimeout(1200);
      N.startDialog = await dlgBtn(page, /^(Đồng ý|Xác nhận|OK|Bắt đầu)$/);
      await page.waitForTimeout(4000);
      N.statusAfterStart = await status();
      await log('chu_tri', 'phong-sau-bat-dau', page, { status: N.statusAfterStart });
    });
    const panelByIcon = async (page, iconRe) => {
      const icons = await tagToolbar(page);
      const i = icons.findIndex((x) => iconRe.test(x || ''));
      if (i < 0) return { icons, opened: false };
      await page.locator(`[data-qa-tool="${i}"]`).click().catch(() => null);
      await page.waitForTimeout(2500);
      return { icons, opened: true };
    };
    if (LAN2) {
      const page = ct.page;
      await section('K2-vao-phong', async () => {
        await openMeeting(page);
        await btn(page, /^Xác nhận tham gia$/);
        await page.waitForTimeout(1500);
        await dlgBtn(page, /^(Đồng ý|Xác nhận|OK)$/);
        await page.waitForTimeout(2500);
        await btn(page, /Tham gia phiên họp/);
        await page.waitForTimeout(5000);
        const wait = from.getTime() - Date.now() + 30e3;
        if (wait > 0) { console.log('… chờ', Math.round(wait / 1000), 's tới giờ họp'); await sleep(wait); }
        await page.reload({ waitUntil: 'networkidle' }).catch(() => null);
        await page.waitForTimeout(8000);
        await log('chu_tri', 'k2-phong', page, { status: await status() });
      });
      await section('K2-ket-luan', async () => {
        const r = await panelByIcon(page, /solution/);
        N.k2Toolbar = r.icons;
        await clickText(page, /^\s*Kết luận\s*$/, '.ant-tabs-tab, [role=tab]');
        await page.waitForTimeout(2500);
        await log('chu_tri', 'k2-tab', page);
        const ta = page.locator('#inputConclusionContent');
        if (!(await ta.isVisible().catch(() => false))) { await btn(page, /^\s*Tạo kết luận\s*$/); await page.waitForTimeout(1500); }
        N.k2Textarea = await ta.isVisible().catch(() => false);
        await log('chu_tri', 'k2-sau-tao-ket-luan', page);
        const sendOf = async () => {
          const box = ta.locator('xpath=ancestor::*[.//button][1]');
          N.k2SendButtons = await box.locator('button').evaluateAll((bs) => bs.map((b) => b.innerText.trim() || b.getAttribute('aria-label') || (b.querySelector('[aria-label]') || { getAttribute: () => '' }).getAttribute('aria-label'))).catch(() => null);
          return box.locator('button').last();
        };
        if (N.k2Textarea) {
          for (const [k, v] of [['trong', ''], ['khoang-trang', '   '], ['hop-le', `QA-AUTOTEST ${TAG} KL1`]]) {
            await ta.fill(v).catch(() => null);
            await (await sendOf()).click().catch((e) => (N['k2SendErr_' + k] = String(e).slice(0, 120)));
            await page.waitForTimeout(2500);
            await log('chu_tri', 'k2-gui-' + k, page);
          }
          const it = page.locator('li, .ant-list-item, .ant-card, .ant-timeline-item').filter({ hasText: 'KL1' }).last();
          if (await it.count()) {
            await it.hover().catch(() => null);
            await page.waitForTimeout(800);
            N.k2ItemButtons = await rowButtons(it);
            N.k2ItemText = (await it.innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 300);
            await log('chu_tri', 'k2-muc-hover', page);
            const ed = it.locator('[aria-label*="edit" i], [aria-label*="Sửa"], button[title*="Sửa"]').first();
            if (await ed.count()) { await ed.click().catch(() => null); await page.waitForTimeout(1500); await log('chu_tri', 'k2-sua', page); await page.keyboard.press('Escape').catch(() => null); await page.waitForTimeout(800); }
            const del = page.locator('li, .ant-list-item, .ant-card, .ant-timeline-item').filter({ hasText: 'KL1' }).last().locator('[aria-label*="delete" i], [aria-label*="Xóa"], button[title*="Xóa"]').first();
            if (await del.count()) {
              await del.click().catch(() => null); await page.waitForTimeout(1500);
              await log('chu_tri', 'k2-xoa-hoi', page);
              N.k2DelConfirm = await dlgBtn(page, /^(Xóa|Đồng ý|Xác nhận|OK|Có)$/);
              await page.waitForTimeout(2500);
              await log('chu_tri', 'k2-sau-xoa', page);
            }
            N.k2ConLai = await page.locator('li, .ant-list-item, .ant-card, .ant-timeline-item').filter({ hasText: 'KL1' }).count();
          }
        }
        if (await btn(page, /Lọc kết luận/)) { await page.waitForTimeout(1500); await log('chu_tri', 'k2-loc', page); await page.keyboard.press('Escape').catch(() => null); await page.waitForTimeout(600); }
        const nd = await visibleLast(page.locator('.ant-select').filter({ hasText: /Nội dung/ }));
        if (nd) { await nd.click().catch(() => null); await page.waitForTimeout(1200); await log('chu_tri', 'k2-chon-noi-dung', page); await page.keyboard.press('Escape').catch(() => null); }
        const s = page.locator('input[placeholder*="Tìm kiếm kết luận"]').first();
        if (await s.count()) { await s.fill('zzzkhongco'); await s.press('Enter'); await page.waitForTimeout(1800); await log('chu_tri', 'k2-tim-khong-co', page); await s.fill(''); await s.press('Enter'); }
        if (await btn(page, /Tạo văn bản kết luận/)) {
          await page.waitForTimeout(6000);
          const m = await modalBy(page, /văn bản kết luận|kết luận/i, /Cập nhật phiên họp/);
          await log('chu_tri', 'k2-tao-van-ban', page, { modal2: await modalText(m) });
          N.k2DocButtons = m ? await m.locator('button, [role=button]').evaluateAll((bs) => [...new Set(bs.map((b) => b.getAttribute('aria-label') || b.title || b.innerText.trim()).filter(Boolean))].slice(0, 60)) : null;
          await closeModal(page, m);
        }
      });
      await section('K2-so-do', async () => {
        await sfClose(page);
        const r = await panelByIcon(page, /team/);
        await log('chu_tri', 'k2-thanh-phan', page, { opened: r.opened });
        const hit = await clickText(page, /^\s*Sơ đồ chỗ ngồi\s*$/, 'button, a, [role=button], span, div');
        await page.waitForTimeout(3500);
        const m = await modalBy(page, /sơ đồ|chỗ ngồi/i, /Cập nhật phiên họp/);
        await log('chu_tri', 'k2-so-do', page, { hit, modal2: await modalText(m) });
        if (m && (await btn(page, /Chọn sơ đồ phòng họp|Chọn sơ đồ khác/, m))) {
          await page.waitForTimeout(2500);
          await log('chu_tri', 'k2-so-do-chon', page, { modal2: await modalText(await modalBy(page, /Chọn sơ đồ phòng họp/, /Sắp xếp chỗ ngồi/)) });
          await closeModal(page, await modalBy(page, /Chọn sơ đồ phòng họp/, /Sắp xếp chỗ ngồi/));
        }
        await closeModal(page, await modalBy(page, /sơ đồ|chỗ ngồi/i, /Cập nhật phiên họp/));
      });
    }
    if (!LAN2) for (const [alias, s] of [['chu_tri', () => ct], ['thanh_vien', () => tv]]) {
      await section('R-ket-luan-' + alias, async () => {
        const page = s().page;
        if (alias === 'thanh_vien') await openMeeting(page, true); else { await page.reload({ waitUntil: 'networkidle' }).catch(() => null); await page.waitForTimeout(6000); }
        const r = await panelByIcon(page, /solution/);
        N['toolbar_' + alias] = r.icons;
        await log(alias, 'phong-dieu-hanh', page, { opened: r.opened });
        if (await clickText(page, /^\s*Kết luận\s*$/, '.ant-tabs-tab, [role=tab], button, span')) {
          await page.waitForTimeout(2500);
          await log(alias, 'kl-mo', page);
          if (alias === 'chu_tri') {
            if (await btn(page, /Lọc kết luận|Lọc/)) { await page.waitForTimeout(1500); await log(alias, 'kl-loc', page); await page.keyboard.press('Escape').catch(() => null); await page.waitForTimeout(600); }
            if (await btn(page, /Tạo kết luận/)) {
              await page.waitForTimeout(2000);
              await log(alias, 'kl-tao-form', page);
              const ed = await visibleLast(page.locator('.ant-modal-content textarea, .ant-modal-content [contenteditable=true], .ant-drawer-content textarea, .ant-drawer-content [contenteditable=true], textarea, [contenteditable=true]'));
              if (ed) {
                await ed.click().catch(() => null);
                await page.keyboard.type(`QA-AUTOTEST ${TAG} KL1`, { delay: 20 }).catch(() => null);
                await page.waitForTimeout(600);
                const send = (await btn(page, /^(Lưu|Gửi|Thêm|Xác nhận)$/)) || (await visibleLast(page.locator('button[aria-label*="send" i], button:has(.anticon-send)')).then((b) => (b ? b.click().then(() => true) : false)));
                N.klSend = send;
                await page.waitForTimeout(2500);
                await log(alias, 'kl-sau-gui', page);
              }
              const left = await modalBy(page, /kết luận/i, /Cập nhật phiên họp/);
              if (left) await closeModal(page, left);
            }
            N.klItemButtons = await page.evaluate(() => {
              const it = [...document.querySelectorAll('li, .ant-list-item, .ant-card, div')].filter((e) => e.getClientRects().length && /W6KS .* KL1|KL1/.test(e.innerText || '') && e.innerText.length < 400).pop();
              return it ? { text: it.innerText.replace(/\s+/g, ' ').slice(0, 200), buttons: [...it.querySelectorAll('button, .anticon')].map((b) => b.getAttribute('aria-label') || b.title || b.innerText.trim() || b.className).slice(0, 12) } : null;
            });
            if (await btn(page, /Tạo văn bản kết luận/)) {
              await page.waitForTimeout(5000);
              const m = await modalBy(page, /văn bản kết luận|kết luận/i, /Cập nhật phiên họp/);
              await log(alias, 'kl-tao-van-ban', page, { modal2: await modalText(m) });
              N.klDocButtons = m ? await m.locator('button, [role=button]').evaluateAll((bs) => [...new Set(bs.map((b) => b.getAttribute('aria-label') || b.title || b.innerText.trim()).filter(Boolean))].slice(0, 60)) : null;
              await closeModal(page, m);
            }
          }
        }
      });
      await section('R-so-do-' + alias, async () => {
        const page = s().page;
        const r = await panelByIcon(page, /team/);
        await log(alias, 'phong-thanh-phan', page, { opened: r.opened });
        if (await btn(page, /Sơ đồ chỗ ngồi/)) {
          await page.waitForTimeout(3000);
          const m = await modalBy(page, /Sơ đồ chỗ ngồi|sơ đồ/i, /Cập nhật phiên họp/);
          await log(alias, 'phong-so-do', page, { modal2: await modalText(m) });
          if (alias === 'chu_tri' && m && (await btn(page, /Chọn sơ đồ phòng họp|Chọn sơ đồ khác/, m))) {
            await page.waitForTimeout(2500);
            const m2 = await modalBy(page, /Chọn sơ đồ phòng họp/, /Sơ đồ chỗ ngồi/);
            await log(alias, 'phong-so-do-chon', page, { modal2: await modalText(m2) });
            await closeModal(page, m2);
          }
          await closeModal(page, await modalBy(page, /Sơ đồ chỗ ngồi/, /Cập nhật phiên họp/));
        }
      });
    }
    if (!LAN2) await section('L-thanh-vien', async () => {
      const page = tv.page;
      await page.goto(BASE + '/admin/document-library', { waitUntil: 'networkidle' });
      await page.waitForTimeout(4000);
      await log('thanh_vien', 'tv-mo', page, { fileInputs: await fileInputs(page) });
      N.libTvSeesFile = await page.getByText('W6KS').count();
    });
  } finally {
    // ───── Dọn (D-01/D-02) ─────
    const cl = { steps: [] };
    if (MEETING_ID) {
      let d = await api('POST', '/api/meeting-config/deletes', [MEETING_ID]);
      cl.steps.push('phien deletes:' + d.status);
      if (d.status >= 300) {
        const cc = await api('PUT', `/api/meeting-config/${MEETING_ID}/cancel-request-publish`, {});
        d = await api('POST', '/api/meeting-config/deletes', [MEETING_ID]);
        cl.steps.push('phien cancel:' + cc.status + ' deletes:' + d.status);
      }
    }
    const left = await api('GET', `/odata/Meetings?$filter=startswith(Title,'QA-AUTOTEST ${TAG}')&$select=Id`);
    cl.phienCon = ((left.json && left.json.value) || []).length;
    const page = adm.page;
    const libCount = async () => {
      let n = 0;
      await page.goto(BASE + '/admin/document-library', { waitUntil: 'networkidle' }).catch(() => null);
      await page.waitForTimeout(3500);
      for (const t of [null, 'Thư viện dùng chung', 'Thư viện cá nhân']) {
        if (t) await sfGo(page, t);
        n = Math.max(n, await page.getByText('W6KS').count().catch(() => 0));
      }
      return n;
    };
    for (let round = 0; round < 6; round++) {
      let hit = false;
      await page.goto(BASE + '/admin/document-library', { waitUntil: 'networkidle' }).catch(() => null);
      await page.waitForTimeout(3500);
      for (const t of ['Thư viện cá nhân', 'Thư viện dùng chung']) {
        await sfGo(page, t);
        const r = sfRow(page, 'W6KS').first();
        if (!(await r.count())) continue;
        const name = (await r.innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 60);
        await r.click().catch(() => null);
        await page.waitForTimeout(800);
        await sfTool(page, /^\s*Xóa\s*$/);
        await page.waitForTimeout(1200);
        const ok = await dlgBtn(page, /^(Xóa|Đồng ý|Xác nhận|OK|Có|Yes)$/);
        await page.waitForTimeout(2500);
        cl.steps.push(`thu vien (${t}) xóa "${name}" confirm=${ok}`);
        hit = true;
        break;
      }
      if (!hit) break;
    }
    for (let round = 0; round < 5; round++) {
      if (!(await libCount())) break;
      const row = page.locator('.ant-table-tbody tr.ant-table-row, .ant-list-item, .ant-tree-treenode').filter({ hasText: 'W6KS' }).first();
      if (!(await row.count())) break;
      const t = (await row.innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 60);
      const del = row.locator('button[aria-label*="Xóa"], button[title*="Xóa"], [aria-label="delete"]').first();
      if (await del.count()) await del.click().catch(() => null);
      else { await row.click({ button: 'right' }).catch(() => null); await page.waitForTimeout(800); await clickText(page, /^\s*Xóa\s*$/, '.ant-dropdown-menu-item, li, span'); }
      await page.waitForTimeout(1200);
      const ok = await dlgBtn(page, /^(Xóa|Đồng ý|Xác nhận|OK|Có)$/);
      await page.waitForTimeout(2500);
      const toast = await page.locator('.ant-message-notice, .ant-notification-notice').allInnerTexts().catch(() => []);
      cl.steps.push(`thu vien xóa "${t}" confirm=${ok} toast=${toast.join('|').slice(0, 120)}`);
    }
    cl.thuVienCon = await libCount();
    cl.verdict = cl.phienCon === 0 && cl.thuVienCon === 0 ? 'sạch' : 'CLEANUP_FAILED';
    report.cleanup = cl;
    fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2), 'utf8');
    console.log(OUT, JSON.stringify(cl).slice(0, 600));
    await Promise.race([browser.close(), sleep(15000)]);
    process.exit(0);
  }
})().catch((e) => {
  console.error(String(e && e.stack || e).replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+/g, '<email>'));
  process.exit(1);
});

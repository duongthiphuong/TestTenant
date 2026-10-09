/**
 * Khảo sát UI wave 7 (Đăng nhập · Trang chủ · Lịch họp · Nhắn tin & Hỗ trợ · Phân quyền tổng) trên hệ iMeeting — trước khi
 * dựng blueprint wave 7. Chế độ dò: KHÔNG chấm PASS/FAIL, chỉ ghi nhãn, nút, câu thông báo, URL sau điều hướng.
 *  A — khách: landing, vào /admin khi chưa đăng nhập, form đăng nhập trống, tên đăng nhập KHÔNG tồn tại (không thử sai mật
 *      khẩu tài khoản thật — tránh khóa tài khoản), Quên mật khẩu (chỉ mở).
 *  B — 8 alias: trang chủ, menu, menu người dùng, chuông thông báo; ma trận route /admin/* theo vai trò (chỉ UI, không bắn API).
 *  C — Lịch họp cá nhân (admin_A, chu_tri): các chế độ xem, điều hướng, bấm sự kiện · Lịch họp đơn vị · QL lịch đơn vị
 *      (mở Thêm mới, Lưu trống, đóng — không tạo bản ghi).
 *  D — phiên QA-AUTOTEST W7KS <RUN> (Công bố qua API — D-25): chu_tri / thu_ky / ho_tro vào phòng; Nhắn tin 1 dòng TN1,
 *      thu_ky đọc lại; Hỗ trợ 1 yêu cầu HT1; Rời phòng mở rồi Hủy. Cuối: hủy + xóa phiên, đọc lại (D-01/D-02). Log alias (D-04).
 *
 *   node projects/HKG/survey-wave7.js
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
const TAG = `W7KS ${RUN_ID}`;
const TITLE = `QA-AUTOTEST ${TAG}`;
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `survey-wave7-${STAMP}`);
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

// Toast góc trên (lượt 2): phần tử cố định / tuyệt đối ở 120px đầu trang có chữ ngắn
async function toastTop(page) {
  return page.evaluate(() => [...document.querySelectorAll('body *')].filter((e) => { const st = getComputedStyle(e); const r = e.getBoundingClientRect(); return (st.position === 'fixed' || st.position === 'absolute') && r.top >= -5 && r.top < 120 && r.width > 40 && r.height > 15 && r.height < 90 && e.children.length < 6 && /S/.test(e.innerText || '') && (e.innerText || '').length < 160; }).map((e) => e.innerText.trim().replace(/s+/g, ' '))).catch(() => []);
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
      toasts: u([...document.querySelectorAll('.ant-message-notice,.ant-notification-notice,[role=alert],.text-danger,.validation-summary-errors,.field-validation-error,.alert,.alert-danger,.toast,[class*=toast i],[class*=Toastify],[class*=snackbar i],.ant-form-item-explain-error,.e-toast,.e-upload-file-list .e-file-status,.e-dlg-content .e-error')].filter(vis).map(txt)),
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
  const report = { fingerprint: { url: BASE, time: new Date().toISOString(), tag: TAG, runId: RUN_ID, bundle: null }, steps: [], writes: [], notes: {}, routes: {}, errors: [] };
  const N = report.notes;
  const log = async (who, step, page, extra = {}) => {
    const s = await snap(page).catch((e) => ({ err: String(e).slice(0, 200) }));
    report.steps.push({ who, step, ...extra, ...s, text: (s.text || '').slice(0, 1200), shot: await shot(page, `${report.steps.length + 1}-${who}-${step}`) });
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
  const toolBtn = (page, icon) => visibleLast(page.locator(`button:has([aria-label="${icon}"])`));

  // ───── A · khách chưa đăng nhập: landing, form đăng nhập ─────
  await section('A-dang-nhap', async () => {
    const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await page.goto(BASE + '/', { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForTimeout(2500);
    await log('khach', 'landing', page, { links: await page.locator('a').evaluateAll((as) => as.filter((a) => a.getClientRects().length).map((a) => (a.innerText.trim() || a.title || '') + ' → ' + a.getAttribute('href')).slice(0, 40)) });
    await page.goto(BASE + '/admin/meetings', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null);
    await page.waitForTimeout(3000);
    N.chuaDangNhapVaoAdmin = page.url().replace(BASE, '');
    await log('khach', 'vao-admin-khi-chua-dang-nhap', page);
    await page.goto(BASE + '/auth/login', { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForTimeout(2000);
    await log('khach', 'form-dang-nhap', page, { links: await page.locator('a').evaluateAll((as) => as.filter((a) => a.getClientRects().length).map((a) => (a.innerText.trim() || a.title || '') + ' → ' + a.getAttribute('href')).slice(0, 30)) });
    N.loginInputs = await page.locator('input').evaluateAll((es) => es.map((e) => ({ name: e.name, type: e.type, id: e.id, ph: e.placeholder, maxlength: e.getAttribute('maxlength'), required: e.required, autocomplete: e.getAttribute('autocomplete') })));
    await page.locator('button[type=submit]').click().catch(() => null);
    await page.waitForTimeout(900);
    N.toastDangNhapTrong = await toastTop(page);
    await page.waitForTimeout(1600);
    await log('khach', 'dang-nhap-trong', page);
    await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', `qa_khong_ton_tai_${RUN_ID}`).catch(() => null);
    await page.fill('input[type=password]', 'SaiMatKhau#1').catch(() => null);
    await page.locator('button[type=submit]').click().catch(() => null);
    await page.waitForTimeout(900);
    N.toastDangNhapSai = await toastTop(page);
    await page.waitForTimeout(2600);
    await log('khach', 'dang-nhap-sai', page);
    N.loginAfterWrongValues = await page.locator('input').evaluateAll((es) => es.filter((e) => e.type !== 'hidden').map((e) => e.name + '=' + (e.type === 'password' ? (e.value ? '<có giá trị>' : '') : e.value)));
    const eye = await visibleLast(page.locator('button:near(input[type=password]), .password-toggle, [class*=eye]'));
    if (eye) { await eye.click().catch(() => null); await page.waitForTimeout(600); N.pwTypeAfterEye = await page.locator('input[name*="Password"]').first().getAttribute('type').catch(() => null); }
    const forgot = await visibleLast(page.locator('a').filter({ hasText: /Quên mật khẩu|Forgot/i }));
    if (forgot) { await forgot.click().catch(() => null); await page.waitForTimeout(3000); await log('khach', 'quen-mat-khau', page); }
    const reg = await visibleLast(page.locator('a').filter({ hasText: /Đăng ký|Register/i }));
    N.coDangKy = !!reg;
    await ctx.close();
  });

  // ───── B · từng vai trò: trang chủ, menu, menu người dùng, chuông, ma trận route ─────
  const ALIASES = ['admin_A', 'chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro', 'quan_ly', 'nguoi_duyet_tl', 'nguoi_uy_quyen'];
  const sessions = {};
  let routes = ['/admin', '/admin/meetings', '/admin/meeting-types', '/admin/meeting-rooms', '/admin/meeting-guests', '/admin/scheduler', '/admin/votings', '/admin/surveys', '/admin/document-library', '/admin/organization-unit-calendar-managers'];
  for (const a of ALIASES) {
    await section('B-' + a, async () => {
      try { loadAlias(a); } catch (_) { N['thieu_' + a] = true; return; }
      const s = await login(browser, a);
      sessions[a] = s;
      watchWrites(s.page, a);
      const page = s.page;
      if (a === 'admin_A') report.fingerprint.bundle = await page.evaluate(() => [...document.scripts].map((x) => x.src).filter((x) => /assets\/app-/.test(x))[0] || null).catch(() => null);
      N['sauDangNhap_' + a] = page.url().replace(BASE, '');
      await page.goto(BASE + '/admin', { waitUntil: 'networkidle' }).catch(() => null);
      await page.waitForTimeout(4000);
      for (const m of ['Quản lý phiên họp', 'Quản lý phiếu']) { const it = await visibleLast(page.locator('.ant-menu-submenu-title').filter({ hasText: m })); if (it) { await it.click().catch(() => null); await page.waitForTimeout(700); } }
      const menu = await page.locator('.ant-menu a, .ant-menu-item').evaluateAll((es) => [...new Set(es.filter((e) => e.getClientRects().length).map((e) => (e.innerText || '').trim() + ' → ' + (e.getAttribute('href') || (e.querySelector('a') || {}).getAttribute?.('href') || '')))]);
      N['menu_' + a] = menu;
      if (a === 'admin_A') routes = [...new Set(routes.concat(menu.map((m) => m.split(' → ')[1]).filter((h) => h && h.startsWith('/admin'))))];
      await log(a, 'trang-chu', page);
      const user = await visibleLast(page.locator('.ant-dropdown-trigger, .ant-avatar, [class*=user]').filter({ hasText: /@|admin|QA-AUTOTEST/ }));
      if (user) { await user.click().catch(() => null); await page.waitForTimeout(1200); await log(a, 'menu-nguoi-dung', page); await page.keyboard.press('Escape').catch(() => null); }
      const bell = await visibleLast(page.locator('button, a, span').filter({ hasText: /^\s*Thông báo\s*$/ }));
      if (bell) { await bell.click().catch(() => null); await page.waitForTimeout(2000); await log(a, 'thong-bao', page); await page.keyboard.press('Escape').catch(() => null); }
    });
  }
  for (const a of Object.keys(sessions)) {
    await section('R-' + a, async () => {
      const page = sessions[a].page;
      report.routes[a] = {};
      for (const r of routes) {
        await page.goto(BASE + r, { waitUntil: 'networkidle', timeout: 45000 }).catch(() => null);
        await page.waitForTimeout(2500);
        const info = await page.evaluate(() => {
          const t = document.body.innerText.replace(/\s+/g, ' ');
          const main = document.querySelector('main, .ant-layout-content');
          const h = [...document.querySelectorAll('h1,h2,h3,h4,.ant-page-header-heading-title')].filter((e) => e.getClientRects().length).map((e) => e.innerText.trim()).slice(0, 3);
          return { h, khongDuQuyen: /Không đủ quyền|unauthorized|403/i.test(t), noiDungDai: main ? main.innerText.trim().length : -1, nut: [...new Set([...(main || document).querySelectorAll('button')].filter((b) => b.getClientRects().length).map((b) => b.innerText.trim()).filter(Boolean))].slice(0, 12) };
        });
        report.routes[a][r] = { url: page.url().replace(BASE, ''), ...info };
      }
      console.log('· route', a, Object.keys(report.routes[a]).length);
    });
  }

  // ───── C · lịch họp ─────
  const VIEWS = ['Day', 'Week', 'Month', 'Year', 'Agenda', 'Ngày', 'Tuần', 'Tháng', 'Năm'];
  for (const a of ['admin_A', 'chu_tri']) {
    await section('C-lich-ca-nhan-' + a, async () => {
      const page = sessions[a] && sessions[a].page;
      if (!page) return;
      await page.goto(BASE + '/admin/scheduler', { waitUntil: 'networkidle' }).catch(() => null);
      await page.waitForTimeout(4000);
      await log(a, 'lich-ca-nhan', page, { toolbar: await page.locator('.e-toolbar-item, .e-schedule-toolbar button').evaluateAll((es) => [...new Set(es.filter((e) => e.getClientRects().length).map((e) => e.innerText.trim() || e.getAttribute('aria-label') || '').filter(Boolean))]) });
      for (const v of VIEWS) {
        const b = await visibleLast(page.locator('.e-toolbar-item button, .e-toolbar-item').filter({ hasText: new RegExp('^\\s*' + v + '\\s*$') }));
        if (!b) continue;
        await b.click().catch(() => null);
        await page.waitForTimeout(2000);
        await log(a, 'lich-view-' + v, page, { events: await page.locator('.e-appointment').evaluateAll((es) => es.filter((e) => e.getClientRects().length).map((e) => e.innerText.replace(/\s+/g, ' ').slice(0, 80)).slice(0, 6)) });
      }
      const wk = await visibleLast(page.locator('.e-toolbar-item').filter({ hasText: /^\s*(Week|Tuần)\s*$/ }));
      if (wk) { await wk.click().catch(() => null); await page.waitForTimeout(1500); }
      for (const nav of ['.e-prev', '.e-next', '.e-today']) { const b = await visibleLast(page.locator(nav)); if (b) { await b.click().catch(() => null); await page.waitForTimeout(1500); } }
      await log(a, 'lich-sau-dieu-huong', page);
      const ev = await visibleLast(page.locator('.e-appointment'));
      if (ev) { await ev.click().catch(() => null); await page.waitForTimeout(2000); await log(a, 'lich-bam-su-kien', page, { popup: await page.locator('.e-quick-popup-wrapper, .e-popup-open, .ant-popover').allInnerTexts().then((x) => x.join(' | ').replace(/\s+/g, ' ').slice(0, 600)).catch(() => null) }); await page.keyboard.press('Escape').catch(() => null); }
      const cell = await visibleLast(page.locator('.e-work-cells'));
      if (cell) { await cell.dblclick().catch(() => null); await page.waitForTimeout(1500); await log(a, 'lich-dblclick-o-trong', page); await page.keyboard.press('Escape').catch(() => null); }
    });
  }
  for (const a of ['admin_A', 'quan_ly']) {
    await section('C-lich-don-vi-' + a, async () => {
      const page = sessions[a] && sessions[a].page;
      if (!page) return;
      const href = (N.menu_admin_A || []).map((m) => m.split(' → ')).find((x) => /Lịch họp đơn vị/.test(x[0]));
      if (!href || !href[1]) { N.lichDonViHref = null; return; }
      await page.goto(BASE + href[1], { waitUntil: 'networkidle' }).catch(() => null);
      await page.waitForTimeout(4000);
      await log(a, 'lich-don-vi', page);
      const sel = await visibleLast(page.locator('.ant-select'));
      if (sel) { await sel.click().catch(() => null); await page.waitForTimeout(1200); await log(a, 'lich-don-vi-chon', page); await page.keyboard.press('Escape').catch(() => null); }
    });
  }
  await section('C-ql-lich-don-vi', async () => {
    const page = sessions.admin_A.page;
    await page.goto(BASE + '/admin/organization-unit-calendar-managers', { waitUntil: 'networkidle' }).catch(() => null);
    await page.waitForTimeout(4000);
    await log('admin_A', 'ql-lich-don-vi', page);
    const r = page.locator('.ant-table-tbody tr.ant-table-row').first();
    if (await r.count()) N.qlLichRowButtons = await rowButtons(r);
    if (await btn(page, /Thêm mới|Thêm/)) {
      await page.waitForTimeout(2000);
      const m = await modalBy(page, /./);
      await log('admin_A', 'ql-lich-them-form', page, { modal2: await modalText(m) });
      if (m) { await btn(page, /^\s*(Lưu|Xác nhận)\s*$/, m); await page.waitForTimeout(1500); await log('admin_A', 'ql-lich-them-luu-trong', page); }
      await closeModal(page, await modalBy(page, /./));
    }
    const s = page.locator('input[type=search], input[placeholder*="Tìm" i]').first();
    if (await s.count()) { await s.fill('zzzkhongco'); await s.press('Enter'); await page.waitForTimeout(2000); await log('admin_A', 'ql-lich-tim-khong-co', page); }
  });

  // ───── D · Nhắn tin & Hỗ trợ trong phòng ─────
  let MEETING_ID = null;
  const adm = sessions.admin_A;
  let bearer = null;
  adm.page.on('request', (r) => { const h = r.headers()['authorization']; if (h && r.url().includes('/api/')) bearer = h; });
  await adm.page.goto(BASE + '/admin/meetings', { waitUntil: 'networkidle' });
  await adm.page.waitForTimeout(3000);
  const api = (method, url, body) => adm.page.evaluate(async ({ method, url, body, bearer }) => {
    const r = await fetch(url, { method, headers: { Authorization: bearer, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (_) {}
    return { status: r.status, json: j, text: j ? null : t.slice(0, 300) };
  }, { method, url, body, bearer });
  try {
    const ids = {};
    for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) ids[a] = ((await api('GET', '/api/identity/users/by-username/' + encodeURIComponent(loadAlias(a).user))).json || {}).id;
    const demo = await api('GET', `/odata/Meetings?$filter=startswith(Title,'QA-AUTOTEST-FIX-QC')&$select=Id,Title`);
    const dc = await api('GET', '/api/meeting-config/' + (demo.json.value[0].Id || demo.json.value[0].id));
    const demoCfg = dc.json.meetingInformation;
    const from = new Date(Date.now() + 2 * 60e3);
    const to = new Date(from.getTime() + 90 * 60e3);
    await api('POST', '/api/meeting-config/create-and-approve-publish', {
      MeetingInformation: { Title: TITLE, TypeId: demoCfg.typeId, From: isoNoZ(from), To: isoNoZ(to), LocationId: demoCfg.locationId, Status: 0, RemindTime: 15, PrepareDocumentStatus: 1,
        NotificationSetting: { EnableSendEmail: false, EnableSendSMS: false, EnableAutoComposeContent: false, EnableSendToAll: false, EmailSubject: null, EmailContent: null } },
      NewMeetingContents: [{ MeetingContentInformation: { Title: `QA-AUTOTEST ND1 ${TAG}`, From: isoNoZ(from), To: isoNoZ(new Date(from.getTime() + 30 * 60e3)), ProgramContent: '<p>QA-AUTOTEST</p>', IsSendNotification: false, Order: 0, Status: 0 }, NewMeetingAttendees: [], Order: 0 }],
      NewMeetingAttendees: [['chu_tri', 4], ['thu_ky', 5], ['thanh_vien', 1], ['ho_tro', 9]].map(([a, t]) => ({ ParticipantType: t, ParticipantId: ids[a] })),
      UpdateType: 0,
    });
    const found = await api('GET', `/odata/Meetings?$filter=Title eq '${TITLE}'&$select=Id,Status`);
    MEETING_ID = found.json && found.json.value && found.json.value[0] && (found.json.value[0].Id || found.json.value[0].id);
    if (!MEETING_ID) throw new Error('Không dựng được phiên khảo sát');
    const join = async (a) => {
      const page = sessions[a].page;
      await page.goto(BASE + '/admin/scheduler?meetingId=' + MEETING_ID, { waitUntil: 'networkidle', timeout: 45000 }).catch(() => null);
      await page.waitForTimeout(5000);
      await btn(page, /^Xác nhận tham gia$/);
      await page.waitForTimeout(1500);
      await dlgBtn(page, /^(Đồng ý|Xác nhận|OK)$/);
      await page.waitForTimeout(2000);
      await btn(page, /Tham gia phiên họp/);
      await page.waitForTimeout(5000);
    };
    for (const a of ['chu_tri', 'thu_ky', 'ho_tro']) if (sessions[a]) await section('D-vao-' + a, () => join(a));
    const wait = from.getTime() - Date.now() + 30e3;
    if (wait > 0) { console.log('… chờ', Math.round(wait / 1000), 's'); await sleep(wait); }
    for (const a of ['chu_tri', 'thu_ky', 'ho_tro']) {
      if (!sessions[a]) continue;
      await section('D-phong-' + a, async () => {
        const page = sessions[a].page;
        await page.reload({ waitUntil: 'networkidle' }).catch(() => null);
        await page.waitForTimeout(7000);
        N['toolbar_' + a] = await page.locator('button [aria-label]').evaluateAll((es) => es.filter((e) => e.getBoundingClientRect().top > 780).map((e) => e.getAttribute('aria-label')));
        await log(a, 'phong', page);
      });
    }
    await section('D-nhan-tin-chu_tri', async () => {
      const page = sessions.chu_tri.page;
      const b = await toolBtn(page, 'message');
      if (!b) { N.khongCoNutNhanTin = true; return; }
      await b.click().catch(() => null);
      await page.waitForTimeout(700);
      N.toastNhanTin = await toastTop(page);
      await page.waitForTimeout(2300);
      await log('chu_tri', 'nhan-tin-mo', page);
      N.chatButtons = await page.locator('.ant-drawer-content button, .ant-modal-content button, [class*=chat] button').evaluateAll((bs) => [...new Set(bs.filter((x) => x.getClientRects().length).map((x) => x.innerText.trim() || x.getAttribute('aria-label') || x.title || (x.querySelector('[aria-label]') || { getAttribute: () => '' }).getAttribute('aria-label')).filter(Boolean))].slice(0, 40));
      const conv = await visibleLast(page.locator('[class*=conversation], [class*=chat] li, .ant-list-item').filter({ hasText: /QA-AUTOTEST/ }));
      if (conv) { await conv.click().catch(() => null); await page.waitForTimeout(2500); await log('chu_tri', 'nhan-tin-hoi-thoai', page); }
      const inp = await visibleLast(page.locator('textarea, [contenteditable=true], input[placeholder*="tin nhắn" i], input[placeholder*="Nhập" i]'));
      if (inp) {
        await inp.click().catch(() => null);
        await page.keyboard.press('Enter').catch(() => null);
        await page.waitForTimeout(1200);
        await log('chu_tri', 'nhan-tin-gui-trong', page);
        await page.keyboard.type(`QA-AUTOTEST ${TAG} TN1`, { delay: 15 }).catch(() => null);
        await page.keyboard.press('Enter').catch(() => null);
        await page.waitForTimeout(2500);
        await log('chu_tri', 'nhan-tin-sau-gui', page);
        const msg = await visibleLast(page.getByText(`${TAG} TN1`));
        if (msg) {
          await msg.hover().catch(() => null); await page.waitForTimeout(800);
          await log('chu_tri', 'nhan-tin-hover', page);
          await msg.click({ button: 'right' }).catch(() => null); await page.waitForTimeout(1000);
          await log('chu_tri', 'nhan-tin-chuot-phai', page);
          await page.keyboard.press('Escape').catch(() => null);
        }
      }
      for (const re of [/Tạo nhóm|Nhóm mới/, /Tìm kiếm/]) { if (await btn(page, re)) { await page.waitForTimeout(1500); await log('chu_tri', 'nhan-tin-' + String(re).slice(1, 8), page); await sfClose(page); } }
    });
    await section('D-nhan-tin-thu_ky', async () => {
      if (!sessions.thu_ky) return;
      const page = sessions.thu_ky.page;
      const b = await toolBtn(page, 'message');
      if (!b) { N.thuKyKhongCoNhanTin = true; return; }
      await b.click().catch(() => null);
      await page.waitForTimeout(3000);
      N.thuKyThayTN1 = await page.getByText(`${TAG} TN1`).count();
      await log('thu_ky', 'nhan-tin-mo', page);
    });
    await section('D-ho-tro', async () => {
      for (const a of ['chu_tri', 'ho_tro']) {
        if (!sessions[a]) continue;
        const page = sessions[a].page;
        await sfClose(page);
        const b = await toolBtn(page, 'customer-service');
        if (!b) { N['khongCoHoTro_' + a] = true; continue; }
        await b.click().catch(() => null);
        await page.waitForTimeout(700);
        N['toastHoTro_' + a] = await toastTop(page);
        await page.waitForTimeout(2300);
        await log(a, 'ho-tro-mo', page);
        if (a === 'chu_tri' && (await btn(page, /Thêm yêu cầu|Yêu cầu hỗ trợ|Gửi yêu cầu|Thêm mới/))) {
          await page.waitForTimeout(1800);
          await log(a, 'ho-tro-form', page);
          const m = await modalBy(page, /hỗ trợ/i);
          const scope = m || page;
          await btn(page, /^\s*(Gửi|Lưu|Xác nhận)\s*$/, scope);
          await page.waitForTimeout(1500);
          await log(a, 'ho-tro-gui-trong', page);
          const ta = await visibleLast(scope.locator('textarea, input[type=text]'));
          if (ta) { await ta.fill(`QA-AUTOTEST ${TAG} HT1`).catch(() => null); await btn(page, /^\s*(Gửi|Lưu|Xác nhận)\s*$/, scope); await page.waitForTimeout(2500); await log(a, 'ho-tro-sau-gui', page); }
        }
        if (a === 'ho_tro') { N.hoTroThayHT1 = await page.getByText(`${TAG} HT1`).count(); }
      }
    });
    await section('D-roi-phong', async () => {
      const page = sessions.chu_tri.page;
      await sfClose(page);
      const b = await toolBtn(page, 'logout');
      if (b) { await b.click().catch(() => null); await page.waitForTimeout(1500); await log('chu_tri', 'roi-phong-hoi', page); await btn(page, /^\s*Hủy\s*$/); }
    });
  } finally {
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
    cl.verdict = cl.phienCon === 0 ? 'sạch (phiên); tin nhắn / yêu cầu hỗ trợ theo phiên — xem ghi chú' : 'CLEANUP_FAILED';
    report.cleanup = cl;
    const out = JSON.stringify(report, null, 2).replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z0-9.-]+/g, '<email>');
    fs.writeFileSync(path.join(OUT, 'RESULT.json'), out, 'utf8');
    console.log(OUT, JSON.stringify(cl));
    await Promise.race([browser.close(), sleep(15000)]);
    process.exit(0);
  }
})().catch((e) => {
  console.error(String(e && e.stack || e).replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+/g, '<email>'));
  process.exit(1);
});

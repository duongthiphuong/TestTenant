/**
 * Khảo sát UI wave 5 (Phiếu: Mẫu phiếu `/admin/votings` · Phiếu lấy ý kiến `/admin/surveys` · phiếu trong phiên) trên hệ
 * iMeeting — trước khi dựng blueprint wave 5. Chế độ dò: KHÔNG chấm PASS/FAIL, chỉ ghi nhãn, nút, câu thông báo, API ghi.
 *  M — admin_A: lưới Mẫu phiếu → Thêm mới (Lưu trống, rồi lưu 1 mẫu `QA-AUTOTEST W5KS <RUN> MP`) → Sửa → Sao chép → Xóa.
 *  S — admin_A: lưới Phiếu → Tìm kiếm nâng cao → Thêm mới (Lưu nháp/Hoàn thành trống, rồi tạo phiếu độc lập: điều hành
 *      chu_tri, biểu quyết thanh_vien) → nút theo dòng → Khởi chạy. thanh_vien: menu «Quản lý phiếu» → biểu quyết.
 *      chu_tri: lưới phiếu của người điều hành. admin_A: Xem kết quả → Kết thúc → Công bố.
 *  P — dựng phiên `QA-AUTOTEST W5KS <RUN>` (Công bố thẳng qua API — D-25) → form Sửa → tab Phiếu lấy ý kiến (Chọn từ danh sách,
 *      Tạo phiếu mới, tạo 1 phiếu gắn phiên, Lưu) · tab Nội dung. chu_tri: panel Quản trị tab Phiếu biểu quyết (Chạy phiếu
 *      trước và sau Xác nhận tham gia). thanh_vien: màn chờ → Phiếu lấy ý kiến khi chưa xác nhận.
 *  Cuối: xóa phiên (API), quét lưới Phiếu + Mẫu phiếu theo «W5KS <RUN>» — Đang biểu quyết thì Kết thúc trước rồi Xóa —
 *  đọc lại (D-01/D-02). Log chỉ alias (D-04).
 *
 *   node projects/HKG/survey-wave5.js
 */
const path = require('path');
const fs = require('fs');
let chromium;
try {
  ({ chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright')));
} catch (_) {
  ({ chromium } = require('playwright'));
}

const BASE = 'https://hopkhonggiay.ddns.net';
const RUN_ID = new Date(Date.now() + 7 * 3600e3).toISOString().replace(/[-:T]/g, '').slice(0, 12);
const TAG = `W5KS ${RUN_ID}`;
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `survey-wave5-${STAMP}`);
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
const NAME = { chu_tri: 'QA-AUTOTEST Chủ trì', thanh_vien: 'QA-AUTOTEST Thành viên' };
const isoNoZ = (d) => d.toISOString().slice(0, 19);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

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
    const modal = [...document.querySelectorAll('.ant-modal-container,.ant-modal-content,.ant-drawer-content,.ant-popover-inner,.ant-popconfirm')].filter(vis).pop();
    const root = modal || document;
    return {
      url: location.pathname + location.search,
      headings: u([...document.querySelectorAll('h1,h2,h3,h4,h5,.ant-drawer-title,.ant-modal-title,.ant-card-head-title')].filter(vis).map(txt)).slice(0, 15),
      tabs: u([...document.querySelectorAll('.ant-tabs-tab')].filter(vis).map((t) => txt(t) + (t.classList.contains('ant-tabs-tab-active') ? ' *' : ''))),
      buttons: u([...root.querySelectorAll('button,a.btn,[role=button],[role=menuitem],[role=tab]')].filter(vis).map(txt))
        .filter((b) => b.length < 70 && !/^(Đăng xuất|Đóng menu|Previous|Next|Today|Day|Week|Month|Year|Agenda)$/.test(b)).slice(0, 90),
      iconButtons: u([...root.querySelectorAll('button')].filter(vis).filter((b) => !b.innerText.trim()).map((b) => b.getAttribute('aria-label') || b.title || (b.querySelector('[class*=anticon]') || {}).className || '')).slice(0, 40),
      inputs: [...root.querySelectorAll('input,textarea,[contenteditable=true]')].filter((e) => vis(e) || e.type === 'file').map((e) => ({ tag: e.tagName.toLowerCase(), type: e.type || '', id: e.id || '', ph: e.placeholder || e.getAttribute('aria-placeholder') || '', val: (e.type === 'checkbox' || e.type === 'radio') ? (e.checked ? 'checked' : '') : (e.value || '').slice(0, 60), accept: e.getAttribute('accept'), maxlength: e.getAttribute('maxlength'), dis: !!e.disabled })).slice(0, 50),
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
      tableHead: u([...document.querySelectorAll('.ant-table-thead th')].filter(vis).map(txt)),
      rows: [...document.querySelectorAll('.ant-table-tbody tr.ant-table-row')].filter(vis).slice(0, 6).map((r) => txt(r).slice(0, 200)),
      empty: u([...document.querySelectorAll('.ant-empty-description,.ant-table-placeholder')].filter(vis).map(txt)),
      toasts: u([...document.querySelectorAll('.ant-message-notice,.ant-notification-notice,[role=alert],.ant-form-item-explain-error')].filter(vis).map(txt)),
      modal: modal ? modal.innerText.replace(/\s+/g, ' ').slice(0, 1500) : null,
      text: document.body.innerText.replace(/\s+/g, ' ').slice(0, 2000),
    };
  });
}

async function login(browser, alias) {
  const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } });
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
const dlg = async (page) => (await visibleLast(page.locator('[role=dialog].ant-modal, .ant-drawer-content'))) || null;
const dlgBtn = async (page, re) => {
  for (const sc of ['.ant-modal-confirm', '.ant-popconfirm', '.ant-popover', '[role=dialog]', '.ant-drawer-content']) {
    const box = await visibleLast(page.locator(sc).filter({ has: page.locator('button').filter({ hasText: re }) }));
    if (box) { await box.locator('button').filter({ hasText: re }).last().click().catch(() => null); return sc; }
  }
  return null;
};
const closeAll = async (page) => {
  for (let i = 0; i < 3; i++) {
    const d = await dlg(page);
    if (!d) break;
    if (!(await btn(page, /^(Hủy|Huỷ|Đóng)$/, d))) await page.keyboard.press('Escape').catch(() => null);
    await page.waitForTimeout(1000);
    if (await dlgBtn(page, /^(Xác nhận|Đồng ý|OK|Có)$/)) await page.waitForTimeout(1000);
  }
};
const fieldInput = (scope, labelRe) => scope.locator('.ant-form-item').filter({ has: scope.locator('.ant-form-item-label').filter({ hasText: labelRe }) }).locator('input:not([type=checkbox]):not([type=radio]), textarea').first();
const pickSelect = async (page, scope, labelRe, text) => {
  const fi = scope.locator('.ant-form-item').filter({ has: scope.locator('.ant-form-item-label').filter({ hasText: labelRe }) }).first();
  if (!(await fi.count())) return 'không thấy trường';
  const sel = fi.locator('.ant-select-selector, input').first();
  await sel.click().catch(() => null);
  await page.keyboard.type(text.split(' ').pop(), { delay: 40 });
  await page.waitForTimeout(2500);
  const opt = await visibleLast(page.locator('.ant-select-dropdown .ant-select-item-option, .ant-select-tree-node-content-wrapper, .ant-cascader-menu-item').filter({ hasText: text }));
  if (!opt) { await page.keyboard.press('Escape'); return 'không thấy lựa chọn'; }
  await opt.click().catch(() => null);
  await page.keyboard.press('Escape').catch(() => null);
  await page.waitForTimeout(600);
  return 'đã chọn';
};
const modalBy = (page, re, notRe = /Cập nhật phiên họp|Danh sách phiên họp/) => visibleLast(page.locator('.ant-modal-container, .ant-modal-content, .ant-drawer-content, .ant-drawer-content-wrapper, .ant-drawer-section').filter({ hasText: re }).filter({ hasNotText: notRe }));
const titleIn = (d) => d.locator('input[maxlength="256"]').first();
const contentIn = (d) => d.locator('textarea[id^="q-content"]').first();
const fillEmpty = async (d) => {
  for (const loc of [d.locator('textarea[id^="q-content"]'), d.locator('input[id^="answer_"]:not([disabled])')]) {
    const n = await loc.count();
    for (let i = 0; i < n; i++) if (!(await loc.nth(i).inputValue().catch(() => 'x'))) await loc.nth(i).fill(`QA-AUTOTEST ${i + 1}`).catch(() => null);
  }
};
const blur = async (page, d) => { await (d.locator ? d : page).locator('.ant-modal-title, .ant-drawer-title').first().click({ force: true }).catch(() => null); await page.waitForTimeout(500); };
const DD = '.ant-select-dropdown:not(.ant-select-dropdown-hidden)';
const OPTS = DD + ' [role=option], ' + DD + ' .ant-select-item, ' + DD + ' .ant-select-tree-treenode';
const ddText = (page) => page.locator(DD).last().innerText().then((t) => t.replace(/[0-9a-f]{8}-[0-9a-f-]{27}/g, '').replace(/email:\s*\S+/g, '').replace(/\s+/g, ' ').trim().slice(0, 400)).catch(() => '');
const pickNth = async (page, d, idx, text) => {
  const sel = d.locator('.ant-select').nth(idx);
  if (!(await sel.count())) return 'không thấy ô chọn #' + idx;
  await sel.click({ force: true }).catch(() => null);
  await page.waitForTimeout(2500);
  const before = await ddText(page);
  await page.keyboard.type(text.split(' ').slice(-2).join(' '), { delay: 40 });
  await page.waitForTimeout(3000);
  const seen = await ddText(page);
  const opt = page.locator(DD).last().getByText(text, { exact: false }).first();
  const info = `trước gõ: ${before} ; sau gõ: ${seen}`;
  if (!(await opt.count())) { await blur(page, d); return 'không thấy lựa chọn; ' + info; }
  await opt.click().catch(() => null);
  await page.waitForTimeout(800);
  await blur(page, d);
  return 'đã chọn; ' + info;
};
const rowAct = async (row, label) => {
  const b = row.locator(`button[aria-label="${label}"], button[title="${label}"], a[aria-label="${label}"]`).first();
  if (await b.count()) { await b.click().catch(() => null); return true; }
  const t = row.locator('button, a').filter({ hasText: new RegExp('^\\s*' + label + '\\s*$') }).first();
  if (await t.count()) { await t.click().catch(() => null); return true; }
  return false;
};
const rowOf = (page, text) => page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: text });
const rowButtons = (row) => row.locator('button, a').evaluateAll((els) => els.map((b) => b.getAttribute('aria-label') || b.title || b.innerText.trim() || (b.querySelector('[class*=anticon]') || {}).className || ''));
const searchList = async (page, text) => {
  const s = page.locator('input[type=search], input[placeholder*="Tìm" i]').first();
  if (await s.count()) { await s.fill(text).catch(() => null); await s.press('Enter').catch(() => null); await page.waitForTimeout(3000); return true; }
  return false;
};

(async () => {
  const browser = await chromium.launch({ headless: true });
  const report = { fingerprint: { url: BASE, time: new Date().toISOString(), tag: TAG, runId: RUN_ID, bundle: null }, steps: [], writes: [], notes: {} };
  const log = async (who, step, page, extra = {}) => {
    const s = await snap(page).catch((e) => ({ err: String(e).slice(0, 200) }));
    report.steps.push({ who, step, ...extra, ...s, text: (s.text || '').slice(0, 900), shot: await shot(page, `${report.steps.length + 1}-${who}-${step}`) });
    console.log('·', who, step, JSON.stringify(extra).slice(0, 140));
    return s;
  };
  const watchWrites = (page, who) => page.on('response', async (r) => {
    const m = r.request().method();
    if (m === 'GET' || !/\/api\/|\/odata\//.test(r.url())) return;
    const w = { who, method: m, path: new URL(r.url()).pathname, status: r.status() };
    if (r.status() >= 400) w.err = (await r.text().catch(() => '')).slice(0, 300);
    report.writes.push(w);
  });
  const N = report.notes;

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

  let MEETING_ID = null;
  let tv = null;
  let ct = null;
  try {
    // ───── M · Mẫu phiếu ─────
    {
      const page = adm.page;
      const MP = `QA-AUTOTEST ${TAG} MP`;
      await page.goto(BASE + '/admin/votings', { waitUntil: 'networkidle' });
      await page.waitForTimeout(3000);
      await log('admin_A', 'mp-luoi', page);
      await btn(page, /^\s*Thêm mới\s*$/);
      await page.waitForTimeout(2500);
      await log('admin_A', 'mp-them-moi', page);
      let d = (await dlg(page)) || page;
      await btn(page, /^\s*Lưu\s*$/, d);
      await page.waitForTimeout(1500);
      await log('admin_A', 'mp-luu-trong', page);
      d = (await modalBy(page, /mẫu phiếu/i)) || page;
      await titleIn(d).fill('   ' + MP + '   ').catch((e) => (N.mpTitleErr = String(e).slice(0, 120)));
      await d.locator('input[type=text]:not([maxlength])').first().fill('QA-AUTOTEST mô tả').catch(() => null);
      await contentIn(d).fill('QA-AUTOTEST vấn đề 1').catch((e) => (N.mpContentErr = String(e).slice(0, 120)));
      await log('admin_A', 'mp-da-nhap', page);
      if (await btn(page, /Thêm vấn đề/, d)) {
        await page.waitForTimeout(1000);
        await d.locator('.ant-radio-wrapper').filter({ hasText: /Chọn 1 phương án/ }).last().click().catch(() => null);
        await page.waitForTimeout(800);
        await log('admin_A', 'mp-van-de-2-chon-1', page);
        await btn(page, /Thêm phương án/, d);
        await page.waitForTimeout(600);
        await d.locator('.ant-radio-wrapper').filter({ hasText: /Chọn nhiều phương án/ }).last().click().catch(() => null);
        await page.waitForTimeout(600);
        await log('admin_A', 'mp-van-de-2-chon-nhieu', page);
        await btn(page, /Nhân bản/, d);
        await page.waitForTimeout(800);
        await log('admin_A', 'mp-sau-nhan-ban', page);
        await fillEmpty(d);
        await log('admin_A', 'mp-sau-dien-van-de-2', page);
      }
      await btn(page, /^\s*Lưu\s*$/, d);
      await page.waitForTimeout(2500);
      await log('admin_A', 'mp-sau-luu', page);
      await closeAll(page);
      await btn(page, /^\s*Thêm mới\s*$/);
      await page.waitForTimeout(2000);
      d = (await modalBy(page, /mẫu phiếu/i)) || page;
      await titleIn(d).fill(MP).catch(() => null);
      await contentIn(d).fill('QA-AUTOTEST trùng').catch(() => null);
      await btn(page, /^\s*Lưu\s*$/, d);
      await page.waitForTimeout(2500);
      await log('admin_A', 'mp-luu-trung-tieu-de', page);
      await closeAll(page);
      await searchList(page, TAG);
      await log('admin_A', 'mp-tim-sau-luu', page);
      const row = rowOf(page, MP).first();
      N.mpRowButtons = (await row.count()) ? await rowButtons(row) : null;
      if (await row.count()) {
        for (const [k, re] of [['sua', /Sửa/], ['sao-chep', /Sao chép/]]) {
          const b = row.locator(`button[aria-label*="${k === 'sua' ? 'Sửa' : 'Sao chép'}"], button[title*="${k === 'sua' ? 'Sửa' : 'Sao chép'}"]`).first();
          if (await b.count()) await b.click().catch(() => null); else await btn(page, re, row);
          await page.waitForTimeout(2500);
          const md = (await dlg(page)) || page;
          await log('admin_A', 'mp-' + k, page, { tieuDe: await titleIn(md).inputValue().catch(() => null), noiDung: await contentIn(md).inputValue().catch(() => null) });
          await closeAll(page);
        }
        const del = row.locator('button[aria-label*="Xóa"], button[title*="Xóa"]').first();
        if (await del.count()) await del.click().catch(() => null); else await btn(page, /Xóa/, row);
        await page.waitForTimeout(1500);
        await log('admin_A', 'mp-xoa-hoi', page);
        N.mpDeleteConfirm = await dlgBtn(page, /^(Xóa|Đồng ý|Xác nhận|OK|Có)$/);
        await page.waitForTimeout(2000);
        await log('admin_A', 'mp-xoa-xong', page);
      }
    }

    // ───── S · Phiếu độc lập ─────
    const SV = `QA-AUTOTEST ${TAG} PDL`;
    {
      const page = adm.page;
      await page.goto(BASE + '/admin/surveys', { waitUntil: 'networkidle' });
      await page.waitForTimeout(3000);
      await log('admin_A', 'pl-luoi', page);
      if (await btn(page, /Tìm kiếm nâng cao/)) { await page.waitForTimeout(2000); await log('admin_A', 'pl-tim-nang-cao', page); await closeAll(page); await page.keyboard.press('Escape'); }
      await btn(page, /^\s*Thêm mới\s*$/);
      await page.waitForTimeout(3000);
      await log('admin_A', 'pl-them-moi', page);
      let d = (await modalBy(page, /phiếu biểu quyết/i)) || page;
      for (const re of [/Lưu nháp/, /Hoàn thành/]) {
        if (await btn(page, re, d)) { await page.waitForTimeout(1500); await log('admin_A', 'pl-trong-' + (re.source.includes('nháp') ? 'luu-nhap' : 'hoan-thanh'), page); }
      }
      d = (await modalBy(page, /phiếu biểu quyết/i)) || page;
      await d.locator('.ant-select').nth(0).click({ force: true }).catch(() => null);
      await page.waitForTimeout(2000);
      N.plTemplateOptions = await ddText(page);
      await log('admin_A', 'pl-dropdown-mau-phieu', page);
      await blur(page, d);
      await titleIn(d).fill(SV).catch((e) => (N.plTitleErr = String(e).slice(0, 120)));
      N.plPickOperator = await pickNth(page, d, 1, NAME.chu_tri);
      N.plPickVoter = await pickNth(page, d, 2, NAME.thanh_vien);
      await contentIn(d).fill('QA-AUTOTEST vấn đề 1').catch((e) => (N.plContentErr = String(e).slice(0, 120)));
      const rdEnd = d.locator('.ant-radio-wrapper').filter({ hasText: /thời điểm kết thúc/i }).first();
      await rdEnd.click().catch(() => null);
      await page.waitForTimeout(700);
      await d.locator('#survey-datetime').click().catch(() => null);
      await page.waitForTimeout(1200);
      await log('admin_A', 'pl-chon-thoi-diem-ket-thuc', page, { dis: await d.locator('#survey-datetime').isDisabled().catch(() => null) });
      await blur(page, d);
      const rdDur = d.locator('.ant-radio-wrapper').filter({ hasText: /Chọn thời gian biểu quyết/i }).first();
      await rdDur.click().catch(() => null);
      await page.waitForTimeout(700);
      const addon = (t) => d.locator('.ant-input-group-wrapper, .ant-input-number-group-wrapper, .ant-space-compact, .ant-input-group').filter({ hasText: new RegExp('^\\s*' + t + '\\s*$') }).locator('input').first();
      await addon('giờ').fill('1').catch((e) => (N.plHourErr = String(e).slice(0, 100)));
      await addon('phút').fill('0').catch(() => null);
      await log('admin_A', 'pl-chon-thoi-gian', page);
      await d.locator('.ant-switch').first().click().catch(() => null);
      await page.waitForTimeout(500);
      await log('admin_A', 'pl-da-nhap', page, { operator: N.plPickOperator, voter: N.plPickVoter });
      await btn(page, /Hoàn thành/, d);
      await page.waitForTimeout(3000);
      await log('admin_A', 'pl-sau-hoan-thanh', page);
      await closeAll(page);
      await page.goto(BASE + '/admin/surveys', { waitUntil: 'networkidle' });
      await page.waitForTimeout(2500);
      await searchList(page, TAG);
      await log('admin_A', 'pl-tim-sau-tao', page);
      const row = rowOf(page, SV).first();
      N.plRowButtonsHoanThanh = (await row.count()) ? await rowButtons(row) : null;
      N.plRowText = (await row.count()) ? (await row.innerText()).replace(/\s+/g, ' ') : null;
      if (await row.count()) {
        N.plRunClicked = await rowAct(row, 'Chạy phiếu');
        await page.waitForTimeout(1500);
        await log('admin_A', 'pl-khoi-chay-hoi', page);
        N.plRunConfirm = await dlgBtn(page, /^(Chạy phiếu|Chạy|Khởi chạy|Đồng ý|Xác nhận|OK|Có)$/);
        await page.waitForTimeout(2500);
        await log('admin_A', 'pl-sau-khoi-chay', page);
        N.plRowButtonsDangBQ = await rowButtons(rowOf(page, SV).first()).catch(() => null);
        N.plRowTextDangBQ = await rowOf(page, SV).first().innerText().then((t) => t.replace(/\s+/g, ' ')).catch(() => null);
        if (await rowAct(rowOf(page, SV).first(), 'Xóa')) {
          await page.waitForTimeout(1200);
          await log('admin_A', 'pl-xoa-khi-dang-chay-hoi', page);
          await dlgBtn(page, /^(Xóa|Đồng ý|Xác nhận|OK|Có)$/);
          await page.waitForTimeout(2000);
          await log('admin_A', 'pl-xoa-khi-dang-chay-ket-qua', page);
        }
        if (await rowAct(rowOf(page, SV).first(), 'Sửa')) {
          await page.waitForTimeout(2500);
          await log('admin_A', 'pl-sua-khi-dang-chay', page);
          await closeAll(page);
        }
      }
    }

    // thanh_vien biểu quyết · chu_tri xem lưới
    tv = await login(browser, 'thanh_vien');
    watchWrites(tv.page, 'thanh_vien');
    ct = await login(browser, 'chu_tri');
    watchWrites(ct.page, 'chu_tri');
    for (const [alias, s] of [['thanh_vien', tv], ['chu_tri', ct]]) {
      const page = s.page;
      await clickText(page, /^\s*Quản lý phiếu\s*$/, '.ant-menu-submenu-title, .ant-menu-item, li, span');
      await page.waitForTimeout(1500);
      N['menuPhieu_' + alias] = await page.evaluate(() => [...document.querySelectorAll('.ant-menu-sub .ant-menu-item, .ant-menu-item')].filter((e) => e.getClientRects().length).map((e) => ({ t: e.innerText.trim(), href: (e.querySelector('a') || {}).getAttribute ? e.querySelector('a').getAttribute('href') : null })));
      await log(alias, 'menu-quan-ly-phieu', page);
      for (const r of ['/admin/surveys', '/admin/votings']) {
        await page.goto(BASE + r, { waitUntil: 'networkidle' }).catch(() => null);
        await page.waitForTimeout(3000);
        await searchList(page, TAG);
        const row = rowOf(page, SV).first();
        await log(alias, 'trang' + r.replace(/\//g, '-'), page, { thayPhieu: await row.count(), nut: (await row.count()) ? await rowButtons(row) : null });
      }
      await page.goto(BASE + '/admin', { waitUntil: 'networkidle' }).catch(() => null);
      await page.waitForTimeout(2500);
      await clickText(page, /^\s*Quản lý phiếu\s*$/, '.ant-menu-submenu-title, .ant-menu-item, li, span');
      await page.waitForTimeout(1000);
      await clickText(page, /^\s*Phiếu của tôi\s*$/, '.ant-menu-item, li, a, span');
      await page.waitForTimeout(3500);
      N['myUrl_' + alias] = page.url().replace(BASE, '');
      await searchList(page, TAG);
      const row = rowOf(page, SV).first();
      await log(alias, 'phieu-cua-toi', page, { thayPhieu: await row.count(), nut: (await row.count()) ? await rowButtons(row) : null });
    }
    {
      const page = tv.page;
      await page.goto(BASE + N.myUrl_thanh_vien, { waitUntil: 'networkidle' }).catch(() => null);
      await page.waitForTimeout(4000);
      let row = rowOf(page, SV).first();
      if (!(await row.count())) { await searchList(page, TAG); row = rowOf(page, SV).first(); }
      N.tvRowFound = await row.count();
      if (await row.count()) {
        N.tvRowBeforeVote = await rowButtons(row);
        if (!(await rowAct(row, 'Tham gia biểu quyết'))) await rowAct(row, 'Xem phiếu');
        await page.waitForTimeout(2500);
        await log('thanh_vien', 'bq-mo', page);
        const d = (await modalBy(page, /QA-AUTOTEST/)) || (await dlg(page)) || page;
        await d.locator('.ant-radio-wrapper, .ant-checkbox-wrapper, label').filter({ hasText: /^\s*Đồng ý\s*$/ }).first().click().catch(() => null);
        await page.waitForTimeout(600);
        await log('thanh_vien', 'bq-da-chon', page);
        await btn(page, /^(Gửi phiếu|Gửi|Biểu quyết|Gửi biểu quyết|Xác nhận|Lưu)$/, d);
        await page.waitForTimeout(1500);
        N.tvVoteConfirm = await dlgBtn(page, /^(Đồng ý|Xác nhận|OK|Có|Gửi)$/);
        await page.waitForTimeout(2000);
        await log('thanh_vien', 'bq-sau-gui', page);
        await closeAll(page);
        await page.reload({ waitUntil: 'networkidle' }).catch(() => null);
        await page.waitForTimeout(3000);
        N.tvRowAfterVote = await rowButtons(rowOf(page, SV).first()).catch(() => null);
        if (await rowAct(rowOf(page, SV).first(), 'Tham gia biểu quyết')) {
          await page.waitForTimeout(2500);
          await log('thanh_vien', 'bq-mo-lan-2', page);
          const d2 = (await modalBy(page, /QA-AUTOTEST/)) || (await dlg(page)) || page;
          await d2.locator('.ant-radio-wrapper, .ant-checkbox-wrapper, label').filter({ hasText: /^\s*Không đồng ý\s*$/ }).first().click().catch(() => null);
          await btn(page, /^(Gửi phiếu|Gửi|Biểu quyết|Gửi biểu quyết|Xác nhận|Lưu|Cập nhật)$/, d2);
          await page.waitForTimeout(1500);
          await dlgBtn(page, /^(Đồng ý|Xác nhận|OK|Có|Gửi)$/);
          await page.waitForTimeout(2000);
          await log('thanh_vien', 'bq-sau-gui-lan-2', page);
          await closeAll(page);
        }
      }
    }
    {
      const page = adm.page;
      await page.goto(BASE + '/admin/surveys', { waitUntil: 'networkidle' });
      await page.waitForTimeout(2500);
      await searchList(page, TAG);
      const openResult = async () => {
        const row = rowOf(page, SV).first();
        if (!(await rowAct(row, 'Xem kết quả'))) await rowAct(row, 'Xem');
        await page.waitForTimeout(2500);
      };
      await openResult();
      await log('admin_A', 'kq-dang-bq', page);
      if (await btn(page, /Xem chi tiết/)) { await page.waitForTimeout(2000); await log('admin_A', 'kq-xem-chi-tiet', page); await page.keyboard.press('Escape'); await page.waitForTimeout(800); }
      if (await btn(page, /^\s*Kết thúc\s*$/)) {
        await page.waitForTimeout(1200);
        await log('admin_A', 'kq-ket-thuc-hoi', page);
        N.endConfirm = await dlgBtn(page, /^(Kết thúc|Đồng ý|Xác nhận|OK|Có)$/);
        await page.waitForTimeout(2500);
        await log('admin_A', 'kq-sau-ket-thuc', page);
      }
      await closeAll(page);
      await page.reload({ waitUntil: 'networkidle' });
      await page.waitForTimeout(2500);
      await searchList(page, TAG);
      N.plRowButtonsKetThuc = await rowButtons(rowOf(page, SV).first()).catch(() => null);
      await openResult();
      await log('admin_A', 'kq-ket-thuc', page);
      if (await btn(page, /^\s*Công bố\s*$/)) {
        await page.waitForTimeout(1200);
        await log('admin_A', 'kq-cong-bo-hoi', page);
        N.pubConfirm = await dlgBtn(page, /^(Công bố|Đồng ý|Xác nhận|OK|Có)$/);
        await page.waitForTimeout(2500);
        await log('admin_A', 'kq-sau-cong-bo', page);
      }
      await closeAll(page);
      await page.reload({ waitUntil: 'networkidle' });
      await page.waitForTimeout(2500);
      await searchList(page, TAG);
      N.plRowButtonsCongBo = await rowButtons(rowOf(page, SV).first()).catch(() => null);
      await log('admin_A', 'pl-luoi-sau-cong-bo', page);
    }
    {
      const page = tv.page;
      await page.goto(BASE + N.myUrl_thanh_vien, { waitUntil: 'networkidle' }).catch(() => null);
      await page.waitForTimeout(2500);
      await searchList(page, TAG);
      N.tvRowCongBo = await rowButtons(rowOf(page, SV).first()).catch(() => null);
      await log('thanh_vien', 'pl-luoi-sau-cong-bo', page);
    }

    // ───── P · Phiếu trong phiên ─────
    const ids = {};
    for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) ids[a] = ((await api('GET', '/api/identity/users/by-username/' + encodeURIComponent(loadAlias(a).user))).json || {}).id;
    const demo = await api('GET', `/odata/Meetings?$filter=startswith(Title,'QA-AUTOTEST-FIX-QC')&$select=Id,Title`);
    const dc = await api('GET', '/api/meeting-config/' + (demo.json.value[0].Id || demo.json.value[0].id));
    const demoCfg = dc.json.meetingInformation;
    const from = new Date(Date.now() + 60 * 60e3);
    const to = new Date(from.getTime() + 60 * 60e3);
    const TITLE = `QA-AUTOTEST ${TAG}`;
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
    const PG = `QA-AUTOTEST ${TAG} PGP`;
    if (MEETING_ID) {
      const page = adm.page;
      await page.goto(BASE + '/admin/meetings', { waitUntil: 'networkidle' });
      await page.waitForTimeout(3000);
      await searchList(page, TAG);
      const ed = rowOf(page, TITLE).first().locator('button[aria-label="Sửa"]');
      if (await ed.count()) { await ed.first().click().catch(() => null); await page.waitForTimeout(4000); }
      await clickText(page, /^\s*Phiếu lấy ý kiến\s*$/, '.ant-tabs-tab');
      await page.waitForTimeout(2500);
      await log('admin_A', 'phien-tab-phieu', page);
      const modalText = async (m) => (m ? (await m.innerText()).replace(/\s+/g, ' ').slice(0, 1500) : null);
      const closeModal = async (m) => { if (m) { if (!(await btn(page, /^(Hủy|Huỷ)$/, m))) await m.locator('.ant-modal-close, .ant-drawer-close').first().click().catch(() => null); await page.waitForTimeout(1200); await dlgBtn(page, /^(Đồng ý|Xác nhận|OK|Có)$/); } };
      if (await btn(page, /Chọn từ danh sách/)) {
        await page.waitForTimeout(2500);
        const m = await modalBy(page, /Chọn từ danh sách/);
        await log('admin_A', 'phien-chon-tu-danh-sach', page, { modal2: await modalText(m), coPhieuDocLap: m ? await m.getByText(SV).count() : null });
        await closeModal(m);
      }
      if (await btn(page, /Thêm phiếu lấy ý kiến/)) {
        await page.waitForTimeout(2000);
        await log('admin_A', 'phien-them-phieu-lay-y-kien', page, { modal2: await modalText(await modalBy(page, /phiếu/i)) });
        const m = await modalBy(page, /phiếu/i);
        if (m && !/Cập nhật phiên/.test(await m.innerText())) await closeModal(m);
      }
      if (await btn(page, /Tạo phiếu mới/)) {
        await page.waitForTimeout(3000);
        const d = await modalBy(page, /Tạo mới phiếu/);
        await log('admin_A', 'phien-tao-phieu-moi', page, { modal2: await modalText(d) });
        if (d) {
          await titleIn(d).fill(PG).catch((e) => (N.pgTitleErr = String(e).slice(0, 120)));
          await contentIn(d).fill('QA-AUTOTEST vấn đề 1').catch(() => null);
          await d.locator('.ant-switch').nth(1).click().catch(() => null);
          await page.waitForTimeout(2500);
          N.pgSelectsAfterSync = await d.locator('.ant-select').evaluateAll((ss) => ss.map((s) => s.innerText.replace(/\s+/g, ' ').slice(0, 160)));
          await log('admin_A', 'phien-phieu-bat-dong-bo', page, { modal2: await modalText(d) });
          if (!/Chủ trì/.test(N.pgSelectsAfterSync.join(' '))) {
            N.pgPickOp = await pickNth(page, d, 1, NAME.chu_tri);
            N.pgPickVoter = await pickNth(page, d, 2, NAME.thanh_vien);
          }
          await log('admin_A', 'phien-phieu-da-nhap', page, { modal2: await modalText(d) });
          await btn(page, /Hoàn thành/, d);
          await page.waitForTimeout(3000);
          await log('admin_A', 'phien-phieu-sau-hoan-thanh', page, { modal2: await modalText(await modalBy(page, /Tạo mới phiếu/)) });
          await closeModal(await modalBy(page, /Tạo mới phiếu/));
        }
      }
      N.phienPhieuRows = await page.locator('[role=dialog] .ant-table-tbody tr.ant-table-row').evaluateAll((rs) => rs.map((r) => r.innerText.replace(/\s+/g, ' ').slice(0, 160))).catch(() => null);
      await clickText(page, /^\s*Nội dung phiên họp\s*$/, '.ant-tabs-tab');
      await page.waitForTimeout(2000);
      await log('admin_A', 'phien-tab-noi-dung', page);
      const saveDlg = await visibleLast(page.locator('[role=dialog].ant-modal').filter({ hasText: 'Cập nhật phiên họp' }));
      if (saveDlg) { await btn(page, /^\s*Lưu\s*$/, saveDlg); await page.waitForTimeout(3000); await log('admin_A', 'phien-sau-luu', page); }
      await closeAll(page);
      await page.goto(BASE + '/admin/surveys', { waitUntil: 'networkidle' });
      await page.waitForTimeout(2500);
      await searchList(page, TAG);
      await log('admin_A', 'pl-luoi-co-phieu-phien', page, { noiSuDung: (await rowOf(page, PG).count()) ? (await rowOf(page, PG).first().innerText()).replace(/\s+/g, ' ') : null });
    }
    if (MEETING_ID) {
      const page = ct.page;
      const panel = async (step) => {
        await page.goto(BASE + '/admin/meetings?administrationMeetingId=' + MEETING_ID, { waitUntil: 'networkidle' }).catch(() => null);
        await page.waitForTimeout(5000);
        await clickText(page, /^\s*Phiếu biểu quyết\s*$/, '.ant-tabs-tab, [role=tab]');
        await page.waitForTimeout(2500);
        const row = page.locator('.ant-table-tbody tr').filter({ hasText: PG }).first();
        return log('chu_tri', step, page, { nut: (await row.count()) ? await rowButtons(row) : null });
      };
      const pgRow = () => page.locator('.ant-table-tbody tr').filter({ hasText: PG }).first();
      await panel('panel-phieu-truoc-xac-nhan');
      if (await rowAct(pgRow(), 'Chạy phiếu')) {
        await page.waitForTimeout(1500);
        N.ctRunBeforeConfirm = await dlgBtn(page, /^(Đồng ý|Xác nhận|OK|Có|Khởi chạy|Chạy)$/);
        await page.waitForTimeout(2000);
        await log('chu_tri', 'panel-chay-truoc-xac-nhan', page);
      }
      await page.goto(BASE + '/admin/scheduler?meetingId=' + MEETING_ID, { waitUntil: 'networkidle', timeout: 45000 }).catch(() => null);
      await page.waitForTimeout(5000);
      if (await clickText(page, /^\s*Phiếu lấy ý kiến\s*$/, '.ant-menu-item, li, a, [role=menuitem], span')) { await page.waitForTimeout(2500); await log('chu_tri', 'man-cho-phieu', page); }
      await clickText(page, /^\s*Thông tin\s*$/, '.ant-menu-item, li, a, [role=menuitem], span');
      await page.waitForTimeout(1200);
      await btn(page, /^Xác nhận tham gia$/);
      await page.waitForTimeout(1500);
      await dlgBtn(page, /^(Đồng ý|Xác nhận|OK)$/);
      await page.waitForTimeout(2500);
      await panel('panel-phieu-sau-xac-nhan');
      if (await rowAct(pgRow(), 'Chạy phiếu')) {
        await page.waitForTimeout(1500);
        N.ctRunAfterConfirm = await dlgBtn(page, /^(Đồng ý|Xác nhận|OK|Có|Khởi chạy|Chạy)$/);
        await page.waitForTimeout(2500);
        await log('chu_tri', 'panel-chay-sau-xac-nhan', page);
      }
    }
    if (MEETING_ID) {
      const page = tv.page;
      await page.goto(BASE + '/admin/scheduler?meetingId=' + MEETING_ID, { waitUntil: 'networkidle', timeout: 45000 }).catch(() => null);
      await page.waitForTimeout(5000);
      if (await clickText(page, /^\s*Phiếu lấy ý kiến\s*$/, '.ant-menu-item, li, a, [role=menuitem], span')) {
        await page.waitForTimeout(2500);
        const row = page.locator('.ant-table-tbody tr').filter({ hasText: PG }).first();
        await log('thanh_vien', 'man-cho-phieu-chua-xac-nhan', page, { nut: (await row.count()) ? await rowButtons(row) : null });
        if (await row.count() && (await btn(page, /Biểu quyết/, row) || await row.locator('button').first().click().then(() => true).catch(() => false))) {
          await page.waitForTimeout(2000);
          await log('thanh_vien', 'man-cho-bam-bieu-quyet-chua-xac-nhan', page);
          await closeAll(page);
        }
      }
    }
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
    for (const r of ['/admin/surveys', '/admin/votings']) {
      for (let round = 0; round < 6; round++) {
        await page.goto(BASE + r, { waitUntil: 'networkidle' }).catch(() => null);
        await page.waitForTimeout(2500);
        await searchList(page, TAG);
        const row = rowOf(page, TAG).first();
        if (!(await row.count())) break;
        const t = (await row.innerText()).replace(/\s+/g, ' ');
        if (/Đang biểu quyết/.test(t)) {
          await rowAct(row, 'Xem kết quả');
          await page.waitForTimeout(2000);
          await btn(page, /^\s*Kết thúc\s*$/);
          await page.waitForTimeout(1000);
          await dlgBtn(page, /^(Kết thúc|Đồng ý|Xác nhận|OK|Có)$/);
          await page.waitForTimeout(2000);
          cl.steps.push(r + ' kết thúc trước khi xóa');
          await closeAll(page);
          continue;
        }
        const del = row.locator('button[aria-label*="Xóa"], button[title*="Xóa"]').first();
        if (await del.count()) await del.click().catch(() => null); else await btn(page, /Xóa/, row);
        await page.waitForTimeout(1200);
        const ok = await dlgBtn(page, /^(Xóa|Đồng ý|Xác nhận|OK|Có)$/);
        await page.waitForTimeout(2000);
        const toast = await page.locator('.ant-message-notice, .ant-notification-notice').allInnerTexts().catch(() => []);
        cl.steps.push(`${r} xóa "${t.slice(0, 60)}" confirm=${ok} toast=${toast.join('|').slice(0, 120)}`);
      }
      await page.goto(BASE + r, { waitUntil: 'networkidle' }).catch(() => null);
      await page.waitForTimeout(2500);
      await searchList(page, TAG);
      cl[r] = await rowOf(page, TAG).count();
    }
    cl.verdict = cl.phienCon === 0 && cl['/admin/surveys'] === 0 && cl['/admin/votings'] === 0 ? 'sạch' : 'CLEANUP_FAILED';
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

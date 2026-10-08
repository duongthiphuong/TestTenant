/**
 * Khảo sát control — wave 2 (Phiên họp: danh sách · tạo/sửa · thao tác theo trạng thái). CHỈ ĐỌC: không bấm Lưu / Gửi duyệt / Xóa / Hủy.
 * node projects/HKG/survey-wave2-meetings.js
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
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `survey-wave2-meetings-${STAMP}`);
fs.mkdirSync(OUT, { recursive: true });
const ACC = fs.readFileSync(path.join(__dirname, 'account.md'), 'utf8').split('\n');
const acc = (a) => { const c = ACC.find((x) => x.includes('`' + a + '`')).split('|').map((s) => s.trim()).filter(Boolean); return { user: c[1].replace(/`/g, ''), pass: c[2].replace(/`/g, '') }; };
const shot = (page, n) => page.screenshot({ path: path.join(OUT, n + '.png'), fullPage: true }).catch(() => null);

const readGrid = (page) =>
  page.evaluate(() => {
    const vis = (e) => e.offsetParent !== null || e.getClientRects().length > 0;
    const ths = [...document.querySelectorAll('.ant-table-thead th')].filter(vis);
    const cols = ths.map((th) => ({ title: th.innerText.replace(/\s+/g, ' ').trim(), sortable: th.classList.contains('ant-table-column-has-sorters'), sortOrder: th.getAttribute('aria-sort'), filter: !!th.querySelector('.ant-table-filter-trigger') }));
    const rows = [...document.querySelectorAll('.ant-table-tbody tr.ant-table-row')].filter(vis);
    const perRow = rows.map((r) => ({
      text: r.innerText.replace(/\s+/g, ' ').trim().slice(0, 200),
      actions: [...r.querySelectorAll('button')].map((b) => ({ label: b.getAttribute('aria-label') || b.innerText.trim(), disabled: b.disabled })),
      checkbox: !!r.querySelector('.ant-checkbox'),
      checkboxDisabled: !!r.querySelector('.ant-checkbox-disabled'),
    }));
    const pag = document.querySelector('.ant-pagination');
    const toolbar = [...document.querySelectorAll('button')].filter(vis).filter((b) => !b.closest('.ant-table') && !b.closest('aside') && !b.closest('header')).map((b) => ({ label: (b.innerText || b.getAttribute('aria-label') || '').trim(), disabled: b.disabled })).filter((x) => x.label);
    const inputs = [...document.querySelectorAll('input')].filter(vis).filter((i) => !i.closest('.ant-table')).map((i) => ({ ph: i.placeholder, type: i.type, maxlength: i.getAttribute('maxlength') }));
    return { cols, rowCount: rows.length, perRow, toolbar, inputs, pagination: pag ? pag.innerText.replace(/\s+/g, ' ').trim() : null };
  });

const readForm = (page) =>
  page.evaluate(() => {
    const vis = (e) => e.offsetParent !== null || e.getClientRects().length > 0;
    const root = [...document.querySelectorAll('.ant-drawer-content, .ant-modal-container, .ant-modal-content')].filter(vis).pop() || document.querySelector('main') || document.body;
    const title = (root.querySelector('.ant-drawer-title, .ant-modal-title, h1, h2, h3') || {}).innerText || null;
    const tabs = [...root.querySelectorAll('.ant-tabs-tab')].filter(vis).map((t) => ({ name: t.innerText.trim(), active: t.classList.contains('ant-tabs-tab-active'), disabled: t.classList.contains('ant-tabs-tab-disabled') }));
    const items = [...root.querySelectorAll('.ant-form-item')].filter(vis).map((fi) => {
      const lab = fi.querySelector('.ant-form-item-label label');
      const ctl = fi.querySelector('.ant-form-item-control');
      const inp = ctl && ctl.querySelector('input:not([type=hidden]), textarea');
      const kinds = [];
      if (ctl) {
        if (ctl.querySelector('.ant-select')) kinds.push(ctl.querySelector('.ant-select-multiple') ? 'select-multi' : 'select');
        if (ctl.querySelector('.ant-switch')) kinds.push('switch');
        if (ctl.querySelector('.ant-radio-group')) kinds.push('radio');
        if (ctl.querySelector('.ant-checkbox-wrapper')) kinds.push('checkbox');
        if (ctl.querySelector('.ant-picker')) kinds.push(ctl.querySelector('.ant-picker-range') ? 'date-range' : 'date');
        if (ctl.querySelector('.ant-input-number')) kinds.push('number');
        if (ctl.querySelector('.ant-upload')) kinds.push('upload');
        if (ctl.querySelector('textarea')) kinds.push('textarea');
        if (ctl.querySelector('[contenteditable=true], .ck-editor, .ql-editor, .tox')) kinds.push('richtext');
        if (!kinds.length && inp) kinds.push('input:' + inp.type);
      }
      return {
        label: lab ? lab.innerText.trim() : null,
        required: !!(lab && lab.classList.contains('ant-form-item-required')),
        kinds,
        maxlength: inp ? inp.getAttribute('maxlength') : null,
        placeholder: inp ? inp.placeholder : (ctl && ctl.querySelector('.ant-select-selection-placeholder') ? ctl.querySelector('.ant-select-selection-placeholder').innerText : null),
        pickerPlaceholders: ctl ? [...ctl.querySelectorAll('.ant-picker input')].map((x) => x.placeholder) : [],
        value: inp && inp.value ? inp.value : (ctl && ctl.querySelector('.ant-select-selection-item') ? [...ctl.querySelectorAll('.ant-select-selection-item')].map((x) => x.innerText).join(', ') : null),
        disabled: inp ? inp.disabled || inp.readOnly : !!(ctl && ctl.querySelector('.ant-select-disabled, .ant-switch-disabled, .ant-picker-disabled')),
        switchOn: ctl && ctl.querySelector('.ant-switch') ? ctl.querySelector('.ant-switch').classList.contains('ant-switch-checked') : null,
        error: ctl ? (ctl.querySelector('.ant-form-item-explain-error') || {}).innerText || null : null,
        extraText: ctl ? ctl.innerText.replace(/\s+/g, ' ').trim().slice(0, 120) : null,
      };
    });
    const buttons = [...root.querySelectorAll('button')].filter(vis).map((b) => ({ label: (b.innerText || b.getAttribute('aria-label') || '').trim(), disabled: b.disabled })).filter((x) => x.label);
    return { title, tabs, items, buttons, text: root.innerText.replace(/\s+/g, ' ').slice(0, 2500) };
  });

const openSelect = async (page, label) => {
  // mở dropdown của ô có nhãn label, đọc option, đóng bằng click vào tiêu đề
  const fi = page.locator('.ant-form-item').filter({ has: page.locator('.ant-form-item-label', { hasText: new RegExp('^\\s*' + label) }) }).first();
  if (!(await fi.count())) return null;
  const sel = fi.locator('.ant-select-selector, .ant-select').first();
  if (!(await sel.count())) return null;
  await sel.click().catch(() => null);
  await page.waitForTimeout(1500);
  const opts = await page.evaluate(() => {
    const d = [...document.querySelectorAll('.ant-select-dropdown, .ant-tree-select-dropdown')].filter((e) => e.offsetParent !== null).pop();
    if (!d) return null;
    const o = [...d.querySelectorAll('.ant-select-item-option, .ant-select-tree-treenode, .ant-select-item-group')].map((x) => x.innerText.replace(/\s+/g, ' ').trim());
    return { count: o.length, first: o.slice(0, 25), text: d.innerText.replace(/\s+/g, ' ').slice(0, 600) };
  });
  await page.keyboard.press('Tab').catch(() => null);
  await page.waitForTimeout(500);
  return opts;
};

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1600, height: 1000 } })).newPage();
  const a = acc('admin_A');
  await page.goto(BASE + '/auth/login', { waitUntil: 'networkidle' });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', a.user);
  await page.fill('input[type=password]', a.pass);
  await page.locator('button[type=submit]').click();
  await page.waitForTimeout(7000);
  const R = { fingerprint: { url: BASE, time: new Date().toISOString(), account: 'admin_A', bundle: null }, steps: {} };
  R.fingerprint.bundle = await page.evaluate(() => [...document.scripts].map((s) => s.src).filter((s) => /assets\/app-/.test(s))[0] || null).catch(() => null);

  // 1. Lưới
  await page.goto(BASE + '/admin/meetings', { waitUntil: 'networkidle' });
  await page.waitForTimeout(3500);
  R.steps.grid = await readGrid(page);
  R.steps.heading = await page.locator('h1,h2,h3,h4').first().innerText().catch(() => null);
  await shot(page, '01-list');

  // menu «Thêm hành động» (…) trên từng dòng — chỉ mở và đọc
  R.steps.moreMenus = [];
  const rows = page.locator('.ant-table-tbody tr.ant-table-row');
  for (let i = 0; i < Math.min(await rows.count(), 10); i++) {
    const more = rows.nth(i).locator('button[aria-label="Thêm hành động"], .ant-dropdown-trigger');
    if (!(await more.count())) continue;
    await more.first().click().catch(() => null);
    await page.waitForTimeout(800);
    const items = await page.evaluate(() => {
      const d = [...document.querySelectorAll('.ant-dropdown')].filter((e) => e.offsetParent !== null).pop();
      return d ? [...d.querySelectorAll('.ant-dropdown-menu-item')].map((x) => ({ label: x.innerText.trim(), disabled: x.classList.contains('ant-dropdown-menu-item-disabled') })) : null;
    });
    R.steps.moreMenus.push({ row: (await rows.nth(i).innerText()).replace(/\s+/g, ' ').slice(0, 140), items });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);
  }

  // sort / filter header
  R.steps.columnFilters = [];
  const trig = page.locator('.ant-table-thead .ant-table-filter-trigger');
  for (let i = 0; i < (await trig.count()); i++) {
    await trig.nth(i).click().catch(() => null);
    await page.waitForTimeout(800);
    const dd = await page.evaluate(() => { const d = [...document.querySelectorAll('.ant-table-filter-dropdown')].filter((e) => e.offsetParent !== null).pop(); return d ? d.innerText.replace(/\s+/g, ' ').trim().slice(0, 400) : null; });
    R.steps.columnFilters.push(dd);
    await page.keyboard.press('Escape');
  }

  // 2. Tìm kiếm nâng cao
  const adv = page.locator('button').filter({ hasText: /Tìm kiếm nâng cao/ });
  if (await adv.count()) {
    await adv.first().click();
    await page.waitForTimeout(1500);
    R.steps.advanced = await page.evaluate(() => {
      const vis = (e) => e.offsetParent !== null || e.getClientRects().length > 0;
      return [...document.querySelectorAll('.ant-form-item')].filter(vis).filter((f) => !f.closest('.ant-drawer-content') && !f.closest('.ant-modal-container')).map((f) => ({ text: f.innerText.replace(/\s+/g, ' ').trim(), kinds: [...f.querySelectorAll('.ant-select, .ant-picker, input')].map((x) => x.className.split(' ')[0] + ':' + (x.placeholder || '')) }));
    });
    R.steps.advancedButtons = await page.evaluate(() => [...document.querySelectorAll('button')].filter((b) => b.offsetParent !== null).map((b) => b.innerText.trim()).filter(Boolean));
    for (const lab of ['Loại phiên họp', 'Trạng thái', 'Địa điểm', 'Phòng họp']) {
      const o = await openSelect(page, lab);
      if (o) R.steps['advOpt_' + lab] = o;
    }
    await shot(page, '02-advanced');
  }

  // 3. Form Thêm mới — từng tab
  await page.goto(BASE + '/admin/meetings', { waitUntil: 'networkidle' });
  await page.waitForTimeout(3000);
  await page.locator('button').filter({ hasText: /^\s*Thêm mới\s*$/ }).first().click();
  await page.waitForTimeout(3500);
  R.steps.addUrl = page.url();
  R.steps.add = { info: await readForm(page) };
  await shot(page, '03-add-info');
  for (const lab of ['Loại phiên họp', 'Địa điểm', 'Chủ trì', 'Thư ký', 'Người tham gia', 'Khách mời', 'Người hỗ trợ', 'Người duyệt']) {
    const o = await openSelect(page, lab);
    if (o) R.steps.add['opt_' + lab] = o;
  }
  const tabNames = (R.steps.add.info.tabs || []).map((t) => t.name);
  for (const t of tabNames.slice(1)) {
    await page.locator('.ant-tabs-tab').filter({ hasText: t }).first().click().catch(() => null);
    await page.waitForTimeout(2000);
    R.steps.add['tab_' + t] = await readForm(page);
    await shot(page, '03-add-tab-' + t.replace(/[^\w]+/g, '_'));
  }
  // Nút trong tab Nội dung: thêm nội dung (chỉ mở form, không lưu)
  const tabND = page.locator('.ant-tabs-tab').filter({ hasText: /Nội dung/ });
  if (await tabND.count()) {
    await tabND.first().click();
    await page.waitForTimeout(1500);
    const addND = page.locator('button').filter({ hasText: /Thêm nội dung|Thêm mới nội dung/ });
    if (await addND.count()) {
      await addND.first().click().catch(() => null);
      await page.waitForTimeout(2000);
      R.steps.add.noiDungForm = await readForm(page);
      await shot(page, '03-add-noidung-form');
    }
  }
  // 4. Bấm nút lưu với form trống → đọc lỗi bắt buộc (form trống không tạo được bản ghi; đếm lại lưới)
  const before = await page.request.get(BASE + '/api/app/meeting?MaxResultCount=1').then((r) => r.ok() ? r.json() : null).catch(() => null);
  R.steps.countBefore = before && before.totalCount;
  await page.locator('.ant-tabs-tab').first().click().catch(() => null);
  await page.waitForTimeout(800);
  const saveBtn = page.locator('button').filter({ hasText: /^\s*(Lưu|Lưu nháp|Lưu bản nháp)\s*$/ });
  R.steps.saveButtons = await page.evaluate(() => [...document.querySelectorAll('button')].filter((b) => b.offsetParent !== null).map((b) => b.innerText.trim()).filter((t) => /Lưu|Gửi|Công bố|Đóng|Hủy/.test(t)));
  if (await saveBtn.count()) {
    await saveBtn.first().click();
    await page.waitForTimeout(2500);
    R.steps.emptySave = await readForm(page);
    R.steps.emptySaveToasts = await page.evaluate(() => [...document.querySelectorAll('.ant-message-notice, .ant-notification-notice')].map((x) => x.innerText.trim()));
    await shot(page, '04-empty-save');
  }
  const after = await page.request.get(BASE + '/api/app/meeting?MaxResultCount=1').then((r) => r.ok() ? r.json() : null).catch(() => null);
  R.steps.countAfter = after && after.totalCount;

  // 5. Form Sửa theo từng trạng thái có trên lưới (chỉ mở xem)
  R.steps.editByStatus = [];
  await page.goto(BASE + '/admin/meetings', { waitUntil: 'networkidle' });
  await page.waitForTimeout(3000);
  const statuses = ['Bản nháp', 'Chờ duyệt', 'Công bố', 'Đang diễn ra', 'Hoàn thành', 'Đã hủy', 'Từ chối', 'Bị từ chối'];
  for (const st of statuses) {
    const row = page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: new RegExp(st + '\\s*$') }).first();
    if (!(await row.count())) continue;
    const e = { status: st, row: (await row.innerText()).replace(/\s+/g, ' ').slice(0, 140) };
    const ed = row.locator('button[aria-label="Sửa"]');
    if (await ed.count()) {
      e.editDisabled = await ed.first().isDisabled();
      if (!e.editDisabled) {
        await ed.first().click().catch(() => null);
        await page.waitForTimeout(3000);
        e.url = page.url();
        e.form = await readForm(page);
        await shot(page, '05-edit-' + st.replace(/\s+/g, '_'));
        await page.goto(BASE + '/admin/meetings', { waitUntil: 'networkidle' });
        await page.waitForTimeout(2500);
      }
    }
    R.steps.editByStatus.push(e);
  }
  // 6. Sao chép (chỉ mở form)
  const cp = page.locator('.ant-table-tbody tr.ant-table-row').first().locator('button[aria-label="Sao chép"]');
  if (await cp.count()) {
    await cp.first().click().catch(() => null);
    await page.waitForTimeout(3000);
    R.steps.copyForm = await readForm(page);
    R.steps.copyUrl = page.url();
    await shot(page, '06-copy');
  }
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(R, null, 2), 'utf8');
  console.log(OUT);
  await browser.close();
})().catch((e) => { console.error(String(e).slice(0, 600)); process.exit(1); });

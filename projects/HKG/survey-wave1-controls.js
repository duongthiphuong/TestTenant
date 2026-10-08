/**
 * Khảo sát control chi tiết — wave 1 (Loại phiên họp · Phòng họp · Khách mời). CHỈ ĐỌC: không bấm Lưu / Xóa.
 * node projects/HKG/survey-wave1-controls.js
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
const OUT = path.join(__dirname, 'results', `survey-wave1-controls-${STAMP}`);
fs.mkdirSync(OUT, { recursive: true });
const ACC = fs.readFileSync(path.join(__dirname, 'account.md'), 'utf8').split('\n');
const acc = (a) => { const c = ACC.find((x) => x.includes('`' + a + '`')).split('|').map((s) => s.trim()).filter(Boolean); return { user: c[1].replace(/`/g, ''), pass: c[2].replace(/`/g, '') }; };

const SCREENS = [
  { key: 'LPH', url: '/admin/meeting-types' },
  { key: 'PH', url: '/admin/meeting-rooms' },
  { key: 'KM', url: '/admin/meeting-guests' },
];

// Đọc lưới: cột, sort, filter, phân trang, nút trên dòng
const readGrid = (page) =>
  page.evaluate(() => {
    const vis = (e) => e.offsetParent !== null || e.getClientRects().length > 0;
    const ths = [...document.querySelectorAll('.ant-table-thead th')].filter(vis);
    const cols = ths.map((th) => ({
      title: th.innerText.replace(/\s+/g, ' ').trim(),
      sortable: th.classList.contains('ant-table-column-has-sorters'),
      sortOrder: th.getAttribute('aria-sort'),
      filter: !!th.querySelector('.ant-table-filter-trigger'),
      selection: th.classList.contains('ant-table-selection-column'),
    }));
    const rows = [...document.querySelectorAll('.ant-table-tbody tr.ant-table-row')].filter(vis);
    const rowActions = rows[0] ? [...rows[0].querySelectorAll('button')].map((b) => b.getAttribute('aria-label') || b.innerText.trim()) : [];
    const pag = document.querySelector('.ant-pagination');
    const toolbar = [...document.querySelectorAll('button')].filter(vis).filter((b) => !b.closest('.ant-table') && !b.closest('aside') && !b.closest('header')).map((b) => (b.innerText || b.getAttribute('aria-label') || '').trim()).filter(Boolean);
    const inputs = [...document.querySelectorAll('input')].filter(vis).filter((i) => !i.closest('.ant-table')).map((i) => ({ ph: i.placeholder, type: i.type }));
    const sample = rows.slice(0, 3).map((r) => r.innerText.replace(/\s+/g, ' ').trim().slice(0, 160));
    return {
      cols,
      rowCount: rows.length,
      rowActions,
      sample,
      toolbar: [...new Set(toolbar)],
      inputs,
      pagination: pag ? { text: pag.innerText.replace(/\s+/g, ' ').trim(), sizeChanger: !!pag.querySelector('.ant-pagination-options'), total: (pag.querySelector('.ant-pagination-total-text') || {}).innerText || null } : null,
      empty: !!document.querySelector('.ant-empty'),
    };
  });

// Đọc form trong drawer/modal đang mở
const readForm = (page) =>
  page.evaluate(() => {
    const vis = (e) => e.offsetParent !== null || e.getClientRects().length > 0;
    const root = [...document.querySelectorAll('.ant-drawer-content, .ant-modal-content')].filter(vis).pop() || document.body;
    const title = (root.querySelector('.ant-drawer-title, .ant-modal-title') || {}).innerText || null;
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
        if (ctl.querySelector('.ant-picker')) kinds.push('date');
        if (ctl.querySelector('.ant-input-number')) kinds.push('number');
        if (ctl.querySelector('.ant-upload')) kinds.push('upload');
        if (ctl.querySelector('textarea')) kinds.push('textarea');
        if (!kinds.length && inp) kinds.push('input:' + inp.type);
      }
      return {
        label: lab ? lab.innerText.trim() : null,
        required: !!(lab && (lab.classList.contains('ant-form-item-required') || /\*/.test(lab.innerText))),
        kinds,
        name: inp ? inp.id || inp.name : null,
        maxlength: inp ? inp.getAttribute('maxlength') : null,
        placeholder: inp ? inp.placeholder : (ctl && ctl.querySelector('.ant-select-selection-placeholder') ? ctl.querySelector('.ant-select-selection-placeholder').innerText : null),
        value: inp ? inp.value : (ctl && ctl.querySelector('.ant-select-selection-item') ? [...ctl.querySelectorAll('.ant-select-selection-item')].map((x) => x.innerText).join(', ') : null),
        disabled: inp ? inp.disabled : !!(ctl && ctl.querySelector('.ant-select-disabled, .ant-switch-disabled')),
        switchOn: ctl && ctl.querySelector('.ant-switch') ? ctl.querySelector('.ant-switch').classList.contains('ant-switch-checked') : null,
        radioChecked: ctl && ctl.querySelector('.ant-radio-wrapper-checked') ? ctl.querySelector('.ant-radio-wrapper-checked').innerText.trim() : null,
        extra: ctl ? (ctl.querySelector('.ant-form-item-extra, .ant-upload-hint, .ant-upload-text') || {}).innerText || null : null,
        numberMin: ctl && ctl.querySelector('.ant-input-number input') ? ctl.querySelector('.ant-input-number input').getAttribute('aria-valuemin') : null,
        numberMax: ctl && ctl.querySelector('.ant-input-number input') ? ctl.querySelector('.ant-input-number input').getAttribute('aria-valuemax') : null,
        accept: ctl && ctl.querySelector('input[type=file]') ? ctl.querySelector('input[type=file]').getAttribute('accept') : null,
      };
    });
    const buttons = [...root.querySelectorAll('button')].filter(vis).map((b) => (b.innerText || b.getAttribute('aria-label') || '').trim()).filter(Boolean);
    const focused = document.activeElement ? (document.activeElement.id || document.activeElement.name || document.activeElement.tagName) : null;
    return { title, items, buttons: [...new Set(buttons)], focused, text: root.innerText.replace(/\s+/g, ' ').slice(0, 1200) };
  });

async function closeForm(page) {
  const b = page.locator('.ant-drawer-content button, .ant-modal-content button').filter({ hasText: /^\s*Hủy\s*$/ });
  if ((await b.count()) && (await b.first().isVisible().catch(() => false))) await b.first().click();
  else await page.keyboard.press('Escape');
  await page.waitForTimeout(1000);
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })).newPage();
  const a = acc('admin_A');
  await page.goto(BASE + '/auth/login', { waitUntil: 'networkidle' });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', a.user);
  await page.fill('input[type=password]', a.pass);
  await page.locator('button[type=submit]').click();
  await page.waitForTimeout(7000);
  const report = { fingerprint: { url: BASE, time: new Date().toISOString(), account: 'admin_A' }, screens: {} };

  for (const s of SCREENS) {
    await page.goto(BASE + s.url, { waitUntil: 'networkidle' });
    await page.waitForTimeout(3000);
    const r = { url: s.url, heading: await page.locator('h1,h2,h3,h4').first().innerText().catch(() => null) };
    r.grid = await readGrid(page);
    await page.screenshot({ path: path.join(OUT, `${s.key}-list.png`), fullPage: true });
    // filter dropdown của từng cột có filter: mở xem các lựa chọn
    r.columnFilters = [];
    const trig = page.locator('.ant-table-thead .ant-table-filter-trigger');
    for (let i = 0; i < (await trig.count()); i++) {
      await trig.nth(i).click().catch(() => null);
      await page.waitForTimeout(800);
      const dd = await page.evaluate(() => {
        const d = [...document.querySelectorAll('.ant-table-filter-dropdown')].filter((e) => e.offsetParent !== null).pop();
        return d ? { text: d.innerText.replace(/\s+/g, ' ').trim().slice(0, 300), inputs: [...d.querySelectorAll('input')].map((x) => x.placeholder || x.type) } : null;
      });
      const th = await trig.nth(i).evaluate((t) => t.closest('th').innerText.replace(/\s+/g, ' ').trim());
      r.columnFilters.push({ column: th, dropdown: dd });
      await page.keyboard.press('Escape');
      await page.waitForTimeout(400);
    }
    // Tìm kiếm nâng cao (nếu có)
    const adv = page.locator('button').filter({ hasText: /Tìm kiếm nâng cao/ });
    if (await adv.count()) {
      await adv.first().click();
      await page.waitForTimeout(1500);
      r.advancedSearch = await page.evaluate(() => {
        const vis = (e) => e.offsetParent !== null || e.getClientRects().length > 0;
        return [...document.querySelectorAll('.ant-form-item')].filter(vis).filter((f) => !f.closest('.ant-drawer-content')).map((f) => f.innerText.replace(/\s+/g, ' ').trim()).slice(0, 15);
      });
      await page.screenshot({ path: path.join(OUT, `${s.key}-advsearch.png`), fullPage: true });
      await adv.first().click().catch(() => null);
      await page.waitForTimeout(800);
    }
    // Form Thêm mới
    await page.locator('button').filter({ hasText: /^\s*Thêm mới\s*$/ }).first().click();
    await page.waitForTimeout(2500);
    r.addForm = await readForm(page);
    await page.screenshot({ path: path.join(OUT, `${s.key}-add.png`), fullPage: true });
    // Mở thành phần mặc định (LPH) nếu có nút
    const tp = page.locator('.ant-drawer-content button, .ant-modal-content button').filter({ hasText: /Thành phần tham gia mặc định/ });
    if (await tp.count()) {
      await tp.first().click();
      await page.waitForTimeout(2000);
      r.addFormThanhPhan = await readForm(page);
      await page.screenshot({ path: path.join(OUT, `${s.key}-add-thanhphan.png`), fullPage: true });
    }
    await closeForm(page);
    // Form Sửa của dòng đầu (chỉ mở xem)
    const edit = page.locator('.ant-table-tbody tr.ant-table-row').first().locator('button[aria-label="Sửa"], button:has-text("Sửa")');
    if (await edit.count()) {
      await edit.first().click();
      await page.waitForTimeout(2500);
      r.editForm = await readForm(page);
      await page.screenshot({ path: path.join(OUT, `${s.key}-edit.png`), fullPage: true });
      await closeForm(page);
    }
    report.screens[s.key] = r;
  }
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2), 'utf8');
  console.log(OUT);
  await browser.close();
})().catch((e) => { console.error(String(e).slice(0, 400)); process.exit(1); });

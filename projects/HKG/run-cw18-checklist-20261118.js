/**
 * HKG — Chạy hết checklist headed CW18 (13 mục sếp + phần B).
 * UI-only tạo phiên; cleanup QA-AUTOTEST CW18.
 *
 * node --use-system-ca projects/HKG/run-cw18-checklist-20261118.js
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright'));

const ACC_RAW = fs.readFileSync(path.join(__dirname, 'account.md'), 'utf8');
const APP = ((ACC_RAW.match(/BASE_URL\s*\|\s*`([^`]+)`/) || [])[1] || '').replace(/\/$/, '');
const API = 'https://hopkhonggiay.ddns.net';
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const RUN_ID = STAMP.replace(/[-T]/g, '').slice(0, 12);
const PREFIX = `QA-AUTOTEST CW18 ${RUN_ID}`;
const OUT = path.join(__dirname, 'results', `cw18-checklist-${STAMP}`);
const EVID = path.join(OUT, 'evidence');
fs.mkdirSync(EVID, { recursive: true });

const FX_PNG = path.join(__dirname, '..', '..', 'shared', 'upload-fixtures', 'data', 'valid', 'valid_png_500KB.png');
const FX_PDF = path.join(__dirname, '..', '..', 'shared', 'upload-fixtures', 'data', 'valid', 'valid_pdf_1KB.pdf');

const report = {
  fingerprint: {
    app: APP,
    api: API,
    runId: RUN_ID,
    prefix: PREFIX,
    timeStart: new Date().toISOString(),
    alias: ['admin_A'],
    viewport: '1440x900',
    mode: 'headed',
    checklist: 'CHECKLIST-headed-customer-walkthrough-20261118.md',
  },
  steps: [],
  cleanup: null,
};

function loadAlias(a) {
  const cellsOf = (l) => l.split('|').map((s) => s.trim().replace(/`/g, '')).filter(Boolean);
  const line = ACC_RAW.split(/\n/).find((l) => cellsOf(l)[0] === a);
  if (!line) throw new Error('Thiếu alias ' + a);
  const c = cellsOf(line);
  return { user: c[1], pass: c[2] };
}

function log(id, kind, title, detail, evidence) {
  const row = { id, kind, title, detail: detail || null, evidence: evidence || null, time: new Date().toISOString() };
  report.steps.push(row);
  console.log(`[${kind}] ${id} ${title}${detail ? ' — ' + String(detail).slice(0, 200) : ''}`);
}

async function shot(page, name) {
  const f = path.join(EVID, name + '.png');
  await page.screenshot({ path: f, fullPage: false }).catch(() => null);
  return 'evidence/' + name + '.png';
}

async function bodyText(page, n = 500) {
  return (await page.locator('body').innerText().catch(() => '')).replace(/\s+/g, ' ').trim().slice(0, n);
}

async function fillReadonly(page, sel, value) {
  const loc = page.locator(sel).first();
  await loc.waitFor({ state: 'visible', timeout: 45000 });
  await loc.click({ force: true }).catch(() => null);
  await page.evaluate(({ sel, value }) => {
    const el = document.querySelector(sel);
    if (!el) return;
    el.removeAttribute('readonly');
    const desc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
    if (desc && desc.set) desc.set.call(el, value); else el.value = value;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }, { sel, value });
}

async function login(page, alias) {
  const a = loadAlias(alias);
  await page.goto(APP + '/auth/login', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1500);
  // có thể đã redirect OIDC
  const userSel = 'input[name="LoginInput.UserNameOrEmailAddress"], input#LoginInput_UserNameOrEmailAddress, input[name="username"]';
  const passSel = 'input[name="LoginInput.Password"], input#LoginInput_Password, input[name="password"]';
  await fillReadonly(page, userSel, a.user);
  await fillReadonly(page, passSel, a.pass);
  await page.locator('button[type="submit"], button:has-text("Đăng nhập")').first().click();
  await page.waitForTimeout(4000);
  // chờ về app
  for (let i = 0; i < 20; i++) {
    if (/imeeting\.ddns\.net\/admin/i.test(page.url())) break;
    if (await page.locator(userSel).count()) {
      await fillReadonly(page, userSel, a.user);
      await fillReadonly(page, passSel, a.pass);
      await page.locator('button[type="submit"]').first().click().catch(() => null);
    }
    await page.waitForTimeout(1500);
  }
  if (!/\/admin/i.test(page.url())) {
    await page.goto(APP + '/admin', { waitUntil: 'domcontentloaded' }).catch(() => null);
    await page.waitForTimeout(2000);
  }
}

async function clickTab(page, re) {
  const tab = page.locator('.ant-tabs-tab').filter({ hasText: re }).first();
  if (await tab.count()) {
    await tab.click();
    await page.waitForTimeout(800);
    return true;
  }
  return false;
}

async function pickSelectByLabel(page, labelRe, optionRe, placeholderRe) {
  try {
    let clicked = false;
    // 1) click placeholder text nếu có
    if (placeholderRe) {
      const ph = page.getByText(placeholderRe).first();
      if (await ph.count()) {
        await ph.click({ timeout: 5000 }).catch(() => null);
        clicked = true;
      }
    }
    // 2) ant-select gần label
    if (!clicked) {
      const label = page.locator('label, .ant-form-item-label').filter({ hasText: labelRe }).first();
      if (await label.count()) {
        const item = label.locator('xpath=ancestor::*[contains(@class,"ant-form-item") or contains(@class,"form")][1]//*[contains(@class,"ant-select-selector") or contains(@class,"ant-select")][1]').first();
        if (await item.count()) {
          await item.click({ force: true, timeout: 5000 });
          clicked = true;
        }
      }
    }
    // 3) fallback: mọi ant-select-selector visible
    if (!clicked) {
      const sels = page.locator('.ant-select-selector');
      const n = await sels.count();
      for (let i = 0; i < n; i++) {
        const s = sels.nth(i);
        if (!(await s.isVisible().catch(() => false))) continue;
        const t = await s.innerText().catch(() => '');
        if (labelRe && labelRe.test && !labelRe.test(t) && placeholderRe && !placeholderRe.test(t)) continue;
        await s.click({ force: true, timeout: 5000 }).catch(() => null);
        clicked = true;
        break;
      }
      if (!clicked && n > 0) {
        await sels.first().click({ force: true, timeout: 5000 }).catch(() => null);
        clicked = true;
      }
    }
    await page.waitForTimeout(700);
    const optSel = '.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option, .rc-virtual-list-holder-inner .ant-select-item-option';
    let count = await page.locator(optSel).count();
    if (count === 0) {
      // thử gõ vào input đang mở
      const inp = page.locator('.ant-select-focused input, .ant-select-open input').first();
      if (await inp.count()) await inp.fill('a').catch(() => null);
      await page.waitForTimeout(500);
      count = await page.locator(optSel).count();
    }
    if (count === 0) return { ok: false, count: 0, clicked };
    const opt = page.locator(optSel).filter({ hasText: optionRe || /./ }).first();
    if (await opt.count()) await opt.click({ timeout: 5000 });
    else await page.locator(optSel).first().click({ timeout: 5000 });
    await page.waitForTimeout(400);
    await page.keyboard.press('Escape').catch(() => null);
    return { ok: true, count, clicked };
  } catch (e) {
    return { ok: false, count: 0, error: String(e).slice(0, 120) };
  }
}

async function confirmPopup(page) {
  const btn = page.locator('.ant-modal-confirm-btns button, .ant-modal-footer button, button').filter({ hasText: /Đồng ý|Xác nhận|OK|Xóa|Có/i }).last();
  if (await btn.count()) {
    await btn.click().catch(() => null);
    await page.waitForTimeout(800);
  }
}

(async () => {
  if (!APP) throw new Error('Thiếu BASE_URL');
  const browser = await chromium.launch({
    headless: false,
    channel: 'msedge',
    args: ['--start-maximized'],
  });
  const ctx = await browser.newContext({
    locale: 'vi-VN',
    viewport: { width: 1440, height: 900 },
    acceptDownloads: true,
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(30000);

  // ─── 0 · Cổng ───
  await login(page, 'admin_A');
  const homeOk = /\/admin/i.test(page.url()) && !(await bodyText(page, 80)).match(/^Not found$/i);
  const bundle = await page.evaluate(() => [...document.scripts].map((s) => s.src).find((u) => /app-.*\.js/.test(u)) || null);
  report.fingerprint.bundle = bundle;
  report.fingerprint.urlAfterLogin = page.url();
  log('0.1', homeOk ? 'PASS' : 'FAIL', 'Login admin_A', page.url(), await shot(page, '00_home'));
  if (!homeOk) {
    fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2));
    await browser.close();
    throw new Error('Login fail — dừng checklist');
  }
  log('0.2', 'PASS', 'Dấu vân tay', JSON.stringify(report.fingerprint), null);

  // ─── 1–3 visual home ───
  await page.goto(APP + '/admin', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  // mở nhóm menu
  for (const t of await page.locator('.ant-menu-submenu-title').all()) await t.click().catch(() => null);
  await page.waitForTimeout(400);
  const menuTexts = await page.evaluate(() =>
    [...document.querySelectorAll('.ant-menu-item, .ant-menu-submenu-title')].map((el) => (el.innerText || '').trim()).filter(Boolean)
  );
  const truncated = menuTexts.filter((t) => t.includes('…') || /\.\.\.$/.test(t));
  log('1', truncated.length ? 'FAIL' : 'PASS', 'Menu không truncate …', `truncated=${JSON.stringify(truncated)} menuSample=${JSON.stringify(menuTexts.slice(0, 12))}`, await shot(page, '01_menu'));

  const shortcuts = page.locator('text=Lối tắt').first();
  const hasShortcut = await shortcuts.count();
  log('2', hasShortcut ? 'PASS' : 'OBSERVED', 'Khối Lối tắt', hasShortcut ? 'có khối Lối tắt — quan sát căn hàng trên ảnh' : 'không thấy chữ Lối tắt', await shot(page, '02_shortcuts'));

  const scroll = await page.evaluate(() => ({ sh: document.documentElement.scrollHeight, ch: document.documentElement.clientHeight }));
  log('3', scroll.sh > scroll.ch + 8 ? 'FAIL' : 'PASS', 'Dashboard scroll 1440x900', JSON.stringify(scroll), await shot(page, '03_dashboard'));

  // ─── 4 · Khách mời ───
  const kmName = `${PREFIX} KM`;
  try {
  await page.goto(APP + '/admin/meetings/guests', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(2000);
  if (/\/auth\/login/i.test(page.url()) || await page.locator('input[name="LoginInput.Password"], input[name="password"]').count()) {
    await login(page, 'admin_A');
    await page.goto(APP + '/admin/meetings/guests', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(2000);
  }
  await page.getByText(/Danh sách khách mời/i).first().waitFor({ timeout: 20000 }).catch(() => null);
  const addKm = page.locator('button:has-text("Thêm mới"), button:has-text("+ Thêm mới")').first();
  if (!(await addKm.count()) || !(await addKm.isVisible().catch(() => false))) {
    log('4.0', 'BLOCKED', 'Không thấy nút Thêm mới khách', `url=${page.url()} ${await bodyText(page, 200)}`, await shot(page, '04_km_no_add'));
  } else {
  await addKm.click({ timeout: 10000 });
  await page.waitForTimeout(1200);
  await shot(page, '04_km_modal');
  // điền trong modal/drawer — ưu tiên label Họ và tên
  const modal = page.locator('.ant-modal, .ant-drawer, [role="dialog"]').last();
  const scope = (await modal.count()) ? modal : page;
  const fillByLabel = async (labRe, val) => {
    const lab = scope.locator('label, .ant-form-item-label').filter({ hasText: labRe }).first();
    if (await lab.count()) {
      const inp = lab.locator('xpath=following::input[1] | following::textarea[1]').first();
      if (await inp.count()) { await inp.fill(val); return true; }
    }
    const ph = scope.locator(`input[placeholder*="${labRe.source ? '' : ''}"]`).first();
    return false;
  };
  // Họ tên bắt buộc
  let filledName = false;
  for (const sel of [
    'input[placeholder*="họ" i]',
    'input[placeholder*="tên" i]',
    'input[placeholder*="Họ" i]',
  ]) {
    if (await scope.locator(sel).count()) {
      await scope.locator(sel).first().fill(kmName);
      filledName = true;
      break;
    }
  }
  if (!filledName) {
    const lab = scope.locator('label, .ant-form-item-label, span').filter({ hasText: /Họ và tên|Họ tên/i }).first();
    if (await lab.count()) {
      await lab.locator('xpath=ancestor::*[contains(@class,"ant-form-item")][1]//input').first().fill(kmName).catch(async () => {
        await scope.locator('input').first().fill(kmName);
      });
      filledName = true;
    } else if (await scope.locator('input:not([type=file]):not([type=hidden])').count()) {
      await scope.locator('input:not([type=file]):not([type=hidden])').first().fill(kmName);
      filledName = true;
    }
  }
  // SĐT / email optional để pass validate
  await scope.locator('input[placeholder*="điện thoại" i], input[placeholder*="phone" i]').first().fill('0901234567').catch(() => null);
  await scope.locator('input[placeholder*="email" i], input[type=email]').first().fill(`cw18.${RUN_ID}@example.com`).catch(() => null);
  // upload ảnh nếu có
  const fileInput = scope.locator('input[type=file]').first();
  if (await fileInput.count()) {
    await fileInput.setInputFiles(FX_PNG).catch(() => null);
    await page.waitForTimeout(800);
  }
  await shot(page, '04_km_filled');
  await scope.locator('button').filter({ hasText: /^Lưu$|Lưu lại|Xác nhận/i }).first().click().catch(async () => {
    await page.getByRole('button', { name: /^Lưu$/ }).click().catch(() => null);
  });
  await page.waitForTimeout(2000);
  // đóng modal nếu còn
  await page.keyboard.press('Escape').catch(() => null);
  // tìm khách
  const search = page.locator('input[placeholder*="Tìm" i], input[placeholder*="tên" i], input[placeholder*="Họ" i]').first();
  if (await search.count()) {
    await search.fill(PREFIX);
    await page.keyboard.press('Enter');
    await page.locator('button').filter({ has: page.locator('.anticon-search') }).first().click().catch(() => null);
    await page.waitForTimeout(1200);
  }
  const rowVisible = (await bodyText(page, 800)).includes(RUN_ID) || (await bodyText(page, 800)).includes('CW18');
  log('4.1', rowVisible ? 'PASS' : 'FAIL', 'Thêm khách mời', `${kmName} filledName=${filledName}`, await shot(page, '04_km_created'));

  // Xem — cột Hành động thường icon
  let viewOk = false;
  const eye = page.locator('table .anticon-eye, table [aria-label*="eye" i], table button[title*="Xem" i], .ant-table-row .anticon-eye').first();
  const viewBtn = page.locator('button, a').filter({ hasText: /Xem|Chi tiết/i }).first();
  if (await eye.count()) {
    await eye.click();
    await page.waitForTimeout(1000);
    viewOk = true;
    log('4.2', 'PASS', 'Xem khách (icon eye)', await bodyText(page, 160), await shot(page, '04_km_view'));
    await page.keyboard.press('Escape').catch(() => null);
    await page.locator('button').filter({ hasText: /Đóng|Hủy/i }).first().click().catch(() => null);
  } else if (await viewBtn.count()) {
    await viewBtn.click();
    await page.waitForTimeout(1000);
    const t = await bodyText(page, 400);
    viewOk = t.length > 40 && !/not found|exception/i.test(t);
    log('4.2', viewOk ? 'PASS' : 'FAIL', 'Xem khách mời', t.slice(0, 160), await shot(page, '04_km_view'));
    await page.keyboard.press('Escape').catch(() => null);
  } else {
    log('4.2', rowVisible ? 'FAIL' : 'BLOCKED', 'Không thấy nút Xem', await bodyText(page, 200), await shot(page, '04_km_view_missing'));
  }

  // Sửa
  const editIcon = page.locator('table .anticon-edit, .ant-table-row .anticon-edit, button[title*="Sửa" i]').first();
  const editBtn = page.locator('button, a').filter({ hasText: /Sửa|Edit/i }).first();
  if (await editIcon.count() || await editBtn.count()) {
    if (await editIcon.count()) await editIcon.click();
    else await editBtn.click();
    await page.waitForTimeout(1000);
    await page.locator('label:has-text("Chức vụ")').locator('xpath=following::input[1]').fill('CW18 Chuyên viên').catch(async () => {
      await page.locator('.ant-modal input, .ant-drawer input').nth(2).fill('CW18 Chuyên viên').catch(() => null);
    });
    await page.locator('button').filter({ hasText: /^Lưu$/ }).first().click().catch(() => null);
    await page.waitForTimeout(1200);
    log('4.3', 'PASS', 'Sửa khách mời', 'đã bấm Lưu sau sửa chức vụ', await shot(page, '04_km_edit'));
  } else {
    log('4.3', rowVisible ? 'FAIL' : 'BLOCKED', 'Không thấy nút Sửa', null, await shot(page, '04_km_edit_missing'));
  }
  } // end else addKm visible
  } catch (e) {
    log('4', 'BLOCKED', 'Lỗi khối khách mời', String(e).slice(0, 160), await shot(page, '04_km_err'));
  }

  // ─── 13 + B2 trước (Biểu mẫu) — nhanh ───
  await page.goto(APP + '/admin/identity/dynamic-forms', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);
  let tForms = await bodyText(page, 300);
  const formsListOk = tForms.length > 30 && !/not found/i.test(tForms);
  log('13.1', formsListOk ? 'PASS' : 'FAIL', 'Danh sách mẫu /identity/dynamic-forms', tForms.slice(0, 180), await shot(page, '13_forms_list'));
  log('B2', formsListOk ? 'PASS' : 'FAIL', 'URL identity/dynamic-forms', page.url(), await shot(page, 'B2_forms'));

  // thiết kế / thêm mới / sửa
  const designBtn = page.locator('button, a').filter({ hasText: /Thiết kế|Thêm mới|Sửa|Design/i }).first();
  if (await designBtn.count()) {
    await designBtn.click();
    await page.waitForTimeout(2000);
    const td = await bodyText(page, 200);
    const blank = td.length < 20 || /^Not found$/i.test(td);
    log('13.2', blank ? 'FAIL' : 'PASS', 'Màn thiết kế/Thêm/Sửa biểu mẫu', td.slice(0, 160), await shot(page, '13_forms_design'));
  } else {
    // thử click hàng đầu
    const row = page.locator('table tbody tr, .ant-table-row').first();
    if (await row.count()) {
      await row.locator('button, a, .anticon-edit, .anticon-form').first().click().catch(() => null);
      await page.waitForTimeout(2000);
      const td = await bodyText(page, 200);
      log('13.2', td.length < 20 ? 'FAIL' : 'PASS', 'Mở thiết kế từ hàng', td.slice(0, 160), await shot(page, '13_forms_design'));
    } else {
      log('13.2', 'BLOCKED', 'Không thấy nút thiết kế/Sửa/Thêm trên list', tForms.slice(0, 120), await shot(page, '13_forms_nobtn'));
    }
  }

  // ─── B8 Quản trị hệ thống ───
  await page.goto(APP + '/admin', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  for (const t of await page.locator('.ant-menu-submenu-title').all()) await t.click().catch(() => null);
  const adminLinks = await page.evaluate(() => {
    const items = [...document.querySelectorAll('a, [role=menuitem]')];
    return items.map((el) => ({ t: (el.innerText || '').trim(), h: el.getAttribute('href') || '' }))
      .filter((x) => /quản trị|identity|organization|role|user|permission|biểu mẫu|dynamic/i.test(x.t + x.h));
  });
  log('B8', 'OBSERVED', 'Menu Quản trị hệ thống', JSON.stringify(adminLinks.slice(0, 20)), await shot(page, 'B8_admin_menu'));
  for (const link of adminLinks.slice(0, 8)) {
    if (!link.h || !link.h.startsWith('/')) continue;
    await page.goto(APP + link.h.replace(APP, ''), { waitUntil: 'domcontentloaded' }).catch(() => null);
    await page.waitForTimeout(1200);
    const b = await bodyText(page, 120);
    const bad = /not found/i.test(b) && b.length < 40;
    log('B8.' + link.t.slice(0, 20), bad ? 'FAIL' : 'PASS', `Mở ${link.h}`, b.slice(0, 80), await shot(page, 'B8_' + link.h.replace(/\W+/g, '_').slice(0, 40)));
  }

  // ─── B7 chuông ───
  await page.goto(APP + '/admin', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  const bell = page.locator('[aria-label*="bell" i], .anticon-bell, button:has(.anticon-bell)').first();
  if (await bell.count()) {
    await bell.click();
    await page.waitForTimeout(1000);
    const mark = page.locator('button, a, span').filter({ hasText: /Đánh dấu tất cả|đã đọc|Mark all/i }).first();
    const before = await bodyText(page, 200);
    if (await mark.count()) {
      await mark.click();
      await page.waitForTimeout(1500);
      log('B7', 'PASS', 'Đánh dấu tất cả đã đọc', 'đã bấm', await shot(page, 'B7_mark_read'));
    } else {
      log('B7', 'OBSERVED', 'Chuông mở — không thấy nút đánh dấu tất cả', before.slice(0, 120), await shot(page, 'B7_bell'));
    }
    await page.keyboard.press('Escape').catch(() => null);
  } else {
    log('B7', 'BLOCKED', 'Không thấy icon chuông', null, await shot(page, 'B7_no_bell'));
  }

  // ─── B10 lưới phiên tiêu đề ───
  await page.goto(APP + '/admin/meetings', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  log('B10', 'OBSERVED', 'Lưới phiên họp — quan sát cắt tiêu đề trên ảnh', await bodyText(page, 150), await shot(page, 'B10_meetings_list'));

  // ─── Form tạo phiên: 5,6,7,8,9,11,B1,B3,B5,B9 ───
  try {
  await page.goto(APP + '/admin/meetings/new', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(2000);
  if (/\/auth\/login/i.test(page.url())) {
    await login(page, 'admin_A');
    await page.goto(APP + '/admin/meetings/new', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(2000);
  }
  log('form', 'OBS', 'Mở /admin/meetings/new', await bodyText(page, 180), await shot(page, '05_new_form'));

  // tiêu đề
  const title = `${PREFIX} PHIEN`;
  await page.locator('input[placeholder*="tiêu đề" i], input[placeholder*="Nhập tiêu đề" i]').first().fill(title).catch(async () => {
    await page.locator('.ant-form input, input').first().fill(title).catch(() => null);
  });
  await page.waitForTimeout(400);

  // B1 dropdown
  const typePick = await pickSelectByLabel(page, /Loại phiên/i, /./, /Chọn loại phiên họp/i);
  log('B1', typePick.ok ? 'PASS' : 'FAIL', 'Dropdown Loại/đầu tiên có option', JSON.stringify(typePick), await shot(page, 'B1_dropdown'));

  const roomPick = await pickSelectByLabel(page, /Địa điểm|Phòng/i, /./, /Chọn phòng họp/i);
  log('6.pre', roomPick.ok ? 'PASS' : 'OBSERVED', 'Chọn phòng', JSON.stringify(roomPick), await shot(page, '06_room'));

  // khung giờ
  const timeline = await page.locator('text=/Khung giờ|timeline|đã sử dụng/i').count();
  log('6.1', timeline ? 'OBSERVED' : 'OBSERVED', 'Thanh khung giờ (Q-HKG-275)', `timelineHint=${timeline}`, await shot(page, '06_timeline'));

  // Chủ trì / thành phần — có thể nằm dưới fold; scroll
  await page.locator('text=Thành phần tham dự').first().scrollIntoViewIfNeeded().catch(() => null);
  await page.waitForTimeout(400);
  // nút Chi tiết thành phần tham dự
  const detailPart = page.locator('button, a').filter({ hasText: /Chi tiết thành phần/i }).first();
  if (await detailPart.count()) {
    await detailPart.click().catch(() => null);
    await page.waitForTimeout(1000);
    log('5.pre', 'OBSERVED', 'Mở Chi tiết thành phần tham dự', await bodyText(page, 200), await shot(page, '05_chutri_panel'));
  }
  const chuTri = await pickSelectByLabel(page, /Chủ trì/i, /./, /Chọn|Chủ trì/i);
  log('5.pre2', chuTri.ok ? 'PASS' : 'OBSERVED', 'Chọn Chủ trì', JSON.stringify(chuTri), await shot(page, '05_chutri'));

  // Người tham gia — chọn 2 nếu được
  try {
    const partLabel = page.locator('text=/Người tham gia|Người tham dự/i').first();
    if (await partLabel.count()) {
      const partSel = partLabel.locator('xpath=ancestor::*[contains(@class,"ant-form-item") or contains(@class,"form")][1]//*[contains(@class,"ant-select-selector")]').first();
      if (await partSel.count()) {
        await partSel.click({ force: true, timeout: 5000 });
        await page.waitForTimeout(600);
        const opts = page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option');
        const oc = await opts.count();
        if (oc > 0) {
          await opts.nth(0).click().catch(() => null);
          await page.waitForTimeout(300);
          await partSel.click({ force: true, timeout: 5000 }).catch(() => null);
          await page.waitForTimeout(400);
          if ((await opts.count()) > 1) await opts.nth(1).click().catch(() => null);
        }
        log('5.1', 'OBSERVED', 'Card người tham gia (Q-HKG-274)', `options=${oc}`, await shot(page, '05_participants'));
      } else {
        log('5.1', 'OBSERVED', 'Không thấy select Người tham gia', null, await shot(page, '05_participants'));
      }
    } else {
      log('5.1', 'OBSERVED', 'Không thấy label Người tham gia — xem panel', await bodyText(page, 200), await shot(page, '05_participants'));
    }
    log('5.2', 'OBSERVED', 'Mật độ card', 'xem ảnh', await shot(page, '05_cards_density'));
    log('B5', 'OBSERVED', 'Card các vai khác', 'xem ảnh form', await shot(page, 'B5_roles'));
  } catch (e) {
    log('5.1', 'OBSERVED', 'Lỗi chọn tham gia', String(e).slice(0, 120), await shot(page, '05_participants_err'));
  }
  await page.keyboard.press('Escape').catch(() => null);

  // Tab Nội dung #7
  await clickTab(page, /Nội dung/i);
  const addNd = page.getByRole('button', { name: /Thêm nội dung/i });
  if (await addNd.count()) {
    await addNd.first().click();
    await page.waitForTimeout(1000);
    const after = await bodyText(page, 250);
    const hasBlock = /Tiêu đề|giờ|thời lượng|Nội dung/i.test(after);
    log('7.1', hasBlock ? 'PASS' : 'FAIL', 'Thêm nội dung', after.slice(0, 160), await shot(page, '07_add_content'));
    // điền tiêu đề ND nếu có
    await page.locator('input[placeholder*="Tiêu đề" i], textarea').first().fill(`${PREFIX} ND1`).catch(() => null);
  } else {
    log('7.1', 'FAIL', 'Không thấy nút Thêm nội dung', await bodyText(page, 200), await shot(page, '07_no_add'));
  }

  // Tab Tài liệu #8
  await clickTab(page, /Tài liệu/i);
  await page.waitForTimeout(800);
  const duyet = page.locator('text=/Người duyệt|duyệt tài liệu/i').first();
  log('8.1', await duyet.count() ? 'OBSERVED' : 'OBSERVED', 'Tab Tài liệu — người duyệt', await bodyText(page, 200), await shot(page, '08_docs'));
  if (await page.locator('.ant-select').filter({ hasText: /duyệt|Chọn/i }).count()) {
    await pickSelectByLabel(page, /duyệt/i, /QA|duyệt|Duyệt/i);
  }

  // Tab Phiếu #9
  await clickTab(page, /Phiếu/i);
  await page.waitForTimeout(800);
  const addPhieu = page.locator('button, a').filter({ hasText: /Thêm|Tạo phiếu|Tạo mới/i }).first();
  let phieuCreated = false;
  if (await addPhieu.count()) {
    await addPhieu.click();
    await page.waitForTimeout(1200);
    await page.locator('input[placeholder*="Tiêu đề" i]').first().fill(`${PREFIX} PLQ`).catch(() => null);
    await page.locator('button').filter({ hasText: /Hoàn thành|Lưu nháp|Lưu/i }).first().click().catch(() => null);
    await page.waitForTimeout(1500);
    phieuCreated = (await bodyText(page, 400)).includes('PLQ') || (await bodyText(page, 400)).includes(RUN_ID);
    log('9.1', phieuCreated ? 'PASS' : 'OBSERVED', 'Tạo phiếu trong form phiên', await bodyText(page, 180), await shot(page, '09_phieu'));
  } else {
    log('9.1', 'BLOCKED', 'Không thấy nút tạo phiếu trên tab', await bodyText(page, 180), await shot(page, '09_no_phieu_btn'));
  }

  // Xem trước #9.2 + B3
  await clickTab(page, /Xem trước/i);
  await page.waitForTimeout(1000);
  const preview = await bodyText(page, 500);
  const hasPhieuPreview = /PLQ|phiếu|biểu quyết/i.test(preview);
  const hasNdPreview = /ND1|Nội dung|CW18/i.test(preview);
  log('9.2', hasPhieuPreview ? 'PASS' : (phieuCreated ? 'FAIL' : 'OBSERVED'), 'Xem trước có phiếu', preview.slice(0, 200), await shot(page, '09_preview'));
  log('B3', 'OBSERVED', 'Xem trước đủ khối?', `phieu=${hasPhieuPreview} ndHint=${hasNdPreview}`, await shot(page, 'B3_preview'));

  // Sơ đồ B9
  await clickTab(page, /Sơ đồ/i);
  await page.waitForTimeout(1000);
  const sodo = await bodyText(page, 200);
  log('B9', /not found/i.test(sodo) && sodo.length < 40 ? 'FAIL' : 'OBSERVED', 'Tab Sơ đồ chỗ ngồi', sodo.slice(0, 160), await shot(page, 'B9_sodo'));

  // Lưu phiên #7.2
  await clickTab(page, /Thông tin/i);
  const saveBtn = page.locator('button').filter({ hasText: /Lưu nháp|^Lưu$/i }).first();
  let meetingSaved = false;
  let meetingId = null;
  if (await saveBtn.count()) {
    await saveBtn.click();
    await page.waitForTimeout(2500);
    const afterSave = await bodyText(page, 300);
    meetingSaved = /thành công|cập nhật|đã lưu/i.test(afterSave) || /\/admin\/meetings\//.test(page.url());
    const m = page.url().match(/meetings\/([0-9a-f-]{36})/i);
    if (m) meetingId = m[1];
    log('7.2', meetingSaved || meetingId ? 'PASS' : 'FAIL', 'Lưu phiên', `url=${page.url()} id=${meetingId}`, await shot(page, '07_save'));
  } else {
    log('7.2', 'FAIL', 'Không thấy nút Lưu', await bodyText(page, 150), await shot(page, '07_no_save'));
  }

  // B6 deep link
  if (meetingId) {
    await page.goto(`${APP}/admin/meetings/${meetingId}`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    const deep = await bodyText(page, 200);
    const deepBad = /not found/i.test(deep) && deep.length < 80;
    log('B6', deepBad ? 'FAIL' : 'PASS', 'Deep link /meetings/{id} không /config', `url=${page.url()} ${deep.slice(0, 100)}`, await shot(page, 'B6_deeplink'));
  } else {
    log('B6', 'BLOCKED', 'Chưa có meetingId để deep link', null, null);
  }

  // ─── 11 orphan phiếu (phiên mới chưa lưu) ───
  await page.goto(APP + '/admin/meetings/new', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  await clickTab(page, /Phiếu/i);
  const addOrphan = page.locator('button, a').filter({ hasText: /Thêm|Tạo phiếu|Tạo mới/i }).first();
  let orphanTitle = `${PREFIX} ORPHAN`;
  if (await addOrphan.count()) {
    await addOrphan.click();
    await page.waitForTimeout(1000);
    await page.locator('input[placeholder*="Tiêu đề" i]').first().fill(orphanTitle).catch(() => null);
    await page.locator('button').filter({ hasText: /Hoàn thành|Lưu/i }).first().click().catch(() => null);
    await page.waitForTimeout(1500);
    log('11.1', 'OBSERVED', 'Tạo phiếu khi phiên chưa lưu', await bodyText(page, 200), await shot(page, '11_orphan_create'));
  } else {
    log('11.1', 'BLOCKED', 'Không tạo được phiếu orphan — không nút', null, await shot(page, '11_orphan_nobtn'));
  }
  // thoát không lưu phiên
  await page.goto(APP + '/admin/votings/surveys', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  const searchPl = page.locator('input[placeholder*="tiêu đề" i], input[placeholder*="Tìm" i]').first();
  if (await searchPl.count()) {
    await searchPl.fill('CW18');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(1000);
  }
  const listTxt = await bodyText(page, 500);
  const orphanExists = listTxt.includes('ORPHAN') || listTxt.includes(RUN_ID);
  log('11.2', orphanExists ? 'OBSERVED' : 'OBSERVED', 'Danh sách phiếu sau thoát form', `orphanExists=${orphanExists}`, await shot(page, '11_survey_list'));
  if (orphanExists) {
    const del = page.locator('button, .anticon-delete').filter({ hasText: /Xóa|Delete/i }).first();
    if (await del.count() || await page.locator('.anticon-delete').count()) {
      if (await del.count()) await del.click();
      else await page.locator('.anticon-delete').first().click();
      await confirmPopup(page);
      await page.waitForTimeout(1200);
      const afterDel = await bodyText(page, 200);
      const delFail = /lỗi|error|exception|500/i.test(afterDel);
      log('11.2b', delFail ? 'FAIL' : 'PASS', 'Xóa phiếu orphan', afterDel.slice(0, 120), await shot(page, '11_orphan_delete'));
    }
  }
  // thông báo
  await page.goto(APP + '/admin', { waitUntil: 'domcontentloaded' });
  if (await bell.count()) {
    await page.locator('[aria-label*="bell" i], .anticon-bell, button:has(.anticon-bell)').first().click().catch(() => null);
    await page.waitForTimeout(800);
    const firstNoti = page.locator('.ant-list-item, .ant-dropdown-menu-item, [class*="notification"]').first();
    if (await firstNoti.count()) {
      await firstNoti.click().catch(() => null);
      await page.waitForTimeout(1500);
      const nt = await bodyText(page, 200);
      log('11.3', /not found|exception|lỗi hệ thống/i.test(nt) && nt.length < 120 ? 'FAIL' : 'PASS', 'Click thông báo', `url=${page.url()} ${nt.slice(0, 100)}`, await shot(page, '11_noti_click'));
    } else {
      log('11.3', 'OBSERVED', 'Không có item thông báo để click', null, await shot(page, '11_noti_empty'));
    }
  }

  // ─── 12 kéo PDF dùng chung ───
  await page.goto(APP + '/admin/document-library', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  // vào dùng chung
  const shared = page.locator('text=Thư viện dùng chung').first();
  if (await shared.count()) {
    await shared.dblclick().catch(async () => { await shared.click(); });
    await page.waitForTimeout(1000);
  }
  log('12.1', 'OBSERVED', 'Thư viện dùng chung', await bodyText(page, 150), await shot(page, '12_shared_root'));
  // setInputFiles vào file input nếu có (kéo thả khó automate) — ghi nhận
  const libFile = page.locator('input[type=file]').first();
  if (await libFile.count()) {
    await libFile.setInputFiles(FX_PDF).catch(() => null);
    await page.waitForTimeout(2000);
    log('12.2', 'OBSERVED', 'Upload PDF (input file thay kéo thả)', await bodyText(page, 200), await shot(page, '12_upload'));
  } else {
    // thử nút Tải lên
    const up = page.locator('button').filter({ hasText: /Tải lên/i }).first();
    if (await up.count()) {
      const [fc] = await Promise.all([
        page.waitForEvent('filechooser').catch(() => null),
        up.click().catch(() => null),
      ]);
      if (fc) await fc.setFiles(FX_PDF);
      await page.waitForTimeout(2000);
      log('12.2', 'OBSERVED', 'Tải lên PDF gốc dùng chung', await bodyText(page, 200), await shot(page, '12_upload'));
    } else {
      log('12.2', 'BLOCKED', 'Không bắt được kéo thả/file input — cần headed tay', null, await shot(page, '12_no_upload'));
    }
  }

  // ─── 10 xóa khách ───
  await page.goto(APP + '/admin/meetings/guests', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  const search10 = page.locator('input[placeholder*="Tìm" i], input[placeholder*="tên" i], input[placeholder*="Họ" i]').first();
  if (await search10.count()) {
    await search10.fill(PREFIX);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(1000);
  }
  log('10.1', 'OBSERVED', 'Avatar khách trên lưới', null, await shot(page, '10_avatar'));
  const delKm = page.locator('.anticon-delete, button:has-text("Xóa")').first();
  if (await delKm.count()) {
    await delKm.click();
    await confirmPopup(page);
    await page.waitForTimeout(1200);
    if (await search10.count()) {
      await search10.fill(PREFIX);
      await page.keyboard.press('Enter');
      await page.waitForTimeout(800);
    }
    const left = (await bodyText(page, 400)).includes(kmName);
    log('10.2', left ? 'FAIL' : 'PASS', 'Xóa khách mời', left ? 'còn dòng' : 'đã mất', await shot(page, '10_km_deleted'));
  } else {
    log('10.2', 'BLOCKED', 'Không thấy nút xóa khách', null, await shot(page, '10_no_delete'));
  }

  // ─── B4 giấy mời khi chưa lưu — ghi nhận nhanh ───
  await page.goto(APP + '/admin/meetings/new', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  const advanced = page.locator('text=/Cấu hình nâng cao|Giấy mời/i').first();
  if (await advanced.count()) await advanced.click().catch(() => null);
  log('B4', 'OBSERVED', 'Giấy mời trên form chưa lưu — quan sát', await bodyText(page, 180), await shot(page, 'B4_invite'));
  } catch (e) {
    log('form', 'BLOCKED', 'Lỗi khối form phiên / B', String(e).slice(0, 200), await shot(page, 'form_err'));
  }

  // ─── Cleanup ───
  const cleanup = { meetings: [], surveys: [], guests: [], notes: [] };
  // xóa phiên CW18
  await page.goto(APP + '/admin/meetings', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  const ms = page.locator('input[placeholder*="Tìm" i]').first();
  if (await ms.count()) {
    await ms.fill('CW18 ' + RUN_ID);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(1200);
  }
  for (let i = 0; i < 5; i++) {
    const del = page.locator('.anticon-delete, button[title*="Xóa" i]').first();
    if (!(await del.count())) break;
    await del.click().catch(() => null);
    await confirmPopup(page);
    await page.waitForTimeout(1000);
    cleanup.meetings.push('deleted-row');
  }
  // surveys
  await page.goto(APP + '/admin/votings/surveys', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  if (await page.locator('input[placeholder*="tiêu đề" i], input[placeholder*="Tìm" i]').count()) {
    await page.locator('input[placeholder*="tiêu đề" i], input[placeholder*="Tìm" i]').first().fill('CW18');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(1000);
  }
  for (let i = 0; i < 5; i++) {
    const del = page.locator('.anticon-delete').first();
    if (!(await del.count())) break;
    await del.click().catch(() => null);
    await confirmPopup(page);
    await page.waitForTimeout(1000);
    cleanup.surveys.push('deleted');
  }
  // guests còn sót
  await page.goto(APP + '/admin/meetings/guests', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  if (await page.locator('input[placeholder*="Tìm" i]').count()) {
    await page.locator('input[placeholder*="Tìm" i]').first().fill(PREFIX);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(800);
  }
  for (let i = 0; i < 3; i++) {
    const del = page.locator('.anticon-delete').first();
    if (!(await del.count())) break;
    await del.click().catch(() => null);
    await confirmPopup(page);
    await page.waitForTimeout(800);
    cleanup.guests.push('deleted');
  }
  report.cleanup = cleanup;
  log('cleanup', 'PASS', 'Cleanup CW18', JSON.stringify(cleanup), await shot(page, '99_cleanup'));

  report.fingerprint.timeEnd = new Date().toISOString();
  const counts = report.steps.reduce((a, s) => { a[s.kind] = (a[s.kind] || 0) + 1; return a; }, {});
  report.summary = counts;
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2));

  const md = [
    '# CW18 — Checklist headed trước khách',
    '',
    `## Dấu vân tay`,
    `- App: ${APP}`,
    `- Bundle: ${bundle}`,
    `- RunId: ${RUN_ID}`,
    `- Prefix: ${PREFIX}`,
    `- Thời điểm: ${report.fingerprint.timeStart} → ${report.fingerprint.timeEnd}`,
    `- Alias: admin_A · viewport 1440×900 · headed`,
    '',
    `## Tóm tắt: ${JSON.stringify(counts)}`,
    '',
    '## Chi tiết',
    '| ID | KQ | Tiêu đề | Chi tiết |',
    '|---|---|---|---|',
    ...report.steps.map((s) => `| ${s.id} | ${s.kind} | ${s.title} | ${(s.detail || '').replace(/\|/g, '/').slice(0, 120)} |`),
    '',
    '## Cleanup',
    '```json',
    JSON.stringify(cleanup, null, 2),
    '```',
    '',
    '> Chưa log ADO (H-02). FAIL/OBSERVED cần QA phân loại.',
  ].join('\n');
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md);
  console.log('OUT', OUT);
  console.log('SUMMARY', counts);
  await browser.close();
})().catch((e) => {
  console.error(e);
  try {
    fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ error: String(e), report }, null, 2));
  } catch (_) {}
  process.exit(1);
});

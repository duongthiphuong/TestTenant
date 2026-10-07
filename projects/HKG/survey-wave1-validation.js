/**
 * Thăm dò wave 1 — giá trị droplist/combobox + thông báo validation. AN TOÀN: mọi lần bấm Lưu đều để trống
 * trường bắt buộc (Tên / Họ và tên) nên không thể tạo bản ghi; cuối mỗi màn đếm lại số dòng để chứng minh.
 * node projects/HKG/survey-wave1-validation.js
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
const OUT = path.join(__dirname, 'results', `survey-wave1-validation-${STAMP}`);
fs.mkdirSync(OUT, { recursive: true });
const ACC = fs.readFileSync(path.join(__dirname, 'account.md'), 'utf8').split('\n');
const acc = (a) => { const c = ACC.find((x) => x.includes('`' + a + '`')).split('|').map((s) => s.trim()).filter(Boolean); return { user: c[1].replace(/`/g, ''), pass: c[2].replace(/`/g, '') }; };

const modal = (p) => p.locator('.ant-modal-container:visible, .ant-drawer-content:visible').last();
const errors = (p) => p.evaluate(() => [...document.querySelectorAll('.ant-form-item-explain-error')].filter((e) => e.offsetParent !== null).map((e) => e.innerText.trim()));
const toasts = (p) => p.evaluate(() => [...document.querySelectorAll('.ant-message-notice, .ant-notification-notice')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()));
const total = (p) => p.evaluate(() => (document.querySelector('.ant-pagination-total-text') || {}).innerText || null);

async function selectOptions(page, item) {
  // mở select trong form item theo nhãn, đọc option, gõ thử để biết có tìm kiếm không
  const sel = item.locator('.ant-select').first();
  await sel.click();
  await page.waitForTimeout(900);
  const opts = await page.evaluate(() => {
    const dd = [...document.querySelectorAll('.ant-select-dropdown')].filter((d) => d.offsetParent !== null && !d.classList.contains('ant-select-dropdown-hidden')).pop();
    return dd ? [...dd.querySelectorAll('.ant-select-item-option')].map((o) => o.innerText.replace(/\s+/g, ' ').trim()).slice(0, 40) : null;
  });
  const showSearch = await sel.evaluate((s) => s.classList.contains('ant-select-show-search'));
  await page.locator('.ant-modal-title:visible').last().click();
  await page.waitForTimeout(300);
  return { options: opts, showSearch };
}

async function formItem(page, label) {
  // nhãn tiếng Việt không chứa ký tự regex đặc biệt → khớp nguyên văn, cho phép dấu * đứng trước
  return modal(page)
    .locator('.ant-form-item')
    .filter({ has: page.locator('.ant-form-item-label', { hasText: new RegExp('^\\s*\\*?\\s*' + label + '\\s*$') }) })
    .first();
}

let PAGE=null;
(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })).newPage();
  PAGE = page;
  const a = acc('admin_A');
  await page.goto(BASE + '/auth/login', { waitUntil: 'networkidle' });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', a.user);
  await page.fill('input[type=password]', a.pass);
  await page.locator('button[type=submit]').click();
  await page.waitForTimeout(7000);
  const R = { fingerprint: { url: BASE, time: new Date().toISOString(), account: 'admin_A' } };

  // ---------- LPH ----------
  {
    await page.goto(BASE + '/admin/meeting-types', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2500);
    const r = { totalBefore: await total(page) };
    // droplist lọc trạng thái trên thanh công cụ
    const tb = page.locator('.ant-select').first();
    await tb.click(); await page.waitForTimeout(800);
    r.toolbarStatusOptions = await page.evaluate(() => [...document.querySelectorAll('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option')].map((o) => o.innerText.trim()));
    r.toolbarStatusPlaceholder = await tb.innerText();
    await page.keyboard.press('Escape');
    await page.locator('button').filter({ hasText: /^\s*Thêm mới\s*$/ }).first().click();
    await page.waitForTimeout(2000);
    r.focusOnOpen = await page.evaluate(() => document.activeElement && (document.activeElement.id || document.activeElement.tagName));
    for (const lab of ['Địa điểm mặc định', 'Trạng thái', 'Chủ trì', 'Thư ký', 'Người tham gia', 'Khách mời', 'Người hỗ trợ']) {
      const it = await formItem(page, lab);
      if (await it.count()) r['opt_' + lab] = await selectOptions(page, it);
      console.error('opt', lab, String(JSON.stringify(r['opt_' + lab])).slice(0, 200));
    }
    // Lưu khi Tên trống → thông báo bắt buộc
    await modal(page).locator('button').filter({ hasText: /^\s*Lưu\s*$/ }).click();
    await page.waitForTimeout(1500);
    r.errEmpty = await errors(page);
    // Tên toàn khoảng trắng
    await (await formItem(page, 'Tên loại phiên họp')).locator('input').fill('     ');
    await modal(page).locator('button').filter({ hasText: /^\s*Lưu\s*$/ }).click();
    await page.waitForTimeout(1500);
    r.errSpaces = await errors(page);
    r.toastAfterSpaces = await toasts(page);
    // maxlength: gõ 300 ký tự
    await (await formItem(page, 'Tên loại phiên họp')).locator('input').fill('');
    await (await formItem(page, 'Tên loại phiên họp')).locator('input').type('A'.repeat(300), { delay: 0 });
    r.lenAfterType300 = await (await formItem(page, 'Tên loại phiên họp')).locator('input').evaluate((i) => i.value.length);
    await (await formItem(page, 'Tên loại phiên họp')).locator('input').fill('');
    // bỏ chọn Trạng thái (nếu có nút xóa) → lỗi bắt buộc
    const st = await formItem(page, 'Trạng thái');
    await st.hover();
    const clear = st.locator('.ant-select-clear');
    r.statusClearable = (await clear.count()) > 0;
    if (r.statusClearable) { await clear.click({ force: true }); await page.waitForTimeout(400); }
    await modal(page).locator('button').filter({ hasText: /^\s*Lưu\s*$/ }).click();
    await page.waitForTimeout(1500);
    r.errStatusCleared = await errors(page);
    await page.screenshot({ path: path.join(OUT, 'LPH-validation.png'), fullPage: true });
    await modal(page).locator('button').filter({ hasText: /^\s*Hủy\s*$/ }).click();
    await page.waitForTimeout(1500);
    r.totalAfter = await total(page);
    R.LPH = r;
  }

  // ---------- PH ----------
  {
    await page.goto(BASE + '/admin/meeting-rooms', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2500);
    const r = { totalBefore: await total(page) };
    const tb = page.locator('.ant-select').first();
    await tb.click(); await page.waitForTimeout(800);
    r.toolbarStatusOptions = await page.evaluate(() => [...document.querySelectorAll('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option')].map((o) => o.innerText.trim()));
    r.toolbarStatusPlaceholder = await tb.innerText();
    await page.keyboard.press('Escape');
    await page.locator('button').filter({ hasText: /^\s*Thêm mới\s*$/ }).first().click();
    await page.waitForTimeout(2000);
    r.codeValue = await (await formItem(page, 'Mã phòng họp')).locator('input').inputValue();
    r.statusDefault = await (await formItem(page, 'Trạng thái')).innerText();
    r.opt_TrangThai = await selectOptions(page, await formItem(page, 'Trạng thái'));
    await modal(page).locator('button').filter({ hasText: /^\s*Lưu\s*$/ }).click();
    await page.waitForTimeout(1500);
    r.errEmpty = await errors(page);
    // Kinh độ / Vĩ độ ngoài khoảng (Tên vẫn trống → không lưu được)
    const kd = (await formItem(page, 'Kinh độ')).locator('input');
    await kd.fill('200'); await kd.press('Tab');
    const vd = (await formItem(page, 'Vĩ độ')).locator('input');
    await vd.fill('-91'); await vd.press('Tab');
    await page.waitForTimeout(500);
    r.kdAfter200 = await kd.inputValue();
    r.vdAfterMinus91 = await vd.inputValue();
    await kd.fill('abc'); await kd.press('Tab');
    r.kdAfterAbc = await kd.inputValue();
    await modal(page).locator('button').filter({ hasText: /^\s*Lưu\s*$/ }).click();
    await page.waitForTimeout(1500);
    r.errAfterCoords = await errors(page);
    // nút Chọn từ thư viện tài liệu
    await modal(page).locator('button').filter({ hasText: /Chọn từ thư viện tài liệu/ }).click();
    await page.waitForTimeout(2500);
    r.libraryDialog = await page.evaluate(() => {
      const ms = [...document.querySelectorAll('.ant-modal-container')].filter((m) => m.offsetParent !== null);
      const m = ms.pop();
      return m ? m.innerText.replace(/\s+/g, ' ').slice(0, 500) : null;
    });
    await page.screenshot({ path: path.join(OUT, 'PH-library.png'), fullPage: true });
    await page.keyboard.press('Escape'); await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(OUT, 'PH-validation.png'), fullPage: true });
    const cancel = modal(page).locator('button').filter({ hasText: /^\s*Hủy\s*$/ });
    if (await cancel.count()) await cancel.click();
    await page.waitForTimeout(1500);
    r.totalAfter = await total(page);
    R.PH = r;
  }

  // ---------- KM ----------
  {
    await page.goto(BASE + '/admin/meeting-guests', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2500);
    const r = { totalBefore: await total(page) };
    await page.locator('button').filter({ hasText: /Tìm kiếm nâng cao/ }).first().click();
    await page.waitForTimeout(1500);
    r.advanced = await page.evaluate(() => {
      const vis = (e) => e.offsetParent !== null;
      return [...document.querySelectorAll('.ant-form-item')].filter(vis).filter((f) => !f.closest('.ant-modal-content')).map((f) => ({
        label: (f.querySelector('label') || {}).innerText || null,
        kind: f.querySelector('.ant-select') ? 'select' : f.querySelector('input') ? 'input' : '?',
        ph: (f.querySelector('input') || {}).placeholder || (f.querySelector('.ant-select-selection-placeholder') || {}).innerText || null,
      }));
    });
    r.advancedButtons = await page.evaluate(() => [...document.querySelectorAll('button')].filter((b) => b.offsetParent !== null).map((b) => b.innerText.trim()).filter(Boolean));
    await page.screenshot({ path: path.join(OUT, 'KM-advanced.png'), fullPage: true });
    await page.locator('button').filter({ hasText: /Tìm kiếm nâng cao/ }).first().click();
    await page.waitForTimeout(800);
    await page.locator('button').filter({ hasText: /^\s*Thêm mới\s*$/ }).first().click();
    await page.waitForTimeout(2000);
    await modal(page).locator('button').filter({ hasText: /^\s*Lưu\s*$/ }).click();
    await page.waitForTimeout(1500);
    r.errEmpty = await errors(page);
    // email / SĐT sai (Họ và tên vẫn trống → không lưu)
    await (await formItem(page, 'Email')).locator('input').fill('trang.gmail.com');
    await (await formItem(page, 'Số điện thoại')).locator('input').fill('abc123');
    await modal(page).locator('button').filter({ hasText: /^\s*Lưu\s*$/ }).click();
    await page.waitForTimeout(1500);
    r.errBadEmailPhone = await errors(page);
    r.phoneValue = await (await formItem(page, 'Số điện thoại')).locator('input').inputValue();
    // ngày sinh: mở calendar, đọc định dạng
    const dp = (await formItem(page, 'Ngày sinh')).locator('input');
    await dp.click(); await page.waitForTimeout(800);
    r.datePanel = await page.evaluate(() => { const d = [...document.querySelectorAll('.ant-picker-dropdown')].filter((x) => x.offsetParent !== null).pop(); return d ? d.innerText.replace(/\s+/g, ' ').slice(0, 200) : null; });
    await dp.fill('32/04/2009'); await page.locator('.ant-modal-title:visible').last().click(); await page.waitForTimeout(500);
    r.dateAfterInvalid = await dp.inputValue();
    await page.screenshot({ path: path.join(OUT, 'KM-validation.png'), fullPage: true });
    await modal(page).locator('button').filter({ hasText: /^\s*Hủy\s*$/ }).click();
    await page.waitForTimeout(1500);
    r.totalAfter = await total(page);
    R.KM = r;
  }

  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(R, null, 2), 'utf8');
  console.log(JSON.stringify(R, null, 1));
  await browser.close();
})().catch(async (e) => { console.error(String(e).slice(0, 300)); if (PAGE) await PAGE.screenshot({ path: path.join(OUT, 'ERROR.png'), fullPage: true }).catch(() => null); process.exit(1); });

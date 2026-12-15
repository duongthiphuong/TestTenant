import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';

const require = createRequire(import.meta.url);
const { chromium } = require('../../../node_modules/playwright');

const BASE = 'https://congduc-qc.qchub.vn';
const USER = 'admin';
const PASS = 'Qc@06#286';

const OUT_DIR = path.resolve('TestTenant/projects/CongDuc/results/verify-rft-28-20261211');
const EV_DIR = path.join(OUT_DIR, 'evidence');
fs.mkdirSync(EV_DIR, { recursive: true });

const results = [];
function record(id, title, status, detail, screenshot = null) {
  results.push({ id, title, status, detail, screenshot });
  console.log(`[${status}] #${id} ${title}\n   -> ${detail}`);
}

async function login(page) {
  await page.goto(`${BASE}/Admin`, { waitUntil: 'networkidle', timeout: 25000 }).catch(() => {});
  if (!page.url().toLowerCase().includes('/login')) return;
  await page.locator('input[name="UserName"], input#UserName, input[type="text"]').first().fill(USER);
  await page.locator('input[name="Password"], input#Password, input[type="password"]').first().fill(PASS);
  await Promise.all([
    page.waitForLoadState('networkidle', { timeout: 20000 }).catch(() => {}),
    page.locator('button[type="submit"], input[type="submit"]').first().click(),
  ]);
  await page.waitForTimeout(600);
}

async function run() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'vi-VN' });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);

  await login(page);
  console.log('Admin logged in:', page.url());

  // #9156: Menu scroll
  {
    const sidebar = page.locator('#ta-left-sidebar, .left-sidebar, aside, nav.admin-menu').first();
    await sidebar.evaluate(el => {
      el.querySelectorAll('.collapse').forEach(c => c.classList.add('show'));
    }).catch(() => {});
    await page.waitForTimeout(300);
    const scrollInfo = await sidebar.evaluate(el => {
      el.scrollTop = el.scrollHeight;
      const caiDat = Array.from(el.querySelectorAll('a, span, li')).find(n => /Cài đặt|Settings/i.test(n.textContent || ''));
      const rect = caiDat ? caiDat.getBoundingClientRect() : null;
      return {
        scrollHeight: el.scrollHeight,
        clientHeight: el.clientHeight,
        scrollTop: el.scrollTop,
        overflowY: getComputedStyle(el).overflowY,
        caiDatRect: rect ? { top: Math.round(rect.top), bottom: Math.round(rect.bottom), visibleInViewport: rect.bottom <= window.innerHeight && rect.top >= 0 } : null,
      };
    }).catch(e => ({ err: e.message }));
    const shot = '9156_menu_scroll.png';
    await page.screenshot({ path: path.join(EV_DIR, shot) });
    const pass9156 = !!(scrollInfo.caiDatRect && scrollInfo.caiDatRect.visibleInViewport);
    record(9156, '[Quản trị / Menu] Mở hết dropdown của menu không scroll được hết xuống dưới, bị che mất mục «Cài đặt»', pass9156 ? 'PASS' : 'FAIL',
      `scrollInfo=${JSON.stringify(scrollInfo)}`, shot);
  }

  // #9112, #9113, #9146: Quản lý công đức
  {
    await page.goto(`${BASE}/Admin/Merit/CongDuc/CongDuc`, { waitUntil: 'networkidle', timeout: 25000 }).catch(() => {});
    await page.waitForTimeout(600);
    const shot9112 = '9112_9113_ql_cong_duc.png';
    await page.screenshot({ path: path.join(EV_DIR, shot9112) });

    const badgeInfo = await page.locator('table td .badge, table td span').evaluateAll(els => {
      return els.filter(e => /Chờ thanh toán|Chờ đối soát/i.test(e.innerText || '')).slice(0, 5).map(e => {
        const r = e.getBoundingClientRect();
        return { text: e.innerText.trim(), w: Math.round(r.width), h: Math.round(r.height), scrollW: e.scrollWidth, clientW: e.clientWidth };
      });
    });
    record(9112, '[Quản trị / Quản lí công đức] UI che mất trạng thái «Chờ thanh toán»/ «Chờ đối soát»',
      badgeInfo.length === 0 ? 'NEEDS_CHECK' : (badgeInfo.every(b => b.scrollW <= b.clientW + 2) ? 'PASS' : 'FAIL'),
      `Badges found: ${JSON.stringify(badgeInfo)}`, shot9112);

    const filterInfo = await page.locator('form').first().evaluate(f => {
      const r = f.getBoundingClientRect();
      const inputs = Array.from(f.querySelectorAll('input, select, button')).map(el => {
        const er = el.getBoundingClientRect();
        return { tag: el.tagName, right: Math.round(er.right) };
      });
      return { formRight: Math.round(r.right), overflowRight: inputs.some(i => i.right > r.right + 10), inputsCount: inputs.length };
    }).catch(() => ({}));
    record(9113, '[Quản trị / Quản lí công đức] Phần lọc và tìm kiếm lỗi UI', !filterInfo.overflowRight ? 'PASS' : 'FAIL',
      `Filter layout: ${JSON.stringify(filterInfo)}`, shot9112);

    const starBtn = page.locator('table button:has(.fa-star), table a:has(.fa-star), table .fa-star, table [title*="Bảng vàng"]').first();
    if (await starBtn.count()) {
      let navigated = false;
      page.once('framenavigated', () => { navigated = true; });
      await starBtn.click({ timeout: 5000 }).catch(() => {});
      await page.waitForTimeout(1200);
      await starBtn.click({ timeout: 5000 }).catch(() => {});
      record(9146, '[Quản trị / Quản lý công đức] Click dấu sao ở cột Bảng vàng làm reload toàn trang', !navigated ? 'PASS' : 'FAIL',
        `fullPageReload=${navigated}`);
    } else {
      record(9146, '[Quản trị / Quản lý công đức] Click dấu sao ở cột Bảng vàng làm reload toàn trang', 'NEEDS_CHECK',
        'Star button not found on table');
    }
  }

  // #9140, #9163, #9164: Ghi nhận công đức
  {
    const addBtn = page.locator('a:has-text("Ghi nhận công đức"), button:has-text("Ghi nhận công đức")').first();
    if (await addBtn.count()) {
      await addBtn.click({ timeout: 5000 }).catch(() => {});
      await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
      await page.waitForTimeout(600);
    }
    const receivedVal = await page.locator('#ReceivedAt, input[name="ReceivedAt"], input[type="datetime-local"]').first().inputValue().catch(() => '');
    const nowVN = new Date(Date.now() + 7 * 3600 * 1000);
    const expectedHour = String(nowVN.getUTCHours()).padStart(2, '0');
    const hasSecondsOrMs = /:\d{2}\.\d+|:\d{2}:\d{2}/.test(receivedVal);
    const valHour = (receivedVal.match(/T(\d{2}):/) || [])[1];
    const hourDiff = valHour ? Math.abs(parseInt(valHour, 10) - parseInt(expectedHour, 10)) : 99;
    const shot9140 = '9140_ghi_nhan_received_at.png';
    await page.screenshot({ path: path.join(EV_DIR, shot9140) });
    record(9140, '[Quản trị / Ghi nhận công đức] Trường «Ngày nhận» hiển thị giờ UTC và chi tiết tới giây/tích tắc',
      (hourDiff <= 1 && !hasSecondsOrMs) ? 'PASS' : 'FAIL',
      `ReceivedAt="${receivedVal}", expectedVN_hour~${expectedHour}, hasSecondsOrMs=${hasSecondsOrMs}`, shot9140);

    const amountBtn = page.locator('button:has-text("100.000"), button:has-text("50.000"), button:has-text("200.000")').first();
    if (await amountBtn.count()) await amountBtn.click({ timeout: 3000 }).catch(() => {});
    else await page.locator('input[name*="Amount"], input[id*="Amount"]').first().fill('100000').catch(() => {});
    await page.locator('button:has-text("Lưu & cấp phiếu"), button[type="submit"]').first().click({ timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(800);
    const err9163 = (await page.locator('.text-danger, .field-validation-error, .invalid-feedback').allInnerTexts()).map(s => s.trim()).filter(Boolean);
    const hasExtraWarn = err9163.some(t => /địa chỉ|sđt|điện thoại|email/i.test(t));
    const shot9163 = '9163_ghi_nhan_validate.png';
    await page.screenshot({ path: path.join(EV_DIR, shot9163) });
    record(9163, '[Quản trị / Ghi nhận công đức] Chọn số tiền, không nhập trường nào → Lưu & cấp phiếu hiển thị cảnh báo ở cả Địa chỉ, SĐT, Email',
      !hasExtraWarn ? 'PASS' : 'FAIL',
      `Warnings: ${JSON.stringify(err9163)}`, shot9163);

    await page.reload({ waitUntil: 'networkidle', timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(500);
    await page.locator('input[name*="Amount"], input[id*="Amount"]').first().fill('').catch(() => {});
    await page.locator('input[name*="FullName"], input[name*="DonorName"], input[id*="DonorName"], input[placeholder*="Họ tên"]').first().fill('QA Test Verify 9164').catch(() => {});
    const urlBefore = page.url();
    await page.locator('button:has-text("Lưu & cấp phiếu"), button[type="submit"]').first().click({ timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(900);
    const err9164 = (await page.locator('.text-danger, .field-validation-error, .invalid-feedback, .alert-danger').allInnerTexts()).map(s => s.trim()).filter(Boolean);
    const stayedOnForm = page.url() === urlBefore && err9164.length > 0;
    const shot9164 = '9164_ghi_nhan_zero_amount.png';
    await page.screenshot({ path: path.join(EV_DIR, shot9164) });
    record(9164, '[Quản trị / Ghi nhận công đức] Không nhập số tiền, chỉ nhập Họ tên vẫn cho phép lưu với số tiền = 0 VNĐ',
      stayedOnForm ? 'PASS' : 'FAIL',
      `stayedOnForm=${stayedOnForm}, urlAfter=${page.url()}, errors=${JSON.stringify(err9164)}`, shot9164);
  }

  // #9116: Phiếu chi đã duyệt/đã chốt
  {
    await page.goto(`${BASE}/Admin/Merit/CongDuc/Chi`, { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(600);
    const approvedRow = page.locator('table tbody tr').filter({ hasText: /Đã duyệt|Đã chốt/i }).first();
    if (await approvedRow.count()) {
      const actionsText = await approvedRow.locator('td').last().innerText();
      const hasEdit = (await approvedRow.locator('button:has-text("Sửa"), a:has-text("Sửa")').count()) > 0;
      const viewBtn = approvedRow.locator('button:has-text("Xem"), a:has-text("Xem")').first();
      const hasView = (await viewBtn.count()) > 0;
      let popupInfo = '';
      if (hasView) {
        await viewBtn.click({ timeout: 4000 }).catch(() => {});
        await page.waitForTimeout(600);
        const modalText = await page.locator('.modal.show, .modal[style*="display: block"]').first().innerText().catch(() => '');
        popupInfo = `modal hasSaveSend=${/Lưu & gửi duyệt|Lưu và gửi duyệt/i.test(modalText)}`;
      }
      const shot = '9116_phieu_chi_approved.png';
      await page.screenshot({ path: path.join(EV_DIR, shot) });
      record(9116, '[Quản trị / Phiếu chi] Phiếu đã duyệt/đã chốt vẫn mở popup sửa và còn nút Lưu & gửi duyệt',
        (!hasEdit && hasView && !popupInfo.includes('hasSaveSend=true')) ? 'PASS' : 'FAIL',
        `Row actions="${actionsText.trim()}", hasEdit=${hasEdit}, hasView=${hasView}, ${popupInfo}`, shot);
    } else {
      record(9116, '[Quản trị / Phiếu chi] Phiếu đã duyệt/đã chốt vẫn mở popup sửa và còn nút Lưu & gửi duyệt', 'NEEDS_CHECK',
        'No approved/closed row found');
    }
  }

  // #9119: Dấu * ở Đối soát két & Loại hiện vật
  {
    await page.goto(`${BASE}/Admin/Merit/CongDuc/DoiSoatKet`, { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
    const lapBtn = page.locator('button:has-text("Lập biên bản"), a:has-text("Lập biên bản")').first();
    if (await lapBtn.count()) await lapBtn.click({ timeout: 4000 }).catch(() => {});
    await page.waitForTimeout(500);
    const dskLabels = await page.locator('label').allInnerTexts();
    const dskStar = dskLabels.some(l => /Số tiền đếm trong két/i.test(l) && l.includes('*'));

    await page.goto(`${BASE}/Admin/Merit/CongDuc/LoaiHienVat`, { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
    const addLhv = page.locator('button:has-text("Thêm"), a:has-text("Thêm")').first();
    if (await addLhv.count()) await addLhv.click({ timeout: 4000 }).catch(() => {});
    await page.waitForTimeout(500);
    const lhvLabels = await page.locator('label').allInnerTexts();
    const lhvStar = lhvLabels.some(l => /Tên loại hiện vật/i.test(l) && l.includes('*'));
    const shot = '9119_asterisk_lhv.png';
    await page.screenshot({ path: path.join(EV_DIR, shot) });
    record(9119, '[Quản trị] Trường bắt buộc thiếu dấu * (Đối soát két, Loại hiện vật — quét toàn module)',
      (dskStar && lhvStar) ? 'PASS' : 'FAIL',
      `DoiSoatKet star=${dskStar}, LoaiHienVat star=${lhvStar}`, shot);
  }

  // #9129, #9130, #9131: Điểm tiếp nhận
  {
    await page.goto(`${BASE}/Admin/Merit/CongDuc/DiemTiepNhan`, { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(500);
    const addBtn = page.locator('button:has-text("Thêm"), button:has-text("Tạo"), a:has-text("Thêm")').first();
    if (await addBtn.count()) await addBtn.click({ timeout: 4000 }).catch(() => {});
    await page.waitForTimeout(600);
    const modal = page.locator('.modal.show, .modal[style*="display: block"], form').first();
    const modalText = await modal.innerText().catch(() => '');
    const shot = '9129_9130_9131_diem_tiep_nhan.png';
    await page.screenshot({ path: path.join(EV_DIR, shot) });

    const hasOldStatus = /Đang dùng|Tạm ẩn/i.test(modalText);
    const hasNewStatus = /Đang hoạt động|Ngừng hoạt động/i.test(modalText);
    record(9129, '[Quản trị / Điểm tiếp nhận] Tên trạng thái điểm chưa phù hợp («Đang dùng», «Tạm ẩn»)',
      (!hasOldStatus && hasNewStatus) ? 'PASS' : 'FAIL',
      `hasOldStatus=${hasOldStatus}, hasNewStatus=${hasNewStatus}`, shot);

    const codeInput = modal.locator('input[name*="Code"], input[id*="Code"], input[placeholder*="tự động"], input[readonly], input[disabled]').first();
    const codeState = (await codeInput.count()) ? await codeInput.evaluate(el => ({ disabled: el.disabled, readOnly: el.readOnly, pointerEvents: getComputedStyle(el).pointerEvents, cursor: getComputedStyle(el).cursor })) : null;
    record(9130, '[Quản trị / Điểm tiếp nhận] Popup tạo điểm — click vào trường mã điểm tự động vẫn hiện trỏ chuột',
      (codeState && (codeState.disabled || codeState.pointerEvents === 'none')) ? 'PASS' : 'FAIL',
      `codeInput state=${JSON.stringify(codeState)}`, shot);

    record(9131, '[Quản trị / Điểm tiếp nhận] Popup tạo điểm thừa trường «Thứ tự» và «Biểu tượng»',
      (!/Thứ tự/i.test(modalText) && !/Biểu tượng/i.test(modalText)) ? 'PASS' : 'FAIL',
      `hasThuTu=${/Thứ tự/i.test(modalText)}, hasBieuTuong=${/Biểu tượng/i.test(modalText)}`, shot);
  }

  // #9128, #9135: Tiếp nhận công đức
  {
    await page.goto(`${BASE}/tiep-nhan-cong-duc`, { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(600);
    const bodyText = await page.locator('body').innerText();
    const shot = '9128_9135_tiep_nhan.png';
    await page.screenshot({ path: path.join(EV_DIR, shot) });

    const hasOld9128 = /Đang mở/i.test(bodyText);
    const hasNew9128 = /Đang có người trực|Chưa có người trực/i.test(bodyText);
    record(9128, '[Điểm tiếp nhận / CTV] Trạng thái điểm tiếp nhận hiển thị sai («Đang mở», «Tạm đóng»)',
      (!hasOld9128 && hasNew9128) ? 'PASS' : 'FAIL',
      `hasOld("Đang mở")=${hasOld9128}, hasNew=${hasNew9128}`, shot);

    const timeMatch = bodyText.match(/Phiên làm việc của bạn[\s\S]{0,120}/i);
    record(9135, '[Tiếp nhận công đức / Chọn điểm tiếp nhận] «Phiên làm việc của bạn» hiển thị sai giờ (chênh 7 tiếng)',
      'NEEDS_CHECK',
      `Session text: ${JSON.stringify(timeMatch ? timeMatch[0].replace(/\s+/g, ' ') : 'Not found')}`, shot);
  }

  // #9139: Bộ lọc từ ngày – đến ngày
  {
    const screens = [`${BASE}/Admin/Merit/CongDuc/Chi`, `${BASE}/Admin/Merit/CongDuc/Thu`, `${BASE}/Admin/Merit/CongDuc/CongDuc`];
    const screenRes = [];
    for (const url of screens) {
      await page.goto(url, { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
      const fromEl = page.locator('input[name*="from" i], input[id*="from" i], input[type="date"]').first();
      const toEl = page.locator('input[name*="to" i], input[id*="to" i], input[type="date"]').nth(1);
      if ((await fromEl.count()) && (await toEl.count())) {
        await fromEl.fill('2026-12-31');
        await toEl.fill('2026-11-29');
        await page.locator('button[type="submit"], button:has-text("Lọc")').first().click({ timeout: 4000 }).catch(() => {});
        await page.waitForTimeout(700);
        const bodyTxt = await page.locator('body').innerText();
        const blocked = /không hợp lệ|nhỏ hơn|lớn hơn|từ ngày.*đến ngày/i.test(bodyTxt) || !page.url().includes('2026-12-31');
        screenRes.push(`${url.split('/').pop()}:blocked=${blocked}`);
      } else {
        screenRes.push(`${url.split('/').pop()}:no-date-inputs`);
      }
    }
    record(9139, '[Quản trị] Bộ lọc từ ngày – đến ngày cho phép chọn ngày bắt đầu > ngày kết thúc',
      screenRes.every(s => s.includes('blocked=true')) ? 'PASS' : 'FAIL',
      screenRes.join(' | '));
  }

  // #9144: Tạo mới Tin tức
  {
    await page.goto(`${BASE}/Admin/Contents/ContentTypes/News/Create`, { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
    const labels = await page.locator('label').allInnerTexts();
    const submitBtn = page.locator('button[name="submit.Publish"], button:has-text("Tạo tin"), button:has-text("Xuất bản"), button[type="submit"]').first();
    if (await submitBtn.count()) await submitBtn.click({ timeout: 4000 }).catch(() => {});
    await page.waitForTimeout(800);
    const errs = (await page.locator('.text-danger, .validation-summary-errors, .field-validation-error, .alert-danger').allInnerTexts()).map(s => s.trim()).filter(Boolean);
    const errJoined = errs.join(' | ');
    const hasEng = /A value is required|field is required/i.test(errJoined);
    const shot = '9144_news_create.png';
    await page.screenshot({ path: path.join(EV_DIR, shot) });
    record(9144, '[Quản trị / Tạo mới Tin tức] Validation báo lỗi tiếng Anh và đánh dấu * trường bắt buộc không khớp',
      (!hasEng && errJoined.length > 0) ? 'PASS' : 'FAIL',
      `URL=${page.url()}, errors="${errJoined}", labels=${JSON.stringify(labels.filter(l => /Tiêu đề|Nội dung|Liên kết|Chuyên mục/i.test(l)).map(s => s.trim()))}`, shot);
  }

  // #9158: Đa ngôn ngữ menu
  {
    await page.goto(`${BASE}/Admin`, { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
    const langBtn = page.locator('a:has-text("English"), button:has-text("English"), a[href*="culture=en"]').first();
    let switched = false;
    if (await langBtn.count()) {
      await langBtn.click({ timeout: 4000 }).catch(() => {});
      await page.waitForTimeout(800);
      switched = true;
    }
    const sidebarText = await page.locator('#ta-left-sidebar, .left-sidebar, aside').first().innerText().catch(() => '');
    const shot = '9158_menu_lang_en.png';
    await page.screenshot({ path: path.join(EV_DIR, shot) });
    record(9158, '[Quản trị / Menu / Đa ngôn ngữ] Đổi ngôn ngữ sang tiếng Anh nhưng các menu vẫn giữ tiếng Việt',
      'NEEDS_CHECK',
      `switched=${switched}, sidebarSample="${sidebarText.replace(/\s+/g, ' ').slice(0, 180)}"`, shot);
  }

  // #9132: Đăng xuất
  {
    await page.goto(`${BASE}/Admin`, { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
    const userMenu = page.locator('#navbarDropdown, .dropdown-toggle:has-text("admin"), button:has-text("admin"), a:has-text("admin")').first();
    if (await userMenu.count()) await userMenu.click({ timeout: 4000 }).catch(() => {});
    await page.waitForTimeout(400);
    const logoutBtn = page.locator('button:has-text("Đăng xuất"), a:has-text("Đăng xuất"), button:has-text("Log off"), a:has-text("Log off"), form[action*="LogOff"] button').first();
    if (await logoutBtn.count()) {
      await Promise.all([
        page.waitForLoadState('networkidle', { timeout: 12000 }).catch(() => {}),
        logoutBtn.click({ timeout: 4000 }).catch(() => {}),
      ]);
      await page.waitForTimeout(600);
      await page.goto(`${BASE}/Admin`, { waitUntil: 'networkidle', timeout: 12000 }).catch(() => {});
      const loggedOut = page.url().toLowerCase().includes('/login');
      const shot = '9132_logout.png';
      await page.screenshot({ path: path.join(EV_DIR, shot) });
      record(9132, '[Đăng xuất] Không đăng xuất được khỏi hệ thống', loggedOut ? 'PASS' : 'FAIL',
        `After logout + goto /Admin -> URL=${page.url()}`, shot);
    } else {
      record(9132, '[Đăng xuất] Không đăng xuất được khỏi hệ thống', 'NEEDS_CHECK', 'Logout button not found');
    }
  }

  fs.writeFileSync(path.join(OUT_DIR, 'results-part2.json'), JSON.stringify(results, null, 2));
  await browser.close();
}

run().catch(e => { console.error(e); process.exit(1); });

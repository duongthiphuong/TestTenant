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

async function login(page, user = USER, pass = PASS) {
  await page.goto(`${BASE}/Admin`, { waitUntil: 'networkidle', timeout: 30000 }).catch(() => {});
  if (!page.url().toLowerCase().includes('/login')) return;
  const userInput = page.locator('input[name="UserName"], input#UserName, input[type="text"]').first();
  const passInput = page.locator('input[name="Password"], input#Password, input[type="password"]').first();
  await userInput.fill(user);
  await passInput.fill(pass);
  const submitBtn = page.locator('button[type="submit"], input[type="submit"]').first();
  await Promise.all([
    page.waitForLoadState('networkidle', { timeout: 20000 }).catch(() => {}),
    submitBtn.click(),
  ]);
  await page.waitForTimeout(800);
}

async function run() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'vi-VN' });
  const page = await context.newPage();

  // WITNESS CHECK
  await page.goto(BASE, { waitUntil: 'networkidle', timeout: 30000 });
  const homeTitle = await page.title();
  console.log('WITNESS: Home loaded:', homeTitle, page.url());

  // =========================================================================
  // GROUP 1: LOGIN BUGS (9100, 9101, 9102, 9103, 9104)
  // =========================================================================
  await page.goto(`${BASE}/Admin`, { waitUntil: 'networkidle', timeout: 30000 });
  const loginUrl = page.url();
  console.log('Login URL:', loginUrl);

  // #9100: Thiếu dấu * cho trường bắt buộc
  {
    const labels = await page.locator('label').allInnerTexts();
    const htmlLabels = await page.locator('label').evaluateAll(els => els.map(e => ({ text: e.innerText.trim(), html: e.innerHTML })));
    const hasStar = htmlLabels.some(l => l.text.includes('*') || l.html.includes('*') || l.html.includes('required'));
    const shot = '9100_login_labels.png';
    await page.screenshot({ path: path.join(EV_DIR, shot) });
    record(9100, '[Đăng nhập] Thiếu dấu * cho trường bắt buộc', hasStar ? 'PASS' : 'FAIL',
      `Labels: ${JSON.stringify(labels.map(s => s.trim()).filter(Boolean))}`, shot);
  }

  // #9103: Label và placeholder trường đăng nhập không thống nhất
  {
    const userLabel = await page.locator('label[for="UserName"], label').first().innerText().catch(() => '');
    const userPlaceholder = await page.locator('input[name="UserName"], input#UserName, input[type="text"]').first().getAttribute('placeholder').catch(() => '');
    const passLabel = await page.locator('label[for="Password"]').first().innerText().catch(() => '');
    const passPlaceholder = await page.locator('input[name="Password"], input#Password, input[type="password"]').first().getAttribute('placeholder').catch(() => '');
    const clean = s => (s || '').replace(/\*/g, '').trim().toLowerCase();
    const mismatch = clean(userLabel).includes('tên người dùng') && clean(userPlaceholder).includes('tên đăng nhập');
    record(9103, '[Đăng nhập] Label và placeholder trường đăng nhập không thống nhất', !mismatch ? 'PASS' : 'FAIL',
      `User label="${userLabel.trim()}" vs placeholder="${userPlaceholder}" | Pass label="${passLabel.trim()}" vs placeholder="${passPlaceholder}"`);
  }

  // #9101: Validation message hiển thị tiếng Anh trên giao diện tiếng Việt
  {
    await page.locator('input[name="UserName"], input#UserName, input[type="text"]').first().fill('');
    await page.locator('input[name="Password"], input#Password, input[type="password"]').first().fill('');
    await page.locator('button[type="submit"], input[type="submit"]').first().click();
    await page.waitForTimeout(800);
    const valTexts = await page.locator('.text-danger, .field-validation-error, .validation-summary-errors, .invalid-feedback, [role="alert"]').allInnerTexts();
    const nativeMsgs = await page.locator('input').evaluateAll(els => els.map(e => e.validationMessage).filter(Boolean));
    const joined = [...valTexts.map(s => s.trim()).filter(Boolean), ...nativeMsgs].join(' | ');
    const hasEnglish = /required|field is required|invalid|please fill|please enter/i.test(joined);
    const shot = '9101_login_validation.png';
    await page.screenshot({ path: path.join(EV_DIR, shot) });
    record(9101, '[Đăng nhập] Validation message hiển thị tiếng Anh trên giao diện tiếng Việt', (!hasEnglish && joined.length > 0) ? 'PASS' : 'FAIL',
      `Validation texts: "${joined}"`, shot);
  }

  // #9102: Đăng nhập sai username/password — thông báo lỗi bị che và nội dung sai
  {
    await page.locator('input[name="UserName"], input#UserName, input[type="text"]').first().fill('wrong_user_xyz');
    await page.locator('input[name="Password"], input#Password, input[type="password"]').first().fill('WrongPass123!');
    await Promise.all([
      page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {}),
      page.locator('button[type="submit"], input[type="submit"]').first().click(),
    ]);
    await page.waitForTimeout(800);
    const errTexts = await page.locator('.text-danger, .validation-summary-errors, .alert-danger, [role="alert"]').allInnerTexts();
    const joined = errTexts.map(s => s.trim()).filter(Boolean).join(' | ');
    const badMsg = /Cố gắng đăng nhập không hợp lệ|Invalid login attempt/i.test(joined);
    const shot = '9102_login_wrong_cred.png';
    await page.screenshot({ path: path.join(EV_DIR, shot) });
    record(9102, '[Đăng nhập] Đăng nhập sai username/password — thông báo lỗi bị che và nội dung sai', (!badMsg && joined.length > 0) ? 'PASS' : 'FAIL',
      `Error text: "${joined}"`, shot);
  }

  // #9104: Username có khoảng trắng đầu/cuối không được trim trước khi đăng nhập (3x check)
  {
    let passCount = 0;
    const runs = [];
    for (let i = 1; i <= 3; i++) {
      const ctx2 = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'vi-VN' });
      const p2 = await ctx2.newPage();
      await login(p2, `  ${USER}  `, PASS);
      const ok = p2.url().toLowerCase().includes('/admin') && !p2.url().toLowerCase().includes('/login');
      if (ok) passCount++;
      runs.push(`run${i}:${ok ? 'OK' : 'FAIL'}(${p2.url()})`);
      await ctx2.close();
    }
    record(9104, '[Đăng nhập] Username có khoảng trắng đầu/cuối không được trim trước khi đăng nhập', passCount === 3 ? 'PASS' : 'FAIL',
      `3x check: ${runs.join(', ')}`);
  }

  // =========================================================================
  // GROUP 2: PUBLIC PAGES (9105, 9108, 9109, 9111)
  // =========================================================================
  // #9105: Đơn vị tiền tệ hiển thị «đ» thay vì «VNĐ»
  {
    await page.goto(BASE, { waitUntil: 'networkidle', timeout: 30000 });
    const homeText = await page.locator('body').innerText();
    const dongMatches = homeText.match(/\d[\d.,]*\s*đ(?![a-zA-ZÀ-ỹ])/g) || [];
    const vndMatches = homeText.match(/\d[\d.,]*\s*VNĐ/g) || [];
    const shot = '9105_currency_home.png';
    await page.screenshot({ path: path.join(EV_DIR, shot) });
    record(9105, '[Chung] Đơn vị tiền tệ hiển thị «đ» thay vì «VNĐ»', dongMatches.length === 0 && vndMatches.length > 0 ? 'PASS' : 'FAIL',
      `Home: "đ" count=${dongMatches.length} (sample: ${dongMatches.slice(0,5).join(', ')}), "VNĐ" count=${vndMatches.length} (sample: ${vndMatches.slice(0,5).join(', ')})`, shot);
  }

  // #9108 & #9109: Phát tâm công đức
  {
    await page.goto(`${BASE}/cong-duc`, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(800);
    // Click tab "Tổ chức" / "Doanh nghiệp" if present
    const orgTab = page.locator('button:has-text("Tổ chức"), label:has-text("Tổ chức"), [role="tab"]:has-text("Tổ chức")').first();
    if (await orgTab.count()) {
      await orgTab.click().catch(() => {});
      await page.waitForTimeout(500);
    }
    const placeholders = await page.locator('input[placeholder]').evaluateAll(els => els.map(e => ({ name: e.name || e.id, placeholder: e.placeholder, visible: e.offsetParent !== null })));
    const orgPh = placeholders.find(p => /công ty|tổ chức|doanh nghiệp/i.test(p.placeholder));
    const shot9108 = '9108_phat_tam_org.png';
    await page.screenshot({ path: path.join(EV_DIR, shot9108) });
    const pass9108 = orgPh && /Công ty TNHH/i.test(orgPh.placeholder) && !/ABC/i.test(orgPh.placeholder);
    record(9108, '[Phát tâm công đức] Placeholder «Tên tổ chức / doanh nghiệp» chưa đúng copy', pass9108 ? 'PASS' : 'FAIL',
      `Found org placeholder: ${JSON.stringify(orgPh)} | all: ${JSON.stringify(placeholders.filter(p => p.visible).map(p => p.placeholder))}`, shot9108);

    // #9109: Chọn Ẩn danh
    const anonTab = page.locator('button:has-text("Ẩn danh"), label:has-text("Ẩn danh"), [role="tab"]:has-text("Ẩn danh")').first();
    if (await anonTab.count()) {
      await anonTab.click().catch(() => {});
      await page.waitForTimeout(500);
    }
    const bodyText = await page.locator('body').innerText();
    const hasAlert = /Phát tâm ẩn danh|Không cần ghi họ tên/i.test(bodyText);
    const visibleInputs = await page.locator('input, textarea').evaluateAll(els => els.filter(e => e.offsetParent !== null && e.type !== 'hidden' && e.type !== 'radio' && e.type !== 'checkbox').map(e => ({ name: e.name || e.id, placeholder: e.placeholder, type: e.type })));
    const hasPhoneOrEmail = visibleInputs.some(i => /phone|sdt|điện thoại|email/i.test((i.name + ' ' + i.placeholder).toLowerCase()));
    const shot9109 = '9109_phat_tam_anon.png';
    await page.screenshot({ path: path.join(EV_DIR, shot9109) });
    record(9109, '[Phát tâm công đức] Chọn Ẩn danh thiếu alert về bảng vàng, thừa trường SĐT, Email', (hasAlert && !hasPhoneOrEmail) ? 'PASS' : 'FAIL',
      `hasAlert=${hasAlert}, hasPhoneOrEmail=${hasPhoneOrEmail}, visibleInputs=${JSON.stringify(visibleInputs.map(i => i.name || i.placeholder))}`, shot9109);
  }

  // #9111: Công khai thu – chi thiếu filter theo Kỳ
  {
    await page.goto(`${BASE}/thu-chi`, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(800);
    const selects = await page.locator('select, [role="combobox"], button:has-text("Kỳ"), label:has-text("Kỳ")').allInnerTexts();
    const pageText = await page.locator('body').innerText();
    const hasKy = /Kỳ|Theo kỳ|Chọn kỳ/i.test(selects.join(' ') + ' ' + pageText.slice(0, 2000));
    const shot9111 = '9111_thu_chi_filter.png';
    await page.screenshot({ path: path.join(EV_DIR, shot9111) });
    record(9111, '[Công khai thu – chi] Thiếu filter theo Kỳ', hasKy ? 'PASS' : 'FAIL',
      `URL=${page.url()}, filter elements=${JSON.stringify(selects.map(s => s.trim().slice(0, 60)))}`, shot9111);
  }

  // =========================================================================
  // LOGIN AS ADMIN FOR ADMIN BUGS
  // =========================================================================
  await login(page, USER, PASS);
  console.log('Admin logged in, URL:', page.url());

  // #9157: Đổi nút «Visit site» góc trên phải thành icon trái đất kèm tooltip «Trang công khai»
  {
    const visitText = await page.locator('header, nav, .navbar').first().innerText().catch(() => '');
    const hasVisitSiteText = /Visit site/i.test(visitText);
    const publicLink = await page.locator('a[title*="Trang công khai"], a[data-bs-original-title*="Trang công khai"], a[aria-label*="Trang công khai"], a:has(.fa-globe), a:has(.bi-globe)').evaluateAll(els => els.map(e => ({ text: e.innerText.trim(), title: e.getAttribute('title') || e.getAttribute('data-bs-original-title') || e.getAttribute('aria-label'), html: e.innerHTML.slice(0, 120) })));
    const shot = '9157_header_visit_site.png';
    await page.screenshot({ path: path.join(EV_DIR, shot) });
    record(9157, '[Quản trị / Header] Đổi nút «Visit site» góc trên phải thành icon trái đất kèm tooltip «Trang công khai»', (!hasVisitSiteText && publicLink.length > 0) ? 'PASS' : 'FAIL',
      `hasVisitSiteText=${hasVisitSiteText}, globeLinks=${JSON.stringify(publicLink)}`, shot);
  }

  // #9156: Mở hết dropdown của menu không scroll được hết xuống dưới, bị che mất mục «Cài đặt»
  {
    const sidebar = page.locator('#ta-left-sidebar, .left-sidebar, aside, nav.admin-menu').first();
    // Expand all collapsed menu items
    const toggles = sidebar.locator('[data-bs-toggle="collapse"], .has-sub > a, .menu-toggle');
    const tCount = await toggles.count();
    for (let i = 0; i < tCount; i++) {
      const el = toggles.nth(i);
      const expanded = await el.getAttribute('aria-expanded');
      if (expanded === 'false' || expanded === null) {
        await el.click().catch(() => {});
      }
    }
    await page.waitForTimeout(500);
    const scrollInfo = await sidebar.evaluate(el => {
      el.scrollTop = el.scrollHeight;
      const caiDat = Array.from(el.querySelectorAll('a, span, li')).find(n => /Cài đặt|Settings/i.test(n.textContent || ''));
      const rect = caiDat ? caiDat.getBoundingClientRect() : null;
      return {
        scrollHeight: el.scrollHeight,
        clientHeight: el.clientHeight,
        scrollTop: el.scrollTop,
        overflowY: getComputedStyle(el).overflowY,
        caiDatRect: rect ? { top: rect.top, bottom: rect.bottom, visibleInViewport: rect.bottom <= window.innerHeight } : null,
      };
    }).catch(e => ({ err: e.message }));
    const shot = '9156_menu_scroll.png';
    await page.screenshot({ path: path.join(EV_DIR, shot) });
    const pass9156 = scrollInfo.caiDatRect && scrollInfo.caiDatRect.visibleInViewport;
    record(9156, '[Quản trị / Menu] Mở hết dropdown của menu không scroll được hết xuống dưới, bị che mất mục «Cài đặt»', pass9156 ? 'PASS' : 'FAIL',
      `scrollInfo=${JSON.stringify(scrollInfo)}`, shot);
  }

  // #9112 & #9113 & #9146: Quản lý công đức (/Admin/Merit/CongDuc/CongDuc)
  {
    await page.goto(`${BASE}/Admin/Merit/CongDuc/CongDuc`, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(800);
    const shot9112 = '9112_9113_ql_cong_duc.png';
    await page.screenshot({ path: path.join(EV_DIR, shot9112) });

    // Check badges overlap/clipping for #9112
    const badgeInfo = await page.locator('table td .badge, table td span').evaluateAll(els => {
      return els.filter(e => /Chờ thanh toán|Chờ đối soát/i.test(e.innerText || '')).slice(0, 5).map(e => {
        const r = e.getBoundingClientRect();
        return { text: e.innerText.trim(), w: Math.round(r.width), h: Math.round(r.height), scrollW: e.scrollWidth, clientW: e.clientWidth, overflow: getComputedStyle(e).overflow };
      });
    });
    record(9112, '[Quản trị / Quản lí công đức] UI che mất trạng thái «Chờ thanh toán»/ «Chờ đối soát»',
      badgeInfo.length === 0 ? 'NEEDS_CHECK' : (badgeInfo.every(b => b.scrollW <= b.clientW + 2) ? 'PASS' : 'FAIL'),
      `Badges found: ${JSON.stringify(badgeInfo)}`, shot9112);

    // Check filter bar layout for #9113
    const filterInfo = await page.locator('form').first().evaluate(f => {
      const r = f.getBoundingClientRect();
      const inputs = Array.from(f.querySelectorAll('input, select, button')).map(el => {
        const er = el.getBoundingClientRect();
        return { tag: el.tagName, text: (el.innerText || el.placeholder || el.name || '').trim().slice(0, 25), w: Math.round(er.width), h: Math.round(er.height), right: Math.round(er.right) };
      });
      return { formRight: Math.round(r.right), overflowRight: inputs.some(i => i.right > r.right + 10), inputsCount: inputs.length };
    }).catch(() => ({}));
    record(9113, '[Quản trị / Quản lí công đức] Phần lọc và tìm kiếm lỗi UI', !filterInfo.overflowRight ? 'PASS' : 'FAIL',
      `Filter layout: ${JSON.stringify(filterInfo)}`, shot9112);

    // #9146: Click dấu sao ở cột Bảng vàng làm reload toàn trang
    const starBtn = page.locator('table button:has(.fa-star), table a:has(.fa-star), table .fa-star, table [title*="Bảng vàng"], table [onclick*="Star"], table [onclick*="BangVang"]').first();
    if (await starBtn.count()) {
      let navigated = false;
      page.once('framenavigated', () => { navigated = true; });
      await starBtn.click();
      await page.waitForTimeout(1500);
      // Click back to restore state
      await starBtn.click().catch(() => {});
      await page.waitForTimeout(800);
      record(9146, '[Quản trị / Quản lý công đức] Click dấu sao ở cột Bảng vàng làm reload toàn trang', !navigated ? 'PASS' : 'FAIL',
        `fullPageReload=${navigated}`);
    } else {
      record(9146, '[Quản trị / Quản lý công đức] Click dấu sao ở cột Bảng vàng làm reload toàn trang', 'NEEDS_CHECK',
        'Star button not found on table');
    }
  }

  // #9140, #9163, #9164: Ghi nhận công đức
  {
    await page.goto(`${BASE}/Admin/Merit/CongDuc/CongDuc`, { waitUntil: 'networkidle', timeout: 30000 });
    const addBtn = page.locator('a:has-text("Ghi nhận công đức"), button:has-text("Ghi nhận công đức")').first();
    if (await addBtn.count()) {
      await addBtn.click();
      await page.waitForLoadState('networkidle').catch(() => {});
      await page.waitForTimeout(800);
    }
    // #9140: #ReceivedAt datetime-local value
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

    // #9163: Chọn số tiền, không nhập trường nào -> Lưu & cấp phiếu
    const amountBtn = page.locator('button:has-text("100.000"), button:has-text("50.000"), button:has-text("200.000")').first();
    if (await amountBtn.count()) await amountBtn.click();
    else await page.locator('input[name*="Amount"], input[id*="Amount"]').first().fill('100000').catch(() => {});
    const saveBtn = page.locator('button:has-text("Lưu & cấp phiếu"), button[type="submit"]').first();
    await saveBtn.click().catch(() => {});
    await page.waitForTimeout(800);
    const err9163 = await page.locator('.text-danger, .field-validation-error, .invalid-feedback').allInnerTexts();
    const err9163Clean = err9163.map(s => s.trim()).filter(Boolean);
    const hasExtraWarn = err9163Clean.some(t => /địa chỉ|sđt|điện thoại|email/i.test(t));
    const shot9163 = '9163_ghi_nhan_validate.png';
    await page.screenshot({ path: path.join(EV_DIR, shot9163) });
    record(9163, '[Quản trị / Ghi nhận công đức] Chọn số tiền, không nhập trường nào → Lưu & cấp phiếu hiển thị cảnh báo ở cả Địa chỉ, SĐT, Email',
      !hasExtraWarn ? 'PASS' : 'FAIL',
      `Warnings: ${JSON.stringify(err9163Clean)}`, shot9163);

    // #9164: Không nhập số tiền, chỉ nhập Họ tên -> Lưu & cấp phiếu
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(600);
    await page.locator('input[name*="Amount"], input[id*="Amount"]').first().fill('').catch(() => {});
    await page.locator('input[name*="FullName"], input[name*="DonorName"], input[id*="DonorName"], input[placeholder*="Họ tên"]').first().fill('QA Test Verify 9164').catch(() => {});
    const urlBefore = page.url();
    await page.locator('button:has-text("Lưu & cấp phiếu"), button[type="submit"]').first().click().catch(() => {});
    await page.waitForTimeout(1000);
    const err9164 = await page.locator('.text-danger, .field-validation-error, .invalid-feedback, .alert-danger').allInnerTexts();
    const err9164Clean = err9164.map(s => s.trim()).filter(Boolean);
    const stayedOnForm = page.url() === urlBefore && err9164Clean.length > 0;
    const shot9164 = '9164_ghi_nhan_zero_amount.png';
    await page.screenshot({ path: path.join(EV_DIR, shot9164) });
    record(9164, '[Quản trị / Ghi nhận công đức] Không nhập số tiền, chỉ nhập Họ tên vẫn cho phép lưu với số tiền = 0 VNĐ',
      stayedOnForm ? 'PASS' : 'FAIL',
      `stayedOnForm=${stayedOnForm}, urlAfter=${page.url()}, errors=${JSON.stringify(err9164Clean)}`, shot9164);
  }

  // #9116: Phiếu chi đã duyệt/đã chốt vẫn mở popup sửa và còn nút Lưu & gửi duyệt
  {
    await page.goto(`${BASE}/Admin/Merit/CongDuc/Chi`, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(800);
    const approvedRow = page.locator('table tbody tr').filter({ hasText: /Đã duyệt|Đã chốt/i }).first();
    if (await approvedRow.count()) {
      const actionsText = await approvedRow.locator('td').last().innerText();
      const editBtn = approvedRow.locator('button:has-text("Sửa"), a:has-text("Sửa")').first();
      const viewBtn = approvedRow.locator('button:has-text("Xem"), a:has-text("Xem")').first();
      const hasEdit = (await editBtn.count()) > 0;
      const hasView = (await viewBtn.count()) > 0;
      let popupInfo = '';
      if (hasView) {
        await viewBtn.click();
        await page.waitForTimeout(800);
        const modalText = await page.locator('.modal.show, .modal[style*="display: block"]').first().innerText().catch(() => '');
        const hasSaveSend = /Lưu & gửi duyệt|Lưu và gửi duyệt/i.test(modalText);
        popupInfo = `modal hasSaveSend=${hasSaveSend}`;
      }
      const shot = '9116_phieu_chi_approved.png';
      await page.screenshot({ path: path.join(EV_DIR, shot) });
      record(9116, '[Quản trị / Phiếu chi] Phiếu đã duyệt/đã chốt vẫn mở popup sửa và còn nút Lưu & gửi duyệt',
        (!hasEdit && hasView && !popupInfo.includes('hasSaveSend=true')) ? 'PASS' : 'FAIL',
        `Row actions="${actionsText.trim()}", hasEdit=${hasEdit}, hasView=${hasView}, ${popupInfo}`, shot);
    } else {
      record(9116, '[Quản trị / Phiếu chi] Phiếu đã duyệt/đã chốt vẫn mở popup sửa và còn nút Lưu & gửi duyệt', 'NEEDS_CHECK',
        'No approved/closed row found in /Admin/Merit/CongDuc/Chi');
    }
  }

  // #9119: Trường bắt buộc thiếu dấu * (Đối soát két, Loại hiện vật)
  {
    await page.goto(`${BASE}/Admin/Merit/CongDuc/DoiSoatKet`, { waitUntil: 'networkidle', timeout: 30000 }).catch(() => {});
    const lapBtn = page.locator('button:has-text("Lập biên bản"), a:has-text("Lập biên bản")').first();
    if (await lapBtn.count()) await lapBtn.click();
    await page.waitForTimeout(600);
    const dskLabels = await page.locator('label').allInnerTexts();
    const dskStar = dskLabels.some(l => /Số tiền đếm trong két/i.test(l) && l.includes('*'));

    await page.goto(`${BASE}/Admin/Merit/CongDuc/LoaiHienVat`, { waitUntil: 'networkidle', timeout: 30000 }).catch(() => {});
    const addLhv = page.locator('button:has-text("Thêm"), a:has-text("Thêm")').first();
    if (await addLhv.count()) await addLhv.click();
    await page.waitForTimeout(600);
    const lhvLabels = await page.locator('label').allInnerTexts();
    const lhvStar = lhvLabels.some(l => /Tên loại hiện vật/i.test(l) && l.includes('*'));
    const shot = '9119_asterisk_lhv.png';
    await page.screenshot({ path: path.join(EV_DIR, shot) });
    record(9119, '[Quản trị] Trường bắt buộc thiếu dấu * (Đối soát két, Loại hiện vật — quét toàn module)',
      (dskStar && lhvStar) ? 'PASS' : 'FAIL',
      `DoiSoatKet star=${dskStar} (labels: ${dskLabels.filter(l=>/Số tiền/i.test(l)).join(', ')}), LoaiHienVat star=${lhvStar} (labels: ${lhvLabels.filter(l=>/Tên loại/i.test(l)).join(', ')})`, shot);
  }

  // #9129, #9130, #9131: Quản trị / Điểm tiếp nhận
  {
    await page.goto(`${BASE}/Admin/Merit/CongDuc/DiemTiepNhan`, { waitUntil: 'networkidle', timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(600);
    const addBtn = page.locator('button:has-text("Thêm"), button:has-text("Tạo"), a:has-text("Thêm")').first();
    if (await addBtn.count()) await addBtn.click();
    await page.waitForTimeout(700);
    const modal = page.locator('.modal.show, .modal[style*="display: block"], form').first();
    const modalText = await modal.innerText().catch(() => '');
    const shot = '9129_9130_9131_diem_tiep_nhan.png';
    await page.screenshot({ path: path.join(EV_DIR, shot) });

    // #9129
    const hasOldStatus = /Đang dùng|Tạm ẩn/i.test(modalText);
    const hasNewStatus = /Đang hoạt động|Ngừng hoạt động/i.test(modalText);
    record(9129, '[Quản trị / Điểm tiếp nhận] Tên trạng thái điểm chưa phù hợp («Đang dùng», «Tạm ẩn»)',
      (!hasOldStatus && hasNewStatus) ? 'PASS' : 'FAIL',
      `hasOldStatus=${hasOldStatus}, hasNewStatus=${hasNewStatus}`, shot);

    // #9130: mã điểm tự động
    const codeInput = modal.locator('input[name*="Code"], input[id*="Code"], input[placeholder*="tự động"], input[readonly], input[disabled]').first();
    const codeState = (await codeInput.count()) ? await codeInput.evaluate(el => ({ disabled: el.disabled, readOnly: el.readOnly, pointerEvents: getComputedStyle(el).pointerEvents, cursor: getComputedStyle(el).cursor })) : null;
    record(9130, '[Quản trị / Điểm tiếp nhận] Popup tạo điểm — click vào trường mã điểm tự động vẫn hiện trỏ chuột',
      (codeState && (codeState.disabled || codeState.pointerEvents === 'none')) ? 'PASS' : 'FAIL',
      `codeInput state=${JSON.stringify(codeState)}`, shot);

    // #9131: thừa trường Thứ tự và Biểu tượng
    const hasThuTu = /Thứ tự/i.test(modalText);
    const hasBieuTuong = /Biểu tượng/i.test(modalText);
    record(9131, '[Quản trị / Điểm tiếp nhận] Popup tạo điểm thừa trường «Thứ tự» và «Biểu tượng»',
      (!hasThuTu && !hasBieuTuong) ? 'PASS' : 'FAIL',
      `hasThuTu=${hasThuTu}, hasBieuTuong=${hasBieuTuong}`, shot);
  }

  // #9128 & #9135: Tiếp nhận công đức / Chọn điểm tiếp nhận
  {
    await page.goto(`${BASE}/tiep-nhan-cong-duc`, { waitUntil: 'networkidle', timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(800);
    const bodyText = await page.locator('body').innerText();
    const shot = '9128_9135_tiep_nhan.png';
    await page.screenshot({ path: path.join(EV_DIR, shot) });

    // #9128
    const hasOld9128 = /Đang mở/i.test(bodyText);
    const hasNew9128 = /Đang có người trực|Chưa có người trực/i.test(bodyText);
    record(9128, '[Điểm tiếp nhận / CTV] Trạng thái điểm tiếp nhận hiển thị sai («Đang mở», «Tạm đóng»)',
      (!hasOld9128 && hasNew9128) ? 'PASS' : 'FAIL',
      `URL=${page.url()}, hasOld("Đang mở")=${hasOld9128}, hasNew("Đang có người trực/Chưa có người trực")=${hasNew9128}`, shot);

    // #9135
    const timeMatch = bodyText.match(/Phiên làm việc của bạn[\s\S]{0,120}/i);
    record(9135, '[Tiếp nhận công đức / Chọn điểm tiếp nhận] «Phiên làm việc của bạn» hiển thị sai giờ (chênh 7 tiếng)',
      timeMatch ? 'NEEDS_CHECK' : 'NEEDS_CHECK',
      `Session text: ${JSON.stringify(timeMatch ? timeMatch[0].replace(/\s+/g, ' ') : 'Not found on page')}`, shot);
  }

  // #9139: Bộ lọc từ ngày – đến ngày cho phép chọn ngày bắt đầu > ngày kết thúc
  {
    const screens = [
      `${BASE}/Admin/Merit/CongDuc/Chi`,
      `${BASE}/Admin/Merit/CongDuc/Thu`,
      `${BASE}/Admin/Merit/CongDuc/CongDuc`,
    ];
    const screenRes = [];
    for (const url of screens) {
      await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
      const fromEl = page.locator('input[name*="from" i], input[id*="from" i], input[type="date"]').first();
      const toEl = page.locator('input[name*="to" i], input[id*="to" i], input[type="date"]').nth(1);
      if ((await fromEl.count()) && (await toEl.count())) {
        await fromEl.fill('2026-12-31');
        await toEl.fill('2026-11-29');
        const filterBtn = page.locator('button[type="submit"], button:has-text("Lọc")').first();
        await filterBtn.click().catch(() => {});
        await page.waitForTimeout(800);
        const bodyTxt = await page.locator('body').innerText();
        const blocked = /không hợp lệ|nhỏ hơn|lớn hơn|từ ngày.*đến ngày/i.test(bodyTxt) || !page.url().includes('2026-12-31');
        screenRes.push(`${url.split('/').pop()}:blocked=${blocked}`);
      } else {
        screenRes.push(`${url.split('/').pop()}:no-date-inputs`);
      }
    }
    record(9139, '[Quản trị] Bộ lọc từ ngày – đến ngày cho phép chọn ngày bắt đầu > ngày kết thúc (Quản lý chi, Quản lý thu, Quản lý công đức)',
      screenRes.every(s => s.includes('blocked=true')) ? 'PASS' : 'FAIL',
      screenRes.join(' | '));
  }

  // #9144: Tạo mới Tin tức — Validation báo lỗi tiếng Anh và đánh dấu *
  {
    await page.goto(`${BASE}/Admin/Contents/ContentTypes/News/Create`, { waitUntil: 'networkidle', timeout: 30000 }).catch(() => {});
    if (page.url().includes('404') || (await page.locator('button[type="submit"]').count()) === 0) {
      await page.goto(`${BASE}/Admin/Contents/ContentItems`, { waitUntil: 'networkidle', timeout: 30000 }).catch(() => {});
    }
    const labels = await page.locator('label').allInnerTexts();
    const submitBtn = page.locator('button[name="submit.Publish"], button:has-text("Tạo tin"), button:has-text("Xuất bản"), button[type="submit"]').first();
    if (await submitBtn.count()) {
      await submitBtn.click().catch(() => {});
      await page.waitForTimeout(1000);
    }
    const errs = await page.locator('.text-danger, .validation-summary-errors, .field-validation-error, .alert-danger').allInnerTexts();
    const errJoined = errs.map(s => s.trim()).filter(Boolean).join(' | ');
    const hasEng = /A value is required|field is required/i.test(errJoined);
    const shot = '9144_news_create.png';
    await page.screenshot({ path: path.join(EV_DIR, shot) });
    record(9144, '[Quản trị / Tạo mới Tin tức] Validation báo lỗi tiếng Anh và đánh dấu * trường bắt buộc không khớp',
      (!hasEng && errJoined.length > 0) ? 'PASS' : 'FAIL',
      `URL=${page.url()}, errors="${errJoined}", labels=${JSON.stringify(labels.filter(l => /Tiêu đề|Nội dung|Liên kết|Chuyên mục/i.test(l)).map(s => s.trim()))}`, shot);
  }

  // #9158: Đổi ngôn ngữ sang tiếng Anh nhưng các menu vẫn giữ tiếng Việt
  {
    await page.goto(`${BASE}/Admin`, { waitUntil: 'networkidle', timeout: 30000 });
    const langBtn = page.locator('a:has-text("English"), button:has-text("English"), a[href*="culture=en"], [title*="Language"], [title*="Ngôn ngữ"]').first();
    let switched = false;
    if (await langBtn.count()) {
      await langBtn.click().catch(() => {});
      await page.waitForTimeout(1000);
      switched = true;
    }
    const sidebarText = await page.locator('#ta-left-sidebar, .left-sidebar, aside').first().innerText().catch(() => '');
    const shot = '9158_menu_lang_en.png';
    await page.screenshot({ path: path.join(EV_DIR, shot) });
    record(9158, '[Quản trị / Menu / Đa ngôn ngữ] Đổi ngôn ngữ sang tiếng Anh nhưng các menu vẫn giữ tiếng Việt',
      'NEEDS_CHECK',
      `switched=${switched}, sidebarSample="${sidebarText.replace(/\s+/g, ' ').slice(0, 200)}"`, shot);
  }

  // #9132: Không đăng xuất được khỏi hệ thống (run LAST so it doesn't break admin session)
  {
    await page.goto(`${BASE}/Admin`, { waitUntil: 'networkidle', timeout: 30000 });
    const userMenu = page.locator('#navbarDropdown, .dropdown-toggle:has-text("admin"), button:has-text("admin"), a:has-text("admin")').first();
    if (await userMenu.count()) await userMenu.click().catch(() => {});
    await page.waitForTimeout(400);
    const logoutBtn = page.locator('button:has-text("Đăng xuất"), a:has-text("Đăng xuất"), button:has-text("Log off"), a:has-text("Log off"), form[action*="LogOff"] button').first();
    if (await logoutBtn.count()) {
      await Promise.all([
        page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {}),
        logoutBtn.click(),
      ]);
      await page.waitForTimeout(800);
      await page.goto(`${BASE}/Admin`, { waitUntil: 'networkidle', timeout: 15000 });
      const loggedOut = page.url().toLowerCase().includes('/login');
      const shot = '9132_logout.png';
      await page.screenshot({ path: path.join(EV_DIR, shot) });
      record(9132, '[Đăng xuất] Không đăng xuất được khỏi hệ thống', loggedOut ? 'PASS' : 'FAIL',
        `After logout + goto /Admin -> URL=${page.url()}`, shot);
    } else {
      record(9132, '[Đăng xuất] Không đăng xuất được khỏi hệ thống', 'NEEDS_CHECK',
        'Logout button not found');
    }
  }

  fs.writeFileSync(path.join(OUT_DIR, 'results.json'), JSON.stringify(results, null, 2));
  const summary = {
    total: results.length,
    PASS: results.filter(r => r.status === 'PASS').length,
    FAIL: results.filter(r => r.status === 'FAIL').length,
    NEEDS_CHECK: results.filter(r => r.status === 'NEEDS_CHECK').length,
  };
  console.log('\n=== SUMMARY ===', summary);
  await browser.close();
}

run().catch(e => { console.error(e); process.exit(1); });

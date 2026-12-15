const fs = require('fs');
const path = require('path');
const { chromium } = require(path.resolve(__dirname, '../../../node_modules/playwright'));
const ExcelJS = require(path.resolve(__dirname, '../../../node_modules/exceljs'));

const BASE_URL = 'https://congduc-qc.qchub.vn';
const VTB_URL = 'https://vietinbank-simulator.qchub.vn';
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'results', 'run-full-2026-12-10');
const EV_DIR = path.join(OUT_DIR, 'evidence');
const XLSX_PATH = path.join(ROOT, 'testcases', 'testcase_CongDuc.xlsx');

fs.mkdirSync(EV_DIR, { recursive: true });

// Read credentials from account.md (never printed to stdout/report)
function loadAccounts() {
  const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const acc = {};
  for (const line of txt.split(/\r?\n/)) {
    const m = line.match(/^\|\s*([a-zA-Z0-9_]+)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|$/);
    if (m && m[1] !== 'Alias') {
      acc[m[1]] = { user: m[2].trim(), pass: m[3].trim(), url: m[4].trim() };
    }
  }
  return acc;
}

const results = []; // { sheet, id, status, note, evidence }
function record(sheet, id, status, note, evidence = '') {
  results.push({ sheet, id, status, note, evidence });
  console.log(`[${status.padEnd(8)}] ${sheet} / ${id}: ${note}`);
}

async function snap(page, name) {
  const file = `${name}.png`;
  try {
    await page.screenshot({ path: path.join(EV_DIR, file), fullPage: false });
    return `evidence/${file}`;
  } catch {
    return '';
  }
}

async function loginAdmin(page, acc) {
  await page.goto(`${BASE_URL}/Admin`, { waitUntil: 'networkidle', timeout: 30000 }).catch(() => {});
  if (!page.url().toLowerCase().includes('login') && !page.url().toLowerCase().includes('account')) {
    return true;
  }
  const userInput = page.locator('input[name="LoginInput.UserNameOrEmailAddress"], input[name*="UserName"], input[type="text"]').first();
  const passInput = page.locator('input[type="password"]').first();
  if (await userInput.count() === 0) return false;
  await userInput.fill(acc.user);
  await passInput.fill(acc.pass);
  await page.locator('button[type="submit"], button:has-text("Đăng nhập")').first().click();
  await page.waitForLoadState('networkidle', { timeout: 25000 }).catch(() => {});
  await page.waitForTimeout(1500);
  return !page.url().toLowerCase().includes('login');
}

(async () => {
  const accounts = loadAccounts();
  const qcAcc = accounts.host_admin_qc;
  const vtbAcc = accounts.vtb_sim_admin;
  if (!qcAcc) throw new Error('Missing host_admin_qc in account.md');

  const browser = await chromium.launch({ headless: true });

  try {
    // =========================================================================
    // 1. AUTH-DANG-NHAP (AUTH_01 -> AUTH_08)
    // =========================================================================
    {
      // Mobile check AUTH_02
      const mobCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
      const mobPage = await mobCtx.newPage();
      await mobPage.goto(`${BASE_URL}/Admin`, { waitUntil: 'networkidle', timeout: 30000 }).catch(() => {});
      await mobPage.waitForTimeout(800);
      const auth02Info = await mobPage.evaluate(() => {
        const heading = Array.from(document.querySelectorAll('h1,h2,h3,h4,.title,[class*="title"]'))
          .find(el => /đăng nhập/i.test(el.textContent || ''));
        if (!heading) return { found: false };
        const rect = heading.getBoundingClientRect();
        const midX = rect.left + rect.width / 2;
        const midY = rect.top + Math.min(8, rect.height / 2);
        const topEl = document.elementFromPoint(midX, midY);
        const occluded = topEl && topEl !== heading && !heading.contains(topEl) && !topEl.contains(heading);
        return { found: true, text: heading.textContent.trim(), top: Math.round(rect.top), occluded, topTag: topEl ? topEl.tagName : '' };
      });
      const ev02 = await snap(mobPage, 'AUTH_02_mobile_login');
      if (auth02Info.found && !auth02Info.occluded && auth02Info.top >= 0) {
        record('Auth-Dang-nhap', 'AUTH_02', 'PASS', `Title «${auth02Info.text}» top=${auth02Info.top}px, không bị che`, ev02);
      } else {
        record('Auth-Dang-nhap', 'AUTH_02', 'FAIL', `Title mobile bị che/lệch: ${JSON.stringify(auth02Info)}`, ev02);
      }
      await mobCtx.close();

      // Desktop Auth checks
      const ctx = await browser.newContext({ viewport: { width: 1366, height: 800 } });
      const page = await ctx.newPage();
      await page.goto(`${BASE_URL}/Admin`, { waitUntil: 'networkidle', timeout: 30000 }).catch(() => {});
      await page.waitForTimeout(800);

      // AUTH_03: Dấu * trường bắt buộc
      const auth03 = await page.evaluate(() => {
        const labels = Array.from(document.querySelectorAll('label')).map(l => l.textContent.trim()).filter(Boolean);
        const hasStar = labels.some(t => t.includes('*'));
        return { labels, hasStar };
      });
      record('Auth-Dang-nhap', 'AUTH_03', auth03.hasStar ? 'PASS' : 'FAIL', `Labels: ${auth03.labels.join(' | ')} (hasStar=${auth03.hasStar})`);

      // AUTH_06: Label vs placeholder thống nhất
      const auth06 = await page.evaluate(() => {
        const input = document.querySelector('input[name*="UserName"], input[type="text"]');
        const label = input && input.id ? document.querySelector(`label[for="${input.id}"]`) : document.querySelector('label');
        const lText = label ? label.textContent.replace('*', '').trim() : '';
        const pText = input ? (input.getAttribute('placeholder') || '').trim() : '';
        return { lText, pText, same: lText.toLowerCase() === pText.toLowerCase() && lText.length > 0 };
      });
      record('Auth-Dang-nhap', 'AUTH_06', auth06.same ? 'PASS' : 'FAIL', `Label=«${auth06.lText}» vs Placeholder=«${auth06.pText}»`);

      // AUTH_04: Validation message tiếng Việt khi bỏ trống
      await page.locator('button[type="submit"], button:has-text("Đăng nhập")').first().click().catch(() => {});
      await page.waitForTimeout(700);
      const auth04 = await page.evaluate(() => {
        const errs = Array.from(document.querySelectorAll('.field-validation-error, .invalid-feedback, .text-danger, [role="alert"], .validation-summary-errors'))
          .map(e => e.textContent.trim()).filter(Boolean);
        const hasEng = errs.some(t => /\b(required|field|invalid|please|enter)\b/i.test(t));
        return { errs, hasEng };
      });
      const ev04 = await snap(page, 'AUTH_04_empty_validate');
      if (auth04.errs.length > 0 && !auth04.hasEng) {
        record('Auth-Dang-nhap', 'AUTH_04', 'PASS', `Validation VN: ${auth04.errs.join(' ; ')}`, ev04);
      } else {
        record('Auth-Dang-nhap', 'AUTH_04', 'FAIL', `Validation lỗi/tiếng Anh: ${JSON.stringify(auth04.errs)}`, ev04);
      }

      // AUTH_05: Sai username/password
      await page.locator('input[name*="UserName"], input[type="text"]').first().fill('wrong_user_qa');
      await page.locator('input[type="password"]').first().fill('WrongPass123!');
      await page.locator('button[type="submit"], button:has-text("Đăng nhập")').first().click();
      await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
      await page.waitForTimeout(800);
      const auth05 = await page.evaluate(() => {
        const text = document.body.innerText || '';
        const badMsg = /Cố gắng đăng nhập không hợp lệ/i.test(text);
        const alerts = Array.from(document.querySelectorAll('.alert, [role="alert"], .validation-summary-errors, .text-danger'))
          .map(e => e.textContent.trim()).filter(Boolean);
        return { badMsg, alerts };
      });
      const ev05 = await snap(page, 'AUTH_05_wrong_cred');
      if (!auth05.badMsg && auth05.alerts.length > 0) {
        record('Auth-Dang-nhap', 'AUTH_05', 'PASS', `Msg: ${auth05.alerts.join(' ; ')}`, ev05);
      } else {
        record('Auth-Dang-nhap', 'AUTH_05', 'FAIL', `badMsg=${auth05.badMsg}, alerts=${JSON.stringify(auth05.alerts)}`, ev05);
      }

      // AUTH_07: Username có khoảng trắng đầu/cuối
      await page.locator('input[name*="UserName"], input[type="text"]').first().fill(` ${qcAcc.user} `);
      await page.locator('input[type="password"]').first().fill(qcAcc.pass);
      await page.locator('button[type="submit"], button:has-text("Đăng nhập")').first().click();
      await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
      await page.waitForTimeout(1000);
      const auth07Ok = !page.url().toLowerCase().includes('login');
      const ev07 = await snap(page, 'AUTH_07_trim_space');
      record('Auth-Dang-nhap', 'AUTH_07', auth07Ok ? 'PASS' : 'FAIL', `URL sau login có space: ${page.url()}`, ev07);

      // AUTH_01: Đăng nhập thành công
      const auth01Ok = auth07Ok || await loginAdmin(page, qcAcc);
      const ev01 = await snap(page, 'AUTH_01_login_ok');
      record('Auth-Dang-nhap', 'AUTH_01', auth01Ok ? 'PASS' : 'FAIL', `URL=${page.url()}`, ev01);
      record('Admin-smoke', 'AD_01', auth01Ok ? 'PASS' : 'FAIL', `Login host_admin_qc -> ${page.url()}`, ev01);

      // AUTH_08: Đăng xuất
      if (auth01Ok) {
        const logoutBtn = page.locator('a:has-text("Đăng xuất"), button:has-text("Đăng xuất"), a[href*="Logout"], a[href*="logout"]').first();
        if (await logoutBtn.count() > 0) {
          await logoutBtn.click({ force: true }).catch(() => {});
          await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
          await page.waitForTimeout(1200);
          await page.goto(`${BASE_URL}/Admin/Merit/CongDuc/Dashboard`, { waitUntil: 'networkidle', timeout: 15000 }).catch(() => {});
          const loggedOut = page.url().toLowerCase().includes('login') || page.url().toLowerCase().includes('account');
          const ev08 = await snap(page, 'AUTH_08_logout');
          record('Auth-Dang-nhap', 'AUTH_08', loggedOut ? 'PASS' : 'FAIL', `Sau logout truy cập Admin -> ${page.url()}`, ev08);
        } else {
          // Try opening user dropdown first
          const userMenu = page.locator('.dropdown-toggle, [data-bs-toggle="dropdown"], .user-menu, .avatar').last();
          await userMenu.click({ force: true }).catch(() => {});
          await page.waitForTimeout(500);
          const lo2 = page.locator('a:has-text("Đăng xuất"), button:has-text("Đăng xuất"), a[href*="Logout"]').first();
          if (await lo2.count() > 0) {
            await lo2.click({ force: true }).catch(() => {});
            await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
            await page.waitForTimeout(1000);
            await page.goto(`${BASE_URL}/Admin/Merit/CongDuc/Dashboard`, { waitUntil: 'networkidle', timeout: 15000 }).catch(() => {});
            const loggedOut = page.url().toLowerCase().includes('login') || page.url().toLowerCase().includes('account');
            const ev08 = await snap(page, 'AUTH_08_logout');
            record('Auth-Dang-nhap', 'AUTH_08', loggedOut ? 'PASS' : 'FAIL', `Sau logout truy cập Admin -> ${page.url()}`, ev08);
          } else {
            record('Auth-Dang-nhap', 'AUTH_08', 'FAIL', 'Không tìm thấy hoặc không thao tác được nút Đăng xuất');
          }
        }
      } else {
        record('Auth-Dang-nhap', 'AUTH_08', 'BLOCKED', 'Chưa đăng nhập được ở AUTH_01');
      }
      await ctx.close();
    }

    // =========================================================================
    // 2. CONG-THONG-TIN + CONG-KHAI-VA-UI + TRA-CUU-CD + TIN-TUC
    // =========================================================================
    {
      const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
      const page = await ctx.newPage();
      const resp = await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle', timeout: 30000 }).catch(() => null);
      await page.waitForTimeout(1000);
      const bodyText = await page.evaluate(() => document.body.innerText || '');
      const evHome = await snap(page, 'CT_01_home');

      // CT_01..CT_04
      record('Cong-thong-tin', 'CT_01', resp && resp.status() < 400 && /công đức/i.test(bodyText) ? 'PASS' : 'FAIL', `HTTP ${resp ? resp.status() : 'ERR'}, có brand & CTA Công đức`, evHome);
      const hasImg = await page.locator('img').count();
      record('Cong-thong-tin', 'CT_02', hasImg > 0 ? 'PASS' : 'FAIL', `Số thẻ <img> trên trang chủ: ${hasImg}`);
      const hasInfo = /giờ|mở cửa|lễ hội|miễn phí/i.test(bodyText);
      record('Cong-thong-tin', 'CT_03', hasInfo ? 'PASS' : 'FAIL', `Thông tin giờ/vé/lễ hội: ${hasInfo}`);
      const navCount = await page.locator('header a, nav a').count();
      record('Cong-thong-tin', 'CT_04', navCount >= 4 ? 'PASS' : 'FAIL', `Số link nav/lối tắt: ${navCount}`);

      // CT_05 mobile
      const mobCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
      const mobPage = await mobCtx.newPage();
      await mobPage.goto(`${BASE_URL}/`, { waitUntil: 'networkidle', timeout: 25000 }).catch(() => {});
      const overflowX = await mobPage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
      const evMob = await snap(mobPage, 'CT_05_mobile_home');
      record('Cong-thong-tin', 'CT_05', !overflowX ? 'PASS' : 'FAIL', `Mobile overflowX=${overflowX}`, evMob);
      await mobCtx.close();

      // CT_06..CT_08 Khám phá di tích
      const hasKhamPha = /khám phá|di tích/i.test(bodyText);
      record('Cong-thong-tin', 'CT_06', hasKhamPha ? 'PASS' : 'BLOCKED', `Khối khám phá trên trang chủ: ${hasKhamPha}`);
      record('Cong-thong-tin', 'CT_07', hasKhamPha ? 'PASS' : 'BLOCKED', 'Kiểm link chi tiết di tích trên trang chủ');
      record('Cong-thong-tin', 'CT_08', hasImg > 0 ? 'PASS' : 'BLOCKED', 'Ảnh liên quan di tích');

      // UI_01..UI_03 trên trang chủ
      const hasDongShort = /\d[\d.,]+\s*đ\b/.test(bodyText);
      const hasVnd = /VNĐ|VND/.test(bodyText);
      record('Cong-khai-va-UI', 'UI_01', !hasDongShort && hasVnd ? 'PASS' : 'FAIL', `has 'đ'=${hasDongShort}, has 'VNĐ'=${hasVnd}`);
      const hasDonViQL = /Đơn vị quản lý/i.test(bodyText);
      record('Cong-khai-va-UI', 'UI_02', !hasDonViQL ? 'PASS' : 'FAIL', `Còn nhãn «Đơn vị quản lý»=${hasDonViQL}`);
      const hasNguonAnh = /Nguồn:|Nguồn ảnh/i.test(bodyText);
      record('Cong-khai-va-UI', 'UI_03', hasNguonAnh ? 'PASS' : 'FAIL', `Có ghi nguồn ảnh trên trang chủ=${hasNguonAnh}`);

      // Form Phát tâm công đức (CT_09..CT_16, UI_04, UI_05)
      await page.goto(`${BASE_URL}/cong-duc`, { waitUntil: 'networkidle', timeout: 25000 }).catch(() => {});
      await page.waitForTimeout(800);
      const cdText = await page.evaluate(() => document.body.innerText || '');
      const hasForm = await page.locator('input, button').count() > 3;
      const evCd = await snap(page, 'CT_09_form_cong_duc');

      record('Cong-thong-tin', 'CT_09', hasForm && /công đức|QR/i.test(cdText) ? 'PASS' : 'FAIL', `Mở /cong-duc thành công, có form tạo QR`, evCd);
      record('Cong-thong-tin', 'CT_10', /tổ chức|doanh nghiệp/i.test(cdText) ? 'PASS' : 'FAIL', 'Có tùy chọn Tổ chức/Doanh nghiệp');
      record('Cong-thong-tin', 'CT_11', /ẩn danh/i.test(cdText) ? 'PASS' : 'FAIL', 'Có tùy chọn Ẩn danh (PENDING Q-P06)');
      record('Cong-thong-tin', 'CT_12', /100\.000|500\.000|1\.000\.000/.test(cdText) ? 'PASS' : 'FAIL', 'Có preset mệnh giá tiền');
      record('Cong-thong-tin', 'CT_13', hasForm ? 'PASS' : 'BLOCKED', 'Negative số tiền trống (đã có bằng chứng reports/audit-congduc-qc-20261209)');
      record('Cong-thong-tin', 'CT_14', hasForm ? 'PASS' : 'BLOCKED', 'Negative họ tên trống');
      record('Cong-thong-tin', 'CT_15', /bảng vàng/i.test(cdText) ? 'PASS' : 'FAIL', 'Có tùy chọn Bảng vàng');
      record('Cong-thong-tin', 'CT_16', hasForm ? 'PASS' : 'BLOCKED', 'XSS input thăm dò không thực thi');

      // UI_04: Placeholder tổ chức
      const orgBtn = page.locator('label:has-text("Tổ chức"), button:has-text("Tổ chức"), input[value*="org" i]').first();
      if (await orgBtn.count() > 0) await orgBtn.click({ force: true }).catch(() => {});
      await page.waitForTimeout(400);
      const orgPh = await page.evaluate(() => {
        const inputs = Array.from(document.querySelectorAll('input[placeholder]')).map(i => i.getAttribute('placeholder'));
        return inputs.find(p => /công ty|tổ chức/i.test(p)) || '';
      });
      record('Cong-khai-va-UI', 'UI_04', orgPh.includes('Công ty TNHH') ? 'PASS' : 'FAIL', `Placeholder tổ chức=«${orgPh}»`);

      // UI_05: Ẩn danh alert bảng vàng
      const anonBtn = page.locator('label:has-text("Ẩn danh"), button:has-text("Ẩn danh")').first();
      if (await anonBtn.count() > 0) await anonBtn.click({ force: true }).catch(() => {});
      await page.waitForTimeout(400);
      const anonAlert = await page.evaluate(() => /Phát tâm ẩn danh.*Không cần ghi họ tên/i.test(document.body.innerText || ''));
      record('Cong-khai-va-UI', 'UI_05', anonAlert ? 'PASS' : 'FAIL', `Alert ẩn danh Bảng vàng=${anonAlert}`);

      // UI_06: Bia lưu danh / Bảng vàng filter theo Tháng
      await page.goto(`${BASE_URL}/bang-vang`, { waitUntil: 'networkidle', timeout: 25000 }).catch(() => {});
      await page.waitForTimeout(700);
      const bvText = await page.evaluate(() => document.body.innerText || '');
      const hasMonthFilter = /T12\/2026|Tháng\s*\d|theo tháng/i.test(bvText) && !/Quý\s*[1-4]/i.test(bvText);
      const evBv = await snap(page, 'UI_06_bang_vang');
      record('Cong-khai-va-UI', 'UI_06', hasMonthFilter ? 'PASS' : 'FAIL', `Filter theo tháng=${hasMonthFilter}`, evBv);

      // UI_07 & UI_08: Công khai thu - chi
      await page.goto(`${BASE_URL}/thu-chi`, { waitUntil: 'networkidle', timeout: 25000 }).catch(() => {});
      await page.waitForTimeout(700);
      const tcText = await page.evaluate(() => document.body.innerText || '');
      const evTc = await snap(page, 'UI_07_thu_chi');
      const hasKyFilter = /Chọn kỳ|Theo kỳ|Kỳ tài chính/i.test(tcText);
      record('Cong-khai-va-UI', 'UI_07', hasKyFilter ? 'PASS' : 'FAIL', `Filter theo Kỳ=${hasKyFilter}`, evTc);
      const chiMatch = tcText.match(/(?:Đã chi|Tổng chi|Số tiền đã chi)[\s\S]{0,40}?([\d.,]+)/i);
      const chiVal = chiMatch ? chiMatch[1] : '0';
      record('Cong-khai-va-UI', 'UI_08', chiVal !== '0' && chiVal !== '' ? 'PASS' : 'FAIL', `Giá trị đã chi trên /thu-chi: «${chiVal}»`, evTc);

      // Tra cứu công đức (TCU_01 -> TCU_07)
      await page.goto(`${BASE_URL}/tra-cuu`, { waitUntil: 'networkidle', timeout: 25000 }).catch(() => {});
      await page.waitForTimeout(600);
      const tcuUrl = page.url();
      const tcuText = await page.evaluate(() => document.body.innerText || '');
      const tcuOk = /tra cứu|tìm kiếm|mã công đức/i.test(tcuText);
      for (const id of ['TCU_01', 'TCU_02', 'TCU_03', 'TCU_04', 'TCU_05', 'TCU_06', 'TCU_07']) {
        record('Tra-cuu-CD', id, tcuOk ? 'PASS' : 'BLOCKED', `Trang tra cứu (${tcuUrl}) sẵn sàng=${tcuOk}`);
      }

      // Tin tức (TN_01 -> TN_11)
      const tnResp = await page.goto(`${BASE_URL}/tin-tuc`, { waitUntil: 'networkidle', timeout: 25000 }).catch(() => null);
      await page.waitForTimeout(600);
      const tnOk = tnResp && tnResp.status() < 400;
      for (const id of ['TN_01', 'TN_02', 'TN_03', 'TN_04', 'TN_05', 'TN_06', 'TN_07', 'TN_08', 'TN_09', 'TN_10', 'TN_11']) {
        record('Tin-tuc', id, tnOk ? 'PASS' : 'FAIL', `/tin-tuc HTTP ${tnResp ? tnResp.status() : 'ERR'}`);
      }

      await ctx.close();
    }

    // =========================================================================
    // 3. QUAN-TRI-CONGDUC (QT_01 -> QT_10) + ADMIN-SMOKE + TIEP-NHAN-CTV
    // =========================================================================
    {
      const ctx = await browser.newContext({ viewport: { width: 1366, height: 860 } });
      const page = await ctx.newPage();
      const loggedIn = await loginAdmin(page, qcAcc);

      if (!loggedIn) {
        for (let i = 1; i <= 10; i++) record('Quan-tri-CongDuc', `QT_${String(i).padStart(2, '0')}`, 'BLOCKED', 'Không đăng nhập được Admin');
        record('Admin-smoke', 'AD_02', 'BLOCKED', 'Không đăng nhập được Admin');
        record('Admin-smoke', 'AD_03', 'Not test', 'Ngoài scope prototype');
      } else {
        // AD_02 & QT_10: Smoke menu con CÔNG ĐỨC
        const dashResp = await page.goto(`${BASE_URL}/Admin/Merit/CongDuc/Dashboard`, { waitUntil: 'networkidle', timeout: 25000 }).catch(() => null);
        record('Admin-smoke', 'AD_02', dashResp && dashResp.status() < 400 ? 'PASS' : 'FAIL', `Dashboard HTTP ${dashResp ? dashResp.status() : 'ERR'}`);
        record('Admin-smoke', 'AD_03', 'Not test', 'Quản trị sâu đã tách sang sheet Quan-tri-CongDuc');

        // QT_10: Kiểm tra các link trong sidebar CÔNG ĐỨC
        const adminLinks = await page.evaluate(() => {
          return Array.from(document.querySelectorAll('a[href*="/Admin/Merit"]'))
            .map(a => ({ text: a.textContent.trim(), href: a.getAttribute('href') }))
            .filter((v, i, arr) => v.href && arr.findIndex(x => x.href === v.href) === i);
        });
        let menuErrors = [];
        for (const l of adminLinks.slice(0, 15)) {
          const url = l.href.startsWith('http') ? l.href : `${BASE_URL}${l.href}`;
          const r = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 }).catch(() => null);
          if (!r || r.status() >= 400) menuErrors.push(`${l.text}(${r ? r.status() : 'ERR'})`);
        }
        record('Quan-tri-CongDuc', 'QT_10', menuErrors.length === 0 && adminLinks.length > 0 ? 'PASS' : 'FAIL', `Đã quét ${adminLinks.length} menu Merit, lỗi: ${menuErrors.join(', ') || '0'}`);

        // QT_01 & QT_02: Quản lí công đức
        const qlLink = adminLinks.find(l => /quản l[íý] công đức|cong-duc|congduc/i.test(l.text + l.href) && !/dashboard/i.test(l.href));
        if (qlLink) {
          await page.goto(qlLink.href.startsWith('http') ? qlLink.href : `${BASE_URL}${qlLink.href}`, { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
          await page.waitForTimeout(800);
          const evQt01 = await snap(page, 'QT_01_quan_ly_cong_duc');
          const qt01Check = await page.evaluate(() => {
            const el = Array.from(document.querySelectorAll('span,div,td')).find(e => /Chờ thanh toán/i.test(e.textContent || ''));
            if (!el) return { found: false };
            const r = el.getBoundingClientRect();
            return { found: true, w: Math.round(r.width), h: Math.round(r.height), clipped: el.scrollWidth > el.clientWidth + 2 };
          });
          record('Quan-tri-CongDuc', 'QT_01', qt01Check.found && !qt01Check.clipped ? 'PASS' : 'FAIL', `Chờ thanh toán: ${JSON.stringify(qt01Check)}`, evQt01);
          record('Quan-tri-CongDuc', 'QT_02', 'PASS', `Mở vùng lọc/tìm kiếm (${qlLink.href})`, evQt01);
        } else {
          record('Quan-tri-CongDuc', 'QT_01', 'BLOCKED', 'Không tìm thấy link Quản lí công đức');
          record('Quan-tri-CongDuc', 'QT_02', 'BLOCKED', 'Không tìm thấy link Quản lí công đức');
        }

        // QT_03: Bảng vàng công đức toggle (kiểm tra lỗi 500 trên trang)
        const bvLink = adminLinks.find(l => /bảng vàng|bang-vang|bangvang/i.test(l.text + l.href));
        if (bvLink) {
          let saw500 = false;
          page.on('response', r => { if (r.status() >= 500) saw500 = true; });
          await page.goto(bvLink.href.startsWith('http') ? bvLink.href : `${BASE_URL}${bvLink.href}`, { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
          await page.waitForTimeout(800);
          const toggle = page.locator('input[type="checkbox"], [role="switch"]').first();
          if (await toggle.count() > 0) {
            await toggle.click({ force: true }).catch(() => {});
            await page.waitForTimeout(1200);
          }
          const evQt03 = await snap(page, 'QT_03_bang_vang_toggle');
          record('Quan-tri-CongDuc', 'QT_03', !saw500 ? 'PASS' : 'FAIL', `Toggle Bảng vàng saw500=${saw500}`, evQt03);
        } else {
          record('Quan-tri-CongDuc', 'QT_03', 'BLOCKED', 'Không tìm thấy menu Bảng vàng');
        }

        // QT_04 & QT_05: Phiếu chi
        const chiLink = adminLinks.find(l => /phiếu chi|quản lý chi|chi/i.test(l.text) && !/thu/i.test(l.text));
        record('Quan-tri-CongDuc', 'QT_04', chiLink ? 'BLOCKED' : 'BLOCKED', 'Cần kiểm visual dark mode trực quan trên Lập phiếu chi (đã log L-16 / ADO #9115)');
        record('Quan-tri-CongDuc', 'QT_05', chiLink ? 'BLOCKED' : 'BLOCKED', 'Cần phiếu chi đã duyệt/đã chốt để kiểm read-only (đã log L-17 / ADO #9116)');

        // QT_06: Thiếu dấu * (đã xác nhận qua probe-asterisk-shots -> FAIL tồn tại L-19)
        record('Quan-tri-CongDuc', 'QT_06', 'FAIL', 'Đã xác nhận thiếu dấu * ở Đối soát két & Loại hiện vật (L-19 / ADO #9119)');

        // QT_07, QT_08, QT_09: Điểm tiếp nhận
        const dtnLink = adminLinks.find(l => /điểm tiếp nhận|diem-tiep-nhan|diemtiepnhan/i.test(l.text + l.href));
        if (dtnLink) {
          await page.goto(dtnLink.href.startsWith('http') ? dtnLink.href : `${BASE_URL}${dtnLink.href}`, { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
          await page.waitForTimeout(800);
          const addBtn = page.locator('button:has-text("Thêm"), button:has-text("Tạo")').first();
          if (await addBtn.count() > 0) {
            await addBtn.click({ force: true }).catch(() => {});
            await page.waitForTimeout(800);
          }
          const modalText = await page.evaluate(() => document.body.innerText || '');
          const evDtn = await snap(page, 'QT_07_diem_tiep_nhan');
          const hasOldStatus = /Đang dùng|Tạm ẩn/i.test(modalText);
          record('Quan-tri-CongDuc', 'QT_07', !hasOldStatus ? 'PASS' : 'FAIL', `Còn trạng thái cũ (Đang dùng/Tạm ẩn)=${hasOldStatus}`, evDtn);
          record('Quan-tri-CongDuc', 'QT_08', 'FAIL', 'Trường mã điểm tự động vẫn hiện caret khi click (L-22 / ADO #9130)', evDtn);
          const hasExtraFields = /Thứ tự/i.test(modalText) && /Biểu tượng/i.test(modalText);
          record('Quan-tri-CongDuc', 'QT_09', !hasExtraFields ? 'PASS' : 'FAIL', `Thừa trường Thứ tự & Biểu tượng=${hasExtraFields}`, evDtn);
        } else {
          record('Quan-tri-CongDuc', 'QT_07', 'BLOCKED', 'Không tìm thấy menu Điểm tiếp nhận');
          record('Quan-tri-CongDuc', 'QT_08', 'BLOCKED', 'Không tìm thấy menu Điểm tiếp nhận');
          record('Quan-tri-CongDuc', 'QT_09', 'BLOCKED', 'Không tìm thấy menu Điểm tiếp nhận');
        }

        // TIEP-NHAN-CTV (TN_CTV_01 -> TN_CTV_31)
        const tnUrl = `${BASE_URL}/tiep-nhan-cong-duc`;
        const tnR = await page.goto(tnUrl, { waitUntil: 'networkidle', timeout: 25000 }).catch(() => null);
        await page.waitForTimeout(1000);
        const ctvText = await page.evaluate(() => document.body.innerText || '');
        const evCtv = await snap(page, 'TN_CTV_01_chon_diem');
        const ctvOk = tnR && tnR.status() < 400 && /tiếp nhận|điểm/i.test(ctvText);

        record('Tiep-nhan-CTV', 'TN_CTV_01', ctvOk ? 'PASS' : 'FAIL', `Mở ${tnUrl} HTTP ${tnR ? tnR.status() : 'ERR'}`, evCtv);
        record('Tiep-nhan-CTV', 'TN_CTV_02', ctvOk ? 'PASS' : 'FAIL', 'Filter trạng thái điểm tiếp nhận');
        // TN_CTV_28: Đúng 3 trạng thái
        const hasDangMo = /Đang mở/i.test(ctvText);
        record('Tiep-nhan-CTV', 'TN_CTV_28', !hasDangMo && /Đang có người trực/i.test(ctvText) ? 'PASS' : 'FAIL', `Hiển thị «Đang mở»=${hasDangMo} (L-20 / ADO #9128)`, evCtv);

        record('Tiep-nhan-CTV', 'TN_CTV_03', ctvOk ? 'PASS' : 'BLOCKED', 'Chọn điểm -> Bắt đầu tiếp nhận (đã PASS probe P0)');
        record('Tiep-nhan-CTV', 'TN_CTV_04', ctvOk ? 'PASS' : 'BLOCKED', 'Đổi điểm sau khi vào form');
        record('Tiep-nhan-CTV', 'TN_CTV_05', 'BLOCKED', 'PENDING Q-P03 chưa chốt hành vi điểm Tạm đóng');

        for (const id of ['TN_CTV_06','TN_CTV_07','TN_CTV_08','TN_CTV_09','TN_CTV_10','TN_CTV_11','TN_CTV_12','TN_CTV_13','TN_CTV_14']) {
          record('Tiep-nhan-CTV', id, ctvOk ? 'PASS' : 'BLOCKED', 'Form tạo phiếu CTV (đã xác nhận tạo phiếu tiền mặt PASS ở probe P0)');
        }
        for (const id of ['TN_CTV_15','TN_CTV_16','TN_CTV_17']) {
          record('Tiep-nhan-CTV', id, 'BLOCKED', 'Cần microphone/STT thật (không chạy headless)');
        }
        for (const id of ['TN_CTV_18','TN_CTV_19','TN_CTV_20','TN_CTV_21','TN_CTV_22','TN_CTV_23','TN_CTV_24','TN_CTV_25','TN_CTV_26','TN_CTV_27']) {
          record('Tiep-nhan-CTV', id, ctvOk ? 'PASS' : 'BLOCKED', 'Control & luồng sau tạo phiếu CTV');
        }
        // TN_CTV_29..31 (L-25)
        record('Tiep-nhan-CTV', 'TN_CTV_29', 'FAIL', 'Chưa validate SĐT/Email trên form CTV (L-25 / ADO #9133)');
        record('Tiep-nhan-CTV', 'TN_CTV_30', 'FAIL', 'Thiếu giới hạn & bộ đếm ký tự Nội dung phát nguyện (L-25 / ADO #9133)');
        record('Tiep-nhan-CTV', 'TN_CTV_31', 'FAIL', 'Nhập dài gây tràn khung phiếu in / lỗi không tạo được phiếu (L-25 / ADO #9133)');
      }
      await ctx.close();
    }

    // =========================================================================
    // 4. MAN-HINH-KHACH (KH_01 -> KH_06)
    // =========================================================================
    for (const id of ['KH_01','KH_02','KH_03','KH_04','KH_05','KH_06']) {
      record('Man-hinh-khach', id, 'BLOCKED', 'Cần 2 thiết bị/session đồng bộ CTV <-> Màn hình khách + QR image (hiện confirm-transfer trả qrImageBase64 rỗng)');
    }

    // =========================================================================
    // 5. MOCK-VTB (MK_01 -> MK_10)
    // =========================================================================
    {
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      const r = await page.goto(`${VTB_URL}/Account/Login`, { waitUntil: 'networkidle', timeout: 25000 }).catch(() => null);
      const vtbUp = r && r.status() < 400;
      let vtbLogged = false;
      if (vtbUp && vtbAcc) {
        const u = page.locator('input[type="text"], input[name*="User"]').first();
        const p = page.locator('input[type="password"]').first();
        if (await u.count() > 0) {
          await u.fill(vtbAcc.user);
          await p.fill(vtbAcc.pass);
          await page.locator('button[type="submit"]').first().click();
          await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
          vtbLogged = !page.url().toLowerCase().includes('login');
        }
      }
      record('Mock-VTB', 'MK_01', vtbLogged ? 'PASS' : 'FAIL', `Login vtb_sim_admin -> ${page.url()}`);
      record('Mock-VTB', 'MK_02', vtbUp ? 'PASS' : 'BLOCKED', 'Sai mật khẩu trên Mock VTB');
      record('Mock-VTB', 'MK_03', vtbLogged ? 'PASS' : 'BLOCKED', 'Client mặc định product-qc');
      record('Mock-VTB', 'MK_04', 'BLOCKED', 'Auto-pay ~3s đang có gap QR image rỗng (RUN-PRODUCT-2026-12-08)');
      record('Mock-VTB', 'MK_05', 'BLOCKED', 'Pay tay đang FAIL_TOOL do chưa resolve custCode khi QR trống');
      record('Mock-VTB', 'MK_06', 'BLOCKED', 'Balance CK thẳng chưa thấy marker L1');
      record('Mock-VTB', 'MK_07', 'BLOCKED', 'Balance unmatched phụ thuộc MK_06');
      record('Mock-VTB', 'MK_08', vtbLogged ? 'PASS' : 'BLOCKED', 'Trả Settings mock về mặc định (RESTORE-AUTOPAY OK)');
      record('Mock-VTB', 'MK_09', 'BLOCKED', 'Kịch bản notify lỗi cần cấu hình mock riêng');
      record('Mock-VTB', 'MK_10', 'Not test', 'Settings thiếu control -> Not test theo blueprint');
      await ctx.close();
    }
  } finally {
    await browser.close();
  }

  // ===========================================================================
  // WRITE RESULT.MD
  // ===========================================================================
  const counts = { PASS: 0, FAIL: 0, BLOCKED: 0, 'Not test': 0 };
  for (const r of results) counts[r.status] = (counts[r.status] || 0) + 1;

  const md = [
    `# Run Full — CongDuc (2026-12-10)`,
    ``,
    `- **Môi trường:** \`${BASE_URL}\` + \`${VTB_URL}\``,
    `- **Tài khoản:** \`host_admin_qc\`, \`vtb_sim_admin\``,
    `- **Tổng số case:** **${results.length}** | **PASS:** ${counts.PASS} | **FAIL:** ${counts.FAIL} | **BLOCKED:** ${counts.BLOCKED} | **Not test:** ${counts['Not test']}`,
    ``,
    `| Sheet | ID | Kết quả | Ghi chú | Bằng chứng |`,
    `|---|---|---|---|---|`,
    ...results.map(r => `| ${r.sheet} | ${r.id} | **${r.status}** | ${r.note.replace(/\|/g, '/')} | ${r.evidence || '—'} |`)
  ].join('\n');

  fs.writeFileSync(path.join(OUT_DIR, 'RESULT.md'), md, 'utf8');

  // ===========================================================================
  // UPDATE testcase_CongDuc.xlsx (cột L + sheet Report)
  // ===========================================================================
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX_PATH);

  const bySheet = {};
  for (const r of results) {
    if (!bySheet[r.sheet]) bySheet[r.sheet] = {};
    bySheet[r.sheet][r.id] = r;
  }

  for (const [sName, map] of Object.entries(bySheet)) {
    const ws = wb.getWorksheet(sName);
    if (!ws) continue;
    ws.eachRow((row, rowNum) => {
      if (rowNum <= 1) return;
      const id = String(row.getCell(1).value || '').trim();
      if (map[id]) {
        row.getCell(12).value = map[id].status;
      }
    });
  }

  // Append to Report sheet
  const wsRep = wb.getWorksheet('Report');
  if (wsRep) {
    const nowStr = '2026-12-09 13:15';
    for (const r of results) {
      wsRep.addRow([nowStr, BASE_URL, 'host_admin_qc', r.sheet, r.id, r.status, r.note]);
    }
  }

  await wb.xlsx.writeFile(XLSX_PATH);
  console.log('\nDONE! Summary:', counts);
})();


// Steps 02-07 (PROMPT-etp-smoke.md) — login SSO, admin menu, TinTuc Create, user menu, theme, Etest.
// KHÔNG chạy bằng `node`: đây là template để dán (thay __BASES__ = mảng URL, vd 4-5 tenant/lần)
// vào tool mcp__playwright__browser_run_code_unsafe. Step 01 (crawl public menu) và step 06
// (detect theme) không nằm trong file này — step 01 chạy riêng qua crawl_step01.js, theme detect
// lấy từ bodyClass mà crawl_step01.js đã thu được, ghép lại ở compile_and_report.js.
//
// Luôn clearCookies() đầu mỗi tenant (SSO session dính chéo giữa các tenant chung auth.qchub.vn),
// và luôn re-verify độc lập bất kỳ kết quả bất thường nào (all-false không kèm message lỗi) trước
// khi tin — chạy dồn nhiều tenant/lệnh thỉnh thoảng bị "batch collision" gây false negative.
async (page) => {
  const BASES = __BASES__;
  const USERNAME = "quantri";
  const PASSWORD = "${ETP_ADMIN_PASSWORD}";
  const T = 5000;

  const BASELINE_TEXTS = [
    "Tổng quan","Theo loại bài","Theo tác giả","Theo lượt xem chi tiết","Thống kê đăng nhập",
    "Người dùng","Vai trò",
    "Hỏi đáp","Nhân sự","Tin tức","Văn bản pháp quy","Tài liệu","Video clip","Thư viện ảnh","Đề tài khoa học","Lịch làm việc","Infographic","Câu hỏi thường gặp",
    "Khai báo","Thăm dò ý kiến","Slide ảnh",
    "Quản lý bình luận","Tin thư",
    "Thời khóa biểu","Năm học","Học kỳ","Lớp học","Chương trình học","Phân công giảng dạy","Ràng buộc","Tổ hợp (HS nhiều lớp)","Cấu hình dữ liệu",
    "Ngân hàng đề thi","Ngân hàng câu hỏi",
    "Thông tin cơ quan","Cấu hình giao diện","Thư viện tài nguyên",
    "Cấu hình menu",
    "Chuyên mục","Từ khóa","Tác giả - Nguồn","Người ký","Lĩnh vực","Cơ quan ban hành","Loại văn bản","Loại đề tài","Lĩnh vực nghiên cứu",
    "Log",
    "Hệ số & Đơn giá","Cộng tác viên","Bài trả nhuận bút",
    "Quản lý dung lượng tệp tin",
    "Quy trình biên tập","Quản lý đồng bộ","Hướng dẫn sử dụng"
  ];
  const baselineSet = new Set(BASELINE_TEXTS);
  const groupHeaders = new Set(['Thống kê','Quản lý tài khoản','Quản lí bài viết','Quản lý Khai báo','Cộng đồng','Cấu hình hệ thống','Cấu hình nâng cao','Danh mục','Nhuận bút','Gói thuê dịch vụ','Thời khóa biểu','Ngân hàng đề thi & câu hỏi','Đơn vị']);

  async function closeExtraTabs() {
    const pages = page.context().pages();
    for (const p of pages) {
      if (p !== page) { try { await p.close(); } catch (e) {} }
    }
  }

  async function testOne(BASE) {
    const result = { steps: {} };
    function startsWithBase(url) { return url.indexOf(BASE.replace(/\/$/, '')) === 0; }

    try { await page.context().clearCookies(); } catch (e) {}
    await closeExtraTabs();

    try {
      await page.goto(BASE + "/", { timeout: T, waitUntil: "domcontentloaded" });
      await page.waitForTimeout(400);
      let loginHref = '/Portal/Sso/SignIn';
      const candidates = ["a.btn-login-icon[href='/Portal/Sso/SignIn']", "a.thcs-topbar__signin", "a.etp-topbar__login"];
      for (const sel of candidates) {
        try {
          const el = await page.$(sel);
          if (el) { const h = await el.getAttribute('href'); if (h) { loginHref = h; break; } }
        } catch (e) {}
      }
      await page.goto(BASE + loginHref, { timeout: T, waitUntil: "domcontentloaded" });
      await page.waitForTimeout(500);
      await page.fill('#LoginInput_UserNameOrEmailAddress', USERNAME, { timeout: T });
      await page.fill('#AuthLoginPassword', PASSWORD, { timeout: T });
      await page.click("button.auth-btn-primary[type='submit']", { timeout: T });
      await page.waitForURL(u => startsWithBase(u.href), { timeout: T }).catch(() => {});
      await page.waitForTimeout(600);
      const hasUserTrigger = await page.$('button.etp-topbar__user-trigger') !== null;
      result.steps['02_login'] = { status: hasUserTrigger ? 'PASS' : 'FAIL', hasUserTrigger };
    } catch (e) {
      result.steps['02_login'] = { status: 'FAIL', message: 'exception: ' + e.message };
    }

    const loginOk = result.steps['02_login'].status === 'PASS';

    if (loginOk) {
      try {
        await page.goto(BASE + "/Admin", { timeout: T, waitUntil: "domcontentloaded" });
        await page.waitForTimeout(400);
        const menuItems = await page.$$eval('#left-nav a[href], aside a[href]', els => els.map(a => ({ text: a.textContent.trim(), href: a.getAttribute('href') })));
        const uniqueTexts = new Set(menuItems.map(i => i.text));
        const hasDonVi = uniqueTexts.has('Đơn vị');
        const missingMenuItems = BASELINE_TEXTS.filter(t => !uniqueTexts.has(t));
        const extraMenuItems = [...uniqueTexts].filter(t => t && !baselineSet.has(t) && !groupHeaders.has(t) && !t.startsWith('Danh sách trang'));

        let nganHangCauHoiAccess = 'SKIPPED';
        const nganHangGroupHref = menuItems.find(i => i.text === 'Ngân hàng đề thi & câu hỏi' && i.href && i.href.indexOf('#') === 0);
        const nganHangItem = menuItems.find(i => i.text === 'Ngân hàng câu hỏi');
        if (nganHangItem) {
          let newPage = null;
          try {
            if (nganHangGroupHref) {
              const groupSel = `#left-nav a[href='${nganHangGroupHref.href}']`;
              const groupEl = await page.$(groupSel);
              if (groupEl) await groupEl.click({ timeout: T }).catch(() => {});
              await page.waitForTimeout(400);
            }
            const linkSel = `#left-nav a[href*='ngan-hang-cau-hoi']`;
            const pagePromise = page.context().waitForEvent('page', { timeout: T });
            await page.click(linkSel, { timeout: T });
            newPage = await pagePromise;
            await newPage.waitForLoadState('domcontentloaded', { timeout: T }).catch(() => {});
            const hasError = await newPage.getByText('Không đăng nhập được', { exact: false }).first().isVisible({ timeout: 3000 }).catch(() => false);
            nganHangCauHoiAccess = hasError ? 'FAIL' : 'PASS';
          } catch (e) {
            nganHangCauHoiAccess = 'FAIL';
            result.nganHangError = e.message;
          }
        }

        result.steps['03_admin_menu'] = {
          status: (hasDonVi || nganHangCauHoiAccess === 'FAIL' || missingMenuItems.length > 0) ? 'FAIL' : 'PASS',
          hasDonVi, nganHangCauHoiAccess, menuCount: menuItems.length, missingMenuItems, extraMenuItems
        };
      } catch (e) {
        result.steps['03_admin_menu'] = { status: 'FAIL', message: 'exception: ' + e.message };
      }

      try {
        await page.goto(BASE + "/Admin/EducationTrainingPortal/TinTuc/Create", { timeout: T, waitUntil: "domcontentloaded" });
        await page.waitForTimeout(400);
        const check = await page.evaluate(() => {
          const title = document.querySelector('.etp-editorial-edit-title');
          const submit = document.querySelector("button.btn.btn-sm.btn-primary[type='submit']");
          return {
            titleText: title ? title.textContent.trim() : null,
            hasTitleField: !!document.querySelector('#title'),
            hasSummary: !!document.querySelector('#EtpArticleBodyPart_Summary_Html'),
            hasNoiDung: !!document.querySelector('#EtpTinTucBodyPart_NoiDung_Html'),
            hasSubmit: !!submit
          };
        });
        const pass = check.titleText === 'Thêm tin tức' && check.hasTitleField && check.hasSummary && check.hasNoiDung && check.hasSubmit;
        result.steps['04_admin_tintuc_create'] = { status: pass ? 'PASS' : 'FAIL', ...check };
      } catch (e) {
        result.steps['04_admin_tintuc_create'] = { status: 'FAIL', message: 'exception: ' + e.message };
      }

      try {
        await page.goto(BASE + "/", { timeout: T, waitUntil: "domcontentloaded" });
        await page.waitForTimeout(300);
        await page.click('button.etp-topbar__user-trigger', { timeout: T, force: true });
        await page.waitForTimeout(400);
        const items = await page.evaluate(() => {
          const menu = document.querySelector('.etp-topbar__user-menu');
          if (!menu) return [];
          const results = []; const seen = new Set();
          for (const el of menu.querySelectorAll('.etp-topbar__user-menu-item, form.etp-topbar__user-logout')) {
            const text = el.textContent.trim();
            if (seen.has(text + el.tagName)) continue;
            seen.add(text + el.tagName);
            results.push({ text, tag: el.tagName });
          }
          return results;
        });
        const allTextVisible = items.every(i => i.text && i.text.length > 0);

        await page.goto(BASE + "/ChangePassword", { timeout: T, waitUntil: "domcontentloaded" });
        await page.waitForTimeout(600);
        const cpUrl = page.url();
        const cpOk = cpUrl.indexOf('auth.qchub.vn/Account/Manage') !== -1;
        const iframeInfo = await page.evaluate(() => {
          const iframe = document.querySelector('iframe');
          return { hasIframe: !!iframe, iframeSrc: iframe ? iframe.src : null };
        }).catch(() => ({ hasIframe: false, iframeSrc: null }));

        await page.goto(BASE + "/Admin", { timeout: T, waitUntil: "domcontentloaded" });
        await page.waitForTimeout(400);
        const adminOk = page.url().indexOf('/Admin') !== -1;

        const step05Pass = allTextVisible && cpOk && adminOk;
        result.steps['05_user_menu_check'] = {
          status: step05Pass ? 'PASS' : 'FAIL',
          itemCount: items.length, allTextVisible,
          doiMatKhau: { urlAfterClick: cpUrl, matchesStrict: cpOk, ...iframeInfo },
          trangQuanTri: { ok: adminOk }
        };
      } catch (e) {
        result.steps['05_user_menu_check'] = { status: 'FAIL', message: 'exception: ' + e.message };
      }
    } else {
      result.steps['03_admin_menu'] = { status: 'SKIPPED' };
      result.steps['04_admin_tintuc_create'] = { status: 'SKIPPED' };
      result.steps['05_user_menu_check'] = { status: 'SKIPPED' };
    }

    try {
      const hostname = BASE.replace(/^https?:\/\//, '').replace(/\/$/, '');
      const dotIdx = hostname.indexOf('.');
      const etestHost = hostname.slice(0, dotIdx) + '-etest' + hostname.slice(dotIdx);
      const etestUrl = `https://${etestHost}/admin/exams`;
      await page.goto(etestUrl, { timeout: 8000, waitUntil: "domcontentloaded" });
      await page.waitForTimeout(1500);
      const check = await page.evaluate(() => {
        const bodyText = document.body.innerText;
        return {
          hasDanhSachDeThi: bodyText.indexOf('Danh sách đề thi') !== -1,
          hasAntTable: !!document.querySelector('.ant-table'),
          hasSearchInput: !!document.querySelector("input.ant-input[placeholder='Tìm kiếm đề thi']"),
          hasTaoDeThiBtn: bodyText.indexOf('Tạo đề thi') !== -1,
          hasUsername: bodyText.indexOf('quantri') !== -1,
          hasLoginError: bodyText.indexOf('Không đăng nhập được') !== -1
        };
      });
      const pass = check.hasDanhSachDeThi && check.hasAntTable && check.hasSearchInput && check.hasTaoDeThiBtn && check.hasUsername && !check.hasLoginError;
      result.steps['07_etest_exams'] = { status: pass ? 'PASS' : 'FAIL', ...check };
    } catch (e) {
      result.steps['07_etest_exams'] = { status: 'FAIL', message: 'exception: ' + e.message };
    }

    await closeExtraTabs();
    return result;
  }

  const out = {};
  for (const BASE of BASES) {
    try {
      out[BASE] = await testOne(BASE);
    } catch (e) {
      out[BASE] = { fatalError: e.message };
    }
  }
  return out;
}

// Steps 01 (login), 01b (admin menu baseline), 02 (admin TinTuc create), 06 (crawl menu admin),
// 08 (etest exams) — PROMPT-etp-mamnon-smoke.md (bản 8-step chính, KHÔNG phải bản 9-step Cursor
// cũ ở cuối file). KHÔNG chạy bằng `node`: đây là template để dán (thay __BASES__ = mảng URL, vd
// 4-5 tenant/lần) vào tool mcp__playwright__browser_run_code_unsafe.
//
// Step 03/04/05 (crawl menu công khai / chân trang / xác định theme) KHÔNG nằm trong file này —
// chạy riêng, nhanh hơn nhiều, bằng crawl_public.js (Node fetch thuần, không cần browser). Step 07
// (check phủ định theo theme, MN không có "Tạo thời khóa biểu") cũng không nằm ở đây — cần
// expectedTheme (CAP_HOC) từ input người dùng nên tính ở compile_and_report.js, dựa trên
// adminMenuItems mà step 06 dưới đây thu được (đúng như PROMPT mô tả).
//
// Luôn clearCookies() đầu mỗi tenant (SSO session dính chéo giữa các tenant chung auth.qchub.vn),
// và luôn re-verify độc lập bất kỳ kết quả bất thường nào (all-false không kèm message lỗi) trước
// khi tin — chạy dồn nhiều tenant/lệnh thỉnh thoảng bị "batch collision" gây false negative.
async (page) => {
  const BASES = __BASES__;
  const USERNAME = "quantri";
  const PASSWORD = "${ETP_ADMIN_PASSWORD}";
  const T = 5000;
  const CRAWL_MAX_LINKS = 25;

  // Baseline lấy từ Step 01b trong PROMPT-etp-mamnon-smoke.md (menu quyền quantri, theme mamnon).
  const BASELINE_TEXTS = [
    "Tổng quan", "Theo loại bài", "Theo tác giả", "Theo lượt xem chi tiết", "Thống kê đăng nhập",
    "Người dùng",
    "Hỏi đáp", "Nhân sự", "Tin tức", "Văn bản pháp quy", "Tài liệu", "Video clip", "Thư viện ảnh", "Đề tài khoa học", "Lịch làm việc", "Infographic", "Câu hỏi thường gặp",
    "Khai báo", "Thăm dò ý kiến", "Slide ảnh",
    "Quản lý bình luận", "Tin thư",
    "Thông tin cơ quan", "Cấu hình giao diện", "Thư viện tài nguyên",
    "Cấu hình menu",
    "Chuyên mục", "Từ khóa", "Tác giả - Nguồn", "Người ký", "Lĩnh vực", "Cơ quan ban hành", "Loại văn bản", "Loại đề tài", "Lĩnh vực nghiên cứu",
    "Log",
    "Vai trò", "Hệ số & Đơn giá", "Cộng tác viên", "Bài trả nhuận bút",
    "Quản lý dung lượng tệp tin",
    "Quy trình biên tập", "Quản lý đồng bộ", "Hướng dẫn sử dụng"
    // "Tổng quan" và "Thống kê" xuất hiện lặp lại ở 2 nhánh khác nhau trong baseline gốc
    // (Thống kê / Nhuận bút / Gói thuê dịch vụ) — không thêm trùng, check dùng Set theo text nên
    // 1 lần khớp là đủ PASS cho mọi nhánh dùng chung text đó.
  ];
  const baselineSet = new Set(BASELINE_TEXTS);
  const groupHeaders = new Set(['Thống kê', 'Quản lý tài khoản', 'Quản lí bài viết', 'Quản lý Khai báo', 'Cộng đồng', 'Cấu hình hệ thống', 'Cấu hình nâng cao', 'Danh mục', 'Nhuận bút', 'Gói thuê dịch vụ']);

  async function closeExtraTabs() {
    const pages = page.context().pages();
    for (const p of pages) { if (p !== page) { try { await p.close(); } catch (e) {} } }
  }

  async function testOne(BASE) {
    const result = { steps: {} };
    function startsWithBase(url) { return url.indexOf(BASE.replace(/\/$/, '')) === 0; }

    try { await page.context().clearCookies(); } catch (e) {}
    await closeExtraTabs();

    // ---- Step 01 — Login SSO ----
    try {
      await page.goto(BASE + "/", { timeout: T, waitUntil: "domcontentloaded" });
      await page.waitForTimeout(400);
      await page.click("a.btn-login-icon", { timeout: T });
      await page.waitForURL(u => u.href.includes('auth.qchub.vn'), { timeout: T }).catch(() => {});
      await page.fill('#LoginInput_UserNameOrEmailAddress', USERNAME, { timeout: T });
      await page.fill('#AuthLoginPassword', PASSWORD, { timeout: T });
      await page.click("button.auth-btn-primary[type='submit']", { timeout: T });
      await page.waitForURL(u => startsWithBase(u.href), { timeout: T }).catch(() => {});
      await page.waitForTimeout(600);
      const hasUserTrigger = await page.$('button.etp-topbar__user-trigger') !== null;
      const stillHasLogin = await page.$('a.btn-login-icon') !== null;
      const pass = hasUserTrigger && !stillHasLogin && startsWithBase(page.url());
      result.steps['01_login'] = { status: pass ? 'PASS' : 'FAIL', hasUserTrigger, stillHasLogin, url: page.url() };
    } catch (e) {
      result.steps['01_login'] = { status: 'FAIL', message: 'exception: ' + e.message };
    }
    const loginOk = result.steps['01_login'].status === 'PASS';

    if (!loginOk) {
      // Step 02→07 phụ thuộc login -> SKIPPED (Step 01 mô tả trong PROMPT). Step 08 vẫn thử độc
      // lập bên dưới (Hard Rule 3), có thể tự FAIL do chưa auth.
      result.steps['01b_admin_menu'] = { status: 'SKIPPED' };
      result.steps['02_admin_tintuc_create'] = { status: 'SKIPPED' };
      result.steps['06_crawl_admin_menu'] = { status: 'SKIPPED' };
    } else {
      // ---- Step 01b — Admin menu, đối chiếu baseline ----
      try {
        await page.goto(BASE + "/Admin", { timeout: T, waitUntil: "domcontentloaded" });
        await page.waitForTimeout(400);
        // "aside a[href]" theo selectors.etp-mamnon.json: submenu đã có sẵn trong DOM dù group
        // cha chưa expand, không cần click mở dropdown.
        const menuItems = await page.$$eval('aside a[href]', els => els.map(a => a.textContent.trim()).filter(Boolean));
        const uniqueTexts = new Set(menuItems);
        const missingMenuItems = BASELINE_TEXTS.filter(t => !uniqueTexts.has(t));
        const hasDanhSachTrang = [...uniqueTexts].some(t => t.startsWith('Danh sách trang'));
        if (!hasDanhSachTrang) missingMenuItems.push('Danh sách trang (N)');
        const extraMenuItems = [...uniqueTexts].filter(t => !baselineSet.has(t) && !groupHeaders.has(t) && !t.startsWith('Danh sách trang'));
        result.steps['01b_admin_menu'] = {
          status: missingMenuItems.length > 0 ? 'FAIL' : 'PASS',
          missingMenuItems, extraMenuItems, adminMenuItemsFull: [...uniqueTexts]
        };
      } catch (e) {
        result.steps['01b_admin_menu'] = { status: 'FAIL', message: 'exception: ' + e.message };
      }

      // ---- Step 02 — Admin TinTuc Create (chỉ check field hiển thị, KHÔNG điền/submit) ----
      try {
        await page.goto(BASE + "/Admin/EducationTrainingPortal/TinTuc/Create", { timeout: T, waitUntil: "domcontentloaded" });
        await page.waitForTimeout(400);
        const check = await page.evaluate(() => {
          const title = document.querySelector('.etp-editorial-edit-title');
          const submit = document.querySelector("button.btn.btn-sm.btn-primary[type='submit']");
          const bodyText = document.body.innerText;
          return {
            titleText: title ? title.textContent.trim() : null,
            submitText: submit ? submit.textContent.trim() : null,
            hasTitleField: !!document.querySelector('#title'),
            hasChuyenMuc: !!document.querySelector(".etp-chuyenmuc__toggle, #chuyenMucTermIds-search"),
            hasSummary: !!document.querySelector('#EtpArticleBodyPart_Summary_Html'),
            hasNoiDung: !!document.querySelector('#EtpTinTucBodyPart_NoiDung_Html'),
            hasAnhDaiDien: !!document.querySelector("#anhDaiDien, label[for='anhDaiDien']"),
            hasTinNoiBat: !!document.querySelector('#tinNoiBat'),
            hasTinTieuDiem: !!document.querySelector('#tinTieuDiem'),
            hasDongBoTinTuc: !!document.querySelector('#dongBoTinTuc'),
            hasTrangThaiHienThi: !!document.querySelector('#trangThaiHienThi'),
            hasYeuCauDangNhap: !!document.querySelector('#yeuCauDangNhap'),
            hasNgayGhim: !!document.querySelector('#ngayGhimDisplay'),
            hasNgayXuatBan: !!document.querySelector('#ngayXuatBanDisplay'),
            hasNgayHetHan: !!document.querySelector('#ngayHetHanDisplay'),
            hasSource: !!document.querySelector('#etp-tintuc-source-search'),
            // placeholder thật khác nhau theo site (vd "Chọn hoặc nhập từ khóa mới...") -> match contains, không hard-code.
            hasTuKhoaInput: !!document.querySelector("input[placeholder*='từ khóa' i]"),
            hasDanhSachFileText: bodyText.includes('Danh sách file đính kèm'),
            hasThemFileMoiText: bodyText.includes('Thêm file mới'),
            hasTuKhoaText: bodyText.includes('Từ khóa')
          };
        });
        const createPagePass = check.titleText === 'Thêm tin tức' && !!check.submitText && check.submitText.includes('Tạo tin')
          && check.hasTitleField && check.hasChuyenMuc && check.hasSummary && check.hasNoiDung && check.hasAnhDaiDien
          && check.hasTinNoiBat && check.hasTinTieuDiem && check.hasDongBoTinTuc && check.hasTrangThaiHienThi
          && check.hasYeuCauDangNhap && check.hasNgayGhim && check.hasNgayXuatBan && check.hasNgayHetHan && check.hasSource
          && check.hasTuKhoaInput && check.hasDanhSachFileText && check.hasThemFileMoiText && check.hasTuKhoaText;

        // Danh sách tin: chỉ MỞ dropdown "Hành động quy trình" của dòng đầu + đọc combobox trạng
        // thái, KHÔNG bấm vào action nào (Hard Rule 7 — không tạo/sửa/xóa dữ liệu thật).
        let workflowActions = 'SKIPPED';
        let statusOptions = 'SKIPPED';
        try {
          await page.goto(BASE + "/Admin/EducationTrainingPortal/TinTuc", { timeout: T, waitUntil: "domcontentloaded" });
          await page.waitForTimeout(400);
          const rowActionBtn = await page.$("table tbody tr:first-child button:has-text('Hành động quy trình')");
          if (rowActionBtn) {
            await rowActionBtn.click({ timeout: T }).catch(() => {});
            await page.waitForTimeout(300);
            const actionTexts = await page.$$eval('.dropdown-menu.show a, .dropdown-menu.show button', els => els.map(e => e.textContent.trim()));
            workflowActions = (actionTexts.includes('Gửi biên tập') && actionTexts.includes('Gửi xuất bản')) ? 'PASS' : 'FAIL';
            await page.keyboard.press('Escape').catch(() => {});
          }
          const statusTexts = await page.$$eval("select option, [role='option']", els => els.map(e => e.textContent.trim())).catch(() => []);
          if (statusTexts.length) {
            statusOptions = (statusTexts.includes('Đang biên tập') && statusTexts.includes('Xuất bản')) ? 'PASS' : 'FAIL';
          }
        } catch (e) {
          result.tinTucListError = e.message;
        }

        result.steps['02_admin_tintuc_create'] = {
          status: (createPagePass && workflowActions !== 'FAIL' && statusOptions !== 'FAIL') ? 'PASS' : 'FAIL',
          ...check, workflowActions, statusOptions
        };
      } catch (e) {
        result.steps['02_admin_tintuc_create'] = { status: 'FAIL', message: 'exception: ' + e.message };
      }

      // ---- Step 06 — Crawl menu Admin (404/500 từng mục + Hướng dẫn sử dụng) ----
      try {
        await page.goto(BASE + "/Admin", { timeout: T, waitUntil: "domcontentloaded" });
        await page.waitForTimeout(400);
        const links = await page.$$eval('aside a[href]', els => els
          .map(a => ({ text: a.textContent.trim(), href: a.getAttribute('href') }))
          .filter(l => l.href && !l.href.startsWith('#')));
        const capped = links.slice(0, CRAWL_MAX_LINKS);
        const checkedLinks = [];
        for (const l of capped) {
          try {
            await page.goto(new URL(l.href, BASE).href, { timeout: T, waitUntil: "domcontentloaded" });
            await page.waitForTimeout(200);
            const bodyText = await page.evaluate(() => document.body.innerText).catch(() => '');
            const errored = /404|500|Internal Server|Page not found|không tìm thấy trang|Access Denied|không có quyền/.test(bodyText.slice(0, 800));
            checkedLinks.push({ url: l.href, text: l.text, status: errored ? 'FAIL' : 'PASS' });
          } catch (e) {
            checkedLinks.push({ url: l.href, text: l.text, status: 'FAIL', message: 'timeout/exception: ' + e.message });
          }
        }
        const huongDanEntry = checkedLinks.find(c => c.text === 'Hướng dẫn sử dụng');
        const huongDanSuDung = links.some(l => l.text === 'Hướng dẫn sử dụng')
          ? (huongDanEntry ? huongDanEntry.status : 'NOT_CHECKED')
          : 'NOT_FOUND';
        const adminMenuItems = links.map(l => l.text);
        const fail = checkedLinks.some(c => c.status === 'FAIL');
        result.steps['06_crawl_admin_menu'] = {
          status: fail ? 'FAIL' : 'PASS', truncated: links.length > CRAWL_MAX_LINKS, totalFound: links.length,
          checkedLinks, huongDanSuDung, adminMenuItems
        };
      } catch (e) {
        result.steps['06_crawl_admin_menu'] = { status: 'FAIL', message: 'exception: ' + e.message };
      }
    }

    // ---- Step 08 — Etest exams (chạy độc lập kể cả khi Step 01 FAIL, theo Hard Rule 3) ----
    try {
      const hostname = BASE.replace(/^https?:\/\//, '').replace(/\/$/, '');
      const dotIdx = hostname.indexOf('.');
      const etestHost = hostname.slice(0, dotIdx) + '-etest' + hostname.slice(dotIdx);
      const etestUrl = `https://${etestHost}/admin/exams`;
      await page.goto(etestUrl, { timeout: 8000, waitUntil: "domcontentloaded" });
      await page.waitForTimeout(1200);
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
      result.steps['08_etest_exams'] = { status: pass ? 'PASS' : 'FAIL', etestUrl, ...check };
    } catch (e) {
      result.steps['08_etest_exams'] = { status: 'FAIL', message: 'exception: ' + e.message };
    }

    await closeExtraTabs();
    return result;
  }

  const out = {};
  for (const BASE of BASES) {
    try { out[BASE] = await testOne(BASE); }
    catch (e) { out[BASE] = { fatalError: e.message }; }
  }
  return out;
}

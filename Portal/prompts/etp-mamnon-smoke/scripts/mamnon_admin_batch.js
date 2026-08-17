// Steps 01 (login), 01b (admin menu baseline), 02 (admin TinTuc create), 06 (crawl menu admin),
// 07 (check phủ định Thời khóa biểu: menu + link admin), 08 (check phủ định edtech: menu + link
// etest) — PROMPT-etp-mamnon-smoke.md (bản 8-step chính, KHÔNG phải bản 9-step Cursor cũ ở cuối
// file). KHÔNG chạy bằng `node`: đây là template để dán (thay __BASES__ = mảng URL, vd 4-5
// tenant/lần) vào tool mcp__playwright__browser_run_code_unsafe.
//
// Step 03/04/05 (crawl menu công khai / chân trang / xác định theme) KHÔNG nằm trong file này —
// chạy riêng, nhanh hơn nhiều, bằng crawl_public.js (Node fetch thuần, không cần browser).
//
// Step 07 TRƯỚC ĐÂY được tính ở compile_and_report.js từ adminMenuItems của step 06. Từ
// 2026-08-17 nó chuyển vào đây, vì rule mới không chỉ đọc menu mà còn phải THỬ TRUY CẬP link
// admin Thời khóa biểu — việc đó cần browser. compile_and_report.js giờ ưu tiên dùng kết quả
// step 07 do file này trả về, chỉ fallback về cách tính cũ khi thiếu.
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

    // ================== Step 07 + 08 — check PHỦ ĐỊNH cho theme Mầm non ==================
    // Theme MN KHÔNG có 2 module: "Thời khóa biểu" (Step 07) và "Ngân hàng đề thi & câu hỏi"
    // (Step 08) — không có trên menu VÀ link cũng không truy cập được. Các theme còn lại
    // (TH/THCS/THPT) VẪN PHẢI có 2 module này -> dùng PROMPT-etp-smoke.md, không dùng file này.
    //
    // Nguyên tắc kết luận (Luật 2 — không tự chọn ngưỡng): spec CHƯA ghi mã lỗi mong đợi khi
    // chặn (403? 404? redirect login?), nên chỉ kết luận FAIL khi có BẰNG CHỨNG DƯƠNG là vào
    // được. Luôn ghi lại httpStatus + URL cuối, kể cả khi PASS, để đối chiếu về sau.

    // Thăm dò 1 URL PHẢI bị chặn. `probe` chạy trong trang, trả { signals, accessible }.
    //
    // QA chốt 2026-08-17: chặn bằng HTTP 403/404 = OK (blockExpected: true). Chặn kiểu KHÁC
    // (redirect login, 5xx, status lạ, timeout) vẫn tính PASS vì không vào được, NHƯNG phải ghi
    // rõ lỗi gì — không được ghi chung chung "bị chặn".
    // `settleMs`: app etest là SPA (React) — HTML shell trả HTTP 200 rồi UI mới render bằng JS.
    // Chờ quá ngắn -> không thấy UI -> kết luận "bị chặn" SAI, biến FAIL thành PASS oan. Đã xác
    // nhận 2026-08-17: fetch thuần vào mncaolocph1-etest/admin/{questions,exams} trả 200 với
    // body KHÔNG chứa UI nào. Vì vậy etest dùng 1500ms, không dùng mặc định 800ms.
    async function probeMustBeBlocked(url, probe, settleMs) {
      try {
        const resp = await page.goto(url, { timeout: T, waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(settleMs || 800);
        const r = await page.evaluate(probe);
        const httpStatus = resp ? resp.status() : null;
        const finalUrl = page.url();
        const out = { url, httpStatus, finalUrl, accessible: r.accessible, signals: r.signals };
        if (r.accessible) return { ...out, blockExpected: false, blockKind: null };
        if (httpStatus === 403 || httpStatus === 404) {
          return { ...out, blockExpected: true, blockKind: 'http_' + httpStatus };
        }
        const toLogin = finalUrl.indexOf('auth.qchub.vn') !== -1 || !!(r.signals && r.signals.redirectedToLogin);
        let blockKind = 'unknown';
        if (toLogin) blockKind = 'redirect_login';
        else if (httpStatus === null) blockKind = 'unknown';
        else if (httpStatus >= 400) blockKind = 'http_' + httpStatus;
        else blockKind = 'http_' + httpStatus + '_khong_thay_ui';
        return { ...out, blockExpected: false, blockKind,
          message: `chặn KHÔNG phải 403/404 — kiểu: ${blockKind}, HTTP ${httpStatus}, URL cuối: ${finalUrl}` };
      } catch (e) {
        // timeout / lỗi mạng = coi như bị chặn, nhưng ghi rõ lý do để không "PASS mù".
        return { url, httpStatus: null, finalUrl: null, accessible: false, blockExpected: false,
          blockKind: 'timeout_hoac_loi_mang', message: 'chặn KHÔNG phải 403/404 — goto timeout/lỗi mạng: ' + e.message };
      }
    }
    // Gom mọi probe bị chặn theo kiểu KHÁC 403/404 thành 1 dòng ⚠ cho message của step.
    function unexpectedBlockNote(probes) {
      const odd = probes.filter(p => !p.accessible && p.blockExpected === false);
      return odd.length ? '⚠ cách chặn cần review: ' + odd.map(p => `${p.url} → ${p.blockKind} (HTTP ${p.httpStatus})`).join('; ') : null;
    }

    // Vào được trang Thời khóa biểu admin = KHÔNG lỗi, KHÔNG bị đá login, VÀ có UI thật của trang.
    const TKB_PROBE = () => {
      const t = document.body.innerText;
      const signals = {
        errorText: /404|500|Internal Server|Page not found|không tìm thấy trang|Access Denied|không có quyền/i.test(t.slice(0, 1500)),
        redirectedToLogin: location.href.indexOf('auth.qchub.vn') !== -1 || !!document.querySelector('#AuthLoginPassword'),
        mentionsThoiKhoaBieu: /thời khóa biểu/i.test(t),
        hasScheduleUi: !!document.querySelector('.ant-table, table, form')
      };
      return { signals, accessible: !signals.errorText && !signals.redirectedToLogin && signals.mentionsThoiKhoaBieu && signals.hasScheduleUi };
    };

    // Vào được app etest = thấy UI thật. Trang "Không đăng nhập được" KHÔNG tính là vào được.
    const EDTECH_PROBE = () => {
      const t = document.body.innerText;
      const signals = {
        titleQuanLyDeThi: document.title.indexOf('Quản lý đề thi') !== -1,
        hasDanhSachDeThi: t.indexOf('Danh sách đề thi') !== -1,
        hasNganHangCauHoi: t.indexOf('Ngân hàng câu hỏi') !== -1,
        hasAntTable: !!document.querySelector('.ant-table'),
        hasSearchInput: !!document.querySelector("input.ant-input[placeholder='Tìm kiếm đề thi']"),
        hasTaoDeThiBtn: t.indexOf('Tạo đề thi') !== -1,
        loginError: t.indexOf('Không đăng nhập được') !== -1,
        // Phân biệt "chặn thật" với "SPA chưa render kịp": shell rỗng -> cần review, đừng vội PASS.
        emptyShell: t.trim().length < 40,
        redirectedToLogin: location.href.indexOf('auth.qchub.vn') !== -1 || !!document.querySelector('#AuthLoginPassword')
      };
      const accessible = !signals.loginError && !signals.redirectedToLogin
        && (signals.titleQuanLyDeThi || signals.hasDanhSachDeThi || signals.hasNganHangCauHoi
          || signals.hasAntTable || signals.hasSearchInput || signals.hasTaoDeThiBtn);
      return { signals, accessible };
    };

    // Đọc innerText CẢ sidebar 1 lần, dùng chung cho phần menu của Step 07 và 08. Không dùng
    // 'aside a[href]' vì nhóm cha ("Ngân hàng đề thi & câu hỏi", "Thời khóa biểu") có thể không
    // phải thẻ <a> -> selector anchor sẽ bỏ sót nhóm cha. Chỉ ĐỌC, không click (Hard Rule 7).
    let asideText = null;
    if (loginOk) {
      try {
        await page.goto(BASE + "/Admin", { timeout: T, waitUntil: "domcontentloaded" });
        await page.waitForTimeout(400);
        asideText = await page.$eval('aside', el => el.innerText).catch(() => null);
      } catch (e) { asideText = null; }
    }
    const norm = s => String(s).toLowerCase().replace(/\s+/g, ' ').trim();
    function menuNegCheck(forbidden) {
      if (!loginOk) return { status: 'SKIPPED', forbiddenMenuItemsFound: [], reason: 'Step 01 login FAIL' };
      if (asideText === null) return { status: 'FAIL', forbiddenMenuItemsFound: [], message: 'không đọc được sidebar aside' };
      const hay = norm(asideText);
      const found = forbidden.filter(f => hay.includes(f));
      return { status: found.length ? 'FAIL' : 'PASS', forbiddenMenuItemsFound: found };
    }

    // ---- Step 07 — Thời khóa biểu: không có trên menu + link admin không truy cập được ----
    const tkbMenu = menuNegCheck(['thời khóa biểu']);
    const tkbLink = await probeMustBeBlocked(BASE.replace(/\/$/, '') + '/Admin/EducationTrainingPortal/Schedule', TKB_PROBE);
    result.steps['07_theme_specific_check'] = {
      name: 'Check phủ định Thời khóa biểu (menu + link admin)',
      status: (tkbMenu.status === 'FAIL' || tkbLink.accessible) ? 'FAIL' : 'PASS',
      menuCheck: tkbMenu,
      linkCheck: { status: tkbLink.accessible ? 'FAIL' : 'PASS', ...tkbLink },
      message: [
        tkbMenu.status === 'FAIL' && tkbMenu.forbiddenMenuItemsFound.length ? `menu admin còn "Thời khóa biểu" (khớp: ${tkbMenu.forbiddenMenuItemsFound.join(', ')})` : null,
        tkbMenu.message || null,
        tkbLink.accessible ? `link admin Thời khóa biểu VÀO ĐƯỢC (${tkbLink.url}, HTTP ${tkbLink.httpStatus})` : null,
        unexpectedBlockNote([tkbLink])
      ].filter(Boolean).join(' | ') || `menu không có "Thời khóa biểu"; link admin bị chặn đúng (HTTP ${tkbLink.httpStatus})`
    };

    // ---- Step 08 — Ngân hàng đề thi & câu hỏi (edtech): không có trên menu + link không vào được
    // Giữ id '08_etest_exams' để các file result cũ trong results/mn vẫn map đúng tên step.
    const edtechMenu = menuNegCheck(['ngân hàng đề thi & câu hỏi', 'ngân hàng đề thi', 'ngân hàng câu hỏi']);
    const etestHost = (() => {
      const hn = BASE.replace(/^https?:\/\//, '').replace(/\/$/, '');
      const dotIdx = hn.indexOf('.');
      return dotIdx === -1 ? null : hn.slice(0, dotIdx) + '-etest' + hn.slice(dotIdx);
    })();
    // 4 URL phải bị chặn: 2 launcher phía PORTAL (redirect sang etest) + 2 route thật trên app
    // etest. Launcher lấy từ selectors.etp-mamnon.json (variableExtraGroupsSeen — đã dò trên
    // mn1010): ẩn menu là chưa đủ, gõ thẳng URL launcher vẫn vào được thì vẫn là FAIL.
    const edtechUrls = [
      BASE.replace(/\/$/, '') + '/Admin/ThirdParty/Launch/ngan-hang-de-thi',
      BASE.replace(/\/$/, '') + '/Admin/ThirdParty/Launch/ngan-hang-cau-hoi'
    ];
    if (etestHost) edtechUrls.push(`https://${etestHost}/admin/questions`, `https://${etestHost}/admin/exams`);
    const etestProbes = [];
    for (const u of edtechUrls) etestProbes.push(await probeMustBeBlocked(u, EDTECH_PROBE, 1500));
    const etestAccessible = etestProbes.some(p => p.accessible);
    result.steps['08_etest_exams'] = {
      name: 'Check phủ định edtech (menu + link etest)',
      status: (edtechMenu.status === 'FAIL' || etestAccessible) ? 'FAIL' : 'PASS',
      menuCheck: edtechMenu,
      linkCheck: { status: etestAccessible ? 'FAIL' : 'PASS', etestAccessible, probes: etestProbes },
      message: [
        edtechMenu.status === 'FAIL' && edtechMenu.forbiddenMenuItemsFound.length ? `menu admin còn nhóm edtech (khớp: ${edtechMenu.forbiddenMenuItemsFound.join(', ')})` : null,
        edtechMenu.message || null,
        etestAccessible ? `link etest VÀO ĐƯỢC: ${etestProbes.filter(p => p.accessible).map(p => `${p.url} (HTTP ${p.httpStatus})`).join(', ')}` : null,
        unexpectedBlockNote(etestProbes)
      ].filter(Boolean).join(' | ') || `menu không có nhóm edtech; cả ${etestProbes.length} route etest đều bị chặn đúng (${etestProbes.map(p => 'HTTP ' + p.httpStatus).join(', ')})`
    };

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

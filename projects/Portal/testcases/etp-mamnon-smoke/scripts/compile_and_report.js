// Gộp kết quả Step 03/04/05 (crawl_public.js, fetch thuần) + Step 01/01b/02/06/08 (dán
// mamnon_admin_batch.js vào browser_run_code_unsafe) thành các file JSON kết quả đúng schema
// (CHỈ ghi file cho tenant FAIL, theo Hard Rule của PROMPT-etp-mamnon-smoke.md), rồi sinh lại
// BATCH-REPORT-<timestamp>.md đúng format mục "BATCH REPORT" trong prompt.
//
// Step 07 (check phủ định Thời khóa biểu) từ 2026-08-17 do mamnon_admin_batch.js tính, vì rule mới
// đòi THỬ TRUY CẬP link admin `/Admin/EducationTrainingPortal/Schedule` chứ không chỉ đọc menu —
// việc đó cần browser. File này chỉ gate theo capHoc (rule phủ định chỉ áp dụng MN) và fallback về
// cách tính cũ từ adminMenuItems khi thiếu kết quả step 07.
//
// Đây là script kiểu "sửa CONFIG rồi chạy", không phải CLI tổng quát — mỗi đợt batch thường gộp
// nhiều lần gọi browser_run_code_unsafe (vài tenant/lần) + nhiều lần chạy crawl_public.js, nên
// input thực tế là NHIỀU file rải rác. Sửa CONFIG bên dưới cho đúng batch đang chạy rồi
// `node compile_and_report.js`.

const fs = require('fs');
const path = require('path');
// `E-02` — dấu vân tay môi trường dùng chung, đặt ở `shared/` chứ không copy (`D-03`).
//
// KHÔNG áp `E-01b` ở đây: script này chỉ TỔNG HỢP file JSON do `mamnon_admin_batch.js` sinh ra,
// nó không đọc gì từ sản phẩm. Assertion vệ sinh phải đặt ở chỗ dữ liệu được ĐỌC VỀ, không đặt ở
// chỗ dữ liệu được gộp lại — đặt sai chỗ thì nó kiểm được đúng cái mình vừa tự viết ra.
const { dauVanTay, khoiMarkdown } = require('../../../../../shared/measurement-integrity/dau-van-tay');

// ====================== CONFIG — sửa mỗi lần chạy batch mới ======================
const RESULT_DIR = path.join(__dirname, '..', '..', '..', 'reports', 'mn');
// TENANTS: copy nguyên các dòng "url | CAP_HOC" đang dùng trong BASE_URLS của PROMPT.
const TENANTS = [
  // { url: 'https://mnyenlo.langson.edu.vn/', capHoc: 'MN' },
];
const BATCH_STARTED_AT = new Date().toISOString(); // sửa 1 lần khi bắt đầu batch, giữ nguyên qua các lần compile lại giữa batch
const SKIP_HOSTS = []; // host không có site riêng (đã sáp nhập/placeholder) -> ghi vào mục SKIPPED
const RAW_CRAWL_FILES = [
  // đường dẫn tuyệt đối tới output của crawl_public.js, vd 'C:/.../scratchpad/crawl_results_1.json'
];
const RAW_ADMIN_FILES = [
  // đường dẫn tuyệt đối tới output JSON của mamnon_admin_batch.js (browser_run_code_unsafe),
  // dạng { [baseUrl]: { steps: {...} } } — baseUrl phải khớp y hệt chuỗi dùng trong __BASES__.
];
const THEME_MAP = { MN: 'mamnon' }; // capHoc -> chuỗi con cần thấy trong detectedTheme (bodyClass)
// ĐÃ GỠ `MN_FORBIDDEN_MENU` (merge 2026-08-18). Nó là danh sách so khớp NGUYÊN CHUỖI, dùng kiểu
// `adminMenuItems.includes('Tạo thời khóa biểu')` — mà menu thật là nhóm cha "Thời khóa biểu" +
// 9 mục con, không có mục nào tên "Tạo thời khóa biểu", nên phép so đó luôn PASS oan. Rule hiện
// hành so khớp CHỨA và còn thử truy cập link (xem step07 bên dưới + mamnon_admin_batch.js).
// Giữ lại hằng số chết ở đây chỉ tổ mời người sau dùng lại đúng cái bẫy vừa gỡ.
// ===================================================================================

function tsSlug(d) {
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
}
function hostOf(u) { try { return new URL(u).host; } catch (e) { return u; } }

const stepNames = {
  '01_login': 'Login SSO',
  '01b_admin_menu': 'Admin menu (đối chiếu baseline quantri)',
  '02_admin_tintuc_create': 'Admin TinTuc Create',
  '03_crawl_public_menu': 'Crawl menu công khai',
  '04_footer': 'Chân trang',
  '05_theme_check': 'Xác định theme',
  '06_crawl_admin_menu': 'Crawl menu Admin',
  '07_theme_specific_check': 'Check phủ định Thời khóa biểu (menu + link admin)',
  '08_etest_exams': 'Check phủ định edtech (menu + link etest)'
};

function loadMerged(files) {
  const map = new Map();
  for (const f of files) {
    const data = JSON.parse(fs.readFileSync(f, 'utf8'));
    for (const key in data) map.set(key, data[key]); // file sau đè file trước nếu trùng key
  }
  return map;
}

function main() {
  if (!fs.existsSync(RESULT_DIR)) fs.mkdirSync(RESULT_DIR, { recursive: true });
  const adminByBase = loadMerged(RAW_ADMIN_FILES); // key = baseUrl y hệt __BASES__
  const crawlByHost = loadMerged(RAW_CRAWL_FILES); // key = host (crawl_public.js dùng host)

  const now = new Date();
  const summary = { total: 0, done: 0, passAll: 0, fail: 0, skipped: 0, failList: [], passList: [], skippedList: [] };

  // E-01b — gom canh bao loi DUNG CU (khong phai loi san pham). Xem giai thich trong vong lap.
  const canhBaoDungCu = [];

  for (const t of TENANTS) {
    const baseUrl = t.url.endsWith('/') ? t.url : t.url + '/';
    const host = hostOf(baseUrl);
    summary.total++;

    if (SKIP_HOSTS.includes(host)) {
      summary.skipped++;
      summary.skippedList.push(host);
      continue;
    }

    const admin = adminByBase.get(baseUrl) || adminByBase.get(t.url);
    const crawl = crawlByHost.get(host);
    if (!admin && !crawl) { console.log('MISSING (chưa có kết quả nào):', host); continue; }
    summary.done++;

    const adminSteps = (admin && admin.steps) || {};
    const failedSteps = [];
    for (const key of ['01_login', '01b_admin_menu', '02_admin_tintuc_create', '06_crawl_admin_menu']) {
      if (adminSteps[key] && adminSteps[key].status === 'FAIL') failedSteps.push(key);
    }

    const s03 = (crawl && crawl.step03_crawl_public_menu) || {};
    const s03Fail = (s03.checked || []).some(c => c.status === 'FAIL') || (s03.externalInvalid || []).length > 0;
    if (s03Fail) failedSteps.push('03_crawl_public_menu');

    const s04 = (crawl && crawl.step04_footer) || {};
    const s04Fail = (s04.checked || []).some(c => c.status === 'FAIL');
    if (s04Fail) failedSteps.push('04_footer');

    const detectedTheme = (crawl && crawl.detectedTheme) || null;
    const themeSubstr = THEME_MAP[t.capHoc];
    const themeMatch = themeSubstr ? (detectedTheme ? detectedTheme.includes(themeSubstr) : false) : null;
    if (themeMatch === false) failedSteps.push('05_theme_check');

    const adminMenuItems = (adminSteps['06_crawl_admin_menu'] && adminSteps['06_crawl_admin_menu'].adminMenuItems) || [];

    /**
     * `E-01b` — bản dành riêng cho hình dạng dữ liệu Portal.
     *
     * Ba phép kiểm chung (trùng liền kề · chuỗi mẫu · ngắn bất thường) không áp được ở đây: các
     * tenant CÙNG THEME có menu giống hệt nhau một cách hoàn toàn hợp lệ, nên "trùng liền kề" sẽ
     * báo động giả trên gần như toàn bộ batch.
     *
     * Nhưng có một dấu hiệu lỗi dụng cụ đặc thù và rất đáng bắt: **đăng nhập PASS mà crawl menu
     * đọc về 0 mục**. Đó không phải "tenant này không có menu" — đăng nhập được thì phải có menu.
     * Nó nghĩa là bước crawl đọc trượt (trang chưa dựng xong, selector đổi, đọc nhầm frame). Nếu
     * để lọt, mọi rule phủ định của Step 07/08 sẽ **PASS oan hàng loạt**: không đọc được mục cấm
     * nào thì đương nhiên "không thấy mục cấm nào".
     */
    const loginOk = adminSteps['01_login'] && adminSteps['01_login'].status === 'PASS';
    if (loginOk && adminSteps['06_crawl_admin_menu'] && adminMenuItems.length === 0) {
      canhBaoDungCu.push({ host, chiTiet: 'login PASS nhưng crawl menu admin đọc về 0 mục' });
    }
    // Step 07 (theme MN KHÔNG có "Thời khóa biểu": không trên menu + link admin không truy cập
    // được) giờ do mamnon_admin_batch.js tính, vì phần link cần browser. Ưu tiên dùng kết quả đó.
    // Fallback (chỉ khi thiếu): so khớp CHỨA "thời khóa biểu" trên adminMenuItems của step 06 —
    // KHÔNG dùng includes('Tạo thời khóa biểu') như bản cũ, vì menu thật là nhóm cha
    // "Thời khóa biểu" + 9 mục con, không có mục nào tên "Tạo thời khóa biểu" -> luôn PASS oan.
    let step07 = adminSteps['07_theme_specific_check'] || null;
    if (t.capHoc !== 'MN') {
      // Theme khác MN VẪN PHẢI có 2 module này -> rule phủ định không áp dụng, dùng etp-smoke.
      step07 = { status: 'SKIPPED', message: 'rule phủ định chỉ áp dụng theme MN' };
    } else if (!step07) {
      const norm = s => String(s).toLowerCase().replace(/\s+/g, ' ').trim();
      const found = adminMenuItems.filter(x => norm(x).includes('thời khóa biểu'));
      step07 = adminMenuItems.length
        ? { status: found.length ? 'FAIL' : 'PASS', menuCheck: { forbiddenMenuItemsFound: found }, message: (found.length ? `menu admin còn "Thời khóa biểu": ${found.join(', ')}` : 'menu không có "Thời khóa biểu"') + ' — CHƯA check link admin (thiếu kết quả step 07 từ mamnon_admin_batch.js)' }
        : { status: 'SKIPPED', message: 'không có adminMenuItems để đối chiếu' };
    }
    if (step07.status === 'FAIL') failedSteps.push('07_theme_specific_check');

    const overallStatus = failedSteps.length > 0 ? 'FAIL' : 'PASS';
    if (overallStatus === 'PASS') { summary.passAll++; summary.passList.push(host); }
    else { summary.fail++; summary.failList.push({ host, failedSteps }); }

    const etestUrl = (() => {
      const hn = baseUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');
      const dotIdx = hn.indexOf('.');
      return dotIdx === -1 ? null : `https://${hn.slice(0, dotIdx)}-etest${hn.slice(dotIdx)}/admin/exams`;
    })();

    const output = {
      baseUrl, etestUrl, username: 'quantri',
      expectedTheme: t.capHoc, detectedTheme, themeMatch,
      startedAt: BATCH_STARTED_AT, finishedAt: now.toISOString(), status: overallStatus, failedSteps,
      adminMenuItems,
      steps: {
        '01_login': adminSteps['01_login'],
        '01b_admin_menu': adminSteps['01b_admin_menu'],
        '02_admin_tintuc_create': adminSteps['02_admin_tintuc_create'],
        '03_crawl_public_menu': { status: s03Fail ? 'FAIL' : 'PASS', ...s03 },
        '04_footer': { status: s04Fail ? 'FAIL' : 'PASS', ...s04 },
        '05_theme_check': { status: themeMatch === false ? 'FAIL' : (themeMatch === true ? 'PASS' : 'SKIPPED'), detectedTheme, expectedTheme: t.capHoc, themeMatch },
        '06_crawl_admin_menu': adminSteps['06_crawl_admin_menu'],
        '07_theme_specific_check': step07,
        '08_etest_exams': adminSteps['08_etest_exams']
      }
    };

    if (overallStatus === 'FAIL') {
      const fname = `${host}-${tsSlug(now)}.json`;
      fs.writeFileSync(path.join(RESULT_DIR, fname), JSON.stringify(output, null, 2), 'utf8');
    }
  }

  console.log('SUMMARY:', JSON.stringify(summary, null, 2));

  // ---- Gộp với các file FAIL đã có sẵn trong RESULT_DIR (từ batch trước) để báo cáo cộng dồn ----
  const byHostDedup = new Map(); // host -> { data, fname }
  for (const fname of fs.readdirSync(RESULT_DIR).filter(f => f.endsWith('.json'))) {
    try {
      const data = JSON.parse(fs.readFileSync(path.join(RESULT_DIR, fname), 'utf8'));
      if (data.baseUrl) byHostDedup.set(hostOf(data.baseUrl), { data, fname });
    } catch (e) {}
  }
  const allFail = [...byHostDedup.entries()].sort((a, b) => a[0].localeCompare(b[0]));

  let md = `# Batch report — Smoke test ETP Mầm non\n\n`;

  // `E-04` — cảnh báo lỗi dụng cụ nằm TRÊN mọi con số, không nằm cuối file.
  if (canhBaoDungCu.length) {
    md += `> # ⚠ NGHI NGỜ LỖI DỤNG CỤ ĐO — ĐỌC TRƯỚC KHI TRÍCH SỐ\n>\n`;
    md += `> **${canhBaoDungCu.length} tenant** đăng nhập PASS nhưng crawl menu admin đọc về **0 mục**.\n`;
    md += `> Đăng nhập được thì phải có menu — 0 mục nghĩa là bước crawl đọc trượt, không phải tenant không có menu.\n>\n`;
    md += `> Hậu quả nếu bỏ qua: mọi rule **phủ định** của Step 07/08 sẽ **PASS oan** trên các tenant này —\n`;
    md += `> không đọc được mục cấm nào thì đương nhiên "không thấy mục cấm nào".\n>\n`;
    for (const c of canhBaoDungCu.slice(0, 25)) md += `> - \`${c.host}\` — ${c.chiTiet}\n`;
    if (canhBaoDungCu.length > 25) md += `> - … và ${canhBaoDungCu.length - 25} tenant nữa\n`;
    md += `\n`;
  }

  // `E-02` — dấu vân tay môi trường ở ĐẦU báo cáo, trước mọi con số.
  // Portal chạy đa tenant nên `urlThucTe` ghi phạm vi batch, không phải một host đơn lẻ.
  md += khoiMarkdown(dauVanTay({
    baseUrl: `${summary.total} tenant · nguồn targets: docs/tenants/*.xlsx`,
    ghiChu: 'Batch đa tenant — URL từng tenant nằm trong mục chi tiết bên dưới',
  }));
  md += `- Bắt đầu: ${BATCH_STARTED_AT}\n`;
  md += `- Cập nhật lần cuối: ${now.toISOString()}\n`;
  md += `- Tổng số tenant trong batch: ${summary.total}\n`;
  md += `- Đã chạy xong: ${summary.done}/${summary.total}\n`;
  md += `- PASS toàn bộ 8/8 step: ${summary.passAll}/${summary.done}\n`;
  md += `- FAIL (≥1 step lỗi): ${summary.fail}/${summary.done}\n\n`;
  md += `## Chi tiết tenant FAIL\n\n`;
  for (const [host, { data: f, fname }] of allFail) {
    md += `### ${host}\n`;
    for (const s of f.failedSteps || []) {
      const stepResult = (f.steps && f.steps[s]) || {};
      md += `- Step FAIL: \`${s}\` — ${stepNames[s] || s}\n`;
      md += `  - Actual: ${stepResult.message || JSON.stringify(stepResult).slice(0, 300)}\n`;
    }
    md += `- Result file: \`results/mn/${fname}\`\n\n`;
  }
  md += `## Tenant PASS toàn bộ (chỉ liệt kê gọn, không chi tiết)\n\n`;
  md += `${summary.passList.join(', ') || '(chưa có)'}\n\n`;
  md += `## Tenant SKIPPED (không có site riêng / đã sáp nhập)\n\n`;
  md += `${summary.skippedList.join(', ') || '(không có)'}\n`;

  const outPath = path.join(RESULT_DIR, `BATCH-REPORT-${tsSlug(now)}.md`);
  fs.writeFileSync(outPath, md, 'utf8');
  console.log('Written:', outPath);
}
main();

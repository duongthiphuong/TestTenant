// Gộp kết quả step 01 (crawl_step01.js) + step 02-07 (dán smoke_batch.js vào browser_run_code_unsafe)
// thành các file JSON kết quả đúng schema (CHỈ ghi file cho tenant FAIL, theo Hard Rule của
// PROMPT-etp-smoke.md), rồi generate lại 1 file BATCH-REPORT-<timestamp>.md tổng hợp.
//
// Đây là script kiểu "sửa CONFIG rồi chạy", không phải CLI tổng quát — vì mỗi đợt batch thường gộp
// nhiều lần gọi browser_run_code_unsafe (mỗi lần vài tenant) + nhiều lần chạy crawl_step01.js, nên
// input thực tế là NHIỀU file rải rác. Sửa các mảng RAW_STEP0207_FILES / RAW_STEP01_FILES bên dưới
// cho đúng batch đang chạy rồi `node compile_and_report.js`.
//
// Input format:
//   - RAW_STEP0207_FILES: mỗi file là JSON object trả về từ browser_run_code_unsafe khi chạy
//     smoke_batch.js, dạng { [baseUrl]: { steps: {...} } } — TỰ thêm field "stt" vào từng entry
//     trước khi lưu file (map qua tenants.json theo URL) để script này khớp đúng tenant.
//   - RAW_STEP01_FILES: mỗi file là JSON object trả về từ crawl_step01.js, dạng { [stt]: {...} }.
//   - TENANTS_JSON: output của read_tenant_xlsx.js chạy trên Tenant_th.xlsx / Tenant_thcs.xlsx.

const fs = require('fs');
const path = require('path');

// ====================== CONFIG — sửa mỗi lần chạy batch mới ======================
const RESULT_DIR = path.join(__dirname, '..', '..', '..', 'reports', 'th'); // vd. results/th | results/thcs
// TENANTS_JSON: chạy trước `node read_tenant_xlsx.js ../../../docs/tenants/Tenant_th.xlsx tenant_th_full.json`
// (file .json sinh ra không commit vào git, xem scripts/.gitignore)
const TENANTS_JSON = path.join(__dirname, 'tenant_th_full.json');
const RAW_STEP0207_FILES = [
  // đường dẫn tuyệt đối tới các file JSON output thô của smoke_batch.js, vd:
  // 'C:/.../scratchpad/th_results_52_56.json',
];
const RAW_STEP01_FILES = [
  // 'C:/.../scratchpad/step01_results_52_76.json',
];
const EXPECTED_THEME = 'TH'; // 'TH' | 'THCS' | ...
const THEME_BODY_CLASS_SUBSTR = 'tieuhoc-body'; // chuỗi con cần thấy trong bodyClass nếu đúng theme (thcs-body cho THCS...)
const STT_FROM = 52;
const STT_TO = 154;
const SKIP_STT = []; // STT không có site riêng (đã sáp nhập / placeholder) -> ghi vào SKIPPED, vd [72]
// ===================================================================================

function tsSlug(d) {
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
}
function hostOf(u) { try { return new URL(u).host; } catch (e) { return u; } }

const stepNames = {
  '01_crawl_public_menu': 'Crawl menu công khai',
  '02_login': 'Login SSO',
  '03_admin_menu': 'Admin menu + Ngân hàng câu hỏi',
  '04_admin_tintuc_create': 'Admin TinTuc Create',
  '05_user_menu_check': 'User menu check',
  '06_theme_check': 'Theme check',
  '07_etest_exams': 'Etest exams'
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
  const tenants = JSON.parse(fs.readFileSync(TENANTS_JSON, 'utf8'))
    .map(t => ({ stt: Number(t.STT), url: (t['Link Portal mới'] || '').trim() }));
  const tenantByStt = {};
  for (const t of tenants) tenantByStt[t.stt] = t;

  const step0207ByBase = loadMerged(RAW_STEP0207_FILES);
  const step0207ByStt = new Map();
  for (const [, entry] of step0207ByBase) if (entry && entry.stt != null) step0207ByStt.set(entry.stt, entry);
  const step01ByStt = {};
  for (const [stt, entry] of loadMerged(RAW_STEP01_FILES)) step01ByStt[Number(stt)] = entry;

  const now = new Date();
  const summary = { total: 0, pass: 0, fail: 0, skipped: 0, failList: [], skippedList: [] };

  for (let stt = STT_FROM; stt <= STT_TO; stt++) {
    if (SKIP_STT.includes(stt)) {
      summary.total++; summary.skipped++;
      summary.skippedList.push({ stt, reason: 'Không có site riêng (xem cấu hình SKIP_STT).' });
      continue;
    }
    const r = step0207ByStt.get(stt);
    if (!r) { console.log('MISSING STT (không có kết quả step 02-07):', stt); continue; }
    const tenantInfo = tenantByStt[stt] || {};
    let baseUrl = tenantInfo.url || r.baseUrl || '';
    if (baseUrl && !baseUrl.endsWith('/')) baseUrl += '/';
    const host = hostOf(baseUrl);
    const s01 = step01ByStt[stt] || {};

    const detectedTheme = s01.bodyClass || null;
    const themeMatch = detectedTheme ? detectedTheme.includes(THEME_BODY_CLASS_SUBSTR) : null;

    const steps = r.steps || {};
    const failedSteps = [];
    for (const key of ['02_login', '03_admin_menu', '04_admin_tintuc_create', '05_user_menu_check', '07_etest_exams']) {
      if (steps[key] && steps[key].status === 'FAIL') failedSteps.push(key);
    }
    if (themeMatch === false) failedSteps.push('06_theme_check');
    const step01Fail = (s01.failCount && s01.failCount > 0) || !!s01.siteError;
    if (step01Fail) failedSteps.push('01_crawl_public_menu');

    const overallStatus = failedSteps.length > 0 ? 'FAIL' : 'PASS';
    summary.total++;
    if (overallStatus === 'PASS') summary.pass++;
    else { summary.fail++; summary.failList.push({ stt, host, failedSteps }); }

    const etestUrl = (() => {
      const hn = baseUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');
      const dotIdx = hn.indexOf('.');
      return dotIdx === -1 ? null : `https://${hn.slice(0, dotIdx)}-etest${hn.slice(dotIdx)}/admin/exams`;
    })();

    const output = {
      stt, baseUrl, etestUrl, username: 'quantri',
      expectedTheme: EXPECTED_THEME, detectedTheme, themeMatch,
      finishedAt: now.toISOString(), status: overallStatus, failedSteps,
      steps: {
        '01_crawl_public_menu': {
          status: step01Fail ? 'FAIL' : 'PASS',
          totalInternal: s01.totalInternal || null, failCount: s01.failCount || 0,
          checkedLinksFail: s01.checkedLinksFail || [], externalInvalid: s01.externalInvalid || [],
          widgetSkippedCount: s01.widgetSkippedCount || 0, siteError: s01.siteError || null
        },
        '02_login': steps['02_login'], '03_admin_menu': steps['03_admin_menu'],
        '04_admin_tintuc_create': steps['04_admin_tintuc_create'], '05_user_menu_check': steps['05_user_menu_check'],
        '06_theme_check': { status: themeMatch === false ? 'FAIL' : (themeMatch === true ? 'PASS' : 'SKIPPED'), detectedTheme, expectedTheme: EXPECTED_THEME, themeMatch },
        '07_etest_exams': steps['07_etest_exams']
      }
    };
    if (r.note) output.note = r.note;

    if (overallStatus === 'FAIL') {
      const fname = `${stt}-${host}-${tsSlug(now)}.json`;
      fs.writeFileSync(path.join(RESULT_DIR, fname), JSON.stringify(output, null, 2), 'utf8');
    }
  }

  console.log('SUMMARY:', JSON.stringify(summary, null, 2));

  // ---- Gộp với các file FAIL đã có sẵn trong RESULT_DIR (từ batch trước) để báo cáo cộng dồn ----
  const existingFails = fs.readdirSync(RESULT_DIR)
    .filter(f => f.endsWith('.json'))
    .map(f => { try { return JSON.parse(fs.readFileSync(path.join(RESULT_DIR, f), 'utf8')); } catch (e) { return null; } })
    .filter(Boolean);
  const bySttDedup = new Map();
  for (const e of existingFails) if (e.stt != null) bySttDedup.set(e.stt, e);
  const allFail = [...bySttDedup.values()].sort((a, b) => a.stt - b.stt);

  let md = `# Batch report — Smoke test ETP (${EXPECTED_THEME} theme)\n\n`;
  md += `- Cập nhật lần cuối: ${now.toISOString()}\n`;
  md += `- FAIL (≥1 step lỗi) hiện có trong ${path.basename(RESULT_DIR)}: ${allFail.length}\n\n`;
  md += `## Chi tiết tenant FAIL\n\n`;
  for (const f of allFail) {
    md += `### ${f.stt} — ${hostOf(f.baseUrl)}\n`;
    for (const s of f.failedSteps || []) md += `- Step FAIL: \`${s}\` — ${stepNames[s] || s}\n`;
    md += `\n`;
  }
  const outPath = path.join(RESULT_DIR, `BATCH-REPORT-${tsSlug(now)}.md`);
  fs.writeFileSync(outPath, md, 'utf8');
  console.log('Written:', outPath);
}

main();

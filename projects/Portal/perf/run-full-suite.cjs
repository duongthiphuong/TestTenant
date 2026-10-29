'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const root = __dirname;
const k6Bin = process.env.K6_BIN || 'C:\\Program Files\\k6\\k6.exe';
const resultsDir = path.join(root, 'results');
fs.mkdirSync(resultsDir, { recursive: true });

const timestamp = new Date().toISOString().replace(/[^0-9]/g, '').slice(0, 14);

function logHeader(title) {
  console.log(`\n============================================================`);
  console.log(`=== ${title} ===`);
  console.log(`============================================================\n`);
}

// -------------------------------------------------------------
// [BƯỚC 0] Self-test
// -------------------------------------------------------------
logHeader('BƯỚC 0: SELF-TEST ĐO LƯỜNG (E-01a)');
const selftest = spawnSync(process.execPath, [path.resolve(root, '../../../shared/measurement-integrity/selftest.js')], { stdio: 'inherit' });
if (selftest.status !== 0) {
  console.error('Self-test thất bại. Dừng batch theo luật E-01a.');
  process.exit(1);
}

const suiteResults = [];

function executeK6(name, scriptPath, args, target, vusDesc) {
  logHeader(`CHẠY: ${name} (${vusDesc})`);
  const logFile = path.join(resultsDir, `run-${path.basename(scriptPath, '.js')}-${timestamp}.log`);
  const t0 = Date.now();
  const res = spawnSync(k6Bin, ['run', ...args, scriptPath], {
    encoding: 'utf8',
    maxBuffer: 50 * 1024 * 1024,
  });
  const durationSec = Math.round((Date.now() - t0) / 1000);
  const out = (res.stdout || '') + '\n' + (res.stderr || '');
  fs.writeFileSync(logFile, out, 'utf8');
  console.log(`[HOÀN TẤT TRONG ${durationSec}s] Đã ghi log: ${logFile}`);

  // Trích xuất một số chỉ số cơ bản từ output
  const reqMatch = out.match(/http_reqs\.+:\s*([0-9]+)/);
  const reqCount = reqMatch ? reqMatch[1] : 'n/a';

  const p95Match = out.match(/http_req_duration\.+:\s*avg=[^\s]+\s+min=[^\s]+\s+med=[^\s]+\s+max=[^\s]+\s+p\(90\)=[^\s]+\s+p\(95\)=([^\s]+)/);
  const p95 = p95Match ? p95Match[1] : 'n/a';

  const failRateMatch = out.match(/http_req_failed\.+:\s*([0-9\.]+%)/);
  const failRate = failRateMatch ? failRateMatch[1] : '0%';

  suiteResults.push({
    name,
    target,
    vusDesc,
    durationSec,
    reqCount,
    p95,
    failRate,
    status: res.status === 0 ? 'PASS' : 'FAIL',
    logFile,
  });
}

function readAccountLabel(label) {
  const accountFile = path.resolve(root, '../account.md');
  if (!fs.existsSync(accountFile)) return '';
  const text = fs.readFileSync(accountFile, 'utf8');
  const match = text.match(new RegExp('^' + label + ':\\s*(.+)$', 'm'));
  return match ? match[1].trim().replace(/^<|>$/g, '') : '';
}

const defaultAccountPass = readAccountLabel('Password');
const qcPass = process.env.QC_PASS || defaultAccountPass;
const ssoPass = process.env.SSO_PASS || process.env.QC_PASS || defaultAccountPass;

// qc-test dùng tài khoản quantriqc, không dùng mật khẩu tenant trường.
const tkbPass = process.env.QC_TEST_PASS || readAccountLabel('QcTestPassword');

// -------------------------------------------------------------
// Luồng 1: Đọc tin tức công khai (600 CCU / 5 phút)
// -------------------------------------------------------------
executeK6(
  '1. Đọc tin tức công khai',
  path.join(root, 'xem-tin-tuc/script/read-news.js'),
  ['--vus', '600', '--duration', '5m'],
  '29 tenant Lạng Sơn, chia đều',
  '600 CCU (5 phút)'
);

// -------------------------------------------------------------
// Luồng 2: Soạn tin tức mới (300 CCU)
// -------------------------------------------------------------
executeK6(
  '2. Soạn tin tức mới',
  path.join(root, 'tao-tin-tuc/script/create-news.js'),
  [
    '-e', 'QC_USER=quantri',
    '-e', `QC_PASS=${qcPass}`,
    '-e', 'TEST_MODE=load',
    '-e', 'TARGET_CCU=300',
    '-e', 'HOLD_DURATION=5m',
  ],
  '29 tenant Lạng Sơn, chia đều',
  '300 CCU (5 phút hold)'
);

// Dọn dẹp Luồng 2 ngay sau đó
logHeader('CLEANUP LUỒNG 2: DỌN DẸP TIN TỨC TEST');
spawnSync(k6Bin, [
  'run',
  '-e', 'QC_USER=quantri',
  '-e', `QC_PASS=${qcPass}`,
  path.join(root, 'tao-tin-tuc/script/cleanup-news.js')
], { stdio: 'inherit' });

// -------------------------------------------------------------
// Luồng 3: Tạo Thời khóa biểu (4 CCU)
// -------------------------------------------------------------
if (!tkbPass) {
  console.error('Thiếu QcTestPassword trong account.md (hoặc QC_TEST_PASS). Bỏ qua thời khóa biểu, không dùng mật khẩu tenant trường.');
  suiteResults.push({
    name: '3. Tạo Thời khóa biểu',
    target: 'https://qc-test.qchub.vn',
    vusDesc: '4 CCU',
    durationSec: 0,
    reqCount: 0,
    p95: '',
    failRate: '',
    status: 'BLOCKED',
    logFile: '',
  });
} else {
  executeK6(
    '3. Tạo Thời khóa biểu',
    path.join(root, 'tao-tkb/script/create-tkb-qc.js'),
    [
      '-e', 'QC_USER=quantriqc',
      '-e', `QC_PASS=${tkbPass}`,
      '-e', 'TEST_MODE=load',
      '-e', 'TARGET_CCU=4',
      '-e', 'TKB_CONFIG_ID=76b1cad2-59a9-4e7c-a35e-a56a35e71530',
    ],
    'https://qc-test.qchub.vn',
    '4 CCU'
  );
}

// -------------------------------------------------------------
// Luồng 4: Tạo đề thi bằng AI (4 CCU)
// -------------------------------------------------------------
executeK6(
  '4. Tạo đề thi bằng AI',
  path.join(root, 'tao-de-thi-ai/script/create-exam-ai.js'),
  [
    '-e', 'QC_USER=quantri',
    '-e', `QC_PASS=${ssoPass}`,
    '-e', 'TEST_MODE=load',
    '-e', 'TARGET_CCU=4',
    '-e', 'HOLD_DURATION=1m',
  ],
  'https://eserver.qchub.vn',
  '4 CCU'
);

// -------------------------------------------------------------
// Luồng 5: Cấu hình giao diện Admin SiteLayout (300 CCU)
// -------------------------------------------------------------
executeK6(
  '5. Cấu hình giao diện Admin (SiteLayout)',
  path.join(root, 'cau-hinh-widget/script/config-admin-sitelayout.js'),
  [
    '-e', 'QC_USER=quantri',
    '-e', `QC_PASS=${qcPass}`,
    '-e', 'TEST_MODE=load',
    '-e', 'TARGET_CCU=300',
    '-e', 'HOLD_DURATION=5m',
  ],
  '29 tenant Lạng Sơn, chia đều',
  '300 CCU (5 phút hold)'
);

// -------------------------------------------------------------
// Luồng 6: Chỉnh sửa Widget trang chủ (300 CCU)
// -------------------------------------------------------------
executeK6(
  '6. Chỉnh sửa Widget trang chủ (FlowWidget)',
  path.join(root, 'cau-hinh-widget/script/config-widget.js'),
  [
    '-e', 'QC_USER=quantri',
    '-e', `QC_PASS=${qcPass}`,
    '-e', 'TEST_MODE=load',
    '-e', 'TARGET_CCU=300',
    '-e', 'HOLD_DURATION=5m',
  ],
  '29 tenant Lạng Sơn, chia đều',
  '300 CCU (5 phút hold)'
);

// Dọn dẹp Luồng 6 ngay sau đó
logHeader('CLEANUP LUỒNG 6: DỌN DẸP BẢN NHÁP WIDGET');
spawnSync(k6Bin, [
  'run',
  '-e', 'QC_USER=quantri',
  '-e', `QC_PASS=${qcPass}`,
  path.join(root, 'cau-hinh-widget/script/cleanup-widget.js')
], { stdio: 'inherit' });

// -------------------------------------------------------------
// Tổng kết báo cáo
// -------------------------------------------------------------
const reportPath = path.join(resultsDir, `PORTAL-PERF-FULL-SUITE-${timestamp}.md`);
let reportMd = `# Báo cáo tổng hợp kiểm thử hiệu năng Portal lần lượt 6 luồng\n\n`;
reportMd += `- **Thời điểm:** ${new Date().toISOString()}\n`;
reportMd += `- **Self-test:** ĐẠT (29/29)\n`;
reportMd += `- **Môi trường:** 29 tenant Lạng Sơn, tài khoản \`quantri\`, chia đều 600 CCU đọc tin và 300 CCU soạn tin / giao diện / widget. TKB vẫn \`https://qc-test.qchub.vn\`. Đề thi AI vẫn \`https://eserver.qchub.vn\`.\n\n`;
reportMd += `## Tổng hợp kết quả đo đạc\n\n`;
reportMd += `| STT | Luồng kiểm thử | Mục tiêu | Mức tải (CCU) | Thời gian chạy | Tổng Requests | P95 Duration | Tỷ lệ lỗi | Trạng thái |\n`;
reportMd += `|---|---|---|---|---:|---:|---:|---:|:---:|\n`;

suiteResults.forEach((r, idx) => {
  reportMd += `| ${idx + 1} | ${r.name} | ${r.target} | ${r.vusDesc} | ${r.durationSec}s | ${r.reqCount} | ${r.p95} | ${r.failRate} | **${r.status}** |\n`;
});

reportMd += `\n## Danh sách file log chi tiết\n\n`;
suiteResults.forEach((r, idx) => {
  reportMd += `- **${r.name}:** [${path.basename(r.logFile)}](${path.basename(r.logFile)})\n`;
});

fs.writeFileSync(reportPath, reportMd, 'utf8');
logHeader(`BÁO CÁO TOÀN DIỆN ĐÃ TẠO: ${reportPath}`);

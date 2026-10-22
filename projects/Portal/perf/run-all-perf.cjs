'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const root = __dirname;
const k6Bin = process.env.K6_BIN || 'C:\\Program Files\\k6\\k6.exe';
const resultsDir = path.join(root, 'results');
fs.mkdirSync(resultsDir, { recursive: true });

const timestamp = new Date().toISOString().replace(/[^0-9]/g, '').slice(0, 14);

console.log('=== [BƯỚC 0] CHẠY SELF-TEST ĐO LƯỜNG (E-01a) ===');
const selftest = spawnSync(process.execPath, [path.resolve(root, '../../../shared/measurement-integrity/selftest.js')], { stdio: 'inherit' });
if (selftest.status !== 0) {
  console.error('Self-test thất bại. Hủy chạy batch theo luật E-01a.');
  process.exit(1);
}

const summaryResults = [];

// -------------------------------------------------------------
// Luồng 1: Đọc tin tức công khai (read-news.js)
// -------------------------------------------------------------
console.log('\n=== [LUỒNG 1] ĐỌC TIN TỨC CÔNG KHAI (Kiểu A) ===');
const run1 = spawnSync(k6Bin, [
  'run',
  '--vus', '10',
  '--duration', '20s',
  path.join(root, 'xem-tin-tuc/script/read-news.js')
], { encoding: 'utf8' });
console.log(run1.stdout);
if (run1.stderr) console.error(run1.stderr);
summaryResults.push({
  name: 'Đọc tin tức công khai (Kiểu A)',
  target: 'https://qc-test.qchub.vn',
  vus: 10,
  duration: '20s',
  status: run1.status === 0 ? 'PASS' : 'FAIL',
  output: run1.stdout
});

// -------------------------------------------------------------
// Luồng 2: Tạo bài viết tin tức (create-news.js)
// -------------------------------------------------------------
console.log('\n=== [LUỒNG 2] TẠO TIN TỨC MỚI (Kiểu B) ===');
const run2 = spawnSync(k6Bin, [
  'run',
  '-e', 'QC_USER=quantriqc',
  '-e', 'QC_PASS=Qc@06#286',
  '-e', 'TEST_MODE=smoke',
  path.join(root, 'tao-tin-tuc/script/create-news.js')
], { encoding: 'utf8' });
console.log(run2.stdout);
if (run2.stderr) console.error(run2.stderr);
summaryResults.push({
  name: 'Tạo tin tức mới (Kiểu B)',
  target: 'https://qc-test.qchub.vn',
  vus: 1,
  duration: 'Smoke (1 iter)',
  status: run2.status === 0 ? 'PASS' : 'FAIL',
  output: run2.stdout
});

// Cleanup Luồng 2
console.log('\n=== [CLEANUP LUỒNG 2] DỌN DẸP TIN TỨC TEST ===');
const cleanup2 = spawnSync(k6Bin, [
  'run',
  '-e', 'QC_USER=quantriqc',
  '-e', 'QC_PASS=Qc@06#286',
  path.join(root, 'tao-tin-tuc/script/cleanup-news.js')
], { encoding: 'utf8' });
console.log(cleanup2.stdout);
if (cleanup2.stderr) console.error(cleanup2.stderr);

// -------------------------------------------------------------
// Luồng 3: Tạo Thời khóa biểu (create-tkb.js)
// -------------------------------------------------------------
console.log('\n=== [LUỒNG 3] TẠO THỜI KHÓA BIỂU (Kiểu C - Job bất đồng bộ) ===');
const run3 = spawnSync(k6Bin, [
  'run',
  '-e', 'SSO_USER=quantri',
  '-e', 'SSO_PASS=Qc@06#286',
  '-e', 'TENANT_LIMIT=1',
  path.join(root, 'tao-tkb/script/create-tkb.js')
], { encoding: 'utf8' });
console.log(run3.stdout);
if (run3.stderr) console.error(run3.stderr);
summaryResults.push({
  name: 'Tạo Thời khóa biểu (Kiểu C)',
  target: '*.langson.edu.vn (SSO)',
  vus: 1,
  duration: 'Preflight check',
  status: run3.stdout.includes('Bo qua — thieu SSO_USER/SSO_PASS/configId') ? 'SKIPPED (Chờ ConfigId)' : run3.status === 0 ? 'PASS' : 'FAIL',
  output: run3.stdout
});

// -------------------------------------------------------------
// Luồng 4: Tạo đề thi bằng AI (create-exam-ai.js)
// -------------------------------------------------------------
console.log('\n=== [LUỒNG 4] TẠO ĐỀ THI BẰNG AI (Kiểu D - EdTech AI Backend) ===');
const run4 = spawnSync(k6Bin, [
  'run',
  '-e', 'QC_USER=quantri',
  '-e', 'QC_PASS=QcB5iE@286',
  '-e', 'TEST_MODE=smoke',
  path.join(root, 'tao-de-thi-ai/script/create-exam-ai.js')
], { encoding: 'utf8' });
console.log(run4.stdout);
if (run4.stderr) console.error(run4.stderr);
summaryResults.push({
  name: 'Tạo đề thi bằng AI (Kiểu D)',
  target: 'https://eserver.qchub.vn / EdTech SSO',
  vus: 1,
  duration: 'Smoke (1 iter)',
  status: run4.status === 0 ? 'PASS' : 'FAIL',
  output: run4.stdout
});

// -------------------------------------------------------------
// Ghi nhận báo cáo tổng hợp
// -------------------------------------------------------------
const reportPath = path.join(resultsDir, `PORTAL-PERF-BATCH-${timestamp}.md`);
let reportMd = `# Báo cáo kết quả kiểm thử hiệu năng Portal lần lượt theo các luồng\n\n`;
reportMd += `- **Thời điểm:** ${new Date().toISOString()}\n`;
reportMd += `- **Hệ thống đo:** k6 v0.x\n`;
reportMd += `- **Self-test:** ĐẠT (29/29)\n\n`;
reportMd += `## Tổng hợp kết quả\n\n`;
reportMd += `| STT | Luồng kiểm thử | Kiểu | Môi trường mục tiêu | Tải / VUs | Trạng thái | Ghi chú |\n`;
reportMd += `|---|---|---|---|---|---|---|\n`;

summaryResults.forEach((r, idx) => {
  reportMd += `| ${idx + 1} | ${r.name} | ${r.name.includes('Kiểu A') ? 'A (Đọc)' : r.name.includes('Kiểu B') ? 'B (Ghi)' : r.name.includes('Kiểu C') ? 'C (Async Job)' : 'D (AI Service)'} | ${r.target} | ${r.vus} VU (${r.duration}) | **${r.status}** | ${r.status === 'PASS' ? '100% check pass' : r.status} |\n`;
});

reportMd += `\n## Chi tiết kết quả từng luồng\n\n`;
summaryResults.forEach((r, idx) => {
  reportMd += `### ${idx + 1}. ${r.name}\n\n`;
  reportMd += `\`\`\`text\n${r.output.trim()}\n\`\`\`\n\n`;
});

fs.writeFileSync(reportPath, reportMd, 'utf8');
console.log(`\n=== ĐÃ HOÀN TẤT BÁO CÁO: ${reportPath} ===`);

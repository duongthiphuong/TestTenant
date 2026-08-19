const fs = require('fs');
const path = require('path');

const SCRIPT = __dirname;
const RESULT = path.join(SCRIPT, '..', '..', '..', 'reports', 'mn');
const crawl = JSON.parse(fs.readFileSync(path.join(SCRIPT, 'crawl_results_mn17.json'), 'utf8'));
const meta = JSON.parse(fs.readFileSync(path.join(SCRIPT, 'crawl_results_mn17_meta.json'), 'utf8'));

const seen = new Set();
const tenants = [];
for (const r of meta) {
  const host = new URL(r.url).host;
  if (seen.has(host)) continue;
  seen.add(host);
  tenants.push({ url: r.url, capHoc: (r.capHoc || 'MN').trim() || 'MN', host });
}

const stepNames = {
  '03_crawl_public_menu': 'Crawl menu công khai',
  '04_footer': 'Chân trang',
  '05_theme_check': 'Xác định theme'
};

function tsSlug(d) {
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

const startedAt = '2026-08-17T07:49:32.676Z';
const now = new Date();
const failList = [];
const passCrawl = [];
const missing = [];

for (const t of tenants) {
  const c = crawl[t.host];
  if (!c) { missing.push(t.host); continue; }
  const s03 = c.step03_crawl_public_menu || {};
  const s04 = c.step04_footer || {};
  const s03Fail = (s03.checked || []).some(x => x.status === 'FAIL') || (s03.externalInvalid || []).length > 0;
  const s04Fail = (s04.checked || []).some(x => x.status === 'FAIL');
  const detected = c.detectedTheme || null;
  const themeMatch = detected ? String(detected).includes('mamnon') : false;
  const failedSteps = [];
  if (s03Fail) failedSteps.push('03_crawl_public_menu');
  if (s04Fail) failedSteps.push('04_footer');
  if (themeMatch === false) failedSteps.push('05_theme_check');
  const output = {
    baseUrl: t.url,
    username: 'quantri',
    expectedTheme: t.capHoc,
    detectedTheme: detected,
    themeMatch,
    startedAt,
    finishedAt: now.toISOString(),
    status: failedSteps.length ? 'FAIL' : 'CRAWL_PASS_ADMIN_BLOCKED',
    failedSteps,
    blockedSteps: ['01_login', '01b_admin_menu', '02_admin_tintuc_create', '06_crawl_admin_menu', '07_theme_specific_check', '08_etest_exams'],
    blockedCause: 'ACCOUNT',
    steps: {
      '03_crawl_public_menu': { status: s03Fail ? 'FAIL' : 'PASS', ...s03 },
      '04_footer': { status: s04Fail ? 'FAIL' : 'PASS', ...s04 },
      '05_theme_check': { status: themeMatch ? 'PASS' : 'FAIL', detectedTheme: detected, expectedTheme: t.capHoc, themeMatch }
    }
  };
  if (failedSteps.length) {
    const fname = `${t.host}-${tsSlug(now)}.json`;
    fs.writeFileSync(path.join(RESULT, fname), JSON.stringify(output, null, 2));
    failList.push({ host: t.host, failedSteps, output, fname });
  } else {
    passCrawl.push(t.host);
  }
}

const failStepCount = failList.reduce((a, f) => {
  for (const s of f.failedSteps) a[s] = (a[s] || 0) + 1;
  return a;
}, {});

let md = `# Batch report — Smoke test ETP Mầm non\n\n`;
md += `- Bắt đầu: ${startedAt}\n`;
md += `- Cập nhật lần cuối: ${now.toISOString()}\n`;
md += `- Tổng số tenant trong batch: ${tenants.length}\n`;
md += `- Nguồn: Portal/docs/tenants/mn17.xlsx (Cấp học = MN, ${tenants.length} host unique)\n`;
md += `- Đã chạy crawl (step 03/04/05): ${tenants.length - missing.length}/${tenants.length}\n`;
md += `- Crawl PASS (03+04+05): ${passCrawl.length}\n`;
md += `- Crawl FAIL (≥1 step 03/04/05 lỗi): ${failList.length}\n`;
md += `- PASS toàn bộ 8/8 step: 0/${tenants.length} (step login/admin/etest chưa chạy)\n`;
md += `- FAIL (≥1 step lỗi): ${failList.length}/${tenants.length}\n\n`;
md += `## Trạng thái Playwright (step 01, 01b, 02, 06, 07, 08)\n\n`;
md += `BLOCKED — thiếu biến môi trường \`ETP_ADMIN_PASSWORD\` trong shell; MCP Playwright cũng không có trong phiên này. Chưa đăng nhập được tài khoản \`quantri\` nên chưa chạy login / menu admin / form Tin tức / crawl admin / etest.\n\n`;
if (Object.keys(failStepCount).length) {
  md += `## Nhóm lỗi lặp lại (crawl)\n\n`;
  for (const [s, n] of Object.entries(failStepCount)) {
    md += `- \`${s}\`: ${n} tenant\n`;
  }
  md += `\n`;
}
md += `## Chi tiết tenant FAIL (crawl)\n\n`;
if (!failList.length) md += `(không có)\n\n`;
for (const f of failList) {
  md += `### ${f.host}\n`;
  for (const s of f.failedSteps) {
    const step = f.output.steps[s] || {};
    md += `- Step FAIL: \`${s}\` — ${stepNames[s] || s}\n`;
    md += `  - Actual: ${step.message || JSON.stringify(step).slice(0, 300)}\n`;
  }
  md += `- Result file: \`results/mn/${f.fname}\`\n\n`;
}
md += `## Tenant crawl PASS (03+04+05) — chưa chấm 8/8\n\n`;
md += `${passCrawl.join(', ') || '(không có)'}\n\n`;
md += `## Tenant SKIPPED (không có site riêng / đã sáp nhập)\n\n(không có)\n`;
if (missing.length) md += `\n## Thiếu kết quả crawl\n\n${missing.join(', ')}\n`;

fs.writeFileSync(path.join(RESULT, 'BATCH-REPORT-20260817-144932.md'), md, 'utf8');
console.log('crawlHosts=' + Object.keys(crawl).length);
console.log('tenants=' + tenants.length);
console.log('crawlPass=' + passCrawl.length);
console.log('crawlFail=' + failList.length);
console.log('missing=' + missing.length);
console.log('failSteps=' + JSON.stringify(failStepCount));

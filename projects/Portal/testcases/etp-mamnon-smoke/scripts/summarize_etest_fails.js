const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..', '..', 'reports');
const THEMES = [
  { id: 'mn', dir: 'mn', label: 'Mầm non (MN)', report: 'BATCH-REPORT-20260817-155643.md', xlsxHosts: 224 },
  { id: 'th', dir: 'th', label: 'Tiểu học (TH)', report: 'BATCH-REPORT-20260804-163249.md', xlsxHosts: 150 },
  { id: 'thcs', dir: 'thcs', label: 'THCS', report: 'BATCH-REPORT-20260731-164943.md', xlsxHosts: 122 },
  { id: 'thpt-ththcs', dir: 'thpt-ththcs', label: 'THPT & TH+THCS', report: 'BATCH-REPORT-20260803-183612.md', xlsxHosts: 110 },
  { id: 'so-gdtx-dtnt', dir: 'so-gdtx-dtnt', label: 'Sở / GDTX / DTNT', report: 'BATCH-REPORT-20260803-094332.md', xlsxHosts: 22 }
];

function hostOf(u) {
  try { return new URL(u).host; } catch (e) { return String(u || '').replace(/^https?:\/\//, '').replace(/\/$/, ''); }
}

function isEtestFail(data, themeId) {
  const reasons = [];
  const steps = data.steps || {};
  if (themeId === 'mn') {
    const s07 = steps['07_theme_specific_check'] || {};
    const msg = String(s07.message || '');
    if (s07.status === 'FAIL' && /Ngân hàng/.test(msg)) {
      reasons.push('07_theme_specific_check (menu etest trên MN)');
    }
    return reasons;
  }
  const failed = data.failedSteps || [];
  for (const s of failed) {
    if (/^07_etest|^08_etest|etest_exams/i.test(String(s))) reasons.push(String(s));
  }
  for (const [k, v] of Object.entries(steps)) {
    if (!v || typeof v !== 'object') continue;
    if (/etest_exams/i.test(k) && v.status === 'FAIL') {
      if (!reasons.includes(k)) reasons.push(k);
    }
    if (v.nganHangCauHoiAccess === 'FAIL' && !reasons.includes('nganHangCauHoiAccess')) {
      reasons.push('nganHangCauHoiAccess');
    }
  }
  return reasons;
}

function latestJsonByHost(dir) {
  const map = new Map();
  if (!fs.existsSync(dir)) return map;
  for (const fname of fs.readdirSync(dir).filter(f => f.endsWith('.json'))) {
    const fp = path.join(dir, fname);
    let data;
    try { data = JSON.parse(fs.readFileSync(fp, 'utf8')); } catch (e) { continue; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) continue;
    const host = hostOf(data.baseUrl || data.host || fname.replace(/^\d+-/, '').replace(/-\d{8}-\d{6}\.json$/, ''));
    if (!host || !host.includes('.')) continue;
    const mtime = fs.statSync(fp).mtimeMs;
    const prev = map.get(host);
    if (!prev || mtime > prev.mtime) map.set(host, { data, fname, mtime });
  }
  return map;
}

function parseReportTotals(mdPath) {
  if (!mdPath || !fs.existsSync(mdPath)) return null;
  const md = fs.readFileSync(mdPath, 'utf8');
  const tot = /Tổng số tenant trong batch:\s*(\d+)/.exec(md);
  const done = /Đã chạy xong:\s*(\d+)\s*\/\s*(\d+)/.exec(md);
  return {
    total: tot ? Number(tot[1]) : (done ? Number(done[2]) : null),
    done: done ? Number(done[1]) : null
  };
}

const out = [];
for (const t of THEMES) {
  const dir = path.join(ROOT, t.dir);
  const byHost = latestJsonByHost(dir);
  const etest = [];
  for (const [host, rec] of byHost) {
    const reasons = isEtestFail(rec.data, t.id);
    if (reasons.length) etest.push({ host, reasons, fname: rec.fname, failedSteps: rec.data.failedSteps || [] });
  }
  etest.sort((a, b) => a.host.localeCompare(b.host));
  const reportPath = t.report ? path.join(dir, t.report) : null;
  const totals = parseReportTotals(reportPath);
  out.push({
    theme: t.label,
    dir: t.dir,
    reportFile: t.report,
    jsonHosts: byHost.size,
    reportTotal: totals && totals.total,
    xlsxHosts: t.xlsxHosts,
    etestFail: etest.length,
    hosts: etest
  });
}

const summaryPath = path.join(ROOT, 'ETEST-FAIL-SUMMARY-20260817.md');
let md = `# Tổng hợp tenant lỗi eTest theo theme\n\n`;
md += `- Tổng tenant theme lấy từ unique host trong Tenant xlsx (không lấy batch nhỏ mới nhất).\n`;
md += `- MN hôm nay: 08 SKIPPED; chỉ đếm FAIL step 07 khi menu vẫn có «Ngân hàng câu hỏi/đề thi».\n`;
md += `- Theme khác: \`07_etest_exams\` FAIL và/hoặc click «Ngân hàng câu hỏi» FAIL.\n\n`;
md += `| Theme | Tổng tenant (xlsx) | Tenant lỗi eTest | Tỷ lệ |\n`;
md += `|---|---:|---:|---:|\n`;
for (const r of out) {
  const den = r.xlsxHosts || r.reportTotal || 0;
  const pct = den ? ((r.etestFail / den) * 100).toFixed(1) + '%' : '—';
  md += `| ${r.theme} | ${den} | ${r.etestFail} | ${r.etestFail}/${den} (${pct}) |\n`;
}
md += `\n`;
for (const r of out) {
  md += `## ${r.theme}\n\n`;
  md += `- Báo cáo: \`${r.reportFile || '(không)'}\`\n`;
  md += `- Lỗi eTest: **${r.etestFail}** tenant\n\n`;
  if (!r.hosts.length) { md += `(không có)\n\n`; continue; }
  for (const h of r.hosts) {
    md += `- \`${h.host}\` — ${h.reasons.join('; ')}\n`;
  }
  md += `\n`;
}
fs.writeFileSync(summaryPath, md, 'utf8');
console.log('written ' + summaryPath);
for (const r of out) {
  const den = r.reportTotal || r.jsonHosts || 0;
  console.log(r.dir + ' etestFail=' + r.etestFail + ' xlsx=' + r.xlsxHosts);
}

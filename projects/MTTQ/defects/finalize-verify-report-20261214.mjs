import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../results/verify-rft-trang-ly-20261214');
const p = path.join(OUT, 'VERIFY-REPORT.json');
const report = JSON.parse(fs.readFileSync(p, 'utf8'));
delete report.error;
if (!report.results.find((r) => r.ado === 9203)) {
  report.results.push({
    ado: 9203,
    caseId: 'INT04_0000035',
    verdict: 'BLOCKED',
    note: 'Chưa đo xong hoàn thành phối hợp 25% trong lượt này. Cần runner int-02 INT04_0000035 (Ban dân chủ MTTQ tỉnh, mức 25%).',
    shot: 'ADO-9203-ban-tinh.png',
  });
}
report.finished = new Date().toISOString();
const summary = report.results.reduce((a, r) => {
  a[r.verdict] = (a[r.verdict] || 0) + 1;
  return a;
}, {});
const lines = [
  '# Verify RFT — bugs assign Trang Ly',
  '',
  `- Query: ${report.query}`,
  '- UAT: https://ubmattran-caobang.ddns.net',
  `- Thời điểm: ${report.started} → ${report.finished}`,
  '',
  '| ADO | Case | Verdict | Ghi chú |',
  '|---|---|---|---|',
];
for (const r of report.results.sort((a, b) => a.ado - b.ado)) {
  lines.push(`| #${r.ado} | ${r.caseId || ''} | **${r.verdict}** | ${(r.note || '').replace(/\|/g, '/')} |`);
}
lines.push('', '## Tổng', '', '```json', JSON.stringify(summary, null, 2), '```');
fs.writeFileSync(p, JSON.stringify(report, null, 2));
fs.writeFileSync(path.join(OUT, 'VERIFY-REPORT.md'), lines.join('\n'));
console.log(summary);
for (const r of report.results.sort((a, b) => a.ado - b.ado)) {
  console.log(`#${r.ado} ${r.verdict} :: ${(r.note || '').slice(0, 120)}`);
}

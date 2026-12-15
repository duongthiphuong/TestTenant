import fs from 'fs';
import path from 'path';

const inv = JSON.parse(
  fs.readFileSync(
    path.join('projects/CongDuc/results/crawl-menus-uat-20261215/handoff-inventory.json'),
    'utf8'
  )
);
const outDir = 'C:/Users/qctec/Downloads/CongDuc-TC-handoff';
const lines = [];
lines.push('# Danh sách màn Admin — crawl UAT 2026-12-15');
lines.push('');
lines.push('Nguồn: `data/handoff-inventory.json` · Sheet Excel `DT-*` / `CTT-*`.');
lines.push('');
lines.push(`Tổng: **${inv.adminScreens}** màn · **${inv.adminCases}** case trên sheet màn (gồm smoke).`);
lines.push('');
lines.push('| # | Domain | Section | Màn | Path | Sheet Excel | Số case | Ghi chú |');
lines.push('|---:|---|---|---|---|---|---:|---|');
inv.inventory.forEach((x, i) => {
  const note = x.smokeOnly ? 'smoke seed' : x.caseCount ? 'có case' : 'thiếu';
  lines.push(
    `| ${i + 1} | ${x.domain} | ${x.section} | ${x.title} | \`${x.path}\` | ${x.sheet || '—'} | ${x.caseCount} | ${note} |`
  );
});
lines.push('');
lines.push('## Sheet xuyên suốt (không map 1-1 màn crawl Admin)');
lines.push('');
lines.push('| Sheet | Số case |');
lines.push('|---|---:|');
for (const k of inv.keepSheets) {
  lines.push(`| ${k.sheet} | ${k.caseCount} |`);
}
fs.writeFileSync(path.join(outDir, '02-DANH-SACH-MAN.md'), lines.join('\n'), 'utf8');
console.log('OK 02', inv.inventory.length);

/**
 * Chia case ELearning thành 2 lô tester, cân đều từng mức P0–P3.
 * Giữ cả sheet khi được; chỉ chuyển vài case lẻ nếu còn lệch priority.
 * Chạy: node projects/ELearning/testcases/chia-lo-2-tester/chia-lo.mjs --chia-lai
 * Chia lại có thể đổi chủ của nhiều sheet. Chỉ chạy khi QA yêu cầu.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, '../../../..');
const ExcelJS = createRequire(path.join(ROOT, 'package.json'))('exceljs');
const XLSX = path.join(HERE, '..', 'testcase_ELearning.xlsx');
const OUTDIR = HERE;
if (fs.existsSync(path.join(OUTDIR, 'chia-lo.json')) && !process.argv.includes('--chia-lai')) {
  console.error('Đã có bản chia cố định. Dùng lay-lo.mjs để lấy lô. Chỉ thêm --chia-lai khi QA yêu cầu chia lại.');
  process.exit(2);
}

const SKIP = new Set(['Tổng quan', 'Report', 'Mẫu chức năng', 'Bug tự phát hiện', 'Case bổ sung', 'Hướng dẫn']);
const PRI = ['P0', 'P1', 'P2', 'P3'];

function emptyCounts() {
  return { P0: 0, P1: 0, P2: 0, P3: 0, n: 0 };
}

function addCounts(dst, src) {
  for (const k of [...PRI, 'n']) dst[k] += src[k] || 0;
}

function subCounts(dst, src) {
  for (const k of [...PRI, 'n']) dst[k] -= src[k] || 0;
}

function cloneCounts(c) {
  return { P0: c.P0, P1: c.P1, P2: c.P2, P3: c.P3, n: c.n };
}

function imbalance(a, b) {
  return PRI.reduce((s, k) => s + Math.abs(a[k] - b[k]), 0) + Math.abs(a.n - b.n) * 0.01;
}

function sheetLine(s) {
  return `- **${s.sheet}** — ${s.counts.n} case (P0 ${s.counts.P0} · P1 ${s.counts.P1} · P2 ${s.counts.P2} · P3 ${s.counts.P3})`;
}

function countsOf(cases) {
  const c = emptyCounts();
  for (const x of cases) {
    c[x.priority] += 1;
    c.n += 1;
  }
  return c;
}

const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(XLSX);

const allSheets = [];
for (const ws of wb.worksheets) {
  if (SKIP.has(ws.name)) continue;
  const cases = [];
  ws.eachRow((r, i) => {
    if (i === 1) return;
    const id = String(r.getCell(1).value || '').trim();
    if (!/^[A-Z][A-Z0-9]*_[0-9]+$/.test(id)) return;
    const priority = String(r.getCell(4).value || '').trim();
    const name = String(r.getCell(3).value || '').trim();
    cases.push({ id, priority, name, sheet: ws.name });
  });
  if (cases.length) allSheets.push({ name: ws.name, cases, counts: countsOf(cases) });
}

allSheets.sort((a, b) =>
  b.counts.n - a.counts.n
  || b.counts.P0 - a.counts.P0
  || a.name.localeCompare(b.name, 'vi'));

const lots = {
  A: { tester: 'A', cases: [], counts: emptyCounts() },
  B: { tester: 'B', cases: [], counts: emptyCounts() },
};

function assignWhole(sheet, tester) {
  lots[tester].cases.push(...sheet.cases);
  addCounts(lots[tester].counts, sheet.counts);
}

const owner = new Map();
for (const s of allSheets) {
  const a2 = cloneCounts(lots.A.counts); addCounts(a2, s.counts);
  const scoreA = imbalance(a2, lots.B.counts);
  const b2 = cloneCounts(lots.B.counts); addCounts(b2, s.counts);
  const scoreB = imbalance(lots.A.counts, b2);
  const pick = scoreA < scoreB || (scoreA === scoreB && lots.A.counts.n <= lots.B.counts.n) ? 'A' : 'B';
  assignWhole(s, pick);
  owner.set(s.name, pick);
}

function moveSheet(sheet, from, to) {
  lots[from].cases = lots[from].cases.filter((c) => c.sheet !== sheet.name);
  subCounts(lots[from].counts, sheet.counts);
  lots[to].cases.push(...sheet.cases);
  addCounts(lots[to].counts, sheet.counts);
  owner.set(sheet.name, to);
}

let improved = true;
while (improved) {
  improved = false;
  for (const s of allSheets) {
    const from = owner.get(s.name);
    const to = from === 'A' ? 'B' : 'A';
    const nextFrom = cloneCounts(lots[from].counts); subCounts(nextFrom, s.counts);
    const nextTo = cloneCounts(lots[to].counts); addCounts(nextTo, s.counts);
    const before = imbalance(lots.A.counts, lots.B.counts);
    const after = from === 'A' ? imbalance(nextFrom, nextTo) : imbalance(nextTo, nextFrom);
    if (after + 1e-9 < before) {
      moveSheet(s, from, to);
      improved = true;
    }
  }
}

improved = true;
while (improved) {
  improved = false;
  const sheetsA = allSheets.filter((s) => owner.get(s.name) === 'A');
  const sheetsB = allSheets.filter((s) => owner.get(s.name) === 'B');
  const before = imbalance(lots.A.counts, lots.B.counts);
  outer: for (const sa of sheetsA) {
    for (const sb of sheetsB) {
      const nextA = cloneCounts(lots.A.counts); subCounts(nextA, sa.counts); addCounts(nextA, sb.counts);
      const nextB = cloneCounts(lots.B.counts); subCounts(nextB, sb.counts); addCounts(nextB, sa.counts);
      const after = imbalance(nextA, nextB);
      if (after + 1e-9 < before) {
        moveSheet(sa, 'A', 'B');
        moveSheet(sb, 'B', 'A');
        improved = true;
        break outer;
      }
    }
  }
}

console.log('sau gán cả sheet', JSON.stringify({
  A: lots.A.counts,
  B: lots.B.counts,
  delta: PRI.map((k) => Math.abs(lots.A.counts[k] - lots.B.counts[k])),
}));

function moveCase(c, from, to) {
  lots[from].cases = lots[from].cases.filter((x) => x.id !== c.id);
  lots[from].counts[c.priority] -= 1;
  lots[from].counts.n -= 1;
  lots[to].cases.push(c);
  lots[to].counts[c.priority] += 1;
  lots[to].counts.n += 1;
}

// Chỉ chuyển số case tối thiểu để mỗi priority lệch ≤ 1
for (const p of PRI) {
  while (Math.abs(lots.A.counts[p] - lots.B.counts[p]) > 1) {
    const from = lots.A.counts[p] > lots.B.counts[p] ? 'A' : 'B';
    const to = from === 'A' ? 'B' : 'A';
    const candidate = lots[from].cases
      .filter((c) => c.priority === p)
      .sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true }))[0];
    if (!candidate) break;
    moveCase(candidate, from, to);
  }
}

function sheetsOf(lot) {
  const map = new Map();
  for (const c of lot.cases) {
    if (!map.has(c.sheet)) map.set(c.sheet, []);
    map.get(c.sheet).push(c);
  }
  return [...map.entries()]
    .sort((a, b) => a[0].localeCompare(b[0], 'vi'))
    .map(([sheet, cases]) => ({ sheet, cases, counts: countsOf(cases) }));
}

function dumpLot(lot) {
  const sheets = sheetsOf(lot);
  return {
    tester: lot.tester,
    runIdPrefix: lot.tester,
    counts: lot.counts,
    sheets: sheets.map((s) => ({ sheet: s.sheet, counts: s.counts, ids: s.cases.map((c) => c.id) })),
    ids: lot.cases.map((c) => c.id),
  };
}

function writeLotMd(lot) {
  const sheets = sheetsOf(lot);
  const lines = [
    `# Lô Tester ${lot.tester}`,
    '',
    `Dữ liệu test: giữ mẫu \`QA-AUTOTEST <ID> <RUN_ID>\` của case, \`<RUN_ID>\` bắt đầu bằng \`${lot.tester}\` (vd \`${lot.tester}202612301400\`).`,
    '',
    '| Priority | Số case |',
    '|---|---|',
    `| P0 | ${lot.counts.P0} |`,
    `| P1 | ${lot.counts.P1} |`,
    `| P2 | ${lot.counts.P2} |`,
    `| P3 | ${lot.counts.P3} |`,
    `| Tổng | ${lot.counts.n} |`,
    '',
    '## Sheet',
    '',
  ];
  for (const s of sheets) lines.push(sheetLine(s));
  lines.push('', '## ID theo priority', '');
  for (const p of PRI) {
    const ids = lot.cases.filter((c) => c.priority === p).map((c) => c.id);
    lines.push(`### ${p} (${ids.length})`, '', ids.join(', '), '');
  }
  fs.writeFileSync(path.join(OUTDIR, `lo-tester-${lot.tester}.md`), lines.join('\n'), 'utf8');
}

const sheetsA = sheetsOf(lots.A);
const sheetsB = sheetsOf(lots.B);
const namesA = new Set(sheetsA.map((s) => s.sheet));
const namesB = new Set(sheetsB.map((s) => s.sheet));
const splitSheets = allSheets.filter((s) => namesA.has(s.name) && namesB.has(s.name)).map((s) => s.name);

const plan = {
  ngay: '2026-12-30',
  nguon: 'testcases/testcase_ELearning.xlsx',
  tongCase: lots.A.counts.n + lots.B.counts.n,
  quyTac: 'Gán cả sheet cho một tester, rồi chỉ chuyển số case tối thiểu để từng mức P0–P3 lệch không quá 1.',
  sheetBiTach: splitSheets,
  testerA: dumpLot(lots.A),
  testerB: dumpLot(lots.B),
};
fs.writeFileSync(path.join(OUTDIR, 'chia-lo.json'), JSON.stringify(plan, null, 2), 'utf8');
writeLotMd(lots.A);
writeLotMd(lots.B);

const ke = [
  '# Chia lô chạy test ELearning — 2 tester',
  '',
  'Nguồn: `testcases/testcase_ELearning.xlsx` · 30/12/2026',
  '',
  '## Cách chia',
  '',
  `- Tổng **${plan.tongCase}** case trên ${allSheets.length} sheet chức năng.`,
  `- ${plan.quyTac}`,
  '- Dữ liệu test giữ mẫu `QA-AUTOTEST <ID> <RUN_ID>` của case; `<RUN_ID>` bắt đầu bằng chữ cái của tester (vd `A202612301400`).',
  '- Trước khi chạy: hỏi tester phiên này là A hay B, chỉ chạy lô đó, theo thứ tự P0 rồi P1 rồi P2 rồi P3.',
  splitSheets.length ? `- Sheet bị tách giữa 2 tester: **${splitSheets.length}** (${splitSheets.join(', ')}).` : '- Không tách sheet.',
  '',
  '## Cân priority',
  '',
  '| Priority | Tổng | Tester A | Tester B | Lệch |',
  '|---|---:|---:|---:|---:|',
];
for (const k of PRI) {
  const t = lots.A.counts[k] + lots.B.counts[k];
  ke.push(`| ${k} | ${t} | ${lots.A.counts[k]} | ${lots.B.counts[k]} | ${Math.abs(lots.A.counts[k] - lots.B.counts[k])} |`);
}
ke.push(
  `| Tổng | ${plan.tongCase} | ${lots.A.counts.n} | ${lots.B.counts.n} | ${Math.abs(lots.A.counts.n - lots.B.counts.n)} |`,
  `| Số sheet có case | ${allSheets.length} | ${sheetsA.length} | ${sheetsB.length} |  |`,
  '',
  'Chi tiết: `lo-tester-A.md` · `lo-tester-B.md` · `chia-lo.json`. Cách chạy: `HUONG-DAN-CHAY.md`.',
  '',
  '## Tester A — sheet',
  '',
);
for (const s of sheetsA) ke.push(`- ${s.sheet} (${s.counts.n})`);
ke.push('', '## Tester B — sheet', '');
for (const s of sheetsB) ke.push(`- ${s.sheet} (${s.counts.n})`);
fs.writeFileSync(path.join(OUTDIR, 'KE-HOACH-CHIA-LO.md'), ke.join('\n'), 'utf8');

console.log('A', JSON.stringify(lots.A.counts), 'sheets', sheetsA.length);
console.log('B', JSON.stringify(lots.B.counts), 'sheets', sheetsB.length);
console.log('delta', PRI.map((k) => Math.abs(lots.A.counts[k] - lots.B.counts[k])).join('/'), 'n', Math.abs(lots.A.counts.n - lots.B.counts.n));
console.log('splitSheets', splitSheets.join(' | ') || '(không)');

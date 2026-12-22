/** Append / refresh sheet «Luong moi 12-2026» vào testcase_MTTQ.xlsx + dòng Tổng quan. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(HERE, '../../../../package.json'));
const ExcelJS = require('exceljs');

const OUT = path.join(HERE, '..', 'testcase_MTTQ.xlsx');
const SRC = path.join(HERE, '.draft_FLOW26.jsonl');
const SHEET = 'Luong moi 12-2026';
const MAX = 5000;
const HEADERS = [
  'ID',
  'Requirement / Rule Ref',
  'Tên Test Case (scenario)',
  'Độ ưu tiên',
  'Điều kiện tiên quyết',
  'Test Data',
  'Các bước thực hiện',
  'Kết quả mong đợi',
  'Kỹ thuật',
  'Coverage Category',
  'Kết quả Dev',
  'Kết quả thực tế (lần chạy cuối)',
  'Bằng chứng',
];
const WIDTHS = [14, 22, 52, 10, 42, 36, 55, 55, 10, 16, 12, 40, 36];

const cases = fs
  .readFileSync(SRC, 'utf8')
  .trim()
  .split(/\n/)
  .filter(Boolean)
  .map((l) => JSON.parse(l));

const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(OUT);

const ketQuaCu = {};
const cu = wb.getWorksheet(SHEET);
if (cu) {
  cu.eachRow((r) => {
    const id = r.getCell(1).value;
    if (id && r.getCell(11).value) ketQuaCu[id] = [11, 12, 13].map((c) => r.getCell(c).value || '');
  });
  wb.removeWorksheet(cu.id);
}

const ws = wb.addWorksheet(SHEET);
ws.addRow(HEADERS);
HEADERS.forEach((_, i) => {
  ws.getColumn(i + 1).width = WIDTHS[i];
});
ws.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
ws.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } };
ws.getRow(1).alignment = { wrapText: true, vertical: 'middle', horizontal: 'center' };
ws.views = [{ state: 'frozen', ySplit: 1 }];

let lastGroup = null;
for (const tc of cases) {
  if (tc.group !== lastGroup) {
    lastGroup = tc.group;
    const g = ws.addRow([tc.group]);
    ws.mergeCells(g.number, 1, g.number, 13);
    g.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    g.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2E75B6' } };
  }
  const row = ws.addRow([
    tc.id,
    tc.ref,
    tc.caseName,
    tc.priority,
    tc.prerequisites,
    tc.testData,
    tc.steps,
    tc.expectedResult,
    tc.technique,
    tc.coverage,
    ...(ketQuaCu[tc.id] || ['', '', '']),
  ]);
  row.alignment = { wrapText: true, vertical: 'top' };
  row.getCell(11).dataValidation = {
    type: 'list',
    allowBlank: true,
    formulae: ['"Passed,Failed,Blocked,Not test"'],
  };
}

const ds = wb.worksheets.filter((w) => w.id !== ws.id);
const viTri = ds.findIndex((w) => w.name === 'Case bổ sung');
const thuTu = [...ds];
thuTu.splice(viTri < 0 ? thuTu.length : viTri, 0, ws);
thuTu.forEach((w, i) => {
  w.orderNo = i;
});

const tq = wb.getWorksheet('Tổng quan');
let dong = null;
tq.eachRow((r, i) => {
  if (r.getCell(1).value === SHEET) dong = i;
});
if (!dong) dong = tq.rowCount + 1;
const q = `'${SHEET}'`;
tq.getRow(dong).values = [
  SHEET,
  { formula: `COUNTIF(${q}!A2:A${MAX},"FLOW26_*")` },
  { formula: `COUNTIF(${q}!K2:K${MAX},"Passed")` },
  { formula: `COUNTIF(${q}!K2:K${MAX},"Failed")` },
  { formula: `COUNTIF(${q}!K2:K${MAX},"Blocked")` },
  { formula: `B${dong}-C${dong}-D${dong}-E${dong}` },
  { formula: `IF(B${dong}=0,0,C${dong}/B${dong})` },
  { formula: `IF(COUNTIF(Report!D2:D${MAX},A${dong})=0,"",MAXIFS(Report!A2:A${MAX},Report!D2:D${MAX},A${dong}))` },
];

await wb.xlsx.writeFile(OUT);
console.log(`Đã ghi sheet «${SHEET}» (${cases.length} case) vào ${OUT}; Tổng quan dòng ${dong}`);

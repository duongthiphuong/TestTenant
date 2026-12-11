/** Xuất bộ case hoàn thành phối hợp hiện tại và các bảng dữ liệu đại diện. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ExcelJS from 'exceljs';

const here = path.dirname(fileURLToPath(import.meta.url));
const src = path.join(here, '.draft_hoan-thanh-phoi-hop.jsonl');
const outName = 'testcase_hoan_thanh_phoi_hop_20261210.xlsx';
const outPath = path.join(here, outName);

const COLS = [
  { header: 'ID', key: 'id', width: 20 },
  { header: 'Requirement / Rule Ref', key: 'ref', width: 22 },
  { header: 'Tên Test Case', key: 'caseName', width: 48 },
  { header: 'Độ ưu tiên', key: 'priority', width: 12 },
  { header: 'Điều kiện tiên quyết', key: 'prerequisites', width: 45 },
  { header: 'Test Data', key: 'testData', width: 35 },
  { header: 'Các bước thực hiện', key: 'steps', width: 55 },
  { header: 'Kết quả mong đợi', key: 'expectedResult', width: 55 },
  { header: 'Kỹ thuật', key: 'technique', width: 10 },
  { header: 'Coverage Category', key: 'coverage', width: 18 },
  { header: 'Kết quả Dev', key: 'resultDev', width: 14 },
  { header: 'Kết quả thực tế', key: 'actualResult', width: 55 },
];

const HEADER_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } };
const MODULE_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2E75B6' } };
const WHITE_FONT = { color: { argb: 'FFFFFFFF' }, bold: true };
const WRAP_TOP = { wrapText: true, vertical: 'top' };

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  const srcText = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < srcText.length; i++) {
    const ch = srcText[i];
    if (quoted) {
      if (ch === '"') {
        if (srcText[i + 1] === '"') {
          cell += '"';
          i += 1;
        } else quoted = false;
      } else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n') {
      row.push(cell.replace(/\r$/, ''));
      rows.push(row);
      row = [];
      cell = '';
    } else cell += ch;
  }
  if (cell.length || row.length) {
    row.push(cell.replace(/\r$/, ''));
    rows.push(row);
  }
  return rows.filter((r) => r.some((v) => v !== ''));
}

const cases = fs.readFileSync(src, 'utf8').trim().split(/\n/).filter(Boolean).map((line) => JSON.parse(line));
const ids = new Set();
for (const c of cases) {
  if (ids.has(c.id)) throw new Error('Trùng ID ' + c.id);
  ids.add(c.id);
}

const wb = new ExcelJS.Workbook();
const ws = wb.addWorksheet('Test Cases');
ws.columns = COLS;
const headerRow = ws.getRow(1);
headerRow.height = 30;
COLS.forEach((_, i) => {
  const cell = headerRow.getCell(i + 1);
  cell.fill = HEADER_FILL;
  cell.font = { ...WHITE_FONT, size: 11 };
  cell.alignment = { ...WRAP_TOP, horizontal: 'center' };
});

let lastGroup = '';
const dataRows = [];
for (const tc of cases) {
  if (tc.group !== lastGroup) {
    lastGroup = tc.group;
    const groupRow = ws.addRow([tc.group]);
    ws.mergeCells(`A${groupRow.number}:L${groupRow.number}`);
    const cell = groupRow.getCell(1);
    cell.fill = MODULE_FILL;
    cell.font = { ...WHITE_FONT, size: 11 };
    cell.alignment = { wrapText: true, vertical: 'middle', horizontal: 'left' };
    groupRow.height = 22;
  }
  const row = ws.addRow({
    id: tc.id,
    ref: tc.ref || '',
    caseName: tc.caseName,
    priority: tc.priority,
    prerequisites: tc.prerequisites,
    testData: tc.testData || '',
    steps: tc.steps,
    expectedResult: tc.expectedResult,
    technique: tc.technique || '',
    coverage: tc.coverage || '',
    resultDev: '',
    actualResult: '',
  });
  const lineCount = Math.max(
    (tc.steps || '').split('\n').length,
    (tc.expectedResult || '').split('\n').length,
    (tc.prerequisites || '').split('\n').length,
  );
  row.height = Math.max(20, Math.min(120, lineCount * 16));
  COLS.forEach((_, i) => { row.getCell(i + 1).alignment = WRAP_TOP; });
  dataRows.push(row.number);
}

for (const r of dataRows) {
  ws.getCell(`K${r}`).dataValidation = {
    type: 'list',
    allowBlank: true,
    formulae: ['"Passed,Failed,Blocked,Not test"'],
  };
}

const dataFiles = [
  ['DATA_UC02', 'DATA_UC02.csv'],
  ['DATA_UC03_LUU', 'DATA_UC03_LUU.csv'],
  ['DATA_UC03_HT', 'DATA_UC03_HT.csv'],
  ['DATA_UC03_DAIDIEN', 'DATA_UC03_DAIDIEN.csv'],
  ['DATA_UC05', 'DATA_UC05.csv'],
];
const dataCounts = {};
for (const [sheetName, fileName] of dataFiles) {
  const table = parseCsv(fs.readFileSync(path.join(here, fileName), 'utf8'));
  const sheet = wb.addWorksheet(sheetName);
  table.forEach((values, index) => {
    const row = sheet.addRow(values);
    if (index === 0) {
      row.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      row.eachCell((cell) => { cell.fill = HEADER_FILL; });
    }
  });
  sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  dataCounts[sheetName] = Math.max(0, table.length - 1);
}

await wb.xlsx.writeFile(outPath);
fs.writeFileSync(path.join(here, 'tom-tat-xuat-hoan-thanh-phoi-hop-20261210.json'), JSON.stringify({
  cases: cases.length,
  files: [outName],
  dataCounts,
  env: 'https://ubmattran-caobang.ddns.net',
}, null, 2));
console.log(JSON.stringify({ cases: cases.length, file: outName, dataCounts }));

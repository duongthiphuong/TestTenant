import ExcelJS from 'exceljs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { CASES } = require('./satimp-cases.js');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FILE = path.join(__dirname, '..', 'testcase_SmartAttend.xlsx');
const SHEET = 'SATIMP-Import';

const COLS = [
  { header: 'ID', key: 'id', width: 14 },
  { header: 'Requirement / Rule Ref', key: 'ref', width: 18 },
  { header: 'Tên Test Case', key: 'caseName', width: 52 },
  { header: 'Độ ưu tiên', key: 'priority', width: 10 },
  { header: 'Điều kiện tiên quyết', key: 'prerequisites', width: 42 },
  { header: 'Test Data', key: 'testData', width: 32 },
  { header: 'Các bước thực hiện', key: 'steps', width: 52 },
  { header: 'Kết quả mong đợi', key: 'expectedResult', width: 52 },
  { header: 'Kỹ thuật', key: 'technique', width: 10 },
  { header: 'Coverage Category', key: 'coverage', width: 16 },
  { header: 'Kết quả Dev', key: 'resultDev', width: 12 },
  { header: 'Kết quả thực tế', key: 'actualResult', width: 40 },
];

async function main() {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(FILE);
  const existing = wb.getWorksheet(SHEET);
  if (existing) wb.removeWorksheet(existing.id);

  const ws = wb.addWorksheet(SHEET);
  ws.columns = COLS;
  const header = ws.getRow(1);
  header.height = 28;
  COLS.forEach((_, i) => {
    const cell = header.getCell(i + 1);
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } };
    cell.font = { color: { argb: 'FFFFFFFF' }, bold: true, size: 11 };
    cell.alignment = { wrapText: true, vertical: 'top', horizontal: 'center' };
  });

  let current = null;
  for (const tc of CASES) {
    if (tc.group !== current) {
      current = tc.group;
      const row = ws.addRow([tc.group]);
      ws.mergeCells(row.number, 1, row.number, 12);
      row.getCell(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2E75B6' } };
      row.getCell(1).font = { color: { argb: 'FFFFFFFF' }, bold: true };
    }
    const row = ws.addRow([
      tc.id, tc.ref, tc.caseName, tc.priority, tc.prerequisites, tc.testData,
      tc.steps, tc.expectedResult, tc.technique, tc.coverage, '', '',
    ]);
    row.alignment = { wrapText: true, vertical: 'top' };
    row.height = 48;
  }

  const tq = wb.getWorksheet('Tổng quan');
  if (tq) {
    let found = false;
    tq.eachRow((r) => {
      if (String(r.getCell(1).value || '') === SHEET) found = true;
    });
    if (!found) {
      const last = tq.lastRow.number + 1;
      tq.getCell(last, 1).value = SHEET;
      tq.getCell(last, 2).value = { formula: `COUNTIF('${SHEET}'!A:A,"SATIMP_*")` };
    }
  }

  await wb.xlsx.writeFile(FILE);
  console.log(JSON.stringify({ ok: true, sheet: SHEET, cases: CASES.length, file: FILE }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

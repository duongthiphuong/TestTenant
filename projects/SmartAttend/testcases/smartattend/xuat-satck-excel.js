'use strict';
/**
 * Ghi gia tăng sheet «Chấm công E2E» (SATCK) vào testcase_SmartAttend.xlsx.
 */
const path = require('path');
const ExcelJS = require('exceljs');
const { TEST_CASES, validate } = require('./tc-data/satck');

const OUT_PROJECT = path.join(__dirname, '..', 'testcase_SmartAttend.xlsx');
const SHEET_NAME = 'Chấm công E2E';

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

const HEADER_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } };
const MODULE_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2E75B6' } };
const WHITE_FONT = { color: { argb: 'FFFFFFFF' }, bold: true };
const WRAP_TOP = { wrapText: true, vertical: 'top' };

function styleHeader(ws) {
  const headerRow = ws.getRow(1);
  headerRow.height = 28;
  COLS.forEach((_, i) => {
    const cell = headerRow.getCell(i + 1);
    cell.fill = HEADER_FILL;
    cell.font = { ...WHITE_FONT, size: 11 };
    cell.alignment = { ...WRAP_TOP, horizontal: 'center' };
  });
}

function fillSheet(ws, cases) {
  ws.columns = COLS;
  if (ws.rowCount > 1) ws.spliceRows(2, ws.rowCount - 1);
  styleHeader(ws);
  let currentGroup = null;
  for (const tc of cases) {
    if (tc.group !== currentGroup) {
      currentGroup = tc.group;
      const groupRow = ws.addRow([tc.group]);
      ws.mergeCells(`A${groupRow.number}:L${groupRow.number}`);
      groupRow.getCell(1).fill = MODULE_FILL;
      groupRow.getCell(1).font = { ...WHITE_FONT, size: 11 };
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
    const lines = Math.max(
      (tc.steps || '').split('\n').length,
      (tc.expectedResult || '').split('\n').length,
      3,
    );
    row.height = Math.min(12 + lines * 12, 120);
    for (let c = 1; c <= 12; c++) row.getCell(c).alignment = WRAP_TOP;
  }
  ws.views = [{ state: 'frozen', ySplit: 1 }];
  ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: 12 } };
}

async function upsertTongQuan(wb, sheetName, idPrefix) {
  const ws = wb.getWorksheet('Tổng quan') || wb.getWorksheet('Tong quan');
  if (!ws) return { tongQuan: false };
  let found = null;
  ws.eachRow((row, n) => {
    if (n === 1) return;
    const a = String(row.getCell(1).value || '');
    if (a.includes(sheetName) || a.includes(idPrefix)) found = n;
  });
  const formula = `COUNTIF('${sheetName}'!A:A,"${idPrefix}*")`;
  if (found) {
    ws.getRow(found).getCell(2).value = { formula };
    return { tongQuan: true, row: found, updated: true };
  }
  const r = ws.addRow([sheetName, { formula }, 'SATCK · D-08 · 2026-12-18']);
  return { tongQuan: true, row: r.number, updated: false };
}

async function main() {
  const meta = validate();
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(OUT_PROJECT);
  let ws = wb.getWorksheet(SHEET_NAME);
  if (!ws) ws = wb.addWorksheet(SHEET_NAME);
  fillSheet(ws, TEST_CASES);
  const tong = await upsertTongQuan(wb, SHEET_NAME, 'SATCK');
  await wb.xlsx.writeFile(OUT_PROJECT);
  console.log(JSON.stringify({ ok: true, file: OUT_PROJECT, sheet: SHEET_NAME, cases: meta.count, ids: meta.ids, tongQuan: tong }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

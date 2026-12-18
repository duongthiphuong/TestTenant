'use strict';
/**
 * Ghi gia tăng sheet «Thời gian điểm danh» (SATCA) vào testcase_SmartAttend.xlsx.
 * Không regenerate toàn bộ workbook (giữ K/L các sheet khác).
 */
const path = require('path');
const ExcelJS = require('exceljs');
const { TEST_CASES, validate } = require('./tc-data/satca');

const OUT_PROJECT = path.join(__dirname, '..', 'testcase_SmartAttend.xlsx');
const SHEET_NAME = 'Thời gian điểm danh';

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
  // clear old rows if reusing
  if (ws.rowCount > 1) {
    ws.spliceRows(2, ws.rowCount - 1);
  }
  styleHeader(ws);

  let currentGroup = null;
  let last = 1;
  for (const tc of cases) {
    if (tc.group !== currentGroup) {
      currentGroup = tc.group;
      const groupRow = ws.addRow([tc.group]);
      ws.mergeCells(`A${groupRow.number}:L${groupRow.number}`);
      const cell = groupRow.getCell(1);
      cell.fill = MODULE_FILL;
      cell.font = { ...WHITE_FONT, size: 11 };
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
      2,
    );
    row.height = Math.min(110, Math.max(20, lines * 14));
    COLS.forEach((_, i) => { row.getCell(i + 1).alignment = WRAP_TOP; });
    last = row.number;
  }
  for (let r = 2; r <= last; r++) {
    const v = ws.getCell(`A${r}`).value;
    if (v && String(v).startsWith('SATCA')) {
      ws.getCell(`K${r}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: ['"Passed,Failed,Blocked,Not test"'],
      };
    }
  }
}

function upsertTongQuan(wb, sheetName) {
  const ov = wb.getWorksheet('Tổng quan');
  if (!ov) return { tongQuan: false };

  let foundRow = null;
  ov.eachRow((row, rowNumber) => {
    if (rowNumber < 3) return;
    const a = row.getCell(1).value;
    if (a === sheetName) foundRow = rowNumber;
  });

  const formula = `COUNTIF('${sheetName}'!A:A,"SATCA*")`;
  if (foundRow) {
    ov.getCell(foundRow, 2).value = { formula };
    return { tongQuan: true, row: foundRow, updated: true };
  }

  const next = (ov.lastRow && ov.lastRow.number ? ov.lastRow.number : 3) + 1;
  ov.getCell(next, 1).value = sheetName;
  ov.getCell(next, 2).value = { formula };
  ov.getColumn(1).width = Math.max(ov.getColumn(1).width || 28, 28);
  return { tongQuan: true, row: next, updated: false };
}

function noteHuongDan(wb, count) {
  const guide = wb.getWorksheet('Hướng dẫn');
  if (!guide) return;
  // tìm dòng trống sau nội dung hiện có
  let last = 1;
  guide.eachRow((row, n) => { last = n; });
  const stamp = `SATCA ${count} TC · sheet «${SHEET_NAME}» · blueprint_CA_20261217.md · bổ sung SATD_096–124 (không chạy trùng) · ${new Date().toISOString().slice(0, 10)}`;
  // tránh nhân bản nếu chạy lại
  for (let r = 1; r <= last; r++) {
    const v = String(guide.getCell(r, 1).value || '');
    if (v.includes('SATCA') && v.includes(SHEET_NAME)) {
      guide.getCell(r, 1).value = stamp;
      return;
    }
  }
  guide.getCell(last + 1, 1).value = stamp;
}

async function main() {
  const meta = validate();
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(OUT_PROJECT);

  let ws = wb.getWorksheet(SHEET_NAME);
  if (ws) {
    // xóa sheet cũ rồi tạo lại (tránh merge sót)
    wb.removeWorksheet(ws.id);
  }
  ws = wb.addWorksheet(SHEET_NAME, { views: [{ state: 'frozen', ySplit: 1 }] });
  fillSheet(ws, TEST_CASES);

  const tg = upsertTongQuan(wb, SHEET_NAME);
  noteHuongDan(wb, meta.count);

  await wb.xlsx.writeFile(OUT_PROJECT);

  console.log(JSON.stringify({
    ok: true,
    file: OUT_PROJECT,
    sheet: SHEET_NAME,
    cases: meta.count,
    ids: meta.ids,
    tongQuan: tg,
  }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

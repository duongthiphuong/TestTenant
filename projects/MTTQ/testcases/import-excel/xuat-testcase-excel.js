const ExcelJS = require('exceljs');
const path = require('path');
const { CASES } = require('./tc-data/import-excel');

const OUTPUT_PATH = path.join(__dirname, 'testcase_import-excel_20260930.xlsx');
const COLS = [
  { header: 'ID', key: 'id', width: 20 },
  { header: 'Tên Test Case', key: 'caseName', width: 48 },
  { header: 'Độ ưu tiên', key: 'priority', width: 12 },
  { header: 'Điều kiện tiên quyết', key: 'prerequisites', width: 45 },
  { header: 'Các bước thực hiện', key: 'steps', width: 55 },
  { header: 'Kết quả mong đợi', key: 'expectedResult', width: 55 },
  { header: 'Kết quả Dev', key: 'resultDev', width: 14 },
  { header: 'Kết quả Stg', key: 'resultStg', width: 14 },
];
const HEADER_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } };
const MODULE_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2E75B6' } };
const WHITE_FONT = { color: { argb: 'FFFFFFFF' }, bold: true };
const WRAP_TOP = { wrapText: true, vertical: 'top' };

async function main() {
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

  let lastDataRow = 1;
  let currentGroup = null;
  const seen = new Set();
  for (const tc of CASES) {
    if (seen.has(tc.id)) throw new Error(`Trùng ID ${tc.id}`);
    seen.add(tc.id);
    if (tc.group !== currentGroup) {
      currentGroup = tc.group;
      const groupRow = ws.addRow([tc.group]);
      ws.mergeCells(`A${groupRow.number}:H${groupRow.number}`);
      const cell = groupRow.getCell(1);
      cell.fill = MODULE_FILL;
      cell.font = { ...WHITE_FONT, size: 11 };
      cell.alignment = { wrapText: true, vertical: 'middle', horizontal: 'left' };
      groupRow.height = 22;
    }
    const row = ws.addRow({
      id: tc.id,
      caseName: tc.caseName,
      priority: tc.priority,
      prerequisites: tc.prerequisites,
      steps: tc.steps,
      expectedResult: tc.expectedResult,
      resultDev: '',
      resultStg: '',
    });
    const lineCount = Math.max(
      (tc.steps || '').split('\n').length,
      (tc.expectedResult || '').split('\n').length,
      (tc.prerequisites || '').split('\n').length,
    );
    row.height = Math.max(20, lineCount * 16);
    COLS.forEach((_, i) => { row.getCell(i + 1).alignment = WRAP_TOP; });
    lastDataRow = row.number;
  }

  for (let r = 2; r <= lastDataRow; r++) {
    ['G', 'H'].forEach((col) => {
      ws.getCell(`${col}${r}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: ['"Passed,Failed,Blocked,Not test"'],
      };
    });
  }

  await wb.xlsx.writeFile(OUTPUT_PATH);
  console.log(`Đã tạo ${OUTPUT_PATH} (${CASES.length} test case)`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

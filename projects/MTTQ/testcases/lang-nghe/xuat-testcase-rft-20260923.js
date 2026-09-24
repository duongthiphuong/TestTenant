// Xuất riêng bộ RFT 23/09 (LN_249…260) — không ghi đè file monkey/w2.
const ExcelJS = require('exceljs');
const path = require('path');

const TEST_CASES = require('./tc-data/bo-sung-rft-20260923');
const OUTPUT_PATH = path.join(__dirname, 'testcase_lang-nghe_20260923_rft-delta.xlsx');

const COLS = [
  { header: 'ID', key: 'id', width: 12 },
  { header: 'Tên Test Case', key: 'caseName', width: 52 },
  { header: 'Độ ưu tiên', key: 'priority', width: 12 },
  { header: 'Điều kiện tiên quyết', key: 'prerequisites', width: 50 },
  { header: 'Các bước thực hiện', key: 'steps', width: 55 },
  { header: 'Kết quả mong đợi', key: 'expectedResult', width: 60 },
  { header: 'Kết quả UAT', key: 'resultUat', width: 14 },
  { header: 'Kết quả Prod', key: 'resultProd', width: 14 },
];

const HEADER_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } };
const MODULE_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2E75B6' } };
const WHITE_FONT = { color: { argb: 'FFFFFFFF' }, bold: true };
const WRAP_TOP = { wrapText: true, vertical: 'top' };
const BAT_BUOC = ['group', 'id', 'caseName', 'priority', 'prerequisites', 'steps', 'expectedResult'];

function kiemTra(list) {
  const loi = [];
  const seenIds = new Set();
  const seenNames = new Set();
  const seenGroups = new Set();
  let currentGroup = null;
  list.forEach((tc, idx) => {
    const thieu = BAT_BUOC.filter((k) => !tc[k]);
    if (thieu.length) loi.push(`${tc.id || `#${idx}`}: thiếu ${thieu.join(', ')}`);
    const so = parseInt(String(tc.id).split('_').pop(), 10);
    if (so !== 249 + idx) loi.push(`ID không liên tục delta: kỳ vọng LN_${249 + idx}, gặp ${tc.id}`);
    if (seenIds.has(tc.id)) loi.push(`ID trùng: ${tc.id}`);
    seenIds.add(tc.id);
    if (seenNames.has(tc.caseName)) loi.push(`Tên trùng: ${tc.caseName}`);
    seenNames.add(tc.caseName);
    if (tc.group !== currentGroup) {
      if (seenGroups.has(tc.group)) loi.push(`Nhóm mở lại: ${tc.group}`);
      seenGroups.add(tc.group);
      currentGroup = tc.group;
    }
  });
  return loi;
}

async function main() {
  const loi = kiemTra(TEST_CASES);
  if (loi.length) {
    console.error('✗ Guard chặn:');
    loi.forEach((d) => console.error('  ·', d));
    process.exit(1);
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
  let last = 1;
  let currentGroup = null;
  for (const tc of TEST_CASES) {
    if (tc.group !== currentGroup) {
      currentGroup = tc.group;
      const groupRow = ws.addRow([tc.group]);
      ws.mergeCells(`A${groupRow.number}:H${groupRow.number}`);
      const cell = groupRow.getCell(1);
      cell.fill = MODULE_FILL;
      cell.font = { ...WHITE_FONT, size: 11 };
      groupRow.height = 22;
    }
    const row = ws.addRow({
      id: tc.id,
      caseName: tc.caseName,
      priority: tc.priority,
      prerequisites: tc.prerequisites,
      steps: tc.steps,
      expectedResult: tc.expectedResult,
      resultUat: '',
      resultProd: '',
    });
    row.height = Math.max(20, Math.max(tc.steps.split('\n').length, tc.expectedResult.split('\n').length) * 15);
    COLS.forEach((_, i) => {
      row.getCell(i + 1).alignment = WRAP_TOP;
    });
    last = row.number;
  }
  for (let r = 2; r <= last; r++) {
    ['G', 'H'].forEach((col) => {
      ws.getCell(`${col}${r}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: ['"Passed,Failed,Blocked,Not test"'],
      };
    });
  }
  const info = wb.addWorksheet('Thông tin lượt chạy');
  info.columns = [{ key: 'label', width: 24 }, { key: 'value', width: 110 }];
  [
    ['Tính năng', 'Lắng nghe — RFT Excel 23/09 delta STT 18·19 + regress 15'],
    ['Nguồn', 'docs/Yêu cầu chỉnh sửa Lắng nghe dân nói.xlsx · docs/RFT-EXCEL-2026-09-23.md'],
    ['Blueprint', 'blueprint_lang-nghe-rft-20260923.md — duyệt implement plan 2026-09-23'],
    ['ID', 'LN_249 … LN_260'],
    ['Pending', 'Q-MTTQ-97 · Q-MTTQ-98 · Q-MTTQ-99'],
    ['Môi trường', 'UAT ubmattran-caobang.ddns.net'],
    ['Cleanup', 'Prefix QA-AUTOTEST-RFT23- · D-01/D-02'],
  ].forEach(([label, value]) => {
    const row = info.addRow({ label, value });
    row.getCell(1).font = { bold: true };
  });
  await wb.xlsx.writeFile(OUTPUT_PATH);
  console.log(`✓ ${OUTPUT_PATH} (${TEST_CASES.length} TC)`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

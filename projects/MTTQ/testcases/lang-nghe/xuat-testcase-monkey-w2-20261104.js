// Xuất riêng Monkey wave 2 (LN_261…274) — không ghi đè file monkey/RFT cũ.
const ExcelJS = require('exceljs');
const path = require('path');

const TEST_CASES = require('./tc-data/bo-sung-monkey-w2');
const OUTPUT_PATH = path.join(__dirname, 'testcase_lang-nghe_20261104_monkey-w2.xlsx');

const COLS = [
  { header: 'ID', key: 'id', width: 12 },
  { header: 'Requirement / Rule Ref', key: 'ref', width: 18 },
  { header: 'Tên Test Case', key: 'caseName', width: 52 },
  { header: 'Độ ưu tiên', key: 'priority', width: 12 },
  { header: 'Điều kiện tiên quyết', key: 'prerequisites', width: 50 },
  { header: 'Test Data', key: 'testData', width: 35 },
  { header: 'Các bước thực hiện', key: 'steps', width: 55 },
  { header: 'Kết quả mong đợi', key: 'expectedResult', width: 60 },
  { header: 'Kỹ thuật', key: 'technique', width: 10 },
  { header: 'Coverage Category', key: 'coverage', width: 18 },
  { header: 'Kết quả Dev', key: 'resultDev', width: 14 },
  { header: 'Kết quả thực tế', key: 'actualResult', width: 40 },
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
    if (so !== 261 + idx) loi.push(`ID không liên tục: kỳ vọng LN_${String(261 + idx)}, gặp ${tc.id}`);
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
  const ws = wb.addWorksheet('Monkey W2');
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
    row.height = Math.max(
      20,
      Math.max(tc.steps.split('\n').length, tc.expectedResult.split('\n').length) * 15,
    );
    COLS.forEach((_, i) => {
      row.getCell(i + 1).alignment = WRAP_TOP;
    });
    last = row.number;
  }
  for (let r = 2; r <= last; r++) {
    ws.getCell(`K${r}`).dataValidation = {
      type: 'list',
      allowBlank: true,
      formulae: ['"Passed,Failed,Blocked,Not test"'],
    };
  }
  const info = wb.addWorksheet('Thông tin lượt chạy');
  info.columns = [{ key: 'label', width: 24 }, { key: 'value', width: 110 }];
  [
    ['Tính năng', 'Monkey MTTQ wave 2 — STT 18 thông luồng + đo sạch'],
    ['Blueprint', 'blueprint_monkey-w2_20261104.md — QA ok 2026-11-04'],
    ['Charter', 'ET-MONKEY-02 · charters_monkey-w2_20261104.md'],
    ['ID', 'LN_261 … LN_275 (15 TC sau Jordan #1–#7)'],
    ['Pending', 'Q1–Q5 · Q-MTTQ-181'],
    ['Môi trường', 'UAT ubmattran-caobang.ddns.net'],
    ['Cleanup', 'Prefix QA-AUTOTEST-MONKEY2- · soft-delete · D-02'],
    ['Replay', 'testcases/_run-monkey-w2-cases.mjs (sau khi viết)'],
    ['Jordan', 'review_monkey-w2-jordan_20261104.md · QA chọn tất cả 2026-11-04'],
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

'use strict';
/**
 * Xuất workbook SmartAttend SAT — 12 cột + sheet theo UC + Tổng quan / Report.
 * Chạy: node xuat-testcase-excel.js
 */
const path = require('path');
const fs = require('fs');
const ExcelJS = require('exceljs');
const { TEST_CASES, validate } = require('./tc-data');

const OUT_DIR = __dirname;
const OUT_FEATURE = path.join(OUT_DIR, 'testcase_SAT_20261215.xlsx');
const OUT_PROJECT = path.join(OUT_DIR, '..', 'testcase_SmartAttend.xlsx');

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

const UC_SHEETS = [
  { re: /^UC-01/, name: 'UC01-Dang-nhap' },
  { re: /^UC-02/, name: 'UC02-Danh-muc' },
  { re: /^UC-03/, name: 'UC03-Nguoi-dung' },
  { re: /^UC-04/, name: 'UC04-Thiet-bi' },
  { re: /^UC-05/, name: 'UC05-HW-Dinh-danh' },
  { re: /^UC-06/, name: 'UC06-HW-Dong-bo' },
  { re: /^UC-07/, name: 'UC07-Backup' },
  { re: /^UC-08/, name: 'UC08-HW-Diem-danh' },
  { re: /^UC-09/, name: 'UC09-Dashboard' },
  { re: /^UC-10/, name: 'UC10-Bao-cao' },
  { re: /^UC-11/, name: 'UC11-Thiet-lap-gio' },
  { re: /^UC-12/, name: 'UC12-Tich-hop' },
  { re: /^UC-13/, name: 'UC13-Audit' },
];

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

function addCasesToSheet(ws, cases) {
  let currentGroup = null;
  let lastDataRow = 1;
  for (const tc of cases) {
    if (tc.group !== currentGroup) {
      currentGroup = tc.group;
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
      2,
    );
    row.height = Math.min(120, Math.max(20, lineCount * 14));
    COLS.forEach((_, i) => {
      row.getCell(i + 1).alignment = WRAP_TOP;
    });
    lastDataRow = row.number;
  }
  for (let r = 2; r <= lastDataRow; r++) {
    const idVal = ws.getCell(`A${r}`).value;
    if (idVal && String(idVal).startsWith('SAT_')) {
      ws.getCell(`K${r}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: ['"Passed,Failed,Blocked,Not test"'],
      };
    }
  }
}

function createSheet(wb, name, cases) {
  const ws = wb.addWorksheet(name, { views: [{ state: 'frozen', ySplit: 1 }] });
  ws.columns = COLS;
  styleHeader(ws);
  addCasesToSheet(ws, cases);
}

function addOverview(wb, sheetNames) {
  const ws = wb.addWorksheet('Tổng quan', { views: [{ state: 'frozen', ySplit: 1 }] });
  ws.getCell('A1').value = 'Tổng quan test SmartAttend — công thức đếm từ sheet chức năng';
  ws.mergeCells('A1:H1');
  const headers = ['Chức năng (tên sheet)', 'Số case', 'Passed', 'Failed', 'Blocked', 'Not test', 'Chưa chạy', 'Ghi chú'];
  headers.forEach((h, i) => {
    const c = ws.getCell(3, i + 1);
    c.value = h;
    c.fill = HEADER_FILL;
    c.font = WHITE_FONT;
  });
  sheetNames.forEach((name, idx) => {
    const r = 4 + idx;
    const q = `'${name}'`;
    ws.getCell(r, 1).value = name;
    ws.getCell(r, 2).value = { formula: `COUNTIF(${q}!A:A,"SAT_*")` };
    ws.getCell(r, 3).value = { formula: `COUNTIF(${q}!K:K,"Passed")` };
    ws.getCell(r, 4).value = { formula: `COUNTIF(${q}!K:K,"Failed")` };
    ws.getCell(r, 5).value = { formula: `COUNTIF(${q}!K:K,"Blocked")` };
    ws.getCell(r, 6).value = { formula: `COUNTIF(${q}!K:K,"Not test")` };
    ws.getCell(r, 7).value = { formula: `B${r}-C${r}-D${r}-E${r}-F${r}` };
  });
  ws.getColumn(1).width = 22;
  for (let i = 2; i <= 8; i++) ws.getColumn(i).width = 12;
}

function addReport(wb) {
  const ws = wb.addWorksheet('Report');
  const headers = [
    'Thời điểm chạy', 'Môi trường (URL)', 'Tài khoản (alias)', 'Chức năng (tên sheet)',
    'ID case', 'Trạng thái', 'Mã bug / Link Azure', 'Ghi chú',
  ];
  headers.forEach((h, i) => {
    const c = ws.getCell(1, i + 1);
    c.value = h;
    c.fill = HEADER_FILL;
    c.font = WHITE_FONT;
  });
  [20, 36, 16, 22, 14, 12, 28, 36].forEach((w, i) => {
    ws.getColumn(i + 1).width = w;
  });
}

function addGuide(wb, meta) {
  const ws = wb.addWorksheet('Hướng dẫn');
  const lines = [
    'SmartAttend — bộ TC manual SAT (2026-12-15)',
    `Số case: ${meta.count} (gốc ${meta.base} + bổ sung ${(meta.supplements || []).join(', ') || 'không'})`,
    'Môi trường: https://i-attendance.ddns.net/sgddtlangson (giả lập · D-02)',
    'HW lab: khuôn mặt + vân tay (D-03). Thẻ = Not test.',
    'Tài khoản: alias admin_A trong account.md (gitignore).',
    'Prefix dữ liệu: QA-AUTOTEST* — dọn sau case (D-01/D-02).',
    'Cột K = Passed/Failed/Blocked/Not test. Cột L chỉ điền khi Failed/Blocked.',
    'SAT_31 mặc định Not test (GATE firmware).',
    'Charter ET: charters_SAT_20261215.md · Blueprint: blueprint_SAT_20261215.md',
    'Câu hỏi treo: questions_SAT_20261215.md · pending/ Q-SA-01…12',
  ];
  lines.forEach((line, i) => {
    ws.getCell(i + 1, 1).value = line;
  });
  ws.getColumn(1).width = 100;
}

function addExtraSheets(wb) {
  const bug = wb.addWorksheet('Bug tự phát hiện');
  ['Mã bug', 'Ngày phát hiện', 'Tóm tắt', 'QA xác nhận', 'Mã ADO', 'Link Azure'].forEach((h, i) => {
    const c = bug.getCell(1, i + 1);
    c.value = h;
    c.fill = HEADER_FILL;
    c.font = WHITE_FONT;
  });
  const extra = wb.addWorksheet('Case bổ sung');
  ['Ngày thêm', 'Nguồn', ...COLS.map((c) => c.header)].forEach((h, i) => {
    const c = extra.getCell(1, i + 1);
    c.value = h;
    c.fill = HEADER_FILL;
    c.font = WHITE_FONT;
  });
}

async function writeWorkbook(filePath, allCases, meta) {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'gen-tc-manual SmartAttend';
  wb.created = new Date();

  // Tạo sheet chức năng trước để có tên cho công thức Tổng quan
  const sheetNames = [];
  for (const uc of UC_SHEETS) {
    const cases = allCases.filter((t) => uc.re.test(t.group));
    if (!cases.length) continue;
    createSheet(wb, uc.name, cases);
    sheetNames.push(uc.name);
  }
  createSheet(wb, 'Tat-ca-SAT', allCases);

  addOverview(wb, sheetNames);
  addReport(wb);
  addExtraSheets(wb);
  addGuide(wb, meta);

  await wb.xlsx.writeFile(filePath);
}

async function main() {
  const meta = validate(TEST_CASES);
  const sorted = [...TEST_CASES].sort((a, b) => {
    const pa = a.id.match(/^SAT_(\d+)(?:_(\d+))?$/);
    const pb = b.id.match(/^SAT_(\d+)(?:_(\d+))?$/);
    const na = Number(pa[1]) * 100 + Number(pa[2] || 0);
    const nb = Number(pb[1]) * 100 + Number(pb[2] || 0);
    return na - nb;
  });

  await writeWorkbook(OUT_FEATURE, sorted, meta);
  await writeWorkbook(OUT_PROJECT, sorted, meta);

  const draft = path.join(OUT_DIR, '.draft_SAT.json');
  if (fs.existsSync(draft)) fs.unlinkSync(draft);

  console.log(JSON.stringify({
    ok: true,
    ...meta,
    files: [OUT_FEATURE, OUT_PROJECT],
  }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

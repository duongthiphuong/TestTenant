'use strict';
/**
 * Xuất Wave 2 SATUI + cập nhật testcase_SmartAttend.xlsx (giữ sheet Wave 1 nếu đọc được).
 */
const path = require('path');
const fs = require('fs');
const ExcelJS = require('exceljs');
const { TEST_CASES: SAT } = require('./tc-data');
const { TEST_CASES: SATUI, validate } = require('./tc-data/satui');

const OUT_DIR = __dirname;
const OUT_FEATURE = path.join(OUT_DIR, 'testcase_SATUI_20261215.xlsx');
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

const SATUI_SHEETS = [
  { re: /^M01 /, name: 'SATUI-M01-Auth' },
  { re: /^M02 /, name: 'SATUI-M02-Dashboard' },
  { re: /^M03 /, name: 'SATUI-M03-Truong' },
  { re: /^M04 /, name: 'SATUI-M04-Thiet-bi' },
  { re: /^M05 /, name: 'SATUI-M05-Khu-vuc' },
  { re: /^M06 /, name: 'SATUI-M06-Lich-BC' },
  { re: /^M07 /, name: 'SATUI-M07-Hoc-sinh' },
  { re: /^M08 /, name: 'SATUI-M08-Chua-anh-xa' },
  { re: /^M09 /, name: 'SATUI-M09-Nghi-phep' },
  { re: /^M10 /, name: 'SATUI-M10-The-RFID' },
  { re: /^M11 /, name: 'SATUI-M11-Giam-sat-TB' },
  { re: /^M12 /, name: 'SATUI-M12-Si-so' },
  { re: /^M13 /, name: 'SATUI-M13-Webhook' },
  { re: /^M14 /, name: 'SATUI-M14-LS-diem-danh' },
  { re: /^M15 /, name: 'SATUI-M15-Theo-buoi' },
  { re: /^M16 /, name: 'SATUI-M16-HD-thiet-bi' },
  { re: /^M17 /, name: 'SATUI-M17-BC-da-luu' },
  { re: /^M18 /, name: 'SATUI-M18-Sao-luu' },
  { re: /^M19 /, name: 'SATUI-M19-Dong-bo' },
  { re: /^M20 /, name: 'SATUI-M20-Nhap-lieu' },
  { re: /^M21 /, name: 'SATUI-M21-Meta-menu' },
  { re: /^M22 /, name: 'SATUI-M22-Nam-hoc' },
  { re: /^M23 /, name: 'SATUI-M23-Thoi-gian' },
  { re: /^M24 /, name: 'SATUI-M24-Lich-hoc' },
  { re: /^M25 /, name: 'SATUI-M25-Nhan-vien' },
  { re: /^M26 /, name: 'SATUI-M26-Ket-noi' },
  { re: /^M27 /, name: 'SATUI-M27-Huong-dan' },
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

function addCases(ws, cases) {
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
    if (v && String(v).startsWith('SAT')) {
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
  addCases(ws, cases);
}

function addMetaSheets(wb, sheetNames, meta) {
  const ov = wb.addWorksheet('Tổng quan');
  ov.getCell('A1').value = 'SmartAttend — Wave 1 SAT + Wave 2 SATUI (gói A)';
  ['Chức năng', 'Số case (ước công thức)'].forEach((h, i) => {
    const c = ov.getCell(3, i + 1);
    c.value = h;
    c.fill = HEADER_FILL;
    c.font = WHITE_FONT;
  });
  sheetNames.forEach((name, idx) => {
    const r = 4 + idx;
    ov.getCell(r, 1).value = name;
    ov.getCell(r, 2).value = { formula: `COUNTIF('${name}'!A:A,"SAT*")` };
  });
  ov.getColumn(1).width = 28;
  ov.getColumn(2).width = 18;

  const rep = wb.addWorksheet('Report');
  ['Thời điểm chạy', 'Môi trường (URL)', 'Tài khoản (alias)', 'Chức năng', 'ID case', 'Trạng thái', 'Ghi chú']
    .forEach((h, i) => {
      const c = rep.getCell(1, i + 1);
      c.value = h;
      c.fill = HEADER_FILL;
      c.font = WHITE_FONT;
    });

  const guide = wb.addWorksheet('Hướng dẫn');
  [
    `SAT Wave 1: ${SAT.length} TC · SATUI Wave 2: ${meta.count} TC`,
    'Auth: SSO authserver-qctech (không VNeID mặc định)',
    'HW: face + vân tay (D-03); thẻ Not test',
    'Prefix dữ liệu: QA-AUTOTEST* + cleanup',
    'Charter: charters_SAT_20261215.md · charters_SATUI_20261215.md',
    'Questions: questions_SATUI_20261215.md · pending Q-SA-* / Q-probe-01 / Q-UI-*',
  ].forEach((line, i) => { guide.getCell(i + 1, 1).value = line; });
  guide.getColumn(1).width = 100;

  const bug = wb.addWorksheet('Bug tự phát hiện');
  ['Mã bug', 'Tóm tắt', 'QA xác nhận', 'Mã ADO'].forEach((h, i) => {
    bug.getCell(1, i + 1).value = h;
    bug.getCell(1, i + 1).fill = HEADER_FILL;
    bug.getCell(1, i + 1).font = WHITE_FONT;
  });
  const extra = wb.addWorksheet('Case bổ sung');
  extra.getCell(1, 1).value = 'Ngày';
  extra.getCell(1, 2).value = 'Nguồn';
  extra.getCell(1, 3).value = 'Mô tả';
}

async function writeSatuiOnly(filePath, cases, meta) {
  const wb = new ExcelJS.Workbook();
  const names = [];
  for (const def of SATUI_SHEETS) {
    const slice = cases.filter((t) => def.re.test(t.group));
    if (!slice.length) continue;
    createSheet(wb, def.name, slice);
    names.push(def.name);
  }
  createSheet(wb, 'SATUI-Tat-ca', cases);
  names.push('SATUI-Tat-ca');
  addMetaSheets(wb, names.filter((n) => n !== 'SATUI-Tat-ca'), meta);
  await wb.xlsx.writeFile(filePath);
  return names;
}

async function writeProject(filePath, satCases, satuiCases, meta) {
  const wb = new ExcelJS.Workbook();
  const names = [];

  // Wave 1 gộp
  createSheet(wb, 'SAT-Wave1-Tat-ca', satCases);
  names.push('SAT-Wave1-Tat-ca');

  for (const def of SATUI_SHEETS) {
    const slice = satuiCases.filter((t) => def.re.test(t.group));
    if (!slice.length) continue;
    createSheet(wb, def.name, slice);
    names.push(def.name);
  }
  createSheet(wb, 'SATUI-Tat-ca', satuiCases);
  names.push('SATUI-Tat-ca');

  addMetaSheets(wb, names.filter((n) => !n.includes('Tat-ca')), meta);
  await wb.xlsx.writeFile(filePath);
}

async function main() {
  const meta = validate(SATUI);
  const draft = path.join(OUT_DIR, '.draft_SATUI.json');
  fs.writeFileSync(draft, JSON.stringify({ ...meta, cases: SATUI }, null, 2));

  await writeSatuiOnly(OUT_FEATURE, SATUI, meta);
  await writeProject(OUT_PROJECT, SAT, SATUI, meta);

  if (fs.existsSync(draft)) fs.unlinkSync(draft);

  console.log(JSON.stringify({
    ok: true,
    sat: SAT.length,
    satui: meta,
    files: [OUT_FEATURE, OUT_PROJECT],
  }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

/**
 * Bổ sung case R-97 vào testcase_CongDuc.xlsx và testcase_SmartAttend.xlsx
 */
import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath } from 'url';
import { CASES, tcRow } from './r97-cases.mjs';

const require = createRequire(import.meta.url);
const ExcelJS = require('exceljs');
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CD_XLSX = path.join(__dirname, '..', 'testcases', 'testcase_CongDuc.xlsx');
const SA_XLSX = path.join(__dirname, '..', '..', 'SmartAttend', 'testcases', 'testcase_SmartAttend.xlsx');

const COLS = [
  { header: 'ID', key: 'id', width: 14 },
  { header: 'Requirement / Rule Ref', key: 'ref', width: 28 },
  { header: 'Tên Test Case (scenario)', key: 'caseName', width: 62 },
  { header: 'Độ ưu tiên', key: 'priority', width: 12 },
  { header: 'Điều kiện tiên quyết', key: 'prerequisites', width: 42 },
  { header: 'Test Data', key: 'testData', width: 36 },
  { header: 'Các bước thực hiện', key: 'steps', width: 55 },
  { header: 'Kết quả mong đợi', key: 'expectedResult', width: 52 },
  { header: 'Kỹ thuật', key: 'technique', width: 10 },
  { header: 'Coverage Category', key: 'coverage', width: 18 },
  { header: 'Kết quả Dev', key: 'resultDev', width: 14 },
  { header: 'Kết quả thực tế', key: 'actualResult', width: 40 },
];

const HEADER_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } };
const WHITE_FONT = { color: { argb: 'FFFFFFFF' }, bold: true };
const WRAP = { wrapText: true, vertical: 'top' };

function styleHeader(ws) {
  ws.columns = COLS;
  const row = ws.getRow(1);
  row.height = 28;
  COLS.forEach((_, i) => {
    const cell = row.getCell(i + 1);
    cell.fill = HEADER_FILL;
    cell.font = { ...WHITE_FONT, size: 11 };
    cell.alignment = { ...WRAP, horizontal: 'center' };
  });
}

function addCases(ws, rows) {
  const existing = new Set();
  ws.eachRow((r, i) => { if (i > 1) existing.add(String(r.getCell(1).value || '')); });
  let added = 0;
  for (const tc of rows) {
    if (existing.has(tc.id)) continue;
    const row = ws.addRow({
      id: tc.id,
      ref: tc.ref,
      caseName: tc.caseName,
      priority: tc.priority,
      prerequisites: tc.prerequisites,
      testData: tc.testData,
      steps: tc.steps,
      expectedResult: tc.expectedResult,
      technique: tc.technique,
      coverage: tc.coverage,
      resultDev: '',
      actualResult: '',
    });
    COLS.forEach((_, i) => { row.getCell(i + 1).alignment = WRAP; });
    added++;
  }
  return added;
}

const SA_CASES = [
  ['SAR97_M03', 'Trường học'],
  ['SAR97_M04', 'Thiết bị'],
  ['SAR97_M06', 'Lập lịch báo cáo'],
  ['SAR97_M07', 'Học sinh'],
  ['SAR97_M09', 'Nghỉ phép, bỏ tiết'],
  ['SAR97_M10', 'Thẻ RFID'],
  ['SAR97_M11', 'Giám sát thiết bị'],
  ['SAR97_M14', 'Lịch sử điểm danh'],
  ['SAR97_M15', 'Điểm danh theo buổi'],
  ['SAR97_M16', 'Hoạt động thiết bị'],
  ['SAR97_M17', 'Báo cáo đã lưu'],
  ['SAR97_M23', 'Thời gian điểm danh'],
  ['SAR97_M24', 'Lịch học, ngày nghỉ'],
  ['SAR97_M25', 'Giáo viên / nhân viên'],
  ['SAR97_M29', 'Nhật ký đồng bộ'],
  ['SAR97_M30', 'Người dùng'],
].map(([id, name]) => ({
  id,
  ref: 'R-97 / checklist 13.2 · mục 20 #16',
  caseName: `[${name}] Lọc/search rồi sang màn khác, quay lại → bộ lọc về mặc định`,
  priority: 'P1',
  prerequisites: 'Đã đăng nhập alias admin_A trên https://i-attendance.ddns.net/sgddtlangson',
  testData: 'Từ khóa thăm dò R97KHONGCO; hoặc đổi dropdown trường khác mặc định',
  steps: [
    `1. Mở màn «${name}» bằng menu.`,
    '2. Ghi nhận ô tìm / bộ lọc / danh sách mặc định.',
    '3. Nhập từ khóa R97KHONGCO hoặc đổi bộ lọc khác mặc định, áp dụng lọc.',
    '4. Sang màn Thống kê bằng menu.',
    `5. Quay lại màn «${name}» bằng menu.`,
    '6. Quan sát ô tìm, bộ lọc, danh sách và trang.',
  ].join('\n'),
  expectedResult: 'Về A: ô tìm trống, mọi bộ lọc về mặc định ban đầu, danh sách chưa lọc, trang về trang đầu.',
  technique: 'CL',
  coverage: 'State / Filter persist',
}));

async function upsertSheet(wb, name, rows) {
  let ws = wb.getWorksheet(name);
  if (!ws) {
    ws = wb.addWorksheet(name);
    styleHeader(ws);
  } else if (!ws.getRow(1).getCell(1).value) {
    styleHeader(ws);
  }
  return addCases(ws, rows);
}

const cd = new ExcelJS.Workbook();
await cd.xlsx.readFile(CD_XLSX);
const cdAdded = await upsertSheet(cd, 'R97-Loc-Reset', CASES.map(tcRow));
await cd.xlsx.writeFile(CD_XLSX);

const sa = new ExcelJS.Workbook();
await sa.xlsx.readFile(SA_XLSX);
const saAdded = await upsertSheet(sa, 'R97-Loc-Reset', SA_CASES);
await sa.xlsx.writeFile(SA_XLSX);

console.log(JSON.stringify({ congDucAdded: cdAdded, smartAttendAdded: saAdded, congDucTotal: CASES.length, smartAttendTotal: SA_CASES.length }));

import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(path.join(path.dirname(fileURLToPath(import.meta.url)), '../../../package.json'));
const ExcelJS = require('exceljs');

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, '..', 'testcase_MTTQ.xlsx');
const SHEET = 'Cảnh báo nghi trùng';
const draft = JSON.parse(fs.readFileSync(path.join(HERE, '.draft_canh-bao-nghi-trung.json'), 'utf8'));

const HEADERS = [
  'ID', 'Requirement / Rule Ref', 'Tên Test Case (scenario)', 'Độ ưu tiên',
  'Điều kiện tiên quyết', 'Test Data', 'Các bước thực hiện', 'Kết quả mong đợi',
  'Kỹ thuật', 'Coverage Category', 'Kết quả Dev',
];
const WIDTHS = [20, 22, 48, 12, 40, 35, 55, 55, 12, 18, 14];
const MAX = 2000;

const wb = new ExcelJS.Workbook();
const overview = wb.addWorksheet('Tổng quan');
overview.addRow(['Tổng quan test — cập nhật tự động từ các sheet chức năng và sheet Report']);
overview.addRow([]);
overview.addRow(['Chức năng (tên sheet)', 'Số case', 'Passed', 'Failed', 'Blocked', 'Chưa chạy', 'Tỉ lệ Passed', 'Lần chạy cuối']);
const q = `'${SHEET}'`;
overview.addRow([
  SHEET,
  { formula: `COUNTIF(${q}!A2:A${MAX},"*_*")` },
  { formula: `COUNTIF(${q}!K2:K${MAX},"Passed")` },
  { formula: `COUNTIF(${q}!K2:K${MAX},"Failed")` },
  { formula: `COUNTIF(${q}!K2:K${MAX},"Blocked")` },
  { formula: 'B4-C4-D4-E4' },
  { formula: 'IF(B4=0,0,C4/B4)' },
  { formula: `IF(COUNTIF(Report!D2:D${MAX},A4)=0,"",MAXIFS(Report!A2:A${MAX},Report!D2:D${MAX},A4))` },
]);

const report = wb.addWorksheet('Report');
report.addRow(['Thời điểm chạy', 'Môi trường (URL)', 'Tài khoản (alias)', 'Chức năng (tên sheet)', 'ID case', 'Trạng thái', 'Mã bug / Link Azure', 'Ghi chú']);

const ws = wb.addWorksheet(SHEET);
ws.addRow(HEADERS);
HEADERS.forEach((_, i) => { ws.getColumn(i + 1).width = WIDTHS[i]; });
ws.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
ws.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } };

let lastGroup = null;
for (const tc of draft.testcases) {
  if (tc.group !== lastGroup) {
    lastGroup = tc.group;
    const row = ws.addRow([tc.group]);
    ws.mergeCells(row.number, 1, row.number, 11);
    row.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    row.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2E75B6' } };
  }
  const row = ws.addRow([
    tc.id, tc.ref, tc.caseName, tc.priority, tc.prerequisites, tc.testData,
    tc.steps, tc.expectedResult, tc.technique, tc.coverage, '',
  ]);
  row.alignment = { wrapText: true, vertical: 'top' };
  row.getCell(11).dataValidation = {
    type: 'list',
    allowBlank: true,
    formulae: ['"Passed,Failed,Blocked,Not test"'],
  };
}

wb.addWorksheet('Case bổ sung').addRow(['Ngày thêm', 'Người thêm', 'Nguồn', ...HEADERS]);
wb.addWorksheet('Bug tự phát hiện').addRow(['Mã bug', 'Ngày phát hiện', 'Người phát hiện', 'Cách phát hiện', 'Màn hình / chức năng', 'Môi trường (URL)', 'Tóm tắt', 'Bước tái hiện', 'Thực tế', 'Mong đợi', 'Bằng chứng', 'Mức độ (QA chọn)', 'QA xác nhận', 'Mã ADO', 'Link Azure', 'Trạng thái', 'Ghi chú']);
const guide = wb.addWorksheet('Hướng dẫn');
guide.addRow(['Hướng dẫn dùng workbook']);
guide.addRow(['Chạy một case', 'Ghi Passed / Failed / Blocked / Not test vào cột Kết quả Dev. Thêm một dòng vào sheet Report.']);
guide.addRow(['Không ghi mật khẩu, email thật hay dữ liệu cá nhân. Dùng alias tài khoản.']);

await wb.xlsx.writeFile(OUT);
console.log('Đã tạo', OUT, draft.testcases.length, 'case');

// Thêm / làm mới sheet «Hủy hồ sơ nhập sai» trong workbook chung testcase_MTTQ.xlsx.
// Mở workbook có sẵn — KHÔNG dựng lại — để giữ nguyên các sheet khác, lịch sử Report và cột Kết quả đã ghi.
// Chạy: node projects/MTTQ/testcases/huy-ho-so/xuat-testcase-excel.mjs
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { testcases } from './tc-data/cases.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(HERE, '../../../../package.json'));
const ExcelJS = require('exceljs');

const OUT = path.join(HERE, '..', 'testcase_MTTQ.xlsx');
const SHEET = 'Hủy hồ sơ nhập sai';
const MAX = 2000;
const HEADERS = [
  'ID', 'Requirement / Rule Ref', 'Tên Test Case (scenario)', 'Độ ưu tiên',
  'Điều kiện tiên quyết', 'Test Data', 'Các bước thực hiện', 'Kết quả mong đợi',
  'Kỹ thuật', 'Coverage Category', 'Kết quả Dev',
  'Kết quả thực tế (lần chạy cuối)', 'Bằng chứng',
];
const WIDTHS = [14, 24, 48, 10, 45, 35, 60, 60, 10, 18, 14, 70, 45];

const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(OUT);

// Giữ kết quả đã chạy (cột K trạng thái, L thực tế, M bằng chứng) nếu sheet đã tồn tại.
const ketQuaCu = {};
const cu = wb.getWorksheet(SHEET);
if (cu) {
  cu.eachRow((r) => { const id = r.getCell(1).value; if (id && r.getCell(11).value) ketQuaCu[id] = [11, 12, 13].map((c) => r.getCell(c).value || ''); });
  wb.removeWorksheet(cu.id);
}

const ws = wb.addWorksheet(SHEET);
ws.addRow(HEADERS);
HEADERS.forEach((_, i) => { ws.getColumn(i + 1).width = WIDTHS[i]; });
ws.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
ws.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } };
ws.getRow(1).alignment = { wrapText: true, vertical: 'middle', horizontal: 'center' };
ws.views = [{ state: 'frozen', ySplit: 1 }];

let lastGroup = null;
for (const tc of testcases) {
  if (tc.group !== lastGroup) {
    lastGroup = tc.group;
    const g = ws.addRow([tc.group]);
    ws.mergeCells(g.number, 1, g.number, 13);
    g.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    g.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2E75B6' } };
  }
  const row = ws.addRow([
    tc.id, tc.ref, tc.caseName, tc.priority, tc.prerequisites, tc.testData,
    tc.steps, tc.expectedResult, tc.technique, tc.coverage, ...(ketQuaCu[tc.id] || ['', '', '']),
  ]);
  row.alignment = { wrapText: true, vertical: 'top' };
  row.getCell(11).dataValidation = { type: 'list', allowBlank: true, formulae: ['"Passed,Failed,Blocked,Not test"'] };
}

// Đặt sheet ngay sau các sheet chức năng đã có (trước «Case bổ sung»).
const ds = wb.worksheets.filter((w) => w.id !== ws.id);
const viTri = ds.findIndex((w) => w.name === 'Case bổ sung');
const thuTu = [...ds];
thuTu.splice(viTri < 0 ? thuTu.length : viTri, 0, ws);
thuTu.forEach((w, i) => { w.orderNo = i; });

// Dòng Tổng quan: công thức đếm từ sheet chức năng và sheet Report.
const tq = wb.getWorksheet('Tổng quan');
let dong = null;
tq.eachRow((r, i) => { if (r.getCell(1).value === SHEET) dong = i; });
if (!dong) dong = tq.rowCount + 1;
const q = `'${SHEET}'`;
tq.getRow(dong).values = [
  SHEET,
  { formula: `COUNTIF(${q}!A2:A${MAX},"*_*")` },
  { formula: `COUNTIF(${q}!K2:K${MAX},"Passed")` },
  { formula: `COUNTIF(${q}!K2:K${MAX},"Failed")` },
  { formula: `COUNTIF(${q}!K2:K${MAX},"Blocked")` },
  { formula: `B${dong}-C${dong}-D${dong}-E${dong}` },
  { formula: `IF(B${dong}=0,0,C${dong}/B${dong})` },
  { formula: `IF(COUNTIF(Report!D2:D${MAX},A${dong})=0,"",MAXIFS(Report!A2:A${MAX},Report!D2:D${MAX},A${dong}))` },
];

await wb.xlsx.writeFile(OUT);
console.log(`Đã ghi sheet «${SHEET}» (${testcases.length} case) vào ${OUT}; Tổng quan dòng ${dong}`);

/**
 * Xuất gia tăng chỉ 4 sheet tài liệu sau D-102 — không load wave khác.
 * Giữ cột K/L theo ID. node projects/HKG/testcases/imeeting/xuat-tl-d102.js
 */
const path = require('path');
const fs = require('fs');
const ExcelJS = require(path.join(__dirname, '..', '..', '..', '..', 'node_modules', 'exceljs'));
const QC = require('./tc-data/quy-chuan.js');

const OUT = path.join(__dirname, '..', 'testcase_HKG.xlsx');
const SHEETS = [
  { name: 'Tài liệu phiên - Chủ đề, duyệt', data: require('./tc-data/tlc') },
  { name: 'Tài liệu phiên - Tệp, nhóm', data: require('./tc-data/tlt') },
  { name: 'Trong phiên - Tài liệu', data: require('./tc-data/tlp') },
  { name: 'Ghi chú & Tài liệu cá nhân', data: require('./tc-data/gcn') },
];

const COLS = [
  { header: 'ID', width: 20 }, { header: 'Requirement / Rule Ref', width: 18 },
  { header: 'Tên Test Case (scenario)', width: 48 }, { header: 'Độ ưu tiên', width: 10 },
  { header: 'Điều kiện tiên quyết', width: 40 }, { header: 'Test Data', width: 35 },
  { header: 'Các bước thực hiện', width: 55 }, { header: 'Kết quả mong đợi', width: 55 },
  { header: 'Kỹ thuật', width: 10 }, { header: 'Coverage Category', width: 18 },
  { header: 'Kết quả Dev', width: 14 }, { header: 'Kết quả thực tế', width: 55 },
];
const HEADER_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } };
const GROUP_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2E75B6' } };
const WHITE = { color: { argb: 'FFFFFFFF' }, bold: true };
const WRAP = { wrapText: true, vertical: 'top' };

function oldResults(ws) {
  const m = new Map();
  if (!ws) return m;
  ws.eachRow((row, i) => {
    if (i === 1) return;
    const id = String(row.getCell(1).value || '');
    if (/_\d+$/.test(id)) m.set(id, { k: row.getCell(11).value, l: row.getCell(12).value });
  });
  return m;
}

function fillSheet(ws, data, results) {
  ws.spliceRows(1, ws.rowCount || 1);
  ws.columns = COLS.map((c) => ({ header: c.header, width: c.width }));
  const r1 = ws.getRow(1);
  r1.values = COLS.map((c) => c.header);
  r1.height = 30;
  r1.eachCell((cell) => { cell.fill = HEADER_FILL; cell.font = { ...WHITE, size: 11 }; cell.alignment = { ...WRAP, horizontal: 'center' }; });
  ws.views = [{ state: 'frozen', ySplit: 1 }];
  let group = null;
  let n = 0;
  for (const tc0 of data) {
    const tc = {
      ...tc0,
      caseName: QC.apply(tc0.caseName),
      prerequisites: QC.apply(tc0.prerequisites),
      testData: QC.apply(tc0.testData),
      steps: QC.apply(tc0.steps),
      expectedResult: QC.apply(tc0.expectedResult),
    };
    if (tc.group !== group) {
      group = tc.group;
      const g = ws.addRow([tc.group]);
      ws.mergeCells(`A${g.number}:L${g.number}`);
      g.getCell(1).fill = GROUP_FILL;
      g.getCell(1).font = { ...WHITE, size: 11 };
      g.height = 22;
    }
    const prev = results.get(tc.id) || {};
    const row = ws.addRow([
      tc.id, tc.ref, tc.caseName, tc.priority, tc.prerequisites, tc.testData,
      tc.steps, tc.expectedResult, tc.technique, tc.coverage, prev.k || '', prev.l || '',
    ]);
    const lines = Math.max(...[tc.steps, tc.expectedResult, tc.prerequisites, tc.testData].map((t) => String(t || '').split('\n').length));
    row.height = Math.min(409, Math.max(20, lines * 16));
    row.eachCell({ includeEmpty: true }, (cell) => { cell.alignment = WRAP; });
    n++;
  }
  return n;
}

(async () => {
  if (!fs.existsSync(OUT)) throw new Error('Thiếu workbook ' + OUT);
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(OUT);
  let total = 0;
  for (const s of SHEETS) {
    let ws = wb.getWorksheet(s.name);
    if (!ws) ws = wb.addWorksheet(s.name);
    const old = oldResults(ws);
    const n = fillSheet(ws, s.data, old);
    total += n;
    console.log(s.name + ': ' + n);
  }
  await wb.xlsx.writeFile(OUT);
  console.log('OK ' + OUT + ' · cập nhật ' + total + ' dòng TL (D-102)');
})().catch((e) => { console.error(e); process.exit(1); });

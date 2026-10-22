/**
 * Xuất workbook chung `projects/HKG/testcases/testcase_HKG.xlsx` (gen-testcase manual · Phase 7)
 * Cấu trúc: Tổng quan · 1 sheet/chức năng (12 cột).
 * Case phát sinh và bug khi chạy ghi thẳng vào sheet chức năng. Kết quả chạy ghi ở cột K/L.
 *
 * Workbook đã có → chỉ THAY sheet chức năng, GIỮ cột K/L (Kết quả Dev / Kết quả thực tế) theo ID
 * (K-06: không mất kết quả đã chạy).
 *
 *   node projects/HKG/testcases/imeeting/xuat-testcase-excel.js
 */
const path = require('path');
const fs = require('fs');
const ExcelJS = require(path.join(__dirname, '..', '..', '..', '..', 'node_modules', 'exceljs'));

const OUT = path.join(__dirname, '..', 'testcase_HKG.xlsx');
const MAX_ROW = 2000;

// Dữ liệu gốc + sửa review Jordan vòng 1 (tc-data/index.js)
const TC = require('./tc-data/index.js');
// D-31/D-32/D-33 (2026-10-12): câu đã chốt thôi là PENDING — chữ ra Excel đi qua đây (K-06, không sửa tc-data gốc)
const QC = require('./tc-data/quy-chuan.js');
const SHEETS = [
  { name: 'Loại phiên họp', data: TC.lph },
  { name: 'Phòng họp', data: TC.ph },
  { name: 'Khách mời', data: TC.km },
  // Wave 2 Phiên họp — blueprint wave 2 + sửa Jordan W2 #1–#30 + phát sinh #31–#39 (QA chốt 2026-10-07)
  { name: 'Phiên họp - Danh sách', data: require('./tc-data/dsp') },
  { name: 'Phiên họp - Tạo sửa', data: require('./tc-data/tsp') },
  { name: 'Phiên họp - Vòng đời', data: require('./tc-data/vdp') },
  // Wave 3 Người tham dự — blueprint wave 3 + sửa Jordan W3 #1–#127 (QA chọn «tất cả» 2026-10-07)
  { name: 'Màn chờ', data: require('./tc-data/mc') },
  { name: 'Ủy quyền', data: require('./tc-data/uq') },
  { name: 'Trong phiên - Điều hành', data: require('./tc-data/dhp') },
  { name: 'Trong phiên - Diễn biến', data: require('./tc-data/dbp') },
  // Wave 4 Tài liệu — blueprint wave 4 + khảo sát UI 2026-10-08 + sửa Jordan W4 #1–#117 + phát sinh 28 case (QA chọn «tất cả» 2026-10-08)
  { name: 'Tài liệu phiên - Chủ đề, duyệt', data: require('./tc-data/tlc') },
  { name: 'Tài liệu phiên - Tệp, nhóm', data: require('./tc-data/tlt') },
  { name: 'Quản trị phiên', data: require('./tc-data/qtp') },
  { name: 'Trong phiên - Tài liệu', data: require('./tc-data/tlp') },
  { name: 'Ghi chú & Tài liệu cá nhân', data: require('./tc-data/gcn') },
  // Wave 5 Phiếu — blueprint wave 5 + khảo sát UI 2026-10-08 + sửa Jordan W5 #1–#92 + phát sinh 13 case (QA chọn «tất cả» 2026-10-08)
  { name: 'Mẫu phiếu', data: require('./tc-data/mp') },
  { name: 'Phiếu - Danh sách & form', data: require('./tc-data/plq') },
  { name: 'Phiếu - Biểu quyết & kết quả', data: require('./tc-data/plb') },
  { name: 'Phiếu trong phiên', data: require('./tc-data/plp') },
  // Wave 6 Giấy mời · Sơ đồ · Kết luận · Thư viện — blueprint wave 6 + khảo sát UI 2026-10-08 + sửa Jordan W6 (QA ủy quyền bỏ cổng — D-30)
  { name: 'Giấy mời & Email', data: require('./tc-data/gme') },
  { name: 'Sơ đồ chỗ ngồi', data: require('./tc-data/sdc') },
  { name: 'Kết luận', data: require('./tc-data/kl') },
  { name: 'Thư viện tài liệu', data: require('./tc-data/tvt') },
  // Wave 7 Đăng nhập · Trang chủ · Lịch họp · Nhắn tin & Hỗ trợ · Phân quyền tổng — blueprint wave 7 + sửa Jordan W7 (QA ủy quyền bỏ cổng — D-30)
  { name: 'Đăng nhập', data: require('./tc-data/dn') },
  { name: 'Trang chủ', data: require('./tc-data/tch') },
  { name: 'Lịch họp', data: require('./tc-data/lh') },
  { name: 'Nhắn tin & Hỗ trợ', data: require('./tc-data/nth') },
  { name: 'Phân quyền tổng', data: require('./tc-data/pq') },
];

const COLS = [
  { header: 'ID', key: 'id', width: 20 },
  { header: 'Requirement / Rule Ref', key: 'ref', width: 18 },
  { header: 'Tên Test Case (scenario)', key: 'caseName', width: 48 },
  { header: 'Độ ưu tiên', key: 'priority', width: 10 },
  { header: 'Điều kiện tiên quyết', key: 'prerequisites', width: 40 },
  { header: 'Test Data', key: 'testData', width: 35 },
  { header: 'Các bước thực hiện', key: 'steps', width: 55 },
  { header: 'Kết quả mong đợi', key: 'expectedResult', width: 55 },
  { header: 'Kỹ thuật', key: 'technique', width: 10 },
  { header: 'Coverage Category', key: 'coverage', width: 18 },
  { header: 'Kết quả Dev', key: 'resultDev', width: 14 },
  { header: 'Kết quả thực tế', key: 'actualResult', width: 55 },
];

const HEADER_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } };
const GROUP_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2E75B6' } };
const WHITE = { color: { argb: 'FFFFFFFF' }, bold: true };
const WRAP = { wrapText: true, vertical: 'top' };

function headerRow(ws, headers, widths) {
  ws.columns = headers.map((h, i) => ({ header: h, width: widths[i] }));
  const r = ws.getRow(1);
  r.height = 30;
  r.eachCell((cell) => {
    cell.fill = HEADER_FILL;
    cell.font = { ...WHITE, size: 11 };
    cell.alignment = { ...WRAP, horizontal: 'center' };
  });
  ws.views = [{ state: 'frozen', ySplit: 1 }];
}

async function loadOld() {
  if (!fs.existsSync(OUT)) return null;
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(OUT);
  return wb;
}

// Lấy kết quả đã chạy (K, L) theo ID từ sheet cũ — không để mất khi sinh lại
function oldResults(oldWb, sheetName) {
  const m = new Map();
  const ws = oldWb && oldWb.getWorksheet(sheetName);
  if (!ws) return m;
  ws.eachRow((row, i) => {
    if (i === 1) return;
    const id = String(row.getCell(1).value || '');
    if (/_\d+$/.test(id)) m.set(id, { k: row.getCell(11).value, l: row.getCell(12).value });
  });
  return m;
}

function copySheet(src, dst) {
  src.columns.forEach((col, i) => { if (col && col.width) dst.getColumn(i + 1).width = col.width; });
  src.eachRow({ includeEmpty: false }, (row, i) => {
    const r = dst.getRow(i);
    row.eachCell({ includeEmpty: true }, (cell, j) => {
      r.getCell(j).value = cell.value;
      r.getCell(j).style = cell.style;
    });
    r.height = row.height;
  });
}

function writeFunctionSheet(wb, name, data, results) {
  const ws = wb.addWorksheet(name);
  headerRow(ws, COLS.map((c) => c.header), COLS.map((c) => c.width));
  let group = null;
  for (const tc0 of data) {
    const tc = { ...tc0, caseName: QC.apply(tc0.caseName), prerequisites: QC.apply(tc0.prerequisites), testData: QC.apply(tc0.testData), steps: QC.apply(tc0.steps), expectedResult: QC.apply(tc0.expectedResult) };
    if (tc.group !== group) {
      group = tc.group;
      const g = ws.addRow([tc.group]);
      ws.mergeCells(`A${g.number}:L${g.number}`);
      g.getCell(1).fill = GROUP_FILL;
      g.getCell(1).font = { ...WHITE, size: 11 };
      g.getCell(1).alignment = { wrapText: true, vertical: 'middle' };
      g.height = 22;
    }
    const old = results.get(tc.id) || {};
    const row = ws.addRow([tc.id, tc.ref, tc.caseName, tc.priority, tc.prerequisites, tc.testData, tc.steps, tc.expectedResult, tc.technique, tc.coverage, old.k || '', old.l || '']);
    const lines = Math.max(...[tc.steps, tc.expectedResult, tc.prerequisites, tc.testData].map((t) => String(t || '').split('\n').length));
    row.height = Math.min(409, Math.max(20, lines * 16));
    row.eachCell({ includeEmpty: true }, (cell) => { cell.alignment = WRAP; });
    row.getCell(11).dataValidation = { type: 'list', allowBlank: true, formulae: ['"Passed,Failed,Blocked,Not test"'] };
  }
  return ws;
}

function writeOverview(wb, names) {
  const ws = wb.addWorksheet('Tổng quan');
  ws.addRow(['Tổng quan test — cập nhật từ các sheet chức năng']);
  ws.addRow([]);
  ws.addRow(['Chức năng (tên sheet)', 'Số case', 'Passed', 'Failed', 'Blocked', 'Chưa chạy', 'Tỉ lệ Passed']);
  names.forEach((n) => {
    const r = ws.rowCount + 1;
    const q = `'${n}'`;
    ws.addRow([
      n,
      { formula: `COUNTIF(${q}!A2:A${MAX_ROW},"*_*")` },
      { formula: `COUNTIF(${q}!K2:K${MAX_ROW},"Passed")` },
      { formula: `COUNTIF(${q}!K2:K${MAX_ROW},"Failed")` },
      { formula: `COUNTIF(${q}!K2:K${MAX_ROW},"Blocked")` },
      { formula: `B${r}-C${r}-D${r}-E${r}` },
      { formula: `IF(B${r}=0,0,C${r}/B${r})` },
    ]);
  });
  ws.addRow([]);
  ws.addRow(['Case phát sinh khi chạy nằm trên sheet chức năng, cùng 12 cột, và được tính trong Số case.']);
  [34, 12, 10, 10, 10, 12, 14].forEach((w, i) => (ws.getColumn(i + 1).width = w));
  ws.getRow(1).font = { bold: true, size: 13 };
  ws.getRow(3).eachCell((c) => { c.fill = HEADER_FILL; c.font = WHITE; });
}

const DROP = new Set(['Tổng quan', 'Report', 'Hướng dẫn', 'Sổ trạng thái run', 'Case bổ sung', 'Bug tự phát hiện', 'Lịch sử batch', 'Phân lô 15-10', 'Tiến độ bổ sung', 'Điều kiện 334 case', 'Điều tra 493 case', 'Nhập kết quả lịch sử']);

(async () => {
  const old = await loadOld();
  const wb = new ExcelJS.Workbook();
  writeOverview(wb, SHEETS.map((s) => s.name).concat(old ? old.worksheets.map((w) => w.name).filter((n) => !DROP.has(n) && !SHEETS.some((s) => s.name === n)) : []));
  // Sheet chức năng (giữ K/L cũ theo ID)
  let total = 0;
  for (const s of SHEETS) {
    writeFunctionSheet(wb, s.name, s.data, oldResults(old, s.name));
    total += s.data.length;
  }
  // Sheet chức năng của wave khác đã có → chép nguyên
  if (old) {
    for (const w of old.worksheets) {
      if (DROP.has(w.name) || SHEETS.some((s) => s.name === w.name)) continue;
      copySheet(w, wb.addWorksheet(w.name));
    }
  }
  await wb.xlsx.writeFile(OUT);
  console.log(`✓ ${OUT} — ${total} TC / ${SHEETS.length} sheet chức năng`);
})().catch((e) => { console.error(e); process.exit(1); });

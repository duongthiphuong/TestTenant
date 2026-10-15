/** Cập nhật đúng ô testcase chịu ảnh hưởng D-38/D-39; giữ K/L và Report. */
const path = require('path');
const ExcelJS = require(path.join(__dirname, '..', '..', '..', '..', 'node_modules', 'exceljs'));
const QC = require('./tc-data/quy-chuan');
const OUT = path.join(__dirname, '..', 'testcase_HKG.xlsx');
const GROUPS = [
  ['Ủy quyền', require('./tc-data/uq')],
  ['Màn chờ', require('./tc-data/mc')],
  ['Lịch họp', require('./tc-data/lh')],
  ['Phân quyền tổng', require('./tc-data/pq')],
  ['Phiếu trong phiên', require('./tc-data/plp')],
  ['Sơ đồ chỗ ngồi', require('./tc-data/sdc')],
];
const KEYS = ['id', 'ref', 'caseName', 'priority', 'prerequisites', 'testData', 'steps', 'expectedResult', 'technique', 'coverage'];
const selected = (tc) => /Q-HKG-(108|182)|D-38|D-39/.test(JSON.stringify(tc));
const norm = (x) => x == null ? '' : String(x);

(async () => {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(OUT);
  const changes = [];
  const newCases = [];
  const seen = new Set();
  const preserved = new Map();
  for (const [name, cases] of GROUPS) {
    const ws = wb.getWorksheet(name);
    if (!ws) throw new Error(`Thiếu sheet: ${name}`);
    const rows = new Map();
    ws.eachRow((row) => {
      const id = norm(row.getCell(1).value);
      if (/^HKG_\w+_\d+[a-z]?$/.test(id)) {
        if (rows.has(id) || seen.has(id)) throw new Error(`ID trùng: ${id}`);
        rows.set(id, row);
        seen.add(id);
      }
    });
    for (const tc of cases.filter(selected)) {
      const row = rows.get(tc.id);
      if (!row) {
        if (tc.id === 'HKG_PLP_57b' && name === 'Phiếu trong phiên') {
          newCases.push({ ws, tc });
          continue;
        }
        throw new Error(`Không tìm thấy ${tc.id} trong ${name}`);
      }
      preserved.set(tc.id, [row.getCell(11).value, row.getCell(12).value]);
      for (let i = 1; i < KEYS.length; i++) {
        const key = KEYS[i];
        const next = QC.apply(tc[key]);
        const cell = row.getCell(i + 1);
        if (norm(cell.value) !== norm(next)) {
          changes.push({ id: tc.id, column: key, cell, next });
        }
      }
    }
  }
  const byColumn = {};
  for (const c of changes) byColumn[c.column] = (byColumn[c.column] || 0) + 1;
  console.log(JSON.stringify({ existingCases: preserved.size, newIDs: newCases.map(x => x.tc.id), changedCells: changes.length, byColumn, ids: [...new Set(changes.map(c => c.id))] }, null, 2));
  if (!process.argv.includes('--apply')) return;
  for (const c of changes) c.cell.value = c.next;
  for (const { ws, tc } of newCases) {
    const group = ws.addRow(['Bổ sung D-39 · Hướng 2 khi Hủy phiên']);
    ws.mergeCells(`A${group.number}:L${group.number}`);
    group.height = 22;
    group.getCell(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2E75B6' } };
    group.getCell(1).font = { color: { argb: 'FFFFFFFF' }, bold: true, size: 11 };
    const row = ws.addRow(KEYS.map(key => QC.apply(tc[key])));
    row.height = Math.min(409, Math.max(20, ...['steps', 'expectedResult', 'prerequisites', 'testData'].map(key => norm(tc[key]).split('\n').length * 16)));
    row.eachCell({ includeEmpty: true }, cell => { cell.alignment = { wrapText: true, vertical: 'top' }; });
    row.getCell(11).dataValidation = { type: 'list', allowBlank: true, formulae: ['"Passed,Failed,Blocked,Not test"'] };
  }
  for (const [id, before] of preserved) {
    const row = GROUPS.map(([name]) => wb.getWorksheet(name)).flatMap(ws => {
      const result = [];
      ws.eachRow(r => { if (r.getCell(1).value === id) result.push(r); });
      return result;
    })[0];
    if (!row || norm(row.getCell(11).value) !== norm(before[0]) || norm(row.getCell(12).value) !== norm(before[1])) throw new Error(`K/L bị thay đổi: ${id}`);
  }
  await wb.xlsx.writeFile(OUT);
  console.log('Đã cập nhật workbook; không sửa K/L hoặc Report.');
})().catch(e => { console.error(e); process.exitCode = 1; });

/**
 * Ghi kết quả vào testcase_HKG.xlsx: node w1-write-xlsx.js "<tên sheet>" <thư mục kết quả cũ → mới…>
 * Lượt sau ghi đè lượt trước theo ID. Cột K = Passed/Failed/Blocked; cột L chỉ điền khi Failed/Blocked (một câu ngắn).
 * Lượt chỉ có lỗi dụng cụ/mạng (BLOCKED «lỗi dụng cụ») KHÔNG ghi đè kết quả hợp lệ trước đó.
 */
const fs = require('fs'), path = require('path');
const E = require(path.join(__dirname, '..', '..', 'node_modules', 'exceljs'));
const LAB = { PASS: 'Passed', FAIL: 'Failed', BLOCKED: 'Blocked', 'NOT TEST': 'Not test' };
(async () => {
  const [sheet, ...dirs] = process.argv.slice(2); const M = {};
  for (const d of dirs) for (const r of JSON.parse(fs.readFileSync(path.join(__dirname, 'results', d, 'RESULT.json'), 'utf8')).results) {
    r.id = r.id.replace(/_(\d)$/, '_0$1');
    if (r.status === 'BLOCKED' && /^lỗi dụng cụ/.test(r.actual) && M[r.id] && M[r.id].status !== 'BLOCKED') continue; M[r.id] = r;
  }
  const wb = new E.Workbook(); const f = path.join(__dirname, 'testcases', 'testcase_HKG.xlsx'); await wb.xlsx.readFile(f); let n = 0; const miss = new Set(Object.keys(M));
  wb.getWorksheet(sheet).eachRow((row) => { const id = String(row.getCell(1).value); const r = M[id]; if (!r) return; miss.delete(id); n++;
    row.getCell(11).value = LAB[r.status] || r.status;
    row.getCell(12).value = (r.status === 'FAIL' || r.status === 'BLOCKED') ? String(r.actual).replace(/\s+/g, ' ').slice(0, 400) + (r.note ? ' · ' + r.note : '') : (r.note && /Spec mismatch|chập chờn/i.test(r.note) ? r.note : null); });
  await wb.xlsx.writeFile(f); console.log('đã ghi', n, 'case vào sheet', sheet, miss.size ? '· ID không có trong sheet: ' + [...miss].join(',') : '');
})();

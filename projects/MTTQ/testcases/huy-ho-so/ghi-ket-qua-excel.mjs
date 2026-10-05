// Ghi kết quả một lượt run-tc vào sheet «Hủy hồ sơ nhập sai»: cột K trạng thái, L thực tế, M bằng chứng.
// Dùng chung cho run-int07.mjs (gọi ghiKetQua) và chạy tay để điền ngược:
//   node projects/MTTQ/testcases/huy-ho-so/ghi-ket-qua-excel.mjs <RUN_ID>
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '../../../..');
const ExcelJS = createRequire(path.join(REPO, 'package.json'))('exceljs');
export const SHEET = 'Hủy hồ sơ nhập sai';
export const XLSX_PATH = path.join(REPO, 'projects/MTTQ/testcases/testcase_MTTQ.xlsx');
export const EXTRA_HEADERS = ['Kết quả thực tế (lần chạy cuối)', 'Bằng chứng'];

export function thucTe(runId, r) {
  return [`[${runId}] ${r.status}${r.cause ? ' · ' + r.cause : ''}`, r.actual || '', r.obs ? `Quan sát: ${r.obs}` : ''].filter(Boolean).join('\n');
}

export async function ghiKetQua(runId, results, { invalidated = false, report = true, base, account } = {}) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX_PATH);
  const ws = wb.getWorksheet(SHEET);
  EXTRA_HEADERS.forEach((h, i) => {
    const c = ws.getRow(1).getCell(12 + i);
    c.value = h;
    c.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } };
    c.alignment = { wrapText: true, vertical: 'middle', horizontal: 'center' };
  });
  ws.getColumn(12).width = 70;
  ws.getColumn(13).width = 45;
  ws.eachRow((row, i) => {
    if (i === 1) return;
    const r = results.find((x) => x.id === String(row.getCell(1).value || ''));
    if (!r) return;
    row.getCell(11).value = invalidated ? 'Blocked' : r.status;
    row.getCell(12).value = invalidated ? `[${runId}] INVALIDATED — không dùng số liệu lượt này` : thucTe(runId, r);
    row.getCell(13).value = r.evidence || '';
    row.getCell(12).alignment = { wrapText: true, vertical: 'top' };
    row.getCell(13).alignment = { wrapText: true, vertical: 'top' };
    if (r.status === 'Failed' && !invalidated) row.getCell(12).font = { color: { argb: 'FFC00000' } };
  });
  if (report) {
    const rp = wb.getWorksheet('Report');
    const when = new Date().toISOString();
    for (const r of results) rp.addRow([when, base, account, SHEET, r.id, invalidated ? 'Blocked' : r.status, '', `${r.cause ? '[' + r.cause + '] ' : ''}${r.actual || ''}`.slice(0, 300)]);
  }
  await wb.xlsx.writeFile(XLSX_PATH);
}

// Chạy tay: điền ngược từ results.json của một lượt (không thêm dòng Report — lượt đó đã ghi Report lúc chạy)
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const runId = process.argv[2];
  if (!runId) { console.error('Cần RUN_ID'); process.exit(2); }
  const dir = path.join(REPO, 'projects/MTTQ/results/huy-ho-so', runId);
  const results = JSON.parse(fs.readFileSync(path.join(dir, 'results.json'), 'utf8'));
  const inval = /INVALIDATED/.test(fs.readFileSync(path.join(dir, 'BATCH-REPORT.md'), 'utf8').split('\n').slice(0, 4).join('\n'));
  await ghiKetQua(runId, results, { invalidated: inval, report: false });
  console.log(`Đã điền ${results.length} case từ ${runId}${inval ? ' (INVALIDATED)' : ''}`);
}

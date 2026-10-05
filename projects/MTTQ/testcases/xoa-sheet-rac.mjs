/**
 * Xóa sheet phụ không phải module: Report, Hướng dẫn, Case bổ sung, Bug tự phát hiện.
 * Không đụng sheet đang có testcase.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { ghiSheet } from '../../../shared/workbook-mau/ghi-sheet.mjs';

const require = createRequire(import.meta.url);
const ExcelJS = require(process.env.TEMP + '/qc-xlsx/node_modules/exceljs');
const XLSX = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'testcase_MTTQ.xlsx');
const XOA = ['Report', 'Hướng dẫn', 'Case bổ sung', 'Bug tự phát hiện'];

function textOf(v) {
  if (v == null) return '';
  if (typeof v === 'object' && v.richText) return v.richText.map((t) => t.text).join('');
  if (typeof v === 'object' && v.text) return String(v.text);
  if (typeof v === 'object' && v.formula) return '';
  return String(v);
}

const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(XLSX);
for (const name of XOA) {
  const ws = wb.getWorksheet(name);
  if (ws) wb.removeWorksheet(ws.id);
}
const ov = wb.getWorksheet('Tổng quan');
ov.getCell(1, 1).value = 'Tổng quan test — cập nhật tự động từ các sheet chức năng';
ov.eachRow((row, i) => {
  if (i < 4) return;
  const h = row.getCell(8).value;
  const formula = h && typeof h === 'object' ? h.formula || '' : '';
  if (String(formula).includes('Report!')) row.getCell(8).value = null;
});
let cut = 0;
ov.eachRow((row, i) => {
  const a = textOf(row.getCell(1).value);
  if (!cut && (a.startsWith('Thêm chức năng mới') || a.startsWith('Bug tự phát hiện') || a.startsWith('Case bổ sung'))) cut = i;
});
if (cut > 4) {
  const n = ov.rowCount - cut + 1;
  if (n > 0) ov.spliceRows(cut, n);
}
await wb.xlsx.writeFile(XLSX);

const list = wb.getWorksheet('Danh sách module');
const modules = [];
list.eachRow((row, i) => {
  if (i === 1) return;
  const ten = textOf(row.getCell(2).value).trim();
  const link = textOf(row.getCell(3).value).trim();
  if (!ten) return;
  modules.push({ ten: ten === 'phân quyền' ? 'Phân quyền' : ten, link });
});
console.log('local xoa xong, module', modules.length);

const tao = await ghiSheet('datDanhSachModule', { xoa: XOA, modules });
console.log('datDanhSachModule', JSON.stringify(tao));
try {
  const tong = await ghiSheet('taoTongQuan', {});
  console.log('taoTongQuan', JSON.stringify({ ok: tong.ok, n: (tong.sheets || []).length }));
} catch (e) {
  console.log('taoTongQuan', e.message);
}

/**
 * Xóa sheet kỹ thuật thừa «_bo_qua». Không ghi đè sheet testcase.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { ghiSheet } from '../../../shared/workbook-mau/ghi-sheet.mjs';

const require = createRequire(import.meta.url);
const ExcelJS = require(process.env.TEMP + '/qc-xlsx/node_modules/exceljs');
const XLSX = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'testcase_MTTQ.xlsx');
const TEN = '_bo_qua';

function textOf(v) {
  if (v == null) return '';
  if (typeof v === 'object' && v.richText) return v.richText.map((t) => t.text).join('');
  if (typeof v === 'object' && v.text) return String(v.text);
  if (typeof v === 'object' && v.formula) return '';
  return String(v);
}

try {
  const truoc = await ghiSheet('suaNoiDung', { chucNang: TEN, rows: [{ id: '___khong_co___' }] });
  console.log('truoc', JSON.stringify(truoc));
} catch (e) {
  console.log('truoc', e.message);
}

const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(XLSX);
const local = wb.getWorksheet(TEN);
if (local) {
  wb.removeWorksheet(local.id);
  await wb.xlsx.writeFile(XLSX);
  console.log('da xoa local');
}
const list = wb.getWorksheet('Danh sách module');
const modules = [];
list.eachRow((row, i) => {
  if (i === 1) return;
  const ten = textOf(row.getCell(2).value).trim();
  const link = textOf(row.getCell(3).value).trim();
  if (!ten) return;
  modules.push({ ten: ten === 'phân quyền' ? 'Phân quyền' : ten, link });
});
const tao = await ghiSheet('datDanhSachModule', { xoa: [TEN], modules });
console.log('datDanhSachModule', JSON.stringify(tao));
try {
  await ghiSheet('suaNoiDung', { chucNang: TEN, rows: [{ id: '___khong_co___' }] });
  console.log('sau', 'VAN CON');
} catch (e) {
  console.log('sau', e.message);
}

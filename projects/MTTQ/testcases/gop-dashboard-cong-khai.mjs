/**
 * Màn trang chủ dùng sheet «Dashboard công khai» đã có testcase.
 * Bỏ sheet «PUB-01 Dashboard công khai». Không ghi đè case cũ.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { ghiSheet } from '../../../shared/workbook-mau/ghi-sheet.mjs';

const require = createRequire(import.meta.url);
const ExcelJS = require(process.env.TEMP + '/qc-xlsx/node_modules/exceljs');
const XLSX = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'testcase_MTTQ.xlsx');
const CU = 'Dashboard công khai';
const MOI = 'PUB-01 Dashboard công khai';

function textOf(v) {
  if (v == null) return '';
  if (typeof v === 'object' && v.richText) return v.richText.map((t) => t.text).join('');
  if (typeof v === 'object' && v.text) return String(v.text);
  if (typeof v === 'object' && v.formula) return '';
  return String(v);
}

const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(XLSX);
const pub = wb.getWorksheet(MOI);
const cu = wb.getWorksheet(CU);
if (pub && !cu) pub.name = CU;
const list = wb.getWorksheet('Danh sách module');
list.eachRow((row, i) => {
  if (i === 1) return;
  if (textOf(row.getCell(2).value).trim() === MOI) row.getCell(2).value = CU;
});
const ov = wb.getWorksheet('Tổng quan');
ov.eachRow((row) => {
  row.eachCell({ includeEmpty: false }, (cell) => {
    const v = cell.value;
    if (v && typeof v === 'object' && v.formula && v.formula.includes(MOI)) {
      cell.value = { formula: v.formula.split(MOI).join(CU) };
    }
    if (typeof v === 'string' && v.includes(MOI)) cell.value = v.split(MOI).join(CU);
  });
});
await wb.xlsx.writeFile(XLSX);

const modules = [];
list.eachRow((row, i) => {
  if (i === 1) return;
  const ten = textOf(row.getCell(2).value).trim();
  const link = textOf(row.getCell(3).value).trim();
  if (!ten) return;
  modules.push({ ten: ten === 'phân quyền' ? 'Phân quyền' : ten, link });
});
console.log('dau danh sach', modules[0]);
const tao = await ghiSheet('datDanhSachModule', { xoa: [MOI], modules });
console.log('datDanhSachModule', JSON.stringify(tao));
try {
  const tong = await ghiSheet('taoTongQuan', {});
  const names = tong.sheets || [];
  console.log('taoTongQuan', JSON.stringify({
    ok: tong.ok,
    n: names.length,
    conPub: names.includes(MOI),
    conCu: names.includes(CU),
  }));
} catch (e) {
  console.log('taoTongQuan', e.message);
}

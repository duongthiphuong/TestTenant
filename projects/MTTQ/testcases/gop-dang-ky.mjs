/**
 * Màn đăng ký dùng sheet «Đăng ký tài khoản» đã có case.
 * Xóa bản trùng «Đăng ký » (có dấu cách cuối). Không ghi đè case.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { ghiSheet } from '../../../shared/workbook-mau/ghi-sheet.mjs';

const require = createRequire(import.meta.url);
const ExcelJS = require(process.env.TEMP + '/qc-xlsx/node_modules/exceljs');
const XLSX = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'testcase_MTTQ.xlsx');
const BASE = 'https://ubmattran-caobang.ddns.net';
const TEN = 'Đăng ký tài khoản';
const TRUNG = 'Đăng ký ';

function textOf(v) {
  if (v == null) return '';
  if (typeof v === 'object' && v.richText) return v.richText.map((t) => t.text).join('');
  if (typeof v === 'object' && v.text) return String(v.text);
  if (typeof v === 'object' && v.formula) return '';
  return String(v);
}

const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(XLSX);
const list = wb.getWorksheet('Danh sách module');
let after = 0;
let daCo = false;
list.eachRow((row, i) => {
  const ten = textOf(row.getCell(2).value).trim();
  if (ten === 'Đăng nhập') after = i;
  if (ten === TEN) daCo = true;
});
if (!after) throw new Error('Không thấy Đăng nhập trong danh sách');
if (!daCo) {
  list.spliceRows(after + 1, 0, [0, TEN, BASE + '/admin/Account/Register']);
  let stt = 1;
  list.eachRow((row, i) => {
    if (i === 1) return;
    if (!textOf(row.getCell(2).value).trim()) return;
    row.getCell(1).value = stt++;
  });
  await wb.xlsx.writeFile(XLSX);
}

const modules = [];
list.eachRow((row, i) => {
  if (i === 1) return;
  const ten = textOf(row.getCell(2).value).trim();
  const link = textOf(row.getCell(3).value).trim();
  if (!ten) return;
  modules.push({ ten: ten === 'phân quyền' ? 'Phân quyền' : ten, link });
});
console.log('so module', modules.length, 'co dang ky', modules.some((m) => m.ten === TEN));
const tao = await ghiSheet('datDanhSachModule', { xoa: [TRUNG], modules });
console.log('datDanhSachModule', JSON.stringify(tao));
const tong = await ghiSheet('taoTongQuan', {});
const sheets = tong.sheets || [];
const ten = new Set(modules.map((m) => m.ten));
const thua = sheets.filter((n) => !ten.has(n));
const thieu = modules.map((m) => m.ten).filter((n) => !sheets.includes(n));
console.log(JSON.stringify({
  ok: tong.ok,
  n: sheets.length,
  conTrung: sheets.includes(TRUNG),
  conDangKy: sheets.includes(TEN),
  thua,
  thieu,
}, null, 2));

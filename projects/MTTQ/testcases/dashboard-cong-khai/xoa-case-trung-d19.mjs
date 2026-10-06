// D-19 mục 10: xoá trên testcase_MTTQ.xlsx 11 case QA đã xoá trên Google Sheet (case trùng). Sao lưu trước, đọc lại sau.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ExcelJS = require(process.env.PUB_EXCELJS || path.join(process.env.TEMP, 'qc-xlsx/node_modules/exceljs'));
const dir = path.dirname(fileURLToPath(import.meta.url));
const XLSX = path.resolve(dir, '..', 'testcase_MTTQ.xlsx');
const TAB = 'Dashboard công khai';
const XOA = ['PUB01_033', 'PUB01_034', 'PUB01_212', 'PUB01_219', 'PUB01_221', 'PUB01_230', 'PUB01_249', 'PUB01_256', 'PUB01_290', 'PUB01_305', 'PUB01_312'];

const backup = path.join(process.env.TEMP, `testcase_MTTQ.truoc-xoa-d19.${Date.now()}.xlsx`);
fs.copyFileSync(XLSX, backup);
const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(XLSX);
const ws = wb.getWorksheet(TAB);
const id = (r) => String(ws.getRow(r).getCell(1).text).trim();
const dongXoa = [];
ws.eachRow((r, n) => { if (XOA.includes(id(n))) dongXoa.push(n); });
if (dongXoa.length !== XOA.length) throw new Error(`Tìm thấy ${dongXoa.length}/${XOA.length} dòng`);
const truoc = [];
ws.eachRow((r, n) => { if (/^PUB01_\d+$/.test(id(n))) truoc.push(id(n)); });
const merges = [...ws.model.merges];
const tieuDe = Object.fromEntries(merges.map((m) => { const r = +m.match(/\d+/)[0]; return [m, ws.getRow(r).getCell(1).text]; }));
for (const m of merges) ws.unMergeCells(m);
for (const n of [...dongXoa].sort((a, b) => b - a)) ws.spliceRows(n, 1);
const lui = (r) => r - dongXoa.filter((d) => d < r).length;
for (const m of merges) {
  const [, c1, r1, c2, r2] = m.match(/([A-Z]+)(\d+):([A-Z]+)(\d+)/);
  if (dongXoa.includes(+r1)) throw new Error('Dòng xoá trùng ô gộp ' + m);
  ws.mergeCells(`${c1}${lui(+r1)}:${c2}${lui(+r2)}`);
}
await wb.xlsx.writeFile(XLSX);

const kiem = new ExcelJS.Workbook();
await kiem.xlsx.readFile(XLSX);
const k = kiem.getWorksheet(TAB);
const sau = [];
k.eachRow((r, n) => { const t = String(r.getCell(1).text).trim(); if (/^PUB01_\d+$/.test(t)) sau.push(t); });
const conXoa = sau.filter((x) => XOA.includes(x));
const mat = truoc.filter((x) => !XOA.includes(x) && !sau.includes(x));
const lechGop = k.model.merges.filter((m) => { const r = +m.match(/\d+/)[0]; return !Object.values(tieuDe).includes(k.getRow(r).getCell(1).text); });
console.log(JSON.stringify({ backup, truoc: truoc.length, sau: sau.length, conXoa, matNgoaiDanhSach: mat, oGop: k.model.merges.length, lechGop }));

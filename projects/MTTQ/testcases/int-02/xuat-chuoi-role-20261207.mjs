/**
 * Nối INT02_391–412 vào sheet «phân quyền» của testcase_MTTQ.xlsx (Jordan #2).
 * node xuat-chuoi-role-20261207.mjs [--thu]
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import CASES from './tc-data/chuoi-role-20261207.mjs';

const require = createRequire(import.meta.url);
const dir = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(dir, '../../../..');
const excelPath = path.join(repo, 'node_modules/exceljs');
const ExcelJS = require(excelPath);
const XLSX = path.resolve(dir, '..', 'testcase_MTTQ.xlsx');
const TAB = 'phân quyền';
const thu = process.argv.includes('--thu');
const txt = (v) => (v && v.richText ? v.richText.map((x) => x.text).join('') : String(v ?? ''));

const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(XLSX);
const ws = wb.getWorksheet(TAB);
if (!ws) throw new Error(`Không có sheet ${TAB}`);

const daCo = new Set();
ws.eachRow((r) => daCo.add(txt(r.getCell(1).value).trim()));
const trung = CASES.filter((t) => daCo.has(t.id)).map((t) => t.id);
if (trung.length) throw new Error(`Sheet đã có: ${trung.join(', ')} — không ghi trùng`);
if (!daCo.has('INT02_390') && !daCo.has('INT02_310')) {
  console.warn('Cảnh báo: không thấy INT02_390/310 — vẫn nối nếu QA xác nhận cấu trúc đúng');
}

const NHOM_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2E75B6' } };
const NHOM_FONT = { bold: true, color: { argb: 'FFFFFFFF' } };
const DV = { type: 'list', allowBlank: true, formulae: ['"Passed,Failed,Blocked,Not test"'] };

let nhom = null;
let soNhom = 0;
const dauTien = ws.rowCount + 1;
for (const t of CASES) {
  if (t.group !== nhom) {
    nhom = t.group;
    soNhom++;
    const g = ws.addRow([t.group]);
    for (let c = 1; c <= 12; c++) { g.getCell(c).fill = NHOM_FILL; g.getCell(c).font = NHOM_FONT; }
  }
  const r = ws.addRow([t.id, t.ref, t.caseName, t.priority, t.prerequisites, t.testData, t.steps, t.expectedResult, t.technique, t.coverage, 'Not Run', '']);
  for (let c = 1; c <= 12; c++) r.getCell(c).alignment = { vertical: 'top', wrapText: true };
  r.getCell(11).dataValidation = DV;
}

const tom = { sheet: TAB, tuDong: dauTien, denDong: ws.rowCount, case: CASES.length, nhom: soNhom, tu: CASES[0].id, den: CASES.at(-1).id };
if (thu) { console.log(JSON.stringify({ thu: true, ...tom })); process.exit(0); }
await wb.xlsx.writeFile(XLSX);

const doc = new ExcelJS.Workbook();
await doc.xlsx.readFile(XLSX);
const ids = new Set();
doc.getWorksheet(TAB).eachRow((r) => ids.add(txt(r.getCell(1).value).trim()));
const thieu = CASES.filter((t) => !ids.has(t.id)).map((t) => t.id);
if (thieu.length) throw new Error(`Ghi xong nhưng đọc lại thiếu: ${thieu.join(', ')}`);
console.log(JSON.stringify({ daGhi: true, docLaiDu: true, ...tom }));

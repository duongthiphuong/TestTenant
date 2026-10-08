// Nối bộ bổ sung INT02_311–359 (tc-data/bo-sung-20261008.mjs) vào cuối sheet «phân quyền» của testcase_MTTQ.xlsx.
// Dòng nhóm theo định dạng dòng nhóm đang có (nền 2E75B6, chữ trắng đậm, không gộp ô); Kết quả Dev = Not Run.
// Đã có bất kỳ ID nào của bộ trong sheet → dừng, không ghi trùng.
// node xuat-bo-sung-20261008.mjs [--thu]
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { TC, kiem } from './tc-data/bo-sung-20261008.mjs';

const require = createRequire(import.meta.url);
const ExcelJS = require(process.env.PUB_EXCELJS || path.join(process.env.TEMP, 'qc-xlsx/node_modules/exceljs'));
const dir = path.dirname(fileURLToPath(import.meta.url));
const XLSX = path.resolve(dir, '..', 'testcase_MTTQ.xlsx');
const TAB = 'phân quyền';
const thu = process.argv.includes('--thu');
const txt = (v) => (v && v.richText ? v.richText.map((x) => x.text).join('') : String(v ?? ''));

const loi = kiem();
if (loi.length) throw new Error(`Bộ TC chưa sạch:\n- ${loi.join('\n- ')}`);

const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(XLSX);
const ws = wb.getWorksheet(TAB);
if (!ws) throw new Error(`Không có sheet ${TAB}`);

const daCo = new Set();
ws.eachRow((r) => daCo.add(txt(r.getCell(1).value).trim()));
const trung = TC.filter((t) => daCo.has(t.id)).map((t) => t.id);
if (trung.length) throw new Error(`Sheet đã có: ${trung.join(', ')} — không ghi trùng`);
if (!daCo.has('INT02_310')) throw new Error('Không thấy INT02_310 — sheet khác cấu trúc dự kiến, dừng');

const NHOM_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2E75B6' } };
const NHOM_FONT = { bold: true, color: { argb: 'FFFFFFFF' } };
const DV = { type: 'list', allowBlank: true, formulae: ['"Passed,Failed,Blocked,Not test"'] };

let nhom = null;
let soNhom = 0;
const dauTien = ws.rowCount + 1;
for (const t of TC) {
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

const tom = { sheet: TAB, tuDong: dauTien, denDong: ws.rowCount, case: TC.length, nhom: soNhom, tu: TC[0].id, den: TC.at(-1).id };
if (thu) { console.log(JSON.stringify({ thu: true, ...tom })); process.exit(0); }
await wb.xlsx.writeFile(XLSX);

const doc = new ExcelJS.Workbook();
await doc.xlsx.readFile(XLSX);
const ids = new Set();
doc.getWorksheet(TAB).eachRow((r) => ids.add(txt(r.getCell(1).value).trim()));
const thieu = TC.filter((t) => !ids.has(t.id)).map((t) => t.id);
if (thieu.length) throw new Error(`Ghi xong nhưng đọc lại thiếu: ${thieu.join(', ')}`);
console.log(JSON.stringify({ daGhi: true, docLaiDu: true, ...tom }));

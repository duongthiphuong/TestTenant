import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ghiSheet } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

const require = createRequire(import.meta.url);
const ExcelJS = require('C:/Users/Windows/AppData/Local/Temp/qc-xlsx/node_modules/exceljs');

const XLSX = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'testcase_MTTQ.xlsx');
const SHEET = 'phân quyền';
const BATCH = 20;

const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(XLSX);
const ws = wb.getWorksheet(SHEET);
if (!ws) throw new Error('Không thấy sheet phân quyền trong workbook');

const rows = [];
ws.eachRow((row, i) => {
  if (i === 1) return;
  const id = String(row.getCell(1).value ?? '').trim();
  if (!id) return;
  if (!id.startsWith('INT02_')) {
    rows.push({ nhom: id });
    return;
  }
  const text = (col) => {
    const v = row.getCell(col).value;
    if (v == null) return '';
    if (typeof v === 'object' && v.richText) return v.richText.map((t) => t.text).join('');
    return String(v);
  };
  rows.push({
    id,
    ref: text(2),
    ten: text(3),
    uuTien: text(4),
    tienQuyet: text(5),
    testData: text(6),
    buoc: text(7),
    mongDoi: text(8),
    kyThuat: text(9),
    coverage: text(10),
  });
});

const cases = rows.filter((r) => r.id);
console.log(`Chuẩn bị ${cases.length} case, ${rows.length - cases.length} dòng nhóm`);

let added = 0;
let skipped = 0;
for (let i = 0; i < rows.length; i += BATCH) {
  const slice = rows.slice(i, i + BATCH);
  const res = await ghiSheet('taoSheetChucNang', { chucNang: SHEET, rows: slice });
  added += res.daThem || 0;
  skipped += res.boQuaViTrung || 0;
  console.log(`Lô ${i / BATCH + 1}: thêm ${res.daThem || 0}, bỏ trùng ${res.boQuaViTrung || 0}, tạo mới ${Boolean(res.taoMoi)}`);
}

console.log(JSON.stringify({ added, skipped, cases: cases.length }));

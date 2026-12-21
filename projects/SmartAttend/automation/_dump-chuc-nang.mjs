/**
 * Dump danh sách chức năng Excel → stdout. Không commit nếu chỉ dùng 1 lần.
 */
import ExcelJS from 'exceljs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const FILE = path.join(ROOT, 'docs', 'Danh_sach_chuc_nang_QC_eAuth_QC_SmartAttend.xlsx');

function cellText(v) {
  if (v == null) return '';
  if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') return String(v);
  if (v.richText) return v.richText.map((t) => t.text).join('');
  if (v.text) return String(v.text);
  if (v.result != null) return String(v.result);
  if (v.hyperlink) return String(v.text || v.hyperlink);
  return JSON.stringify(v);
}

const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(FILE);
for (const ws of wb.worksheets) {
  console.log(`=== SHEET ${ws.name} rows=${ws.rowCount} cols=${ws.columnCount} ===`);
  ws.eachRow((row, rn) => {
    const vals = [];
    row.eachCell({ includeEmpty: false }, (c, cn) => {
      vals.push(`${cn}:${cellText(c.value).replace(/\r?\n/g, ' | ')}`);
    });
    if (vals.length) console.log(`${rn} | ${vals.join(' || ')}`);
  });
}

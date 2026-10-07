import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const ExcelJS = require('C:/Users/Windows/AppData/Local/Temp/qc-xlsx/node_modules/exceljs');
const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(new URL('../testcase_MTTQ.xlsx', import.meta.url));
const ws = wb.getWorksheet('PUB-01 Dashboard công khai');
const sample = [];
ws.eachRow((row, i) => {
  if (i === 1 || sample.length >= 8) return;
  const id = String(row.getCell(1).value || '');
  if (!/^PUB01_\d+$/.test(id)) return;
  const st = String(row.getCell(11).value || '');
  if (st !== 'Failed' && st !== 'Blocked' && sample.filter((s) => s.st === 'Passed').length > 2) return;
  sample.push({ id, st, ten: String(row.getCell(3).value || '').slice(0, 70), c12: String(row.getCell(12).value || '').slice(0, 80) });
});
console.log(JSON.stringify(sample, null, 2));

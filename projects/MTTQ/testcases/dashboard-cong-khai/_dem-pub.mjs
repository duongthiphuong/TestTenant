import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const ExcelJS = require('C:/Users/Windows/AppData/Local/Temp/qc-xlsx/node_modules/exceljs');
const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(new URL('../testcase_MTTQ.xlsx', import.meta.url));
const ws = wb.getWorksheet('PUB-01 Dashboard công khai');
const dem = {};
let n = 0;
ws.eachRow((row, i) => {
  if (i === 1) return;
  const id = String(row.getCell(1).value || '');
  if (!/^PUB01_\d+$/.test(id)) return;
  n += 1;
  const st = String(row.getCell(11).value || '').trim() || '(trống)';
  dem[st] = (dem[st] || 0) + 1;
});
console.log(JSON.stringify({ n, dem }));

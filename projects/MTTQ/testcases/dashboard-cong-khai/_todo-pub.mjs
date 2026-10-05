import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const ExcelJS = require('C:/Users/Windows/AppData/Local/Temp/qc-xlsx/node_modules/exceljs');
const prev = JSON.parse(fs.readFileSync('projects/MTTQ/results/dashboard-cong-khai/2026-10-03-run/ket-qua.json', 'utf8'));
const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile('projects/MTTQ/testcases/testcase_MTTQ.xlsx');
const ws = wb.getWorksheet('PUB-01 Dashboard công khai');
const name = {};
ws.eachRow((row, i) => {
  if (i === 1) return;
  const id = String(row.getCell(1).value || '');
  if (id.startsWith('PUB01_')) name[id] = String(row.getCell(3).value || '');
});
const todo = prev.filter((x) => x.evidence.startsWith('Chưa có thao tác'));
const buckets = {};
for (const t of todo) {
  const n = name[t.id] || '';
  const key = n.split('—')[0].trim().slice(0, 40);
  buckets[key] = (buckets[key] || 0) + 1;
}
console.log('todo', todo.length);
console.log(Object.entries(buckets).sort((a, b) => b[1] - a[1]).map(([k, v]) => v + ' ' + k).join('\n'));

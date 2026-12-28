import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const require = createRequire(import.meta.url);
const ExcelJS = require('exceljs');
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const XLSX = path.join(__dirname, '..', 'testcases', 'testcase_CongDuc.xlsx');

const runDir = process.argv[2];
if (!runDir) throw new Error('Usage: node fill-r97-actuals.mjs <results-dir>');
const results = JSON.parse(fs.readFileSync(path.join(runDir, 'results.json'), 'utf8'));
const byId = new Map(results.map((r) => [r.id, r]));

const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(XLSX);
const ws = wb.getWorksheet('R97-Loc-Reset');
if (!ws) throw new Error('Missing sheet R97-Loc-Reset');

let filled = 0;
ws.eachRow((row, i) => {
  if (i === 1) return;
  const id = String(row.getCell(1).value || '');
  const rec = byId.get(id);
  if (!rec) return;
  row.getCell(11).value = rec.status;
  row.getCell(12).value = rec.actual || '';
  filled++;
});
await wb.xlsx.writeFile(XLSX);
console.log(JSON.stringify({ filled, total: results.length }));

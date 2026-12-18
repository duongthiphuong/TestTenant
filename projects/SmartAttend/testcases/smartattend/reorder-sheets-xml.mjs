/**
 * Sắp xếp lại thứ tự tab bằng cách sửa xl/workbook.xml trong file xlsx.
 * ExcelJS không giữ được order khi ghi — workaround này ổn định.
 */
import JSZip from 'jszip';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const XLSX = path.join(__dirname, '..', 'testcase_SmartAttend.xlsx');

const preferred = [
  '00-DOC-DAU-TIEN',
  'Ket-qua-de-doc',
  'Ket-qua-run',
  'Hop-nhat-Wave1-2',
  'Thời gian điểm danh',
  'Chấm công E2E',
  'Cau-hoi-BA',
  'Setup-Meta',
  'Case-bo-sung',
  'Hướng dẫn',
  'Tổng quan',
  'Changelog',
];

const buf = fs.readFileSync(XLSX);
const zip = await JSZip.loadAsync(buf);
const wbXml = await zip.file('xl/workbook.xml').async('string');

const sheetRe = /<sheet\b[^>]*\/>/g;
const sheets = [...wbXml.matchAll(sheetRe)].map((m) => m[0]);
const parsed = sheets.map((raw) => {
  const name = (raw.match(/name="([^"]*)"/) || [])[1];
  return { raw, name };
});

const byName = Object.fromEntries(parsed.map((p) => [p.name, p]));
const ordered = [];
const seen = new Set();
for (const n of preferred) {
  if (byName[n] && !seen.has(n)) {
    ordered.push(byName[n]);
    seen.add(n);
  }
}
for (const p of parsed) {
  if (!seen.has(p.name)) {
    ordered.push(p);
    seen.add(p.name);
  }
}

let i = 0;
let newXml = wbXml.replace(sheetRe, () => ordered[i++].raw);
if (/activeTab="\d+"/.test(newXml)) {
  newXml = newXml.replace(/activeTab="\d+"/, 'activeTab="0"');
} else if (/<workbookView\b/.test(newXml)) {
  newXml = newXml.replace(/<workbookView\b/, '<workbookView activeTab="0"');
}

zip.file('xl/workbook.xml', newXml);
const out = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
fs.writeFileSync(XLSX, out);

console.log(JSON.stringify({
  ok: true,
  first_tabs: ordered.slice(0, 12).map((p) => p.name),
}, null, 2));

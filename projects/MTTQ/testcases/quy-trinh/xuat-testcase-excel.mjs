// Ghi bộ case Cấu hình quy trình (tc-data/index.mjs) vào sheet «Quy trình» của workbook dự án.
//
// Chỉ thay phần XML của đúng sheet đó, giữ nguyên mọi phần khác của file (biểu đồ Tổng quan, drawing,
// công thức Google Sheets ở _Nguon). Không dùng ExcelJS để ghi lại cả file vì ExcelJS làm mất biểu đồ.
// Style dùng lại của workbook: 2 = header, 60/96 = dòng nhóm nền xanh, 9 = ô dữ liệu, 16 = ô K trống.
//
// Chạy:  node projects/MTTQ/testcases/quy-trinh/xuat-testcase-excel.mjs [đường dẫn .xlsx] [--ghi-de]
//   mặc định ghi vào projects/MTTQ/testcases/testcase_MTTQ.xlsx.
//   Bản workbook đầy đủ cũ (10/2026): testcases/_archive/Testcase_MTTQ-20261005-workbook-day-du.xlsx
//   Sheet đã có case thì dừng, trừ khi có --ghi-de (tránh xoá kết quả đã chạy ở cột K, L).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import ds from './tc-data/index.mjs';

const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');
const JSZip = require(path.join(repo, 'node_modules/jszip'));

const TEN_SHEET = 'Quy trình';
const args = process.argv.slice(2);
const ghiDe = args.includes('--ghi-de');
const file = path.resolve(
  args.find((a) => !a.startsWith('--')) || path.join(repo, 'projects/MTTQ/testcases/testcase_MTTQ.xlsx'),
);

const COT = ['id', 'ref', 'caseName', 'priority', 'prerequisites', 'testData', 'steps', 'expectedResult', 'technique', 'coverage', 'resultDev', 'actualResult'];
const CHU = 'ABCDEFGHIJKL';
const SO_DONG_TOI_THIEU = 1000;

const esc = (s) => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
  .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
const oChu = (ref, style, text) => text === ''
  ? `<c r="${ref}" s="${style}"/>`
  : `<c r="${ref}" s="${style}" t="inlineStr"><is><t xml:space="preserve">${esc(text)}</t></is></c>`;

const zip = await JSZip.loadAsync(fs.readFileSync(file));
const wb = await zip.file('xl/workbook.xml').async('string');
const rels = await zip.file('xl/_rels/workbook.xml.rels').async('string');
const rid = (wb.match(new RegExp(`<sheet [^>]*name="${TEN_SHEET}"[^>]*r:id="(rId\\d+)"`)) || [])[1];
if (!rid) throw new Error(`Không thấy sheet «${TEN_SHEET}» trong ${file}`);
const target = (rels.match(new RegExp(`Id="${rid}"[^>]*Target="([^"]+)"`)) || rels.match(new RegExp(`Target="([^"]+)"[^>]*Id="${rid}"`)))[1];
const part = 'xl/' + target.replace(/^\/?xl\//, '');
const xml = await zip.file(part).async('string');

// An toàn: sheet đã có case (ô A2 trở đi có chữ) thì không ghi đè khi chưa được phép.
const dongCo = (xml.match(/<row r="(\d+)"[^>]*>(.*?)<\/row>/g) || []).filter((r) => !/<row r="1"/.test(r) && /<c r="A\d+"[^>]*t="/.test(r));
if (dongCo.length && !ghiDe) {
  throw new Error(`Sheet «${TEN_SHEET}» đã có ${dongCo.length} dòng dữ liệu. Không ghi đè để giữ kết quả đã chạy. Thêm --ghi-de nếu chắc chắn.`);
}

const header = xml.match(/<row r="1"[^>]*>.*?<\/row>/)[0];
const dong = [header];
const gop = [];
let r = 1;
let nhomTruoc = null;
for (const tc of ds) {
  if (tc.group !== nhomTruoc) {
    nhomTruoc = tc.group;
    r += 1;
    const o = CHU.split('').map((c, i) => (i === 0 ? oChu(`A${r}`, 60, tc.group) : `<c r="${c}${r}" s="96"/>`));
    dong.push(`<row r="${r}" customHeight="1" ht="21.0">${o.join('')}</row>`);
    gop.push(`<mergeCell ref="A${r}:L${r}"/>`);
  }
  r += 1;
  const soDong = Math.max(...['steps', 'expectedResult', 'prerequisites'].map((k) => String(tc[k] || '').split('\n').length));
  const cao = Math.min(409, Math.max(30, soDong * 15));
  const o = COT.map((k, i) => oChu(`${CHU[i]}${r}`, 9, tc[k] ?? ''));
  dong.push(`<row r="${r}" customHeight="1" ht="${cao}.0">${o.join('')}</row>`);
}
for (let i = r + 1; i <= Math.max(SO_DONG_TOI_THIEU, r); i++) dong.push(`<row r="${i}"><c r="K${i}" s="16"/></row>`);

let moi = xml.replace(/<sheetData>.*<\/sheetData>/s, `<sheetData>${dong.join('')}</sheetData>`);
moi = moi.replace(/<mergeCells[^>]*>.*?<\/mergeCells>/s, '');
moi = moi.replace('</sheetData>', `</sheetData><mergeCells count="${gop.length}">${gop.join('')}</mergeCells>`);
const cuoi = Math.max(SO_DONG_TOI_THIEU, r);
moi = moi.replace(/sqref="K2:K\d+"/, `sqref="K2:K${cuoi}"`);

zip.file(part, moi);
const out = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
fs.writeFileSync(file, out);
console.log(`✓ Đã ghi ${ds.length} case, ${gop.length} dòng nhóm vào sheet «${TEN_SHEET}» (${part}) của ${file}`);

import fs from 'fs';
import JSZip from 'jszip';
import X from 'xlsx';
const F = 'projects/SmartAttend/docs/Danh_sach_chuc_nang_QC_eAuth_QC_SmartAttend.xlsx';
const zip = await JSZip.loadAsync(fs.readFileSync(F));
const path = 'xl/worksheets/sheet1.xml';
let xml = await zip.file(path).async('string');
const sheet = X.readFile(F).Sheets['Danh sách chức năng'];
for (const n of [32,34,36,42,43,57]) {
  if (!new RegExp(`<c r="F${n}"[^>]*t="inlineStr"`).test(xml)) throw new Error('sai sheet');
  const ht = (Math.ceil(sheet['F'+n].v.length / 44) + 1) * 15.75;
  xml = xml.replace(new RegExp(`(<row r="${n}" ht=")[\\d.]+(")`), `$1${ht}$2 customHeight="1$2`);
  xml = xml.replace(new RegExp(`(<row r="${n}"[^>]*?) customHeight="1"([^>]*?) customHeight="1"`), '$1 customHeight="1"$2');
  console.log(xml.match(new RegExp(`<row r="${n}"[^>]*>`))[0]);
}
zip.file(path, xml);
fs.writeFileSync(F, await zip.generateAsync({ type:'nodebuffer', compression:'DEFLATE' }));
const E = (await import('exceljs')).default; const w = new E.Workbook(); await w.xlsx.readFile(F);
for (const n of [32,34,36,42,43,57]) { const s = w.getWorksheet('Danh sách chức năng'); console.log(n, s.getRow(n).height, s.getCell('E'+n).text, s.getCell('F'+n).text.length); }

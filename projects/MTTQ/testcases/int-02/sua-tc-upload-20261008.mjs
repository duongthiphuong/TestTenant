// Sửa bộ INT02_311–359 theo luồng upload thật (dò UI 08/10 13:33) + nối INT02_360 — QA chọn «tất cả» #1–#20.
// Excel: ghi đè ô đổi của 311–359, đổi tên dòng nhóm UC-03, nối nhóm mới + 360 vào cuối tab «phân quyền».
// Google Sheet: suaNoiDung cho ô đổi (chỉ ghi giá trị); nối nhóm mới + 360 bằng taoSheetChucNang (QA đã gọi tên tab này).
// Tên dòng nhóm trên Google Sheet không có action ghi giá trị → giữ tên cũ, báo QA.
// node sua-tc-upload-20261008.mjs [--thu]
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { ghiSheet } from '../../../../shared/workbook-mau/ghi-sheet.mjs';
import { TC, kiem } from './tc-data/bo-sung-20261008.mjs';

const require = createRequire(import.meta.url);
const ExcelJS = require(process.env.PUB_EXCELJS || path.join(process.env.TEMP, 'qc-xlsx/node_modules/exceljs'));
const dir = path.dirname(fileURLToPath(import.meta.url));
const XLSX = path.resolve(dir, '..', 'testcase_MTTQ.xlsx');
const TAB = 'phân quyền';
const MOI = new Set(['INT02_360']);
const thu = process.argv.includes('--thu');
const txt = (v) => (v && v.richText ? v.richText.map((x) => x.text).join('') : String(v ?? ''));

const loi = kiem();
if (loi.length) throw new Error(`Bộ TC chưa sạch:\n- ${loi.join('\n- ')}`);

const COT = { ref: 2, ten: 3, uuTien: 4, tienQuyet: 5, testData: 6, buoc: 7, mongDoi: 8, kyThuat: 9, coverage: 10 };
const giaTri = (t) => ({ ref: t.ref, ten: t.caseName, uuTien: t.priority, tienQuyet: t.prerequisites, testData: t.testData, buoc: t.steps, mongDoi: t.expectedResult, kyThuat: t.technique, coverage: t.coverage });

if (process.argv.includes('--chi-sheet')) { await chiSheet(); process.exit(0); }

const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(XLSX);
const ws = wb.getWorksheet(TAB);
const dong = {};
let idCuoi = null;
const nhomCu = [];
ws.eachRow((r) => {
  const a = txt(r.getCell(1).value).trim();
  if (/^INT02_\d+$/.test(a)) { dong[a] = r; idCuoi = a; }
  if (a.startsWith('UC-03 Ô chọn file của form kết quả')) nhomCu.push(r);
});
if (idCuoi !== 'INT02_359') throw new Error(`Dòng case cuối Excel là ${idCuoi}, không phải INT02_359 — dừng`);
if (dong.INT02_360) throw new Error('Excel đã có INT02_360 — dừng');

const sua = {};
for (const t of TC.filter((x) => !MOI.has(x.id))) {
  const r = dong[t.id];
  if (!r) throw new Error(`Không thấy ${t.id} trong Excel`);
  const v = giaTri(t);
  const doi = Object.fromEntries(Object.entries(v).filter(([k, x]) => txt(r.getCell(COT[k]).value) !== x));
  if (Object.keys(doi).length) sua[t.id] = doi;
}
const tenNhomMoi = (s) => s.replace('Ô chọn file của form kết quả', 'Hộp thoại «Thêm file đính kèm» của form kết quả');
const nhomMoi = [...new Set(TC.filter((t) => MOI.has(t.id)).map((t) => t.group))];
const tom = { suaCase: Object.keys(sua).length, oDoi: Object.values(sua).reduce((n, v) => n + Object.keys(v).length, 0), doiTenNhomExcel: nhomCu.length, them: [...MOI], nhomMoi };
console.log(JSON.stringify(tom));
console.log('Case đổi:', Object.entries(sua).map(([id, v]) => `${id}(${Object.keys(v).join(',')})`).join(' '));
if (thu) process.exit(0);

for (const [id, v] of Object.entries(sua)) for (const [k, x] of Object.entries(v)) dong[id].getCell(COT[k]).value = x;
for (const r of nhomCu) r.getCell(1).value = tenNhomMoi(txt(r.getCell(1).value));
const NHOM_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2E75B6' } };
const NHOM_FONT = { bold: true, color: { argb: 'FFFFFFFF' } };
const DV = { type: 'list', allowBlank: true, formulae: ['"Passed,Failed,Blocked,Not test"'] };
let nhom = TC.find((t) => t.id === 'INT02_359').group;
for (const t of TC.filter((x) => MOI.has(x.id))) {
  if (t.group !== nhom) {
    nhom = t.group;
    const g = ws.addRow([t.group]);
    for (let c = 1; c <= 12; c++) { g.getCell(c).fill = NHOM_FILL; g.getCell(c).font = NHOM_FONT; }
  }
  const r = ws.addRow([t.id, t.ref, t.caseName, t.priority, t.prerequisites, t.testData, t.steps, t.expectedResult, t.technique, t.coverage, 'Not Run', '']);
  for (let c = 1; c <= 12; c++) r.getCell(c).alignment = { vertical: 'top', wrapText: true };
  r.getCell(11).dataValidation = DV;
}
await wb.xlsx.writeFile(XLSX);

const doc = new ExcelJS.Workbook();
await doc.xlsx.readFile(XLSX);
const lech = [];
const docDong = {};
doc.getWorksheet(TAB).eachRow((r) => { const a = txt(r.getCell(1).value).trim(); if (/^INT02_3[1-6]\d$/.test(a)) docDong[a] = r; });
for (const t of TC) {
  const r = docDong[t.id];
  if (!r) { lech.push(`${t.id} thiếu`); continue; }
  for (const [k, x] of Object.entries(giaTri(t))) if (txt(r.getCell(COT[k]).value) !== x) lech.push(`${t.id}.${k}`);
}
if (lech.length) throw new Error(`Excel đọc lại lệch: ${lech.join(', ')}`);
console.log(JSON.stringify({ excel: 'ghi xong, đọc lại khớp 50 case' }));

const xem = await ghiSheet('xemSheet', { chucNang: TAB });
const vung = await ghiSheet('docVung', { chucNang: TAB, tuDong: 1, denDong: xem.last, soCot: 1 });
const idsSheet = vung.dong.map((d) => String(d.o[0] || '').trim()).filter((a) => /^INT02_\d+$/.test(a));
if (idsSheet.includes('INT02_360')) throw new Error('Sheet đã có INT02_360 — dừng');
if (idsSheet.at(-1) !== 'INT02_359') throw new Error(`Case cuối Sheet là ${idsSheet.at(-1)} — dừng`);

const s = await ghiSheet('suaNoiDung', { chucNang: TAB, rows: Object.entries(sua).map(([id, v]) => ({ id, ...v })) });
if (s.daGhi !== Object.keys(sua).length) throw new Error(`suaNoiDung ghi ${s.daGhi}/${Object.keys(sua).length}`);
const rows = [];
nhom = TC.find((t) => t.id === 'INT02_359').group;
for (const t of TC.filter((x) => MOI.has(x.id))) {
  if (t.group !== nhom) { nhom = t.group; rows.push({ nhom }); }
  rows.push({ id: t.id, ...giaTri(t) });
}
const tao = await ghiSheet('taoSheetChucNang', { chucNang: TAB, rows });

const xem2 = await ghiSheet('xemSheet', { chucNang: TAB });
const vung2 = await ghiSheet('docVung', { chucNang: TAB, tuDong: xem.meta.headerRow + 1, denDong: xem2.last, soCot: 12, dayDu: true });
const theoId = Object.fromEntries(vung2.dong.map((d) => [String(d.o[0] || '').trim(), d.o]));
const lechS = [];
for (const t of TC) {
  const o = theoId[t.id];
  if (!o) { lechS.push(`${t.id} thiếu`); continue; }
  for (const [k, x] of Object.entries(giaTri(t))) if (String(o[COT[k] - 1] ?? '') !== x) lechS.push(`${t.id}.${k}`);
}
console.log(JSON.stringify({ sheetSua: s.daGhi, sheetTao: tao, lastTruoc: xem.last, lastSau: xem2.last, soCaseSau: xem2.dem?.tong, lechSheet: lechS }));
if (lechS.length) process.exit(1);

// Lần ghi Sheet trước hết thời gian chờ phản hồi: đọc lại Sheet, chỉ ghi ô còn lệch, mỗi lô 5 case.
async function docSheet() {
  const xem = await ghiSheet('xemSheet', { chucNang: TAB });
  const theoId = {};
  const thuTu = [];
  const ids = await ghiSheet('docVung', { chucNang: TAB, tuDong: 1, denDong: xem.last, soCot: 1 });
  const dau = ids.dong.findIndex((d) => String(d.o[0] || '').trim() === 'INT02_311');
  if (dau < 0) throw new Error('Sheet không có INT02_311');
  for (let tu = ids.dong[dau].dong; tu <= xem.last; tu += 15) {
    const v = await ghiSheet('docVung', { chucNang: TAB, tuDong: tu, denDong: Math.min(tu + 14, xem.last), soCot: 12, dayDu: true });
    for (const d of v.dong) { const a = String(d.o[0] || '').trim(); if (/^INT02_\d+$/.test(a)) { theoId[a] = d.o; thuTu.push(a); } }
  }
  return { xem, theoId, thuTu };
}
function lechVoiSheet(theoId) {
  const sua = {};
  for (const t of TC) {
    const o = theoId[t.id];
    if (!o) continue;
    const doi = Object.fromEntries(Object.entries(giaTri(t)).filter(([k, x]) => String(o[COT[k] - 1] ?? '') !== x));
    if (Object.keys(doi).length) sua[t.id] = doi;
  }
  return sua;
}
async function chiSheet() {
  const truoc = await docSheet();
  const sua = lechVoiSheet(truoc.theoId);
  const thieu = TC.filter((t) => !truoc.theoId[t.id]).map((t) => t.id);
  console.log(JSON.stringify({ last: truoc.xem.last, caseCuoi: truoc.thuTu.at(-1), conLech: Object.keys(sua), thieu }));
  if (thieu.some((id) => !MOI.has(id))) throw new Error(`Sheet thiếu case cũ: ${thieu.join(', ')} — dừng`);
  if (thu) return;
  const ids = Object.keys(sua);
  for (let i = 0; i < ids.length; i += 5) {
    const lo = ids.slice(i, i + 5);
    const r = await ghiSheet('suaNoiDung', { chucNang: TAB, rows: lo.map((id) => ({ id, ...sua[id] })) });
    console.log(`suaNoiDung ${lo.join(',')} → ${r.daGhi}`);
  }
  if (thieu.length) {
    if (truoc.thuTu.at(-1) !== 'INT02_359') throw new Error(`Case cuối Sheet là ${truoc.thuTu.at(-1)} — dừng`);
    const rows = [];
    let nhom = TC.find((t) => t.id === 'INT02_359').group;
    for (const t of TC.filter((x) => thieu.includes(x.id))) {
      if (t.group !== nhom) { nhom = t.group; rows.push({ nhom }); }
      rows.push({ id: t.id, ...giaTri(t) });
    }
    console.log('taoSheetChucNang', JSON.stringify(await ghiSheet('taoSheetChucNang', { chucNang: TAB, rows })));
  }
  const sau = await docSheet();
  const con = lechVoiSheet(sau.theoId);
  const thieuSau = TC.filter((t) => !sau.theoId[t.id]).map((t) => t.id);
  console.log(JSON.stringify({ lastSau: sau.xem.last, soCase: sau.xem.dem?.tong, caseCuoi: sau.thuTu.at(-1), conLech: Object.keys(con), thieu: thieuSau }));
  if (Object.keys(con).length || thieuSau.length) process.exit(1);
}

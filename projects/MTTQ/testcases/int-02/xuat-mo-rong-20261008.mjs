// Nối INT02_361–390 (văn bản hồ sơ + nhiều file, §8 blueprint) vào tab «phân quyền» — QA chọn xuất «cả hai».
// Excel: nối nhóm + case sau INT02_360, đọc lại kiểm. Google Sheet: taoSheetChucNang theo lô, chỉ nối case còn thiếu, đọc lại kiểm.
// Chạy lại được: case đã có thì bỏ qua (Apps Script có thể hết thời gian chờ mà vẫn ghi xong).
// node xuat-mo-rong-20261008.mjs [--thu]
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
const so = (id) => +id.slice(6);
const MOI = TC.filter((t) => so(t.id) >= 361);
const CU = TC.filter((t) => so(t.id) <= 360);
const thu = process.argv.includes('--thu');
const txt = (v) => (v && v.richText ? v.richText.map((x) => x.text).join('') : String(v ?? ''));

const loi = kiem();
if (loi.length) throw new Error(`Bộ TC chưa sạch:\n- ${loi.join('\n- ')}`);
if (MOI.length !== 30 || MOI[0].id !== 'INT02_361' || MOI.at(-1).id !== 'INT02_390') throw new Error('Bộ mới không phải 361–390');

const COT = { ref: 2, ten: 3, uuTien: 4, tienQuyet: 5, testData: 6, buoc: 7, mongDoi: 8, kyThuat: 9, coverage: 10 };
const giaTri = (t) => ({ ref: t.ref, ten: t.caseName, uuTien: t.priority, tienQuyet: t.prerequisites, testData: t.testData, buoc: t.steps, mongDoi: t.expectedResult, kyThuat: t.technique, coverage: t.coverage });
const lechCa = (t, doc) => Object.entries(giaTri(t)).filter(([k, x]) => doc(COT[k]) !== x).map(([k]) => `${t.id}.${k}`);

function dongCanNoi(dsCase) {
  const rows = [];
  let nhom = TC[TC.indexOf(dsCase[0]) - 1].group;
  for (const t of dsCase) {
    if (t.group !== nhom) { nhom = t.group; rows.push({ nhom }); }
    rows.push({ id: t.id, ...giaTri(t) });
  }
  return rows;
}

// ---------- Excel ----------
async function docExcel() {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  const ws = wb.getWorksheet(TAB);
  const dong = {};
  let idCuoi = null;
  ws.eachRow((r) => { const a = txt(r.getCell(1).value).trim(); if (/^INT02_\d+$/.test(a)) { dong[a] = r; idCuoi = a; } });
  return { wb, ws, dong, idCuoi };
}
const ex = await docExcel();
const lechCu = CU.flatMap((t) => (ex.dong[t.id] ? lechCa(t, (c) => txt(ex.dong[t.id].getCell(c).value)) : [`${t.id} thiếu`]));
if (lechCu.length) throw new Error(`Excel 311–360 lệch nguồn, dừng: ${lechCu.join(', ')}`);
const excelThieu = MOI.filter((t) => !ex.dong[t.id]);
if (excelThieu.length && excelThieu.length !== 30) throw new Error(`Excel có một phần 361–390 — dừng, cần xem tay`);
if (excelThieu.length && ex.idCuoi !== 'INT02_360') throw new Error(`Case cuối Excel là ${ex.idCuoi} — dừng`);
console.log(JSON.stringify({ excelCanNoi: excelThieu.length }));

if (!thu && excelThieu.length) {
  const NHOM_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2E75B6' } };
  const NHOM_FONT = { bold: true, color: { argb: 'FFFFFFFF' } };
  const DV = { type: 'list', allowBlank: true, formulae: ['"Passed,Failed,Blocked,Not test"'] };
  for (const d of dongCanNoi(MOI)) {
    if (d.nhom) {
      const g = ex.ws.addRow([d.nhom]);
      for (let c = 1; c <= 12; c++) { g.getCell(c).fill = NHOM_FILL; g.getCell(c).font = NHOM_FONT; }
      continue;
    }
    const t = MOI.find((x) => x.id === d.id);
    const r = ex.ws.addRow([t.id, t.ref, t.caseName, t.priority, t.prerequisites, t.testData, t.steps, t.expectedResult, t.technique, t.coverage, 'Not Run', '']);
    for (let c = 1; c <= 12; c++) r.getCell(c).alignment = { vertical: 'top', wrapText: true };
    r.getCell(11).dataValidation = DV;
  }
  await ex.wb.xlsx.writeFile(XLSX);
}
if (!thu) {
  const sau = await docExcel();
  const lech = TC.flatMap((t) => (sau.dong[t.id] ? lechCa(t, (c) => txt(sau.dong[t.id].getCell(c).value)) : [`${t.id} thiếu`]));
  if (lech.length || sau.idCuoi !== 'INT02_390') throw new Error(`Excel đọc lại lệch: ${lech.join(', ')} · cuối ${sau.idCuoi}`);
  console.log(JSON.stringify({ excel: 'đọc lại khớp 80 case 311–390' }));
}

// ---------- Google Sheet ----------
async function docSheet() {
  const xem = await ghiSheet('xemSheet', { chucNang: TAB });
  const ids = await ghiSheet('docVung', { chucNang: TAB, tuDong: 1, denDong: xem.last, soCot: 1 });
  const thuTu = ids.dong.map((d) => String(d.o[0] || '').trim()).filter((a) => /^INT02_\d+$/.test(a));
  return { xem, ids, thuTu };
}
const s0 = await docSheet();
const sheetThieu = MOI.filter((t) => !s0.thuTu.includes(t.id));
const daCo = MOI.filter((t) => s0.thuTu.includes(t.id));
if (daCo.length && s0.thuTu.at(-1) !== daCo.at(-1).id) throw new Error(`Sheet có case sau ${daCo.at(-1).id} — dừng`);
if (sheetThieu.length && MOI.indexOf(sheetThieu[0]) !== daCo.length) throw new Error('Sheet thiếu case không liền đuôi — dừng');
if (!daCo.length && s0.thuTu.at(-1) !== 'INT02_360') throw new Error(`Case cuối Sheet là ${s0.thuTu.at(-1)} — dừng`);
console.log(JSON.stringify({ sheetLast: s0.xem.last, sheetCaseCuoi: s0.thuTu.at(-1), sheetCanNoi: sheetThieu.map((t) => t.id) }));
if (thu) process.exit(0);

for (let i = 0; i < sheetThieu.length; i += 6) {
  const lo = sheetThieu.slice(i, i + 6);
  try {
    const r = await ghiSheet('taoSheetChucNang', { chucNang: TAB, rows: dongCanNoi(lo) });
    console.log(`nối ${lo[0].id}–${lo.at(-1).id}`, JSON.stringify(r));
  } catch (e) {
    console.log(`nối ${lo[0].id}–${lo.at(-1).id} lỗi phía client: ${e.message} — chạy lại script để đọc Sheet và nối tiếp`);
    process.exit(2);
  }
}

const s1 = await docSheet();
const dau = s1.ids.dong.find((d) => String(d.o[0] || '').trim() === 'INT02_361').dong;
const theoId = {};
for (let tu = dau; tu <= s1.xem.last; tu += 15) {
  const v = await ghiSheet('docVung', { chucNang: TAB, tuDong: tu, denDong: Math.min(tu + 14, s1.xem.last), soCot: 12, dayDu: true });
  for (const d of v.dong) theoId[String(d.o[0] || '').trim()] = d.o;
}
const lechS = MOI.flatMap((t) => (theoId[t.id] ? lechCa(t, (c) => String(theoId[t.id][c - 1] ?? '')) : [`${t.id} thiếu`]));
const trung = s1.thuTu.length - new Set(s1.thuTu).size;
console.log(JSON.stringify({ lastSau: s1.xem.last, soCase: s1.xem.dem?.tong, caseCuoi: s1.thuTu.at(-1), trungId: trung, lechSheet: lechS }));
if (lechS.length || trung) process.exit(1);

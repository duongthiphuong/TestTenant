/**
 * Nối INT02_391–412 vào Google Sheet tab «phân quyền» (Jordan #2).
 * node day-chuoi-role-20261207.mjs [--thu]
 */
import { ghiSheet } from '../../../../shared/workbook-mau/ghi-sheet.mjs';
import CASES from './tc-data/chuoi-role-20261207.mjs';

const TAB = 'phân quyền';
const thu = process.argv.includes('--thu');

async function idDaCo() {
  const xem = await ghiSheet('xemSheet', { chucNang: TAB });
  const vung = await ghiSheet('docVung', { chucNang: TAB, tuDong: 1, denDong: xem.last, soCot: 1 });
  return { xem, ids: new Set(vung.dong.map((d) => String(d.o[0] || '').trim())) };
}

const truoc = await idDaCo();
if (truoc.xem.meta.headers[0] !== 'ID' || truoc.xem.cols < 12) throw new Error('Tab khác cấu trúc 12 cột — dừng');
const trung = CASES.filter((t) => truoc.ids.has(t.id)).map((t) => t.id);
console.log(JSON.stringify({ tab: TAB, last: truoc.xem.last, soCase: truoc.xem.dem.tong, trung }));
if (trung.length) throw new Error(`Tab đã có: ${trung.join(', ')}`);

const rows = [];
let nhom = null;
for (const t of CASES) {
  if (t.group !== nhom) { nhom = t.group; rows.push({ nhom }); }
  rows.push({
    id: t.id, ref: t.ref, ten: t.caseName, uuTien: t.priority,
    tienQuyet: t.prerequisites, testData: t.testData, buoc: t.steps,
    mongDoi: t.expectedResult, kyThuat: t.technique, coverage: t.coverage,
  });
}
if (thu) { console.log(JSON.stringify({ thu: true, dong: rows.length })); process.exit(0); }

const r = await ghiSheet('taoSheetChucNang', { chucNang: TAB, rows });
const sau = await idDaCo();
const thieu = CASES.filter((t) => !sau.ids.has(t.id)).map((t) => t.id);
if (thieu.length) throw new Error(`thiếu sau ghi: ${thieu.join(', ')}`);
console.log(JSON.stringify({ ketQua: r, docLaiDu: true, lastTruoc: truoc.xem.last, lastSau: sau.xem.last, soCaseSau: sau.xem.dem.tong }));

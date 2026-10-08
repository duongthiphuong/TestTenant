// Nối bộ INT02_311–359 vào cuối tab «phân quyền» trên Google Sheet bằng taoSheetChucNang (QA gọi tên 08/10:
// «bổ sung vào sheet phân quyền»). Lệnh chỉ nối dòng mới; dòng nhóm mới được tô nền như dòng nhóm cũ.
// Đọc ID đã có trước khi ghi; có ID trùng thì dừng. Ghi xong đọc lại đủ 49 ID.
// node day-case-bo-sung-20261008.mjs [--thu]
import { ghiSheet } from '../../../../shared/workbook-mau/ghi-sheet.mjs';
import { TC, kiem } from './tc-data/bo-sung-20261008.mjs';

const TAB = 'phân quyền';
const thu = process.argv.includes('--thu');

const loi = kiem();
if (loi.length) throw new Error(`Bộ TC chưa sạch:\n- ${loi.join('\n- ')}`);

async function idDaCo() {
  const xem = await ghiSheet('xemSheet', { chucNang: TAB });
  const vung = await ghiSheet('docVung', { chucNang: TAB, tuDong: 1, denDong: xem.last, soCot: 1 });
  return { xem, ids: new Set(vung.dong.map((d) => String(d.o[0] || '').trim())) };
}

const truoc = await idDaCo();
if (truoc.xem.meta.headers[0] !== 'ID' || truoc.xem.cols < 12) throw new Error('Tab khác cấu trúc 12 cột dự kiến — dừng, hỏi QA');
const trung = TC.filter((t) => truoc.ids.has(t.id)).map((t) => t.id);
console.log(JSON.stringify({ tab: TAB, last: truoc.xem.last, soCase: truoc.xem.dem.tong, trung }));
if (trung.length) throw new Error(`Tab đã có: ${trung.join(', ')} — không ghi trùng`);
if (!truoc.ids.has('INT02_310')) throw new Error('Không thấy INT02_310 — dừng');

const rows = [];
let nhom = null;
for (const t of TC) {
  if (t.group !== nhom) { nhom = t.group; rows.push({ nhom }); }
  rows.push({ id: t.id, ref: t.ref, ten: t.caseName, uuTien: t.priority, tienQuyet: t.prerequisites, testData: t.testData, buoc: t.steps, mongDoi: t.expectedResult, kyThuat: t.technique, coverage: t.coverage });
}
if (thu) { console.log(JSON.stringify({ thu: true, dong: rows.length })); process.exit(0); }

const r = await ghiSheet('taoSheetChucNang', { chucNang: TAB, rows });
const sau = await idDaCo();
const thieu = TC.filter((t) => !sau.ids.has(t.id)).map((t) => t.id);
if (thieu.length) throw new Error(`taoSheetChucNang báo ${JSON.stringify(r)} nhưng đọc lại thiếu: ${thieu.join(', ')}`);
console.log(JSON.stringify({ ketQua: r, docLaiDu: true, lastTruoc: truoc.xem.last, lastSau: sau.xem.last, soCaseSau: sau.xem.dem.tong }));

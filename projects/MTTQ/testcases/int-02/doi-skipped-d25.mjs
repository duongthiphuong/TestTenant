// D-30: đổi 5 case lane bảo mật upload của INT-02 bổ sung sang Skipped — nối «Skipped» vào dropdown cột
// Kết quả Dev (cột 11) của sheet «phân quyền», rồi ghi cột 11–12 bằng ghiTheoKhoa (như doi-skipped-d16.mjs).
// Chạy: node projects/MTTQ/testcases/int-02/doi-skipped-d25.mjs [--ghi]
import { ghiSheet } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

const chucNang = 'phân quyền';
const ids = ['INT02_356', 'INT02_357', 'INT02_358', 'INT02_359', 'INT02_374'];
const note = 'QA chốt 08/10 18:37 (D-30): lane security không chạy trên UAT có dữ liệu công dân thật → Skipped, không có số đo.';
const ghi = process.argv.includes('--ghi');

const truoc = await ghiSheet('docVung', { chucNang, tuDong: 1, denDong: 700, soCot: 12 });
const dong = truoc.dong.filter((d) => ids.includes(d.o[0].trim()));
if (dong.length !== ids.length) throw new Error(`Chỉ thấy ${dong.length}/${ids.length} dòng`);
for (const d of dong) console.log('trước', d.dong, d.o[0], '|', d.o[10]);

const v = await ghiSheet('themGiaTriTrangThai', { chucNang, giaTri: 'Skipped', thu: !ghi });
if (v.cot !== 11) throw new Error(`Cột trạng thái lệch: ${v.cot}`);
console.log('dropdown cột', v.cot, 'từ dòng', v.tuDong, ':', v.truoc.join('/'), '→', v.sau.join('/'));
const res = await ghiSheet('ghiTheoKhoa', { chucNang, cotKhoa: 1, thu: !ghi, rows: ids.map((id) => ({ khoa: id, giaTri: { 11: 'Skipped', 12: note } })) });
console.log(ghi ? 'GHI' : 'THỬ', 'khớp', res.khop, '/', ids.length);

if (ghi) {
  const sau = await ghiSheet('docVung', { chucNang, tuDong: 1, denDong: 700, soCot: 12 });
  const lech = sau.dong.filter((d) => ids.includes(d.o[0].trim()) && (d.o[10] !== 'Skipped' || d.o[11] !== note.slice(0, 50)));
  for (const d of sau.dong.filter((x) => ids.includes(x.o[0].trim()))) console.log('sau', d.dong, d.o[0], '|', d.o[10], '|', d.o[11].slice(0, 40));
  if (lech.length) throw new Error(`Đọc lại lệch: ${lech.map((d) => d.o[0]).join(', ')}`);
  const m = await ghiSheet('xemSheet', { chucNang });
  console.log('tổng hợp', JSON.stringify(m.dem));
}

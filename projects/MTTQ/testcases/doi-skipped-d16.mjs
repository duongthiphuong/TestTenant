// D-16 mục 5: đổi 14 case sang Skipped — nối «Skipped» vào dropdown cột Kết quả Dev (cột 11, QA duyệt 06/10)
// rồi ghi cột 11 bằng ghiTheoKhoa. Cần Code.gs có action themGiaTriTrangThai (đã deploy).
// Chạy: node projects/MTTQ/testcases/doi-skipped-d16.mjs [--ghi]
import { ghiSheet } from '../../../shared/workbook-mau/ghi-sheet.mjs';

const DS = {
  'Dashboard công khai': ['PUB01_048', 'PUB01_064', 'PUB01_086', 'PUB01_110', 'PUB01_134', 'PUB01_158', 'PUB01_182', 'PUB01_269', 'PUB01_287'],
  'Quy trình': ['QT20', 'QT30', 'QT36'],
  'Đăng nhập': ['DN_27', 'DN_30'],
};
const ghi = process.argv.includes('--ghi');
for (const [chucNang, ids] of Object.entries(DS)) {
  const m = await ghiSheet('xemSheet', { chucNang });
  if (m.meta.statusCol !== 11 || m.meta.idCol !== 1) throw new Error(`${chucNang}: cột lệch ${JSON.stringify(m.meta)}`);
  const v = await ghiSheet('themGiaTriTrangThai', { chucNang, giaTri: 'Skipped', thu: !ghi });
  console.log(chucNang, 'dropdown cột', v.cot, 'từ dòng', v.tuDong, ':', v.truoc.join('/'), '→', v.sau.join('/'));
  const res = await ghiSheet('ghiTheoKhoa', { chucNang, cotKhoa: 1, thu: !ghi, rows: ids.map((id) => ({ khoa: id, giaTri: { 11: 'Skipped' } })) });
  console.log(chucNang, ghi ? 'GHI' : 'THỬ', 'khớp', res.khop, '/', ids.length);
  if (ghi) {
    const sau = await ghiSheet('xemSheet', { chucNang });
    console.log('  tổng hợp', JSON.stringify(sau.dau?.[2]));
  }
}

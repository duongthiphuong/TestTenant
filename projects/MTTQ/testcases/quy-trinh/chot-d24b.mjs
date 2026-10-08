/**
 * D-24 (bổ sung 07/10 17:00): QA chốt kỳ vọng các case còn PENDING của tab «Quy trình».
 * - Sửa kỳ vọng: QT49 (Q-129), QT80 (Q-131), QT144 (Q-123 → bug), QT154 (Q-139), QT155 (Q-138), QT157 (Q-123), QT164 (Q-141)
 * - Passed ngay (bằng chứng lượt 202610071649-xb): QT154, QT155. Các case còn lại đo lại rồi mới đổi trạng thái.
 *   node chot-d24b.mjs           # xem trước
 *   node chot-d24b.mjs --ghi     # sửa câu chữ + ghi trạng thái
 */
import { ghiSheet as ghiSheetGoc } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

const ghiSheet = async (a, b) => {
  for (let i = 1; ; i++) {
    try {
      return await ghiSheetGoc(a, b);
    } catch (e) {
      if (i >= 6 || !/HTTP 404|HTTP 5\d\d|fetch failed|Không tìm thấy hàm/.test(e.message)) throw e;
      await new Promise((r) => setTimeout(r, 15000 * i));
    }
  }
};
const SHEET = 'Quy trình';
const ghi = process.argv.includes('--ghi');
const RUN = 'results/quy-trinh/202610071649-xb/evidence';

const SUA_TC = [
  { id: 'QT49', mongDoi: '3. Danh mục cho «Xóa»: trạng thái chuyển sang «Ngưng dùng», không xoá hẳn, không lỗi 5xx (D-24, Q-MTTQ-129)\n4. Bước B3 QT_XA đang dùng trạng thái đó vẫn giữ trạng thái đã gán; ô Trạng thái hồ sơ không lỗi. Chép nguyên văn ô hiện gì' },
  { id: 'QT80', mongDoi: '3. Danh sách «Đến bước» gồm đủ các bước của QT_XA (kể cả chính B2), không có bước của QT_TINH (D-24, Q-MTTQ-131)' },
  { id: 'QT144', mongDoi: '1–2. Sau khi xuất bản không còn bản nháp riêng: danh sách không còn nhãn nháp mới, màn sửa không hiện «Nháp vX.1» trùng nội dung bản vừa xuất bản (D-24, Q-MTTQ-123: QA chốt còn nháp là bug)' },
  { id: 'QT154', mongDoi: '3. Xuất bản thành công\n4c. Cờ «Công khai hồ sơ» quyết định: tắt cờ ở B4 thì đơn vị đang giữ (UBND xã) không có nút bật/tắt công khai, API canManagePublicVisibility=false (D-24, Q-MTTQ-139)' },
  { id: 'QT155', mongDoi: '3. Xuất bản thành công\n4b. «Hạn xử lý» = ngày đơn vị nhận + 3 ngày lịch (tròn ngày, không tính ngày làm việc) (D-24, Q-MTTQ-138)' },
  { id: 'QT157', mongDoi: '7. Hồ sơ tạo trước khi xuất bản đi theo bản mới nhất: sang B2 hiện tên «QA-AUTOTEST B2 mới» (D-24, Q-MTTQ-123). Không lỗi 5xx' },
  { id: 'QT164', mongDoi: '1–3. Tài khoản MTTQ tỉnh bị chặn khỏi màn Cấu hình quy trình (menu không có mục, danh sách/cấu hình không hiện), không sửa được SLA (D-24, Q-MTTQ-141; cùng lý do D-18)' },
];
const PASSED = [
  { id: 'QT154', taiKhoan: 'admin_A + mttq_xa_a + ban_tinh + hdnd_xa_a + ubnd_xa_a', bangChung: `${RUN}/QT154/QT154__chi-tiet-ubnd-xa.png | B4 tắt «Công khai hồ sơ», xuất bản HTTP 200. Hồ sơ KN-20261007-6553F045 đưa tới B4 bằng tài khoản từng đơn vị giữ (B1_B2, B2_B3, B3_B4 đều 200). ubnd_xa_a mở chi tiết: không có điều khiển công khai; API canManagePublicVisibility=false. Khớp kỳ vọng QA chốt 07/10 (D-24). Hoàn nguyên + xoá hồ sơ: SẠCH` },
  { id: 'QT155', taiKhoan: 'admin_A + mttq_xa_a', bangChung: `${RUN}/QT155/QT155__chi-tiet-admin.png | B1 SLA 3 ngày, cảnh báo 1, xuất bản HTTP 200. Hồ sơ KN-20261007-3017181E: đơn vị nhận 07/10/2026 16:50, «Hạn xử lý» 10/10/2026 (slaDueAt 2026-10-10T00:00:00Z) = ngày nhận + 3 ngày lịch. Khớp kỳ vọng QA chốt 07/10 (D-24). Hoàn nguyên + xoá hồ sơ: SẠCH` },
];

const m = await ghiSheet('xemSheet', { chucNang: SHEET });
if (m.meta.statusCol !== 11 || m.meta.idCol !== 1) throw new Error('Cột lệch ' + JSON.stringify(m.meta));
console.log('trước', JSON.stringify(m.dem));
for (const r of SUA_TC) console.log(r.id, 'sửa kỳ vọng');
for (const r of PASSED) console.log(r.id, '→ Passed');
if (!ghi) process.exit(0);
console.log('suaNoiDung', (await ghiSheet('suaNoiDung', { chucNang: SHEET, rows: SUA_TC })).daGhi);
for (const r of PASSED) {
  await ghiSheet('ghiKetQua', { chucNang: SHEET, id: r.id, trangThai: 'Passed', moiTruong: 'https://ubmattran-caobang.ddns.net · run 202610071649-xb', taiKhoan: r.taiKhoan, bangChung: r.bangChung, ghiChu: 'D-24' });
  console.log('sheet', r.id, 'Passed');
}
console.log('sau', JSON.stringify((await ghiSheet('xemSheet', { chucNang: SHEET })).dem));

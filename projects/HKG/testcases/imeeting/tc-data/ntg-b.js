// Wave 1b checklist Nhóm tổng hợp — Jordan #1 · QA «tất cả» 2026-11-26
const { TD_MOI, TD_HIENCO, TEN, LANE_SEC, SAN, sauCase, c } = require('./_chung');
const BASE = 'https://imeeting.ddns.net';
const DN_ADMIN = '- Đăng nhập `admin_A` tại ' + BASE + '/auth/login';
const MO = '- Mở «Quản trị hệ thống › Nhóm tổng hợp» (`/admin/identity/group-generals`)';
const P = [DN_ADMIN, MO];
const SC = sauCase('xóa nhóm «QA-AUTOTEST <MÃ> <RUN_ID>…»');
const MOFORM = 'Bấm «Thêm mới»';
const TV1 = '«Thêm thành viên» → `QA-AUTOTEST Thành viên`';

const G = {
  cl: 'UC-02 Thêm mới › [CL] Checklist form (wave 1b)',
  grid: 'UC-01 Danh sách › [GRID] Biên hiển thị',
  bug: 'UC-02/01 › [BUG] L-150…153 (27/11)',
};

module.exports = [
  c(G.cl, 'HKG_NTG_32', 'Focus ô Tên nhóm khi mở Tạo mới — gõ được ngay', 'P2', P, TD_HIENCO,
    [MOFORM, 'Gõ `QA` không click ô Tên'], { 2: 'Ký tự vào ô Tên nhóm' }, 'CL', 'Positive', 'Jordan #1'),
  c(G.cl, 'HKG_NTG_33', 'Tên nhóm có dấu * bắt buộc', 'P2', P, TD_HIENCO,
    [MOFORM, 'Đọc nhãn Tên nhóm'], { 2: 'Có * hoặc tương đương' }, 'CL', 'Positive', 'checklist 1'),
  c(G.cl, 'HKG_NTG_34', 'Enter khi đã nhập tên hợp lệ + TV → Lưu nhóm', 'P2', P, TD_MOI + ' · ' + TEN('NTG_34'),
    [MOFORM, 'Tên = `QA-AUTOTEST NTG_34 <RUN_ID>`', TV1, 'Enter (hoặc Lưu)', 'Lọc tên'],
    { 4: 'Có dòng; ' + SC }, 'CL', 'Positive', 'checklist 1 · L-152'),
  c(G.cl, 'HKG_NTG_35', 'Mã nhóm trùng mã đã có — chặn hoặc ghi nhận', 'P1', P, TD_MOI + ' · mã `QA-NTG35-<RUN_ID>` hai lần',
    [MOFORM, 'Mã = `QA-NTG35-<RUN_ID>`, Tên = `QA-AUTOTEST NTG_35 <RUN_ID> A`', TV1, '→ Lưu', MOFORM, 'Cùng mã, Tên = `QA-AUTOTEST NTG_35 <RUN_ID> B`', TV1, '→ Lưu'],
    'Lần 2: chặn trùng mã (điển hình) hoặc ghi nhận nếu cho. ' + SC, 'EP', 'Validation', 'checklist 2.2'),
  c(G.cl, 'HKG_NTG_36', 'Tên cắt khoảng trắng đầu/cuối — ghi nhận trim', 'P2', P, TD_MOI,
    [MOFORM, 'Tên = `  QA-AUTOTEST NTG_36 <RUN_ID>  `', TV1, '→ Lưu', 'Đọc cột Tên'],
    'Ghi nhận trim hay giữ; ' + SC, 'EP', 'Validation', 'checklist 2.1'),
  c(G.cl, 'HKG_NTG_37', 'Back sau Lưu thành công — không nhân bản nhóm', 'P2', P, TD_MOI + ' · ' + TEN('NTG_37'),
    [MOFORM, 'Tên = `QA-AUTOTEST NTG_37 <RUN_ID>`', TV1, '→ Lưu', 'Back', 'Lọc tên', 'Đếm dòng'],
    { 5: 'Đúng 1; ' + SC }, 'EG', 'Negative', 'checklist 1'),
  c(G.cl, 'HKG_NTG_38', 'Hủy «Thêm thành viên» giữa chừng — danh sách TV form không đổi', 'P2', P, TD_MOI + ' · ' + TEN('NTG_38'),
    [MOFORM, 'Tên = `QA-AUTOTEST NTG_38 <RUN_ID>`', 'Thêm thành viên → chọn 1 người → Hủy/Đóng hộp chọn (không Lưu nhóm)', 'Đọc Thành viên (0)'],
    { 3: 'Vẫn 0 hoặc đúng trạng thái trước khi xác nhận thêm; rồi Hủy form nhóm; ' + SAN }, 'EG', 'Negative', 'checklist 13.6'),
  c(G.cl, 'HKG_NTG_39', 'Popup xác nhận khi Xóa nhóm — Đồng ý xóa / Hủy giữ', 'P1', P, TD_MOI + ' · hai nhóm',
    [
      MOFORM + ' tên `QA-AUTOTEST NTG_39 <RUN_ID> A` → ' + TV1 + ' → Lưu',
      'Xóa A → Hủy trên popup',
      'Lọc A còn 1',
      MOFORM + ' tên `QA-AUTOTEST NTG_39 <RUN_ID> B` → ' + TV1 + ' → Lưu',
      'Xóa B → Đồng ý',
      'Lọc B = 0',
    ],
    { 3: 'A còn', 6: 'B mất; ' + SC }, 'CL', 'Positive', 'checklist 14'),
  c(G.grid, 'HKG_NTG_40', 'Tên nhóm dài ~128 ký tự — lưới không vỡ cột Hành động', 'P2', P, TD_MOI + ' · tên 128 ký tự bắt đầu QA-AUTOTEST NTG_40',
    [MOFORM, 'Tên đủ ~128 ký tự', TV1, '→ Lưu', 'Đọc lưới'], { 4: 'Không vỡ layout; còn Hành động; ' + SC }, 'GRID-A', 'Boundary', 'checklist 15.2'),
  c(G.cl, 'HKG_NTG_41', 'Mô tả nhiều dòng / xuống dòng — ghi nhận giữ dòng hay gộp', 'P3', P, TD_MOI + ' · mô tả 3 dòng',
    [MOFORM, 'Tên = `QA-AUTOTEST NTG_41 <RUN_ID>`', 'Mô tả 3 dòng', TV1, '→ Lưu', 'Sửa đọc lại mô tả'],
    'Ghi nhận; ' + SC, 'CL', 'Positive', 'checklist 2.10'),

  c(G.bug, 'HKG_NTG_42', 'Tên nhóm trùng — thông báo nghiệp vụ, không «lỗi nội bộ»', 'P0', P, TD_MOI + ' · tên trùng `QA-AUTOTEST NTG_42 <RUN_ID>`',
    [
      MOFORM,
      'Tên = `QA-AUTOTEST NTG_42 <RUN_ID>`',
      TV1,
      '→ Lưu (lần 1 OK)',
      MOFORM,
      'Cùng tên `QA-AUTOTEST NTG_42 <RUN_ID>`',
      TV1,
      '→ Lưu (lần 2)',
      'Đọc toast/msg',
    ],
    {
      8: 'Không lưu lần 2. Msg nghiệp vụ rõ (tên đã tồn tại). Msg «Có một lỗi nội bộ xảy ra…» → Failed L-151 #8826. ' + SC,
    },
    'EP', 'Validation', 'L-151 #8826'),
  c(G.bug, 'HKG_NTG_43', 'Sửa nhóm — ô Mã nhóm disabled hẳn (không focus/nhập)', 'P0', P, TD_MOI + ' · ' + TEN('NTG_43'),
    [
      MOFORM,
      'Tên = `QA-AUTOTEST NTG_43 <RUN_ID>` · để trống Mã',
      TV1,
      '→ Lưu',
      'Sửa nhóm vừa tạo',
      'Click ô Mã nhóm → thử gõ ký tự',
    ],
    {
      6: 'Ô Mã disabled: không focus, không nháy con trỏ, không nhập được (L-150 #8825). Còn edit được → Failed. ' + SC,
    },
    'CL', 'Business rule', 'L-150 #8825'),
  c(G.bug, 'HKG_NTG_44', 'Mở list lần đầu — Thành phần mặc định Cá nhân+Đơn vị; bỏ chọn hết → trống; chọn lại cả hai → có dòng', 'P0', P, TD_MOI + ' · ' + TEN('NTG_44'),
    [
      MOFORM + ' tên `QA-AUTOTEST NTG_44 <RUN_ID>` → ' + TV1 + ' → Lưu',
      'Xóa bộ lọc / F5 về list',
      'Đọc giá trị mặc định «Chọn thành phần» và số dòng',
      'Bỏ chọn hết Thành phần (nếu UI cho) → Đọc lưới',
      'Chọn lại Cá nhân và Đơn vị → tìm `NTG_44`',
    ],
    {
      3: 'Mặc định đã chọn Cá nhân + Đơn vị và lưới có dữ liệu (có nhóm trong hệ)',
      4: 'Có thể trống khi không chọn (ghi nhận)',
      5: 'Thấy nhóm NTG_44. Vẫn trống khi đã chọn cả hai → Failed L-153 #8828. ' + SC,
    },
    'EP', 'Business rule', 'L-153 #8828'),
];

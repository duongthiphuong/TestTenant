// Case phát sinh từ review Jordan vòng 1 (#43–#52) — QA chọn «thêm» 2026-10-06. Nối cuối từng sheet (K-06).
const { DN_ADMIN, TD_MOI, TEN, PENDING, SAN, sauCase, c, FX_PRE } = require('./_chung');

const MO_LPH = '- Mở menu «Quản lý phiên họp › Loại phiên họp» (`/admin/meetings/types`)';
const MO_PH = '- Mở menu «Quản lý phiên họp › Phòng họp» (`/admin/meetings/rooms`)';
const MO_KM = '- Mở menu «Quản lý phiên họp › Khách mời» (`/admin/meetings/guests`)';
const SC = (loai) => sauCase('xóa các ' + loai + ' «QA-AUTOTEST <MÃ>…» vừa tạo');
const SC_CROSS = sauCase('xóa theo thứ tự: phiên «QA-AUTOTEST <MÃ> <RUN_ID> PHIEN» → loại «QA-AUTOTEST <MÃ> <RUN_ID>…» → phòng «QA-AUTOTEST <MÃ> <RUN_ID> PH-…»');
const G = (x) => x + ' (bổ sung phát sinh)';
const FX = '`shared/upload-fixtures/data/';

// #43 · thẻ HTML trong ô tìm kiếm (checklist 2.6, mục 20 #3 ✅)
const htmlTim = (id, mo, o, ref) => c(G('UC-02 Tìm kiếm & lọc › [EG] Thẻ HTML trong ô tìm'), id, 'Ô tìm kiếm nhập thẻ HTML `</table><b>QA</b>` → gửi được, không lỗi, không thực thi', 'P2', [DN_ADMIN, mo], 'Dữ liệu thăm dò `</table><b>QA</b>`',
  ['Gõ `</table><b>QA</b>` vào ô «' + o + '» → Enter', 'Quan sát lưới, ô tìm và tiêu đề tab'],
  { 1: 'Không lỗi, không 5xx; lưới rỗng hoặc chỉ dòng chứa đúng chuỗi', 2: 'Từ khóa hiện lại dạng chữ (thẻ được mã hóa), chữ QA không in đậm, bảng không vỡ (✅ checklist 20 #3)' }, 'EG', 'Validation', ref);

module.exports = function apply({ lph, ph, km }) {
  // ── Loại phiên họp: LPH_154…157 ──
  lph.push(
    htmlTim('HKG_LPH_154', MO_LPH, 'Tìm theo tên, mô tả', 'LPH_16 · checklist 20 #3'),
    c(G('UC-06 Áp dụng sang phiên họp › [CROSS-B] Sửa phiên'), 'HKG_LPH_155', 'Loại «Không hoạt động» không có trong ô Loại phiên họp khi chỉnh sửa phiên', 'P1', [DN_ADMIN, MO_LPH], TD_MOI + ' · loại A Hoạt động, loại B Không hoạt động · phòng `QA-AUTOTEST LPH_155 <RUN_ID> PH-A` · phiên dùng loại A',
      ['Ở «Phòng họp» thêm phòng `QA-AUTOTEST LPH_155 <RUN_ID> PH-A`', 'Thêm loại `QA-AUTOTEST LPH_155 <RUN_ID> A` (Hoạt động) và `… B` (Không hoạt động)', '«Phiên họp» → «Thêm mới», Loại = A, Địa điểm = phòng trên, Tiêu đề `QA-AUTOTEST LPH_155 <RUN_ID> PHIEN`, ngày giờ trong tuần chạy → Lưu', 'Sửa phiên, mở ô Loại phiên họp, gõ `LPH_155`', 'Bấm «Hủy»'],
      { 4: 'Chỉ có loại A, không có loại B (LPH_46 «thêm mới/chỉnh sửa»); ' + SC_CROSS }, 'CROSS-B', 'Cross-module', 'LPH_46'),
    c(G('UC-06 Áp dụng sang phiên họp › [CROSS-B] Ưu tiên mặc định'), 'HKG_LPH_156', 'Phiên đã nhập tay Địa điểm và Chủ trì, rồi chọn loại có mặc định → ưu tiên thông tin của loại', 'P1', [DN_ADMIN, MO_LPH], TD_MOI + ' · phòng PH-A, PH-B · loại có Địa điểm PH-B, Chủ trì `QA-AUTOTEST Thư ký` · phiên nhập tay PH-A, Chủ trì `QA-AUTOTEST Chủ trì`',
      ['Ở «Phòng họp» thêm phòng `QA-AUTOTEST LPH_156 <RUN_ID> PH-A` và `… <RUN_ID> PH-B`', 'Thêm loại `QA-AUTOTEST LPH_156 <RUN_ID>`, Địa điểm PH-B, Chủ trì `QA-AUTOTEST Thư ký`', '«Phiên họp» → «Thêm mới»: nhập tay Địa điểm PH-A, Chủ trì `QA-AUTOTEST Chủ trì`, Tiêu đề `QA-AUTOTEST LPH_156 <RUN_ID> PHIEN`, ngày giờ trong tuần chạy (chưa chọn loại)', 'Chọn Loại = LPH_156', 'Lưu, mở lại'],
      { 4: 'Địa điểm đổi thành PH-B, Chủ trì thành `QA-AUTOTEST Thư ký` (LPH_103 «ưu tiên cho thông tin mặc định của loại phiên họp vừa thêm»)', 5: 'Phiên lưu theo loại; ' + SC_CROSS }, 'CROSS-B', 'Cross-module', 'LPH_103'),
    c(G('UC-07 Phân quyền & an toàn › [AUTHZ] Popup xem'), 'HKG_LPH_157', 'Popup xem loại phiên (vai chỉ xem): đóng bằng Đóng · X · F5 về danh sách', 'P3', ['- Tài khoản có quyền chỉ xem loại phiên họp (chưa xác định — Q-HKG-54)'], '—',
      ['Đăng nhập tài khoản chỉ xem, mở Loại phiên họp', 'Bấm biểu tượng Xem một dòng → bấm «Đóng»', 'Mở lại → bấm X', 'Mở lại → nhấn F5'],
      PENDING('Q-HKG-54', 'vai trò chỉ xem, có nút Xem không') + '; spec LPH_92–94: mỗi cách đều đóng popup, về danh sách; chưa có tài khoản → Blocked', 'AUTHZ', 'Permission', 'LPH_92–94 · Q-HKG-54'),
  );

  // ── Phòng họp: PH_142…152 ──
  const toaDo = (id, nhan, v, kep, ref) => c(G('UC-03 Thêm mới › [BVA] Vĩ độ biên dưới'), id, nhan + ' = `' + v + '` (ngay sau biên dưới) — spec báo lỗi, UI kẹp về biên', 'P1', [DN_ADMIN, MO_PH], TD_MOI + ' · Tên ' + TEN(id.replace('HKG_', '')) + ' · ' + nhan + ' = `' + v + '`',
    ['Bấm «Thêm mới»', 'Nhập Tên `QA-AUTOTEST ' + id.replace('HKG_', '') + ' <RUN_ID>`, ' + nhan + ' = `' + v + '`, bấm ra ngoài ô', 'Đọc giá trị trong ô và chữ dưới ô', 'Bấm Lưu', 'Gõ `QA-AUTOTEST ' + id.replace('HKG_', '') + ' <RUN_ID>` vào ô tìm → Enter'],
    { 3: 'Spec ' + ref + ': báo lỗi, không lưu — ' + PENDING('Q-HKG-58', 'Observed ô tự kẹp về ' + kep), 5: 'Không có dòng, hoặc có dòng ' + nhan + ' = ' + kep + ' (ghi lại); lưu = ' + v + ' → Failed; ' + SC('phòng họp') }, 'BVA', 'Boundary', ref + ' · R-11');
  ph.push(
    htmlTim('HKG_PH_142', MO_PH, 'Tìm theo tên, mã phòng', 'CHPH_16, CHPH_26 · checklist 20 #3'),
    toaDo('HKG_PH_143', 'Vĩ độ', '-90.0000001', '-90', 'CHPH_73'),
    c(G('UC-03 Thêm mới › [EG] Sơ đồ SVG dung lượng lớn'), 'HKG_PH_144', 'Upload sơ đồ SVG 40–50MB từ thiết bị → không treo, không giật màn (lỗi cũ #4389)', 'P1', [DN_ADMIN, MO_PH, FX_PRE], 'SVG hợp lệ ~45MB — chưa có trong `shared/upload-fixtures`; bổ sung mốc SVG 45MB vào `gen-upload-testdata.js` (D-03). Chưa có file → Blocked',
      ['Bấm «Thêm mới», Tên `QA-AUTOTEST PH_144 <RUN_ID>`', 'Chọn file SVG ~45MB', 'Quan sát màn trong lúc tải và xem trước (cuộn, bấm ô Tên)', 'Lưu'],
      { 3: 'Màn vẫn phản hồi, không đơ quá 5 giây — ghi thời gian quan sát; CHPH_78/79 từng fail «giật lag» (#4389)', 4: 'Lưu được (≤50MB, ' + PENDING('Q-HKG-59', 'ngưỡng 50MB') + '); ' + SC('phòng họp') }, 'EG', 'Error handling', 'CHPH_78–79 · #4389'),
    c(G('UC-03 Thêm mới › [EG] Sơ đồ SVG dung lượng lớn'), 'HKG_PH_145', 'Chọn sơ đồ SVG 40–50MB từ thư viện tài liệu → không treo, không giật màn', 'P1', [DN_ADMIN, MO_PH, FX_PRE, '- SVG ~45MB đã có trong Thư viện cá nhân của admin_A, tên `QA-AUTOTEST PH_145 <RUN_ID>.svg` (upload trong case)'], 'SVG ~45MB như HKG_PH_144 — chưa có file → Blocked',
      ['Ở «Thư viện tài liệu» upload SVG vào Thư viện cá nhân', 'Phòng họp → «Thêm mới», Tên `QA-AUTOTEST PH_145 <RUN_ID>`', '«Chọn từ thư viện tài liệu» → chọn SVG → «Xác nhận chọn file»', 'Quan sát màn, rồi Lưu'],
      { 4: 'Màn không đơ quá 5 giây (CHPH_86/87 fail #4389); lưu được; ' + sauCase('xóa phòng «QA-AUTOTEST PH_145…», rồi SVG trong Thư viện cá nhân') }, 'EG', 'Error handling', 'CHPH_86–87 · #4389'),
    c(G('UC-03 Thêm mới › [EP] Tọa độ — trùng, khoảng trắng, dán'), 'HKG_PH_146', 'Kinh/vĩ độ trùng phòng khác → cho phép lưu', 'P2', [DN_ADMIN, MO_PH], TD_MOI + ' · 2 phòng `QA-AUTOTEST PH_146 <RUN_ID> A` / `… B` cùng 105.8338 / 21.0275',
      ['Thêm phòng A, Kinh độ 105.8338, Vĩ độ 21.0275 → Lưu', 'Thêm phòng B cùng tọa độ → Lưu'], { 2: 'Lưu thành công (CHPH_62, CHPH_71); ' + SC('phòng họp') }, 'EP', 'Positive', 'CHPH_62, CHPH_71'),
    c(G('UC-03 Thêm mới › [EP] Tọa độ — trùng, khoảng trắng, dán'), 'HKG_PH_147', 'Kinh độ có khoảng trắng đầu/cuối → tự bỏ khoảng trắng, lưu đúng số', 'P3', [DN_ADMIN, MO_PH], TD_MOI + ' · Kinh độ `  105.8  `',
      ['Bấm «Thêm mới», Tên `QA-AUTOTEST PH_147 <RUN_ID>`', 'Dán `  105.8  ` vào Kinh độ, bấm ra ngoài', 'Lưu, mở Sửa'], { 3: 'Kinh độ = 105.8 (CHPH_59); ' + SC('phòng họp') }, 'EP', 'Validation', 'CHPH_59'),
    c(G('UC-03 Thêm mới › [EP] Tọa độ — trùng, khoảng trắng, dán'), 'HKG_PH_148', 'Vĩ độ toàn khoảng trắng → coi như trống, lưu được', 'P3', [DN_ADMIN, MO_PH], TD_MOI + ' · Vĩ độ 5 khoảng trắng',
      ['Bấm «Thêm mới», Tên `QA-AUTOTEST PH_148 <RUN_ID>`', 'Dán 5 khoảng trắng vào Vĩ độ', 'Lưu, mở Sửa'], { 3: 'Vĩ độ trống (CHPH_67); ' + SC('phòng họp') }, 'EP', 'Validation', 'CHPH_67'),
    c(G('UC-03 Thêm mới › [CL/BVA] Sơ đồ — trùng, thư mục, thư viện'), 'HKG_PH_149', 'Dùng lại cùng ảnh sơ đồ đã upload cho phòng khác → cho phép', 'P2', [DN_ADMIN, MO_PH, FX_PRE], TD_MOI + ' · 2 phòng cùng sơ đồ ' + FX + 'valid/valid_png_500KB.png`',
      ['Thêm phòng `QA-AUTOTEST PH_149 <RUN_ID> A` với sơ đồ PNG → Lưu', 'Thêm phòng `… B` với cùng file PNG → Lưu'], { 2: 'Lưu thành công (CHPH_80); ' + SC('phòng họp') }, 'CL', 'Positive', 'CHPH_80, CHPH_88'),
    c(G('UC-03 Thêm mới › [CL/BVA] Sơ đồ — trùng, thư mục, thư viện'), 'HKG_PH_150', 'Kéo thả nhiều ảnh kèm một thư mục vào vùng sơ đồ — ghi nhận bỏ thư mục', 'P3', [DN_ADMIN, MO_PH, FX_PRE], FX + 'valid/valid_jpg_500KB.jpg` + `valid_png_500KB.png` + thư mục `qa-thu-muc` (tạo trống trong case)',
      ['Bấm «Thêm mới», Tên `QA-AUTOTEST PH_150 <RUN_ID>`', 'Kéo cùng lúc 2 ảnh và thư mục vào vùng sơ đồ', 'Bấm «Hủy»'],
      { 2: 'Không lỗi; thư mục bị bỏ qua (CHPH_81). Vùng chỉ nhận 1 ảnh hay nhiều — ghi nguyên văn; ' + SAN }, 'CL', 'Negative', 'CHPH_81, CHPH_89'),
    c(G('UC-03 Thêm mới › [CL/BVA] Sơ đồ — trùng, thư mục, thư viện'), 'HKG_PH_151', 'Chọn từ thư viện ảnh lớn hơn 50MB → không nhận làm sơ đồ', 'P2', [DN_ADMIN, MO_PH, FX_PRE], 'Ảnh > 50MB — chưa có trong `shared/upload-fixtures` (bổ sung mốc ảnh 50MB+1B, D-03). Chưa có file → Blocked',
      ['Đưa ảnh > 50MB vào Thư viện cá nhân (nếu thư viện nhận)', 'Phòng họp → «Thêm mới» → «Chọn từ thư viện tài liệu» → chọn ảnh đó → «Xác nhận chọn file»', 'Bấm «Hủy»'],
      'Spec CHPH_85: chỉ nhận ≤ 50MB, ảnh lớn hơn không nhận. ' + PENDING('Q-HKG-59', 'ngưỡng còn áp dụng') + '; ' + SAN, 'BVA', 'Boundary', 'CHPH_85 · Q-HKG-59'),
    c(G('UC-03 Thêm mới › [CL/BVA] Sơ đồ — trùng, thư mục, thư viện'), 'HKG_PH_152', 'Upload ảnh 0 byte lên thư viện để làm sơ đồ → bị chặn', 'P2', [DN_ADMIN, MO_PH, FX_PRE], 'Fixture ' + FX + 'empty/empty_png_0B.png`',
      ['Phòng họp → «Thêm mới» → «Chọn từ thư viện tài liệu»', 'Trong popup chọn upload file 0 byte vào thư mục', 'Bấm «Đóng», «Hủy»'],
      { 2: 'Hệ chặn, không có file 0 byte trong danh sách (CHPH_90)' }, 'CL', 'Negative', 'CHPH_90'),
  );

  // ── Khách mời: KM_150…152 ──
  km.push(
    htmlTim('HKG_KM_150', MO_KM, 'Tìm theo tên, số điện thoại, email', 'checklist 2.6 · 20 #3'),
    c(G('UC-03 Thêm mới › [EP] Số điện thoại ký hiệu khoa học'), 'HKG_KM_151', 'SĐT dạng ký hiệu khoa học `1e10` → báo lỗi, không lưu thành số', 'P2', [DN_ADMIN, MO_KM], 'Dữ liệu thăm dò `1e10`',
      ['Bấm «Thêm mới»', 'Nhập Họ và tên `QA-AUTOTEST KM_151 <RUN_ID>`, SĐT `1e10` → Lưu'],
      { 2: 'Chữ đỏ dưới ô SĐT (chữ: xem HKG_KM_68); không lưu; nếu lưu được → Failed + ' + sauCase('xóa khách «QA-AUTOTEST KM_151…»') }, 'EP', 'Validation', 'checklist 2.7 · learnings 2026-08-27'),
    c(G('UC-02 Tìm kiếm & lọc › [CL] Lọc theo cột'), 'HKG_KM_152', 'Lọc theo cột trên lưới khách mời — có hay không (ghi nhận)', 'P2', [DN_ADMIN, MO_KM], '—',
      ['Rê chuột lên tiêu đề từng cột tìm biểu tượng lọc', 'Nếu có: lọc cột Đơn vị theo một giá trị đang có'],
      PENDING('Q-HKG-86', 'Note demo «thêm tìm kiếm theo filter cột trên danh sách khách mời» — Observed 2026-10-06 không thấy biểu tượng lọc cột') + '; ' + SAN, 'CL', 'Business rule', 'Note demo · Q-HKG-86'),
  );
  return { lph, ph, km };
};

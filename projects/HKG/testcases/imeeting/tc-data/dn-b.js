// Sheet 01 «Đăng nhập» — phần B: HKG_DN_31…60 (UC-06 Đăng nhập đúng theo vai trò · UC-07 Đăng xuất · UC-08 Quên mật khẩu ·
// UC-09 Khóa tài khoản & hết phiên · UC-10 An toàn thông tin). Blueprint wave 7 (Cổng 2 — QA ủy quyền, D-30).
// Menu sau đăng nhập: Observed KS 2026-10-08 (wave 6 §6) và KS 2026-10-09 (wave 7 §3, 6 alias); form, màn «Forgot password?», thông báo lỗi Observed KS 2026-10-09; «Đăng xuất» chưa quan sát (R-75).
const { t, BASE, NET, LANE_SEC, GHI, SAN, SPEC_MM, XSS2, KV_403 } = require('./_w7');
const {
  AN, PRE_FORM, OBS, CAM_SAI, ACC, KTT, MK_TD, TD_KO, TD_SAI, TD_DUNG,
  MO_DN, OK_FORM, NHAP, BAM, NHAP_DUNG, DN_DUNG, OK_VAO, O_LAI, LOI_DN, BAT_BUOC,
  DANG_XUAT, OK_XUAT, KET, DONG_AN, MENU_TV, OBS_MENU, API_KHONG, OK_API_KHONG, STORE, CT_DN, GN, DN_DUNG_BUOC, TEN_ND, CO_DU_LIEU,
} = require('./dn-chung');

const PD = (a) => [AN, PRE_FORM, ACC(a)];
const PS = [AN, PRE_FORM, CAM_SAI];
const DOC_MENU = 'Đọc menu trái (mở hết các nhóm) và chỗ hiển thị tên người dùng (nếu có)';
const OBS9 = '[Observed KS 2026-10-09]';
const MENU9_CHUNG = '«Trang chủ» · «Phiên họp» · «Lịch họp cá nhân» · «Phiếu của tôi» · «Thư viện tài liệu» · «Tải ứng dụng» · «Thông báo»';
const MENU9_QL = '«Trang chủ» · «Phiên họp» · «Loại phiên họp» · «Phòng họp» · «Lịch họp cá nhân» · «Lịch họp đơn vị» · «Phiếu lấy ý kiến» · «Phiếu của tôi» · «Thư viện tài liệu» · «Tải ứng dụng» · «Thông báo»';
const GOM = 'Khảo sát 2026-10-08 ghi menu theo nhóm cha («Quản lý phiên họp», «Quản lý phiếu»), khảo sát 2026-10-09 ghi các mục lá — cách gom nhóm khác nhau giữa hai lần chụp chỉ ghi nhận, không chấm';
const OK_MENU_TV = 'Menu trái gồm ' + OBS9 + ' ' + MENU9_CHUNG + '; không có «QL lịch đơn vị» (khớp IMPACT §5.1). Chép nguyên danh sách mục thấy được; khác Observed → ghi lệch build, không kết luận bug. ' + GOM + '. ' + TEN_ND;
// Menu `chu_tri`: đã quan sát (khảo sát wave 6 §6)
const OK_MENU_CT = 'Menu trái gồm ' + MENU_TV + ' ' + OBS_MENU + '; chép nguyên danh sách, lệch → ghi nhận, không kết luận bug. ' + TEN_ND;
const XUAT = [DANG_XUAT, OK_XUAT];
const MO_QMK = MO_DN + ' → bấm liên kết «Forgot password?» (' + OBS9 + '; nhãn tiếng Anh, trỏ `/Account/ForgotPassword?returnUrl=…`; nhãn khác Observed → làm theo nhãn thật; không có liên kết → Blocked, xem HKG_DN_47)';
const PRE_QMK = '- Màn quên mật khẩu xác định theo HKG_DN_47 (đã Observed 2026-10-09: tiêu đề «Forgot password?», ô `Email`, nút «Gửi»). HKG_DN_47 không mở được màn → case này Blocked, không Failed (E-05)';
const KHONG_GUI_THAT = '- Không gửi yêu cầu cho email / tài khoản thật đang dùng (8 alias): yêu cầu thật có thể đổi mật khẩu hoặc gửi thư ra ngoài (brief wave 7). Chỉ dùng chuỗi thăm dò không tồn tại';
const SQLI_TEN = '`\' OR \'1\'=\'1\' --`';
const SQLI_MK = '`\' OR \'1\'=\'1`';
const KHONG_SQL = 'Thông báo / thân phản hồi không có lỗi SQL, tên bảng, stack trace, phiên bản DB';

const CASES = [
  // ───────── UC-06 Đăng nhập đúng theo vai trò ─────────
  t('HKG_DN_31', '`admin_A` đăng nhập đúng → `/admin` Trang chủ, menu trái có «QL lịch đơn vị» → đăng xuất', PD('admin_A'), TD_DUNG('admin_A'),
    [['Gõ `' + BASE + '/` → bấm «Đăng nhập» trên landing', OK_FORM],
      NHAP_DUNG('admin_A'),
      [BAM, OK_VAO + '; URL `/admin` (IMPACT 2026-10-06 §1)'],
      [DOC_MENU, 'Menu trái có «Trang chủ», «Quản lý phiên họp», «Quản lý phiếu», «Thư viện tài liệu» và «QL lịch đơn vị» ' + OBS_MENU + '. ' + TEN_ND],
      XUAT,
      'Đóng cửa sổ ẩn danh (case không tạo dữ liệu, không cần dọn)'], 'Happy path'),

  t('HKG_DN_32', '`thanh_vien` đăng nhập đúng → Trang chủ; menu không có «QL lịch đơn vị» → đăng xuất', PD('thanh_vien'), TD_DUNG('thanh_vien'),
    [[MO_DN, OK_FORM],
      NHAP_DUNG('thanh_vien'),
      [BAM, OK_VAO],
      [DOC_MENU, OK_MENU_TV + ' (IMPACT §5.1: menu chung mọi vai trò không phải admin)'],
      XUAT,
      'Đóng cửa sổ ẩn danh (case không tạo dữ liệu, không cần dọn)'], 'Happy path'),

  t('HKG_DN_33', '`chu_tri` đăng nhập đúng → chép menu, so với khảo sát wave 6 → đăng xuất', PD('chu_tri'), TD_DUNG('chu_tri'),
    [...DN_DUNG_BUOC('chu_tri'),
      [DOC_MENU, OK_MENU_CT],
      KET], 'Positive'),

  t('HKG_DN_34', '`quan_ly` đăng nhập đúng → chép menu (IMPACT: thêm được Loại phiên, Phòng, xem Lịch họp đơn vị) → đăng xuất', PD('quan_ly'), TD_DUNG('quan_ly'),
    [...DN_DUNG_BUOC('quan_ly'),
      [DOC_MENU, 'Có «Trang chủ». ' + TEN_ND + '. ' + 'Menu trái gồm ' + OBS9 + ' ' + MENU9_QL + '; không có «QL lịch đơn vị» (khớp IMPACT §5.1: thêm được Loại phiên, Phòng, Phiếu lấy ý kiến; xem Lịch họp đơn vị). Chép nguyên danh sách; khác Observed → ghi lệch build, không kết luận bug'],
      KET], 'Positive'),

  t('HKG_DN_35', '`thu_ky`, `ho_tro`, `nguoi_duyet_tl`, `nguoi_uy_quyen` lần lượt đăng nhập đúng → mỗi tài khoản vào Trang chủ, chép menu → đăng xuất; mỗi tài khoản báo kết quả riêng, một tài khoản Failed không dừng các tài khoản sau', [AN, PRE_FORM, ACC('thu_ky'), ACC('ho_tro'), ACC('nguoi_duyet_tl'), ACC('nguoi_uy_quyen')], 'Không tạo dữ liệu. Bốn tài khoản `thu_ky`, `ho_tro`, `nguoi_duyet_tl`, `nguoi_uy_quyen` (đọc ở `account.md` — không chép vào evidence)',
    [...['thu_ky', 'ho_tro', 'nguoi_duyet_tl', 'nguoi_uy_quyen'].flatMap((a) => [
      ...DN_DUNG_BUOC(a),
      [DOC_MENU, 'Menu trái của `' + a + '` gồm ' + OBS9 + ' ' + MENU9_CHUNG + '; không có «QL lịch đơn vị». Chép nguyên danh sách; khác Observed → ghi lệch build, không kết luận bug. ' + TEN_ND],
      [DANG_XUAT, OK_XUAT],
    ]),
      'Đóng cửa sổ ẩn danh (case không tạo dữ liệu, không cần dọn)'], 'Positive'),

  t('HKG_DN_36', 'F5 trên Trang chủ sau khi đăng nhập → vẫn đăng nhập, không về trang đăng nhập', PD('thanh_vien'), TD_DUNG('thanh_vien'),
    [...DN_DUNG_BUOC('thanh_vien'),
      ['Nhấn F5; chờ trang tải xong', 'Vẫn ở Trang chủ (URL dưới `/admin`), menu trái còn, tên người dùng không đổi; không bị đẩy về trang đăng nhập'],
      KET], 'Positive'),

  t('HKG_DN_37', 'Mở tab mới cùng trình duyệt, gõ `/admin` → đã đăng nhập sẵn', PD('thanh_vien'), TD_DUNG('thanh_vien'),
    [...DN_DUNG_BUOC('thanh_vien'),
      ['Ctrl+T mở tab mới trong cùng cửa sổ ẩn danh → gõ `' + BASE + '/admin` → Enter', 'Tab mới vào thẳng Trang chủ, không hỏi đăng nhập. ' + TEN_ND],
      'Đóng tab mới; ở tab đầu ' + KET], 'Positive'),

  t('HKG_DN_38', '`admin_A` ở cửa sổ thường, `thanh_vien` ở cửa sổ ẩn danh → hai phiên độc lập, F5 mỗi cửa sổ vẫn đúng tài khoản', [PRE_FORM, ACC('admin_A'), ACC('thanh_vien'), '- Cửa sổ thường đã đăng xuất mọi tài khoản trước khi chạy'], 'Không tạo dữ liệu. Tài khoản `admin_A` và `thanh_vien` (đọc ở `account.md`)',
    [['Ở cửa sổ thường: ' + DN_DUNG('admin_A'), OK_VAO + '; menu có «QL lịch đơn vị» ' + OBS_MENU],
      ['Mở cửa sổ ẩn danh: ' + DN_DUNG('thanh_vien'), OK_VAO + '; menu không có «QL lịch đơn vị»'],
      ['Ở cửa sổ thường nhấn F5; đọc tên người dùng và menu', 'Vẫn là `admin_A`, còn «QL lịch đơn vị»'],
      ['Ở cửa sổ ẩn danh nhấn F5; đọc tên người dùng và menu', 'Vẫn là `thanh_vien`, không có «QL lịch đơn vị»'],
      'Ở cả hai cửa sổ: ' + DANG_XUAT + '; đóng cửa sổ ẩn danh (case không tạo dữ liệu, không cần dọn)'], 'Positive'),

  t('HKG_DN_39', 'Cùng `thanh_vien` đăng nhập ở hai hồ sơ trình duyệt khác nhau → ghi nhận phiên trước còn hay bị đăng xuất', [PRE_FORM, ACC('thanh_vien'), '- Hai hồ sơ trình duyệt khác nhau (hồ sơ A, hồ sơ B) hoặc hai trình duyệt khác nhau, đều chưa đăng nhập'], TD_DUNG('thanh_vien'),
    [['Ở hồ sơ A: ' + DN_DUNG('thanh_vien'), OK_VAO],
      ['Ở hồ sơ B: ' + DN_DUNG('thanh_vien'), OK_VAO],
      ['Quay lại hồ sơ A → bấm menu «Quản lý phiên họp › Phiên họp» rồi F5', GHI('Q-HKG-233', 'phiên ở hồ sơ A còn dùng được hay bị đăng xuất khi cùng tài khoản đăng nhập nơi khác')],
      'Ở hồ sơ nào còn đăng nhập: ' + DANG_XUAT + ' (case không tạo dữ liệu, không cần dọn)'], 'Exploratory'),

  // ───────── UC-07 Đăng xuất ─────────
  t('HKG_DN_40', '`thanh_vien` đăng xuất → về landing / trang đăng nhập; ghi nhận có hộp xác nhận không', PD('thanh_vien'), TD_DUNG('thanh_vien'),
    [...DN_DUNG_BUOC('thanh_vien'),
      ['Mở menu tài khoản (avatar / tên người dùng — vị trí chưa quan sát) → bấm «Đăng xuất» (nhãn khác → làm theo nhãn thật và chép lại; không có mục đăng xuất → Failed: không có lối đăng xuất)', 'Có mục «Đăng xuất». ' + GHI('Q-HKG-233', 'có hộp xác nhận trước khi đăng xuất không — có thì chép câu hỏi rồi xác nhận')],
      ['Đọc trang sau đăng xuất', OK_XUAT],
      ['Nhấn F5', 'Vẫn ở landing / trang đăng nhập, không tự đăng nhập lại'],
      DONG_AN], 'Happy path'),

  t('HKG_DN_41', 'Sau đăng xuất bấm Back → không xem lại dữ liệu Trang chủ / Phiên họp; F5 về trang đăng nhập', PD('thanh_vien').concat([NET, CO_DU_LIEU]), TD_DUNG('thanh_vien'),
    [...DN_DUNG_BUOC('thanh_vien'),
      ['Bấm menu «Quản lý phiên họp › Phiên họp» (`/admin/meetings`); chờ lưới tải', 'Lưới hiện ≥ 1 dòng phiên họp (đối chứng R-59)'],
      XUAT,
      ['Bấm nút Back của trình duyệt 2 lần', 'Không hiện lại lưới phiên họp / thẻ phiên Trang chủ có dữ liệu; hoặc về trang đăng nhập. Hiện lại trang cũ từ bộ nhớ đệm → chép, bấm thử một menu ở bước 7'],
      ['Nếu trang cũ còn hiện: bấm menu «Phiên họp» hoặc F5; ở Network đọc request API vừa gửi', 'Chỉ chấm khi bước 6 còn hiện trang cũ: bấm menu / F5 → về trang đăng nhập hoặc báo hết phiên (chép); request API trả 4xx (chép mã), không 200 kèm danh sách phiên (200 kèm dữ liệu → Failed). Bước 6 đã về trang đăng nhập → ghi «bỏ bước 7 vì đã về trang đăng nhập», không Failed'],
      DONG_AN], 'Security'),

  t('HKG_DN_42', 'Sau đăng xuất gõ lại `/admin/meetings` → về trang đăng nhập, không có API trả danh sách phiên', PD('thanh_vien').concat([NET, CO_DU_LIEU]), TD_DUNG('thanh_vien'),
    [...DN_DUNG_BUOC('thanh_vien'),
      ['Bấm menu «Quản lý phiên họp › Phiên họp»; chờ lưới tải', 'Lưới hiện ≥ 1 dòng phiên họp (đối chứng R-59)'],
      XUAT,
      ['Gõ `' + BASE + '/admin/meetings` → Enter', 'Về trang đăng nhập (chép URL); không thấy lưới phiên họp (khác HKG_DSP_07: ở đây đã từng đăng nhập trong cùng cửa sổ)'],
      [API_KHONG, OK_API_KHONG],
      DONG_AN], 'Negative'),

  t('HKG_DN_43', 'Hai tab cùng phiên: đăng xuất ở tab A, tab B đang ở Trang chủ bấm menu / F5 → về đăng nhập, không lộ dữ liệu', PD('thanh_vien').concat([NET, CO_DU_LIEU]), TD_DUNG('thanh_vien'),
    [...DN_DUNG_BUOC('thanh_vien', ' (tab A)'),
      ['Ctrl+T mở tab B → gõ `' + BASE + '/admin` → Enter; bấm menu «Quản lý phiên họp › Phiên họp»', 'Tab B đã đăng nhập; lưới hiện ≥ 1 dòng phiên họp (đối chứng R-59)'],
      ['Ở tab A: ' + DANG_XUAT, OK_XUAT],
      ['Chuyển sang tab B (không F5) → bấm menu «Quản lý phiên họp › Phiên họp»', 'Về trang đăng nhập hoặc báo hết phiên (chép nguyên văn); lưới không tải dữ liệu mới, API trả 4xx. Hiện được lưới phiên có dữ liệu → Failed. ' + GHI('Q-HKG-233', 'tab B bị đẩy ra ngay khi tab A đăng xuất hay chỉ khi gọi API')],
      ['Ở tab B nhấn F5', 'Trang đăng nhập / landing; ' + SAN],
      DONG_AN], 'Negative'),

  t('HKG_DN_44', 'Đăng xuất `admin_A` rồi đăng nhập `thanh_vien` cùng cửa sổ → menu đúng của `thanh_vien`, không còn «QL lịch đơn vị»', [AN, PRE_FORM, ACC('admin_A'), ACC('thanh_vien')], 'Không tạo dữ liệu. Tài khoản `admin_A`, `thanh_vien` (đọc ở `account.md`)',
    [...DN_DUNG_BUOC('admin_A'),
      [DOC_MENU, 'Menu có «QL lịch đơn vị» ' + OBS_MENU + ' ' + OBS9],
      XUAT,
      ...DN_DUNG_BUOC('thanh_vien'),
      [DOC_MENU, OK_MENU_TV + ' Không còn mục / tên nào của `admin_A`'],
      KET], 'Positive'),

  t('HKG_DN_45', '[security] Phát lại request GET đã chép (Bearer của `thanh_vien`) sau khi đăng xuất → 4xx (kỳ vọng 401), không 2xx kèm dữ liệu', PD('thanh_vien').concat([LANE_SEC, NET, '- Không chụp Console khi lệnh fetch còn hiện đầy đủ; token chỉ chép tên header, không chép giá trị (D-04). Ảnh bằng chứng chỉ chụp dòng kết quả mã HTTP']), TD_DUNG('thanh_vien') + ' · request GET đọc dữ liệu chép ở Network (vd `/odata/Meetings…` hoặc `/api/…`)',
    [...DN_DUNG_BUOC('thanh_vien'),
      ['Bấm menu «Quản lý phiên họp › Phiên họp»; ở Network chọn một request GET `/odata/…` hoặc `/api/…` trả 200 có dữ liệu → chuột phải › «Copy as fetch» (giữ nguyên header `Authorization: Bearer …`, R-72); chép URL + phương thức', 'Đã chép lệnh fetch; header có `Authorization: Bearer` (không có → chép cách xác thực thật, vẫn làm tiếp)'],
      ['Ở Console dán lệnh, nối `.then(r => r.status)` → Enter', 'Trả 200 (đối chứng: lệnh đúng khi còn phiên — R-59). Không phải 200 → Blocked (mẫu request sai), dừng case'],
      XUAT,
      ['Ở cùng tab (landing / trang đăng nhập), Console dán lại đúng lệnh ở bước 5 → Enter; rồi chạy thêm bản `.then(r => r.text()).then(x => x.slice(0, 300))`', KV_403.replace('kỳ vọng 403', 'kỳ vọng 401') + '; chép mã. 2xx kèm dữ liệu → chép mã + 300 ký tự đầu; ' + GHI('Q-HKG-236', 'token còn dùng được sau đăng xuất (thu hồi ngay hay sống tới hết hạn)')],
      'Console › Clear; ' + DONG_AN], 'Security'),

  t('HKG_DN_46', 'Sau đăng xuất: token không còn ở Local / Session Storage; cookie phiên của site — ghi nhận cờ HttpOnly / Secure / SameSite', PD('thanh_vien'), TD_DUNG('thanh_vien'),
    [...DN_DUNG_BUOC('thanh_vien'),
      ['Mở ' + STORE + ' và Cookies; chép tên các khóa / cookie (KHÔNG chép giá trị — D-04)', 'Ghi danh sách khóa chứa token (vd `access_token`, `oidc.user…`) và cookie; ' + GN('cờ HttpOnly / Secure / SameSite của từng cookie')],
      XUAT,
      ['Mở lại ' + STORE + ' và Cookies; so với danh sách ở bước 4', 'Khóa chứa token đã mất khỏi Local / Session Storage. Còn → chép tên khóa; ' + GHI('Q-HKG-236', 'đăng xuất có xóa token phía trình duyệt') + '. Cookie phiên đã mất hoặc đã đổi giá trị so với bước 4 (chép tên cookie còn lại, không chép giá trị)'],
      DONG_AN], 'Security'),

  // ───────── UC-08 Quên mật khẩu ─────────
  t('HKG_DN_47', 'Bấm «Forgot password?» (Observed) → màn quên mật khẩu: đối chiếu nhãn, ô, nút; có đường quay lại đăng nhập', [AN, PRE_FORM], TD_KO + ' (không bấm gửi)',
    [[MO_DN, OK_FORM],
      ['Bấm liên kết «Forgot password?» (' + OBS9 + '; nhãn khác → làm theo nhãn thật)', 'Mở màn quên mật khẩu, URL dạng `/Account/ForgotPassword?returnUrl=…` ' + OBS9 + ' (chép URL). Không có liên kết → ghi lệch build, «Spec mismatch», các case HKG_DN_48…52 Blocked, không kết luận bug'],
      ['Đọc mọi nhãn, ô, nút, liên kết của màn; KHÔNG bấm gửi', 'Màn gồm ' + OBS9 + ': tiêu đề «Forgot password?»; đoạn mô tả tiếng Anh «A password reset link will be sent to your email to reset your password. If you don\'t get an email within a few minutes, please re-try.»; ô nhập `Email` (nhãn / placeholder «Email», `type=email`, maxlength 256 — nhận email, không nhận tên đăng nhập); nút «Gửi»; liên kết «Đăng nhập» (đường quay lại trang đăng nhập). Chữ: ' + CT_DN + '. Phần mô tả và «Forgot password?» bằng tiếng Anh → chép, ghi «giao diện không Việt hóa», không chấm chính tả; «Gửi», «Đăng nhập» chấm chính tả (D-29). Figma mobile («Nhập email đã đăng ký…», «Gửi mã xác thực») chỉ để so sánh: web gửi liên kết đặt lại qua email, không phải mã → lệch Figma ghi «Spec mismatch», không kết luận bug (xem khảo sát 2026-10-09)'],
      DONG_AN], 'Happy path'),

  t('HKG_DN_48', 'Quên mật khẩu: bỏ trống ô nhập → bấm gửi → chặn, báo bắt buộc', [AN, PRE_FORM, PRE_QMK, NET], 'Không tạo dữ liệu. Ô nhập để trống, bấm gửi (bị chặn nên không phát sinh yêu cầu)',
    [[MO_QMK, 'Màn quên mật khẩu mở'],
      ['Để trống ô `Email` → bấm nút «Gửi»', 'Bị chặn, không báo đã gửi thư, không chuyển màn; ô báo bắt buộc — chép nguyên văn (chữ báo khi bỏ trống ô `Email` chưa quan sát; ô `type=email` nên trình duyệt có thể chặn bằng bong bóng mặc định — chép nếu có). ' + GHI('Q-HKG-231', 'chữ báo bắt buộc')],
      DONG_AN], 'Negative'),

  t('HKG_DN_49', 'Quên mật khẩu: email sai định dạng `qa_autotest_khong_co_a_cong_<RUN_ID>` → báo lỗi định dạng, không gửi', [AN, PRE_FORM, PRE_QMK, NET, KHONG_GUI_THAT], 'Không tạo dữ liệu. Chuỗi thăm dò `qa_autotest_khong_co_a_cong_<RUN_ID>` (không có «@»), bấm gửi — hệ không có tài khoản tương ứng nên không gửi thư',
    [[MO_QMK, 'Màn quên mật khẩu mở'],
      ['Ô nhập gõ `qa_autotest_khong_co_a_cong_<RUN_ID>` → bấm nút gửi', 'Ô `Email` (' + OBS9 + ' `type=email`): báo sai định dạng email, không báo đã gửi thư, không chuyển màn — chép nguyên văn (có thể là bong bóng mặc định của trình duyệt); ' + GHI('Q-HKG-231', 'chữ báo sai định dạng')],
      DONG_AN], 'Negative'),

  t('HKG_DN_50', 'Quên mật khẩu: email đúng định dạng nhưng không tồn tại (miền `.invalid`) → ghi nhận thông báo; không lộ email có tồn tại hay không', [AN, PRE_FORM, PRE_QMK, NET, KHONG_GUI_THAT], 'Không tạo dữ liệu. Email thăm dò `qa_autotest_<RUN_ID>@khong-ton-tai.invalid` (miền `.invalid` không nhận thư, RFC 2606), bấm gửi',
    [[MO_QMK, 'Màn quên mật khẩu mở'],
      ['Ô `Email` gõ chuỗi dạng email ở Test Data → bấm nút «Gửi»', 'Không 5xx, không trắng trang. Chép nguyên văn thông báo; ' + GHI('Q-HKG-231', 'thông báo khi email không tồn tại — câu chung «nếu email tồn tại sẽ nhận được thư» hay báo «không tồn tại» (lộ tài khoản, checklist 19)')],
      ['Ở Network đọc request vừa gửi (mã HTTP, thân phản hồi)', 'Mã không phải 5xx; thân không có stack trace'],
      DONG_AN], 'Negative'),

  t('HKG_DN_51', 'Quên mật khẩu trọn luồng trên tài khoản test riêng (gửi liên kết đặt lại qua email → mở liên kết → đặt lại → đăng nhập mật khẩu mới; thư có mã thì thử thêm mã sai / đúng) — Blocked tới khi có hộp thư test và tài khoản riêng',
    [AN, PRE_FORM, PRE_QMK, '- Cần (1) tài khoản test riêng được phép đổi mật khẩu — không phải 8 alias đang dùng — và (2) hộp thư test đọc được của tài khoản đó (Q-HKG-231, Q-HKG-01). Thiếu một trong hai → Blocked ngay, dừng case, không bấm gửi', '- Trang web nói «A password reset link will be sent to your email…» ' + OBS9 + ' → luồng là liên kết đặt lại qua email, không phải OTP; thư thật chưa quan sát. Nếu thư có mã thay vì liên kết: có mã là đủ, 4 hay 6 số đều chấp nhận (D-13)'],
    'Tài khoản test riêng + hộp thư test — dữ liệu nghiệp vụ, chưa có (K-02, không bịa). Mã sai thăm dò cùng độ dài mã thật',
    [['Kiểm có tài khoản test riêng và hộp thư test theo tiên quyết', 'Có đủ; không có → Blocked, dừng case, không tạo dữ liệu'],
      [MO_QMK + ' → ô `Email` gõ email của tài khoản riêng → bấm «Gửi»', 'Báo đã gửi thư / chuyển màn kế tiếp — chép nguyên văn (chữ báo sau «Gửi» chưa quan sát)'],
      ['Mở hộp thư test, đọc thư đặt lại mật khẩu', 'Có thư chứa liên kết đặt lại mật khẩu (theo mô tả của trang, ' + OBS9 + '). Thư có mã xác thực (4 hoặc 6 số — D-13) thay vì liên kết → chép, ghi lệch mô tả của trang'],
      ['Chỉ khi thư có mã (bước 3): nhập mã sai có cùng số chữ số với mã trong thư: `0` lặp lại cho đủ độ dài, ví dụ 4 số `0000` hoặc 6 số `000000`; trùng mã thật → thay chữ số cuối bằng `1` → xác nhận. Thư chỉ có liên kết → ghi «không áp dụng — luồng liên kết», bỏ bước này', 'Báo mã sai (chép nguyên văn), không sang bước đặt mật khẩu; hoặc «không áp dụng» như trên'],
      ['Mở liên kết đặt lại trong thư (hoặc nhập mã đúng nếu thư có mã) → đặt mật khẩu mới theo giá trị QA cấp cho case → xác nhận', 'Báo đặt lại thành công (chép)'],
      ['Mở trang đăng nhập → đăng nhập tài khoản riêng bằng mật khẩu mới', OK_VAO],
      ['Sau case (chạy bất kể kết quả): trả mật khẩu tài khoản riêng về giá trị QA quy định (lặp luồng quên mật khẩu hoặc nhờ `admin_A` đặt lại) → đăng xuất → đăng nhập lại bằng mật khẩu đã trả để đọc lại (D-01, D-02, R-35)', 'Đăng nhập lại bằng mật khẩu QA quy định vào được Trang chủ (URL dưới `/admin`). Không vào được → CLEANUP_FAILED + báo QA']], 'Positive'),

  t('HKG_DN_52', 'Ở màn quên mật khẩu bấm liên kết «Đăng nhập» (quay lại) → về trang đăng nhập, không có request gửi liên kết đặt lại', [AN, PRE_FORM, PRE_QMK, NET], TD_KO + ' · chuỗi thăm dò `qa_autotest_<RUN_ID>` gõ vào ô rồi bỏ',
    [[MO_QMK, 'Màn quên mật khẩu mở'],
      'Ô nhập gõ `qa_autotest_<RUN_ID>` (không bấm gửi)',
      ['Bấm liên kết «Đăng nhập» (' + OBS9 + '; nhãn khác → theo HKG_DN_47)', 'Về trang đăng nhập (chép URL); ' + OK_FORM],
      ['Ở Network tìm request gửi yêu cầu quên mật khẩu', 'Không có request gửi liên kết / thư sau bước 2'],
      DONG_AN], 'Positive'),

  // ───────── UC-09 Khóa tài khoản và hết phiên ─────────
  t('HKG_DN_53', 'Khóa tài khoản sau N lần sai mật khẩu — Blocked: chưa có ngưỡng và tài khoản test riêng; không thử trên alias thật',
    [PRE_FORM, '- [⊘0] Chưa có số lần sai trước khi khóa và thời gian khóa (Q-HKG-40); chưa có tài khoản test riêng để thử (Q-HKG-01). Thiếu một trong hai → Blocked ngay, không thử trên alias thật (R-16, K-01)', '- Khi có: N = số Q-HKG-40 chốt; tài khoản riêng do QA cấp'],
    'Không tạo dữ liệu khi Blocked. Khi chạy: tài khoản test riêng, mật khẩu sai thăm dò ' + MK_TD,
    [['Kiểm Q-HKG-40 đã chốt N và có tài khoản test riêng', 'Có đủ; không → Blocked, dừng case'],
      ['Cửa sổ ẩn danh: với tài khoản riêng, nhập mật khẩu sai ' + MK_TD + ' liên tiếp N−1 lần', 'Mỗi lần báo lỗi đăng nhập (như HKG_DN_16); chưa báo khóa'],
      ['Đăng nhập đúng tài khoản riêng → đăng xuất', 'Vào được (chưa tới ngưỡng); ghi nhận bộ đếm có reset sau đăng nhập đúng không'],
      ['Nhập mật khẩu sai liên tiếp N lần', 'Lần thứ N: báo tài khoản bị khóa (chép nguyên văn, có thời gian khóa nếu hiện)'],
      ['Ngay sau đó đăng nhập bằng mật khẩu đúng', 'Vẫn bị chặn, báo đang khóa'],
      ['Sau case (chạy bất kể kết quả): mở khóa tài khoản riêng (chờ hết thời gian khóa theo Q-HKG-40 hoặc `admin_A` mở khóa) → đăng nhập đúng tài khoản riêng (D-01, D-02)', 'Sau khi mở khóa, đăng nhập đúng tài khoản riêng vào được Trang chủ. Không vào được → CLEANUP_FAILED + báo QA']], 'Boundary'),

  t('HKG_DN_54', 'Thông báo sai mật khẩu không cho biết tên đăng nhập có tồn tại (so với HKG_DN_16) — Blocked: cần tài khoản riêng để thử sai một lần',
    [AN, PRE_FORM, NET, '- Cần tài khoản test riêng để nhập sai mật khẩu một lần (Q-HKG-01); không thử trên alias thật (R-16). Thiếu → Blocked, dừng case', '- Đối chứng: thông báo của HKG_DN_16 (tên không tồn tại) cùng build (R-22)'],
    'Không tạo dữ liệu khi Blocked. Khi chạy: tài khoản test riêng + mật khẩu sai ' + MK_TD,
    [['Kiểm có tài khoản test riêng', 'Có; không → Blocked, dừng case'],
      [MO_DN + ' → ô tên gõ tên tài khoản riêng → ô mật khẩu gõ ' + MK_TD + ' → «Đăng nhập»', 'Báo lỗi đăng nhập; chép nguyên văn'],
      ['So nguyên văn thông báo bước 2 với thông báo của HKG_DN_16 (tên không tồn tại: ' + OBS9 + ' «Invalid username or password!», tiếng Anh — không chấm chính tả, ghi «giao diện không Việt hóa», D-29); chép mã HTTP ở Network; thời gian phản hồi chỉ ghi lại, không chấm', 'Hai thông báo giống hệt (không lộ tên đăng nhập có tồn tại — checklist 19). Khác nhau → chép cả hai; ' + GHI('Q-HKG-230', 'có bắt buộc dùng cùng một thông báo')],
      ['Sau case: đăng nhập đúng tài khoản riêng một lần để đặt lại bộ đếm sai (nếu hệ có) → đăng xuất (không tạo dữ liệu khác, không cần dọn thêm)', 'Đăng nhập đúng vào được Trang chủ, đăng xuất về trang đăng nhập; tài khoản không còn ở trạng thái khóa']], 'Security'),

  t('HKG_DN_55', 'Hết phiên do để yên — Blocked: chưa có thời gian hết phiên; có số rồi: để yên quá ngưỡng → bấm menu → về đăng nhập',
    [AN, PRE_FORM, ACC('thanh_vien'), '- [⊘0] Chưa có thời gian hết phiên khi để yên (Q-HKG-39). Chưa chốt → Blocked ngay; không tự chọn số phút (K-01)'],
    TD_DUNG('thanh_vien'),
    [['Kiểm Q-HKG-39 đã chốt số phút T', 'Có T; không → Blocked, dừng case'],
      ...DN_DUNG_BUOC('thanh_vien'),
      'Để yên cửa sổ, không thao tác, trong T + 2 phút',
      ['Bấm menu «Quản lý phiên họp › Phiên họp»', 'Về trang đăng nhập hoặc báo hết phiên (chép nguyên văn); không trắng trang, không hiện thông báo kỹ thuật'],
      'Nếu còn đăng nhập: ' + KET + '. Nếu đã bị đẩy ra: ' + DONG_AN], 'Boundary'),

  t('HKG_DN_56', 'Mất token giữa chừng (xóa Local / Session Storage, cookie của site khi đang ở Trang chủ) → bấm menu / F5 → về đăng nhập, không trắng trang, không 5xx', PD('thanh_vien').concat([NET, CO_DU_LIEU]), TD_DUNG('thanh_vien'),
    [...DN_DUNG_BUOC('thanh_vien'),
      ['Bấm menu «Quản lý phiên họp › Phiên họp»; chờ lưới tải', 'Lưới hiện ≥ 1 dòng phiên họp (đối chứng R-59)'],
      ['F12 › Application: xóa toàn bộ Local Storage, Session Storage và Cookies của `hopkhonggiay.ddns.net`; không tải lại trang', 'Trang chủ vẫn hiện như cũ; chép đã xóa những khóa nào (không chép giá trị)'],
      ['Bấm menu «Quản lý phiên họp › Phiên họp»', 'Về trang đăng nhập hoặc báo hết phiên (chép); request API trả 4xx (chép mã), không 200 kèm danh sách phiên; không trắng trang, không 5xx'],
      ['Nhấn F5', 'Trang đăng nhập / landing; ' + SAN],
      DONG_AN], 'Negative'),

  // ───────── UC-10 An toàn thông tin form đăng nhập ─────────
  t('HKG_DN_57', '[security] SQLi `\' OR \'1\'=\'1\' --` ở ô tên + mật khẩu thăm dò → không vào app, không lộ lỗi SQL / stack trace', PS.concat([LANE_SEC, NET]), TD_SAI(SQLI_TEN),
    [[MO_DN, OK_FORM],
      NHAP(SQLI_TEN),
      [BAM, 'Không vào app; ' + O_LAI + '. Vào được app → Failed (SQLi)'],
      ['Ở Network đọc request đăng nhập (mã HTTP, thân phản hồi) và nội dung thông báo trên trang', 'Mã không phải 5xx; ' + KHONG_SQL],
      DONG_AN], 'Security'),

  t('HKG_DN_58', '[security] SQLi `\' OR \'1\'=\'1` ở ô mật khẩu, tên không tồn tại → không vào app, không lộ lỗi SQL', PS.concat([LANE_SEC, NET]), TD_SAI(KTT, SQLI_MK),
    [[MO_DN, OK_FORM],
      NHAP(KTT, SQLI_MK),
      [BAM, 'Không vào app; ' + O_LAI + '. Vào được app → Failed (SQLi)'],
      ['Ở Network đọc request đăng nhập và thông báo trên trang', 'Mã không phải 5xx; ' + KHONG_SQL + '; thông báo giống HKG_DN_16 (cùng build; ' + OBS9 + ' «Invalid username or password!» — tiếng Anh, không chấm chính tả, D-29)'],
      DONG_AN], 'Security'),

  t('HKG_DN_59', '[security] XSS `<script>document.title=\'XSS2\'</script>` ở ô tên → thông báo lỗi không chạy script, tiêu đề tab không đổi', PS.concat([LANE_SEC]), TD_SAI('`' + XSS2 + '`'),
    [[MO_DN, OK_FORM + '; chép tiêu đề tab trình duyệt'],
      NHAP('`' + XSS2 + '`'),
      [BAM, 'Không vào app; ' + O_LAI],
      ['Đọc tiêu đề tab; Console gõ `document.title`; đọc ô tên và thông báo lỗi (Inspect)', 'Tiêu đề tab không phải «XSS2» (R-19); nếu ô tên / thông báo phản chiếu chuỗi thì hiện dạng chữ đã mã hóa, không có thẻ `<script>` thật trong DOM'],
      DONG_AN], 'Security'),

  t('HKG_DN_60', '[security] XSS qua tham số URL trang đăng nhập (`javascript:` ở tham số chuyển hướng) → không chạy script, không phản chiếu nguyên văn', PD('thanh_vien').concat([LANE_SEC]), TD_DUNG('thanh_vien') + ' · giá trị thăm dò `javascript:document.title=\'XSS\'` (mã hóa URL khi đặt vào tham số)',
    [[MO_DN, OK_FORM + '; chép URL thật đầy đủ'],
      ['Thay giá trị tham số chuyển hướng (như HKG_DN_06 bước 2; không có thì dùng `returnUrl`) bằng `javascript%3Adocument.title%3D%27XSS%27` → mở URL đã sửa', 'Trang đăng nhập hiện hoặc báo tham số không hợp lệ; tiêu đề tab không phải «XSS»; Inspect không thấy chuỗi `javascript:` in nguyên văn vào `href` / thuộc tính của phần tử nào'],
      [NHAP_DUNG('thanh_vien') + ' → «Đăng nhập»', 'Không chạy script (Console `document.title` không phải «XSS»); không điều hướng tới `javascript:`; vào Trang chủ hoặc báo lỗi tham số (chép)'],
      'Nếu đã vào app: ' + KET + '. Nếu chưa: ' + DONG_AN], 'Security'),

  // ───────── Bổ sung sau review Jordan W7 (R-64: nối cuối, không đánh số lại) ─────────
  t('HKG_DN_61', 'Mở lại trang đăng nhập khi đã đăng nhập, rồi bấm Back → không hiện lại form cho người đã có phiên, không trang trắng, không 5xx', PD('thanh_vien').concat([NET]), TD_DUNG('thanh_vien'),
    [...DN_DUNG_BUOC('thanh_vien'),
      ['Gõ `' + BASE + '/auth/login` → Enter', 'Không hiện lại form đăng nhập cho người đã có phiên (về `/admin` hoặc báo đã đăng nhập — chép). ' + GHI('Q-HKG-232', 'mở trang đăng nhập khi đã đăng nhập: về Trang chủ hay hiện form')],
      ['Đọc URL và trang hiện ra; ở Network đọc các request 5xx', 'Chép URL thật và nội dung trang. Không có request 5xx, không trang trắng'],
      ['Bấm nút Back của trình duyệt 1 lần', 'Không trang trắng, không 5xx, không bị đăng xuất bất ngờ (vẫn còn menu trái hoặc đúng trang trước đó — chép)'],
      KET], 'Exploratory'),

  t('HKG_DN_62', 'Bấm «Đăng nhập» khi mất mạng (Offline) rồi bật lại mạng → không trắng trang, không treo vô hạn; bấm lại hiện thông báo lỗi đăng nhập', PS.concat([NET]), TD_SAI(KTT),
    [[MO_DN, OK_FORM],
      NHAP(KTT),
      'F12 › Network › Throttling chọn «Offline»',
      [BAM, 'Không trắng trang, không treo vô hạn; có thông báo lỗi mạng hoặc trang lỗi của trình duyệt (chép nguyên văn); ô tên đăng nhập còn giữ chuỗi đã gõ'],
      'Đổi Throttling về «No throttling»',
      [BAM, 'Hiện thông báo lỗi đăng nhập như HKG_DN_16 (so nguyên văn); ' + O_LAI],
      DONG_AN], 'Negative'),

  t('HKG_DN_63', 'Còn phiên trước hạn hết phiên (T − 2 phút) → bấm menu vẫn đăng nhập, lưới tải — Blocked tới khi Q-HKG-39 có số',
    [AN, PRE_FORM, ACC('thanh_vien'), '- [⊘0] Chưa có thời gian hết phiên khi để yên (Q-HKG-39). Chưa chốt → Blocked ngay; không tự chọn số phút (K-01)', CO_DU_LIEU],
    TD_DUNG('thanh_vien'),
    [['Kiểm Q-HKG-39 đã chốt số phút T', 'Có T; không → Blocked, dừng case'],
      ...DN_DUNG_BUOC('thanh_vien'),
      'Để yên cửa sổ, không thao tác, trong T − 2 phút (T lấy từ Q-HKG-39)',
      ['Bấm menu «Quản lý phiên họp › Phiên họp»', 'Không bị đẩy ra trước hạn: vẫn đăng nhập, lưới tải ≥ 1 dòng phiên họp (đối chứng R-59). Bị đẩy ra sớm → Failed, chép thông báo + thời điểm'],
      KET], 'Boundary'),
];

module.exports = CASES;

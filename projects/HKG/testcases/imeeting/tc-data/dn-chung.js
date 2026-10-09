// Helper riêng sheet «Đăng nhập» (DN). Không phải file case — dn.js chỉ gom dn-a, dn-b.
// Khảo sát wave 7 chạy 2026-10-09 (BAO-CAO-KHAO-SAT.md §2): form đăng nhập, liên kết đăng ký, màn «Forgot password?», thông báo lỗi
// đã Observed; landing và nút «Đăng xuất» vẫn CHƯA quan sát → còn câu dự phòng (R-75). Căn cứ đã biết: IMPACT-iMeeting-20261006.md §1 (landing «Họp thông minh - iMeeting» → `/auth/login`
// OIDC → `/admin`; alias sai → «Invalid username or password!»), §3, §5.1; menu sau đăng nhập: khảo sát wave 6 §6 (Observed KS 2026-10-08).
// Không tạo dữ liệu. Thử sai chỉ bằng tên không tồn tại (R-16) — không nhập sai mật khẩu cho alias thật.
const W = require('./_w7');
const { BASE, SAN, GHI, GN, NHAN_KHAC } = W;

const URL_DN = BASE + '/auth/login';
const AN = '- Cửa sổ ẩn danh mới, chưa đăng nhập (không dùng cửa sổ đang có phiên)';
const PRE_FORM = '- Nhãn form đăng nhập đã Observed (khảo sát 2026-10-09). Trong case: «ô tên đăng nhập» = ô `name="LoginInput.UserNameOrEmailAddress"` (nhãn «User name or email address», placeholder `<email>`), «ô mật khẩu» = ô nhập liền sau ô tên đăng nhập (nhãn «Password», placeholder `Password`; không dùng thuộc tính `type` để xác định ô), «nút Đăng nhập» = nút gửi của form. Nhãn thật khác Observed → làm theo nhãn thật và chép lại, ghi lệch build; không có control → Blocked, Spec mismatch (R-75)';
const CAM_SAI = '- Không nhập sai mật khẩu cho alias thật nào (nguy cơ khóa — R-16, Q-HKG-40): mọi lần thử sai dùng tên đăng nhập không tồn tại `qa_autotest_khong_ton_tai_<RUN_ID>`. Trang hiện thông báo khóa tài khoản → dừng batch, Blocked, báo QA';
const ACC = (a) => '- Alias `' + a + '` có trong `account.md` và đã seed trên hệ (D-22; kiểm bằng `node projects/HKG/seed-users-imeeting.js` — in trạng thái). Thiếu tài khoản → Blocked (môi trường), không Failed';

const OBS = '[Observed KS 2026-10-09]';
const OBS_FORM = 'Form đăng nhập ' + OBS + ': tiêu đề «Đăng nhập»; ô tên đăng nhập (nhãn «User name or email address», placeholder `<email>`, maxlength 256); ô mật khẩu (nhãn «Password», placeholder `Password`, maxlength 128, `type=password`, có icon mắt); ô tick «Remember me»; nút «Đăng nhập»; liên kết «Not a member yet? Đăng ký» và «Forgot password?». Nhãn tiếng Anh lẫn tiếng Việt';
const KTT = '`qa_autotest_khong_ton_tai_<RUN_ID>`';
const MK_TD = '`QA-AUTOTEST-thamdo-<RUN_ID>`';
const TD_KO = 'Không tạo dữ liệu — case chỉ mở trang, không gửi form';
const TD_SAI = (ten, mk = MK_TD) => 'Không tạo dữ liệu. Tên đăng nhập = ' + ten + ' · mật khẩu = ' + mk + ' (dữ liệu thăm dò, K-02; tên không tồn tại nên không dồn số lần sai cho tài khoản thật)';
const TD_DUNG = (a) => 'Không tạo dữ liệu. Tài khoản `' + a + '` (tên đăng nhập, mật khẩu đọc ở `account.md` — không chép vào evidence, D-04)';

const MO_DN = 'Gõ `' + URL_DN + '` → Enter (OIDC — URL có thể chuyển sang trang đăng nhập của máy chủ xác thực; chép URL thật)';
const OK_FORM = 'Hiện form đăng nhập có ô tên đăng nhập, ô mật khẩu, nút Đăng nhập';
const NHAP = (ten, mk = MK_TD) => 'Ô tên đăng nhập gõ ' + ten + ' → ô mật khẩu gõ ' + mk;
const BAM = 'Bấm nút «Đăng nhập»';
const NHAP_DUNG = (a) => 'Ô tên đăng nhập gõ tên đăng nhập của `' + a + '` → ô mật khẩu gõ mật khẩu của `' + a + '` (đọc ở `account.md`)';
const DN_DUNG = (a) => MO_DN + ' → ' + NHAP_DUNG(a) + ' → «Đăng nhập»';
// Ba bước riêng (mở URL / nhập / bấm) — mỗi hành động một bước, kỳ vọng chấm từng bước (Jordan W7 #22)
const DN_DUNG_BUOC = (a, ghiChu = '') => [[MO_DN + ghiChu, OK_FORM], NHAP_DUNG(a), [BAM, OK_VAO]];
const OK_VAO = 'Vào app: URL dưới `/admin` (Trang chủ), có menu trái; không còn ở trang đăng nhập';
const O_LAI = 'Vẫn ở trang đăng nhập (URL không sang `/admin`), không có menu trái; ' + SAN;
const LOI_DN = 'Hiện thông báo lỗi đăng nhập trên trang (có nút «Close»): ' + OBS + ' «Invalid username or password!» (tiếng Anh, xem khảo sát 2026-10-09); chép nguyên văn. Chữ khác Observed → ghi lệch build, chưa Failed chỉ vì khác chữ. Chữ tiếng Anh: không chấm chính tả / ngôn ngữ, ghi «giao diện không Việt hóa» (D-29). ' + GHI('Q-HKG-230', 'chữ và ngôn ngữ thông báo lỗi có phải Việt hóa không');
const BAT_BUOC = (o) => 'Bị chặn, không vào app; ô ' + o + ' báo bắt buộc (chữ dưới ô — chép nguyên văn). ' + OBS + ' bỏ trống tên đăng nhập → «Trường User name or email address là bắt buộc.»; bỏ trống mật khẩu → «Trường Password là bắt buộc.» (câu tiếng Việt chen tên trường tiếng Anh; xem khảo sát 2026-10-09). Chữ khác Observed → ghi lệch build, chưa Failed chỉ vì khác chữ. Phần tiếng Việt chấm chính tả (D-29); phần tiếng Anh («User name or email address», «Password») không chấm, ghi «giao diện không Việt hóa». ' + GHI('Q-HKG-230', 'chữ báo bắt buộc có phải Việt hóa tên trường không') + '. Thông báo mặc định của trình duyệt («Please fill out this field») → chép, cùng câu hỏi';

// Đăng xuất: script khảo sát lọc nút chữ «Đăng xuất» (survey-wave6.js:81) nhưng báo cáo chưa ghi vị trí → chưa quan sát
const DANG_XUAT = 'Đăng xuất: mở menu tài khoản (avatar / tên người dùng — vị trí chưa quan sát) → «Đăng xuất» (' + NHAN_KHAC + '); có hộp xác nhận thì chép câu hỏi rồi xác nhận';
const OK_XUAT = 'Về landing `/` hoặc trang đăng nhập (chép URL); không còn menu trái';
const KET = DANG_XUAT + ' — case không tạo dữ liệu, không cần dọn; đóng cửa sổ ẩn danh';
const DONG_AN = 'Đóng cửa sổ ẩn danh (case không tạo dữ liệu, không cần dọn)';

// Menu sau đăng nhập (Observed KS 2026-10-08 — báo cáo khảo sát wave 6 §6)
const MENU_TV = '«Trang chủ» · «Quản lý phiên họp» (Phiên họp · Lịch họp cá nhân) · «Quản lý phiếu» · «Thư viện tài liệu» · «Tải ứng dụng»';
const OBS_MENU = '(Observed KS 2026-10-08 — khảo sát wave 6 §6)';
// Tên người dùng: báo cáo khảo sát chưa ghi vị trí / sự tồn tại (Jordan W7 #2)
const TEN_ND = 'Có hiển thị tên hoặc ảnh đại diện của người dùng (chưa quan sát vị trí); khớp tên hiển thị `QA-AUTOTEST <vai trò>` (D-22). Không thấy chỗ nào hiển thị tên → ghi «không hiển thị tên», bỏ vế này, các vế còn lại vẫn chấm; không Failed';
// Đối chứng có dữ liệu (R-59) cho các case «không lộ dữ liệu» (Jordan W7 #3)
const CO_DU_LIEU = '- Đối chứng (R-59): trước case, `admin_A` ở cửa sổ khác mở «Quản lý phiên họp › Phiên họp» thấy ≥ 1 dòng (không cần tạo phiên mới). 0 dòng → vế «không lộ dữ liệu» Blocked, không chấm Passed';

const API_KHONG = 'Ở Network lọc `api` rồi `odata`: đọc từng request';
const OK_API_KHONG = 'Không có request trả 200 kèm danh sách phiên họp / người dùng / lịch. Có → chép URL, mã HTTP, đoạn đầu thân phản hồi, Failed';
const STORE = 'F12 › Application › Local Storage và Session Storage của `hopkhonggiay.ddns.net`';
const CT_DN = 'Nhãn / nút bằng tiếng Việt: đúng chính tả (D-29), sai → Failed phần này. Nhãn bằng tiếng Anh hoặc ngôn ngữ khác → chép nguyên văn, ghi «giao diện không Việt hóa», không chấm chính tả; câu hỏi ngôn ngữ nằm ở Q-HKG-230';
const ZOOM = ['Ctrl+- tới 80%, chụp; Ctrl++ tới 200%, chụp; Ctrl+0', 'Không vỡ bố cục, nút / ô không bị che; 200% cuộn được nếu tràn'];

module.exports = {
  URL_DN, AN, PRE_FORM, CAM_SAI, ACC, KTT, MK_TD, TD_KO, TD_SAI, TD_DUNG,
  OBS, OBS_FORM, MO_DN, OK_FORM, NHAP, BAM, NHAP_DUNG, DN_DUNG, DN_DUNG_BUOC, TEN_ND, CO_DU_LIEU, OK_VAO, O_LAI, LOI_DN, BAT_BUOC,
  DANG_XUAT, OK_XUAT, KET, DONG_AN, MENU_TV, OBS_MENU, API_KHONG, OK_API_KHONG, STORE, CT_DN, ZOOM, GN,
};

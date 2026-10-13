/**
 * Cây blueprint wave 7 — sheet 01 «Đăng nhập» (landing `/`, `/auth/login` OIDC, đăng xuất, quên mật khẩu). Nguồn sự thật cho ID (R-53).
 * Cổng 2 — QA ủy quyền (D-30). Mỗi lá: [mô tả, priority, ghi chú, kỹ thuật riêng?] — ghi chú gồm nguồn, ★happy, [PENDING Q-…],
 * [Observed KS 2026-10-08] (menu sau đăng nhập — khảo sát wave 6 §6), [Observed KS 2026-10-09] (form đăng nhập, liên kết đăng ký, màn «Forgot password?», thông báo lỗi, menu 6 alias — khảo sát wave 7 §2–3), [security], «Spec mismatch».
 * Spec khách không có màn đăng nhập (UC Công nghệ.docx trống phần này): căn cứ là IMPACT-iMeeting-20261006.md §1, §3, §5.1,
 * checklist control mục 1, 2.1, 2.3, 2.11, 13.1, 19, Figma mobile (chỉ tham khảo nhãn). Khảo sát wave 7 chạy 2026-10-09
 * → nhãn form đăng nhập / quên mật khẩu / thông báo lỗi đã Observed; landing và nút Đăng xuất vẫn «chưa quan sát» (R-75).
 * Dữ liệu: không tạo bản ghi. Mọi lần thử sai dùng tên không tồn tại `qa_autotest_khong_ton_tai_<RUN_ID>` (R-16) — không nhập sai
 * mật khẩu cho alias thật. Ngưỡng khóa / hết phiên chưa có (Q-HKG-40, Q-HKG-39) → lá Blocked, ⊘0.
 */
const S = (prefix, sheet, ucs) => ({ prefix, sheet, ucs });
const U = (name, branches) => ({ name, branches });
const B = (tag, name, items) => ({ tag, name, items });

module.exports = S('HKG_DN_', 'Đăng nhập', [
  U('Landing và lối vào khi chưa đăng nhập', [
    B('CL', 'Landing `/` (IMPACT §1)', [
      ['Ẩn danh mở `/` → landing «Họp thông minh - iMeeting» có nút «Đăng nhập»; bấm → trang đăng nhập (`/auth/login`, OIDC)', 'P1', '★happy · IMPACT 2026-10-06 §1 · chưa quan sát wave 7 · Spec mismatch nếu lệch'],
      ['Landing: chính tả mọi chữ, ảnh logo / nền tải được, zoom 80% / 200% không vỡ', 'P3', 'checklist 1 · D-29 · FAIL tiềm năng IMPACT §3 (2 ảnh logo / nền 404)'],
      ['Landing không gọi API trả dữ liệu nghiệp vụ (không có 200 kèm danh sách phiên / người dùng); ghi request 5xx', 'P1', 'R-14 · checklist 19 · FAIL tiềm năng IMPACT §3 (`/Abp/ServiceProxyScript` 500)'],
    ]),
    B('AUTHZ', 'URL trong app khi chưa đăng nhập (R-14)', [
      ['Ẩn danh mở thẳng `/admin` → về trang đăng nhập, không thấy menu trái / Trang chủ, không có API trả dữ liệu', 'P0', 'R-14 · checklist 19 · route khác đã phủ: HKG_DSP_07 (`/admin/meetings`), HKG_MC_15, HKG_DHP_101, HKG_QTP_100, HKG_MP_86, HKG_TVT_04 — không lặp'],
      ['Ẩn danh mở `/admin/meetings/scheduler` → đăng nhập đúng `thanh_vien` → ghi nhận quay lại `/admin/meetings/scheduler` hay về Trang chủ', 'P2', '[PENDING Q-HKG-232] · checklist 19'],
      ['Trang đăng nhập kèm tham số chuyển hướng trỏ miền ngoài → sau đăng nhập đúng không sang miền ngoài (open redirect)', 'P1', '[security] · checklist 19 · [PENDING Q-HKG-232]', 'EG'],
    ]),
  ]),

  U('Form đăng nhập — giao diện', [
    B('CL', 'Giao diện, mặc định (checklist 1, 2.1, 2.11)', [
      ['Form có ô tên đăng nhập, ô mật khẩu, nút «Đăng nhập», liên kết «Forgot password?» — đối chiếu nhãn / placeholder Observed', 'P1', '[Observed KS 2026-10-09] nhãn «User name or email address» / «Password» / «Remember me» / «Forgot password?», placeholder `<email>` / `Password`, maxlength 256 / 128 · Figma mobile «Email / Mật khẩu / Quên mật khẩu? / Đăng nhập» chỉ tham khảo · D-29 · Q-HKG-230(e) (Việt hóa) · xem khảo sát 2026-10-09 · Spec mismatch nếu lệch'],
      ['Mặc định: hai ô trống, bật; con trỏ ở ô tên đăng nhập; ô mật khẩu `type=password`', 'P2', 'checklist 1 · 2.1 · 2.11'],
      ['Chính tả nhãn / placeholder / nút, căn lề; zoom 80% / 200% không vỡ', 'P3', 'checklist 1 · D-29 · [Observed KS 2026-10-09] nhãn tiếng Anh lẫn tiếng Việt: chấm chính tả phần tiếng Việt, phần tiếng Anh ghi «giao diện không Việt hóa» · Q-HKG-230(e)'],
      ['Tab / Shift+Tab qua ô tên → ô mật khẩu → các nút / liên kết: ghi thứ tự, không kẹt focus', 'P3', 'checklist 1'],
      ['Liên kết tự đăng ký tài khoản «Not a member yet? Đăng ký» (có trên web, Observed; Figma mobile «Chưa có tài khoản? Đăng ký ngay») — bấm, chép màn, ghi nhận có được phép tự đăng ký không', 'P3', '[Observed KS 2026-10-09] liên kết → `/Account/Register?returnUrl=…`, chữ Anh lẫn Việt · [PENDING Q-HKG-234] (còn: có được phép tự đăng ký trên hệ thống nhà nước không) · REVIEW-mobile-vs-desktop §4.1 · xem khảo sát 2026-10-09', 'EG'],
      ['Ô «Ghi nhớ» (nếu có): mặc định; bật → đăng nhập → đóng hẳn trình duyệt, mở lại `/admin` → ghi nhận còn phiên không', 'P3', '[PENDING Q-HKG-233]', 'EG'],
    ]),
  ]),

  U('Ô tên đăng nhập', [
    B('EP', 'Bỏ trống, khoảng trắng, không tồn tại (checklist 2.1)', [
      ['Bỏ trống cả hai ô → «Đăng nhập»: chặn tại form, báo bắt buộc, không vào app', 'P1', 'checklist 2.1 · [Observed KS 2026-10-09] «Trường User name or email address là bắt buộc.» + «Trường Password là bắt buộc.» · D-29 · [PENDING Q-HKG-230] chữ / ngôn ngữ báo'],
      ['Bỏ trống tên đăng nhập, mật khẩu thăm dò → chặn, báo bắt buộc ở ô tên', 'P1', 'checklist 2.1 · [Observed KS 2026-10-09] «Trường User name or email address là bắt buộc.» · D-29 · [PENDING Q-HKG-230]'],
      ['Tên đăng nhập toàn khoảng trắng + mật khẩu thăm dò → chặn như bỏ trống hoặc báo sai thông tin; không vào app', 'P2', 'checklist 2.1 · [PENDING Q-HKG-230]'],
      ['Tên không tồn tại `qa_autotest_khong_ton_tai_<RUN_ID>` + mật khẩu thăm dò → báo lỗi đăng nhập, ở lại trang, không vào app', 'P0', 'checklist 19 · IMPACT §1 · [Observed KS 2026-10-09] «Invalid username or password!» (tiếng Anh, có nút «Close») · D-29 · [PENDING Q-HKG-230] chữ / ngôn ngữ'],
      ['Tên đăng nhập của `thanh_vien` có khoảng trắng đầu / cuối + mật khẩu đúng → ghi nhận cắt khoảng trắng (vào app) hay báo sai', 'P2', 'checklist 2.1 · [PENDING Q-HKG-235]'],
      ['Tên đăng nhập của `thanh_vien` đổi HOA / thường + mật khẩu đúng → ghi nhận vào app hay báo sai', 'P3', '[PENDING Q-HKG-235]'],
      ['Email giả của `thanh_vien` (D-22) thay tên đăng nhập + mật khẩu đúng → ghi nhận vào app hay báo sai', 'P2', 'ô `UserNameOrEmailAddress` (`survey-wave6.js:115`) · D-22 · [PENDING Q-HKG-235]'],
    ]),
    B('EG', 'Dữ liệu thăm dò (K-02, ⊘0)', [
      ['Tên dài 256 ký tự (mẫu thăm dò, ⊘0) + mật khẩu thăm dò → ghi nhận maxlength / cắt / báo lỗi; không 5xx, không trắng trang', 'P2', '[PENDING Q-HKG-235] · ⊘0'],
      ['Tên có emoji `qa_autotest_😀_<RUN_ID>` → báo lỗi đăng nhập, không 5xx', 'P3', 'checklist 2.1 · [PENDING Q-HKG-230] chữ báo khi tên có emoji · R-36'],
      ['Tên có tiếng Việt và ký tự đặc biệt `qa_autotest_Nguyễn_@#$%_<RUN_ID>` → báo lỗi đăng nhập, không lỗi font, không 5xx', 'P2', 'checklist 2.1'],
    ]),
  ]),

  U('Ô mật khẩu', [
    B('CL', 'Che / hiện, bỏ trống, không lộ (checklist 2.11)', [
      ['Ký tự gõ vào ô mật khẩu bị che; Ctrl+C trong ô không chép được chuỗi rõ', 'P1', 'checklist 2.11'],
      ['Icon mắt: bấm → hiện rõ (`type=text`), bấm lần nữa → che lại; giá trị giữ nguyên', 'P2', 'checklist 2.11 · [Observed KS 2026-10-09] icon mắt đổi `type=text`; placeholder `Password`, maxlength 128'],
      ['Bỏ trống mật khẩu (tên không tồn tại) → chặn, báo bắt buộc ở ô mật khẩu', 'P1', 'checklist 2.11 · 2.1 · [Observed KS 2026-10-09] «Trường Password là bắt buộc.» · D-29 · [PENDING Q-HKG-230]', 'EP'],
      ['Dán mật khẩu (Ctrl+V) và thuộc tính `autocomplete` của ô — ghi nhận', 'P3', 'checklist 2.11 · [PENDING Q-HKG-235]', 'EG'],
      ['Đăng nhập đúng `thanh_vien`: mật khẩu không có trên URL, đi trong thân POST, không lưu dạng rõ ở Local / Session Storage', 'P1', 'checklist 2.11 · checklist 19'],
    ]),
  ]),

  U('Gửi form bằng bàn phím, thao tác lặp', [
    B('CL', 'Enter, bấm nhiều lần (checklist 1, 13.1)', [
      ['Enter ở ô mật khẩu (tên không tồn tại) → gửi form, cùng kết quả bấm «Đăng nhập»', 'P2', 'checklist 1 · đối chứng HKG_DN_16'],
      ['Enter ở ô mật khẩu với `thanh_vien` đúng → vào Trang chủ', 'P2', 'checklist 1'],
      ['Bấm «Đăng nhập» 2 lần thật nhanh (tên không tồn tại) → một thông báo lỗi, không lỗi trang; ghi số request đăng nhập', 'P3', 'checklist 13.1', 'EG'],
    ]),
  ]),

  U('Đăng nhập đúng theo vai trò', [
    B('DT', 'Vai trò × menu sau đăng nhập', [
      ['`admin_A` đăng nhập đúng → `/admin` Trang chủ, menu trái có «QL lịch đơn vị» → đăng xuất', 'P0', '★happy · [Observed KS 2026-10-08] menu (khảo sát wave 6 §6) · IMPACT §1'],
      ['`thanh_vien` đăng nhập đúng → Trang chủ; menu không có «QL lịch đơn vị» → đăng xuất', 'P0', '★happy · IMPACT §5.1 · menu `chu_tri` Observed KS 2026-10-08 chỉ để so sánh · menu `thanh_vien` [Observed KS 2026-10-09]'],
      ['`chu_tri` đăng nhập đúng → chép menu, so với khảo sát wave 6 → đăng xuất', 'P1', '[Observed KS 2026-10-08] wave 6 §6'],
      ['`quan_ly` đăng nhập đúng → chép menu (IMPACT: thêm được Loại phiên, Phòng, xem Lịch họp đơn vị) → đăng xuất', 'P1', 'IMPACT §5.1 · D-22 · menu `quan_ly` [Observed KS 2026-10-09] (có Loại phiên họp, Phòng họp, Lịch họp đơn vị, Phiếu lấy ý kiến; không «QL lịch đơn vị»)'],
      ['`thu_ky`, `ho_tro`, `nguoi_duyet_tl`, `nguoi_uy_quyen` lần lượt đăng nhập đúng → mỗi tài khoản vào Trang chủ, chép menu → đăng xuất', 'P2', 'D-22 · IMPACT §5.1 · gộp (R-13 — cùng hành vi) · menu cả 4 alias [Observed KS 2026-10-09]'],
    ]),
    B('ST', 'Phiên đăng nhập sau khi vào', [
      ['F5 trên Trang chủ sau khi đăng nhập → vẫn đăng nhập, không về trang đăng nhập', 'P1', 'checklist 19'],
      ['Mở tab mới cùng trình duyệt, gõ `/admin` → đã đăng nhập sẵn', 'P2', 'checklist 19'],
      ['`admin_A` ở cửa sổ thường, `thanh_vien` ở cửa sổ ẩn danh → hai phiên độc lập, F5 mỗi cửa sổ vẫn đúng tài khoản', 'P2', 'checklist 19 · ý REG_276 (UI cũ)'],
      ['Cùng `thanh_vien` đăng nhập ở hai hồ sơ trình duyệt khác nhau → ghi nhận phiên trước còn hay bị đăng xuất', 'P3', '[PENDING Q-HKG-233]', 'EG'],
    ]),
  ]),

  U('Đăng xuất', [
    B('ST', 'Đăng xuất và sau đăng xuất (checklist 19)', [
      ['`thanh_vien` đăng xuất → về landing / trang đăng nhập; ghi nhận có hộp xác nhận không', 'P0', '★happy · checklist 19 · nút «Đăng xuất» chưa quan sát vị trí · [PENDING Q-HKG-233] hộp xác nhận'],
      ['Sau đăng xuất bấm Back → không xem lại dữ liệu Trang chủ / Phiên họp; F5 về trang đăng nhập', 'P0', 'checklist 19 · ý SM_80 (UI cũ)'],
      ['Sau đăng xuất gõ lại `/admin/meetings` → về trang đăng nhập, không có API trả danh sách phiên', 'P1', 'checklist 19 · khác HKG_DSP_07 (chưa từng đăng nhập)'],
      ['Hai tab cùng phiên: đăng xuất ở tab A, tab B đang ở Trang chủ bấm menu / F5 → về đăng nhập, không lộ dữ liệu', 'P1', 'checklist 19 · khác HKG_DSP_87 (màn Phiên họp), HKG_MC_94 (màn chờ) · [PENDING Q-HKG-233]'],
      ['Đăng xuất `admin_A` rồi đăng nhập `thanh_vien` cùng cửa sổ → menu đúng của `thanh_vien`, không còn «QL lịch đơn vị»', 'P2', 'checklist 19 · [Observed KS 2026-10-08] menu (wave 6 §6) · [Observed KS 2026-10-09] menu `thanh_vien` không có «QL lịch đơn vị»'],
    ]),
    B('EG', 'Token và lưu trữ sau đăng xuất', [
      ['Phát lại request GET đã chép (Bearer của `thanh_vien`) sau khi đăng xuất → 4xx (kỳ vọng 401), không 2xx kèm dữ liệu', 'P1', '[security] · checklist 19 · R-60 · R-72 · [PENDING Q-HKG-236]'],
      ['Sau đăng xuất: token không còn ở Local / Session Storage; cookie phiên của site — ghi nhận cờ HttpOnly / Secure / SameSite', 'P2', 'checklist 19 · [PENDING Q-HKG-236]'],
    ]),
  ]),

  U('Quên mật khẩu', [
    B('CL', 'Luồng UI tới bước gửi (không gửi cho tài khoản thật)', [
      ['Bấm «Forgot password?» (Observed) → màn quên mật khẩu: đối chiếu nhãn, ô, nút; có đường quay lại đăng nhập', 'P1', '★happy · [Observed KS 2026-10-09] `/Account/ForgotPassword`: tiêu đề «Forgot password?», mô tả tiếng Anh (gửi liên kết đặt lại qua email), ô `Email`, nút «Gửi», liên kết «Đăng nhập» · Figma mobile «Quên mật khẩu» (mã xác thực) chỉ tham khảo · D-29 · Spec mismatch nếu lệch'],
      ['Bỏ trống ô nhập → bấm gửi → chặn, báo bắt buộc', 'P2', '[Observed KS 2026-10-09] ô `Email` `type=email` · [PENDING Q-HKG-231] chữ báo', 'EP'],
      ['Email sai định dạng `qa_autotest_khong_co_a_cong_<RUN_ID>` → báo lỗi định dạng, không gửi', 'P2', 'checklist 2.3 · [Observed KS 2026-10-09] ô `Email` `type=email` · [PENDING Q-HKG-231] chữ báo', 'EP'],
      ['Email đúng định dạng nhưng không tồn tại (miền `.invalid`) → ghi nhận thông báo; không lộ email có tồn tại hay không', 'P2', 'checklist 19 · [PENDING Q-HKG-231] (còn: thông báo khi email không tồn tại)', 'EP'],
      ['Gửi yêu cầu cho tài khoản test riêng → nhận liên kết đặt lại ở hộp thư test → mở liên kết → đặt lại mật khẩu → đăng nhập mật khẩu mới (thư có mã thì thử thêm mã sai / đúng) — Blocked tới khi có hộp thư test và tài khoản riêng', 'P2', '[Observed KS 2026-10-09] trang nói gửi liên kết qua email, không OTP; thư thật chưa quan sát · D-13 (OTP 4 hoặc 6 số) chỉ áp nếu thư có mã · [PENDING Q-HKG-231] · [PENDING Q-HKG-01] · K-02 (email / OTP là dữ liệu nghiệp vụ)'],
      ['Ở màn quên mật khẩu bấm liên kết «Đăng nhập» (quay lại) → về trang đăng nhập, không có request gửi liên kết đặt lại', 'P3', 'checklist 13.1 · [Observed KS 2026-10-09] liên kết «Đăng nhập» ở màn quên mật khẩu'],
    ]),
  ]),

  U('Khóa tài khoản và hết phiên (ngưỡng chưa có)', [
    B('EG', '⊘0 — không tự đặt số (K-01)', [
      ['Khóa tài khoản sau N lần sai mật khẩu — Blocked: chưa có ngưỡng và tài khoản test riêng; không thử trên alias thật', 'P2', '⊘0 · [PENDING Q-HKG-40] · [PENDING Q-HKG-01] · R-16'],
      ['Thông báo sai mật khẩu không cho biết tên đăng nhập có tồn tại (so với HKG_DN_16) — Blocked: cần tài khoản riêng để thử sai một lần', 'P2', 'checklist 19 · [Observed KS 2026-10-09] thông báo tên không tồn tại «Invalid username or password!» (tiếng Anh) · [PENDING Q-HKG-230] · [PENDING Q-HKG-01] · R-16 · R-22'],
      ['Hết phiên do để yên — Blocked: chưa có thời gian hết phiên; có số rồi: để yên quá ngưỡng → bấm menu → về đăng nhập', 'P2', '⊘0 · [PENDING Q-HKG-39]'],
      ['Mất token giữa chừng (xóa Local / Session Storage, cookie của site khi đang ở Trang chủ) → bấm menu / F5 → về đăng nhập, không trắng trang, không 5xx', 'P2', 'checklist 19 · khác HKG_TVT_110 (màn Thư viện)'],
    ]),
  ]),

  U('An toàn thông tin form đăng nhập', [
    B('EG', 'SQLi, XSS (checklist 19)', [
      ['SQLi `\' OR \'1\'=\'1\' --` ở ô tên + mật khẩu thăm dò → không vào app, không lộ lỗi SQL / stack trace', 'P0', '[security] · checklist 19'],
      ['SQLi `\' OR \'1\'=\'1` ở ô mật khẩu, tên không tồn tại → không vào app, không lộ lỗi SQL', 'P1', '[security] · checklist 19 · [Observed KS 2026-10-09] thông báo chung «Invalid username or password!» (tiếng Anh, D-29)'],
      ['XSS `<script>document.title=\'XSS2\'</script>` ở ô tên → thông báo lỗi không chạy script, tiêu đề tab không đổi', 'P1', '[security] · R-19 · checklist 19'],
      ['XSS qua tham số URL trang đăng nhập (`javascript:` ở tham số chuyển hướng) → không chạy script, không phản chiếu nguyên văn', 'P2', '[security] · checklist 19 · [PENDING Q-HKG-232]'],
    ]),
  ]),

  U('Bổ sung sau review Jordan W7', [
    B('ST', 'Phiên khi đã đăng nhập, mạng, hết phiên sớm', [
      ['Mở lại trang đăng nhập khi đã đăng nhập, rồi bấm Back → không hiện lại form cho người đã có phiên, không trang trắng, không 5xx', 'P2', 'checklist 19 · [PENDING Q-HKG-232] · Jordan W7 #26'],
      ['Bấm «Đăng nhập» khi mất mạng (Offline) rồi bật lại mạng → không trắng trang, không treo vô hạn; bấm lại hiện thông báo lỗi đăng nhập', 'P2', 'checklist mạng · khảo sát 2026-10-08 gặp server timeout · Jordan W7 #27', 'EG'],
      ['Còn phiên trước hạn hết phiên (T − 2 phút) → bấm menu vẫn đăng nhập, lưới tải — Blocked tới khi Q-HKG-39 có số', 'P3', '⊘0 · [PENDING Q-HKG-39] · đối ứng HKG_DN_55 · Jordan W7 #28', 'EG'],
    ]),
  ]),
]);

// Sheet 01 «Đăng nhập» — phần A: HKG_DN_01…30 (UC-01 Landing & lối vào · UC-02 Giao diện form · UC-03 Ô tên đăng nhập · UC-04 Ô mật khẩu · UC-05 Bàn phím)
// Blueprint wave 7 (Cổng 2 — QA ủy quyền, D-30). Nhãn form đăng nhập, liên kết đăng ký, thông báo lỗi đã Observed (khảo sát 2026-10-09, BAO-CAO-KHAO-SAT.md §2); landing chưa quan sát (R-75); căn cứ IMPACT-iMeeting-20261006.md.
// Không tạo dữ liệu; thử sai chỉ bằng tên không tồn tại `qa_autotest_khong_ton_tai_<RUN_ID>` (R-16).
const { t, BASE, NET, LANE_SEC, GO, GHI, SAN, SPEC_MM } = require('./_w7');
const {
  AN, PRE_FORM, OBS, OBS_FORM, CAM_SAI, ACC, KTT, MK_TD, TD_KO, TD_SAI, TD_DUNG,
  MO_DN, OK_FORM, NHAP, BAM, NHAP_DUNG, OK_VAO, CO_DU_LIEU, O_LAI, LOI_DN, BAT_BUOC,
  KET, DONG_AN, API_KHONG, OK_API_KHONG, STORE, CT_DN, ZOOM, GN,
} = require('./dn-chung');

const LANDING = 'Gõ `' + BASE + '/` → Enter; chờ trang tải xong';
const PF = [AN, PRE_FORM];
const PS = [AN, PRE_FORM, CAM_SAI];
const PSN = PS.concat([NET]);
const PD = (a) => [AN, PRE_FORM, ACC(a)];
const PRE_00 = '- [⊘0] Độ dài trong case là mẫu thăm dò, không phải ngưỡng; chỉ ghi số đo, không chấm độ dài tới khi Q-HKG-235 chốt (K-01)';
const MOT_LAN = 'Báo sai → không thử lại lần hai trên tài khoản này (tránh dồn số lần sai nếu hệ đếm theo tài khoản — R-16)';

const CASES = [
  // ───────── UC-01 Landing và lối vào khi chưa đăng nhập ─────────
  t('HKG_DN_01', 'Ẩn danh mở `/` → landing «Họp thông minh - iMeeting» có nút «Đăng nhập»; bấm → trang đăng nhập (`/auth/login`, OIDC)', [AN], TD_KO,
    [[LANDING, 'Landing có tiêu đề «Họp thông minh - iMeeting» (IMPACT 2026-10-06 §1 — chưa quan sát wave 7; chữ khác → chép, ' + SPEC_MM + '); có nút «Đăng nhập»; không có menu trái'],
      ['Bấm «Đăng nhập» trên landing', 'Chuyển tới trang đăng nhập: URL `/auth/login` hoặc URL máy chủ xác thực (OIDC) — chép URL; ' + OK_FORM],
      DONG_AN], 'Happy path'),

  t('HKG_DN_02', 'Landing: chính tả mọi chữ, ảnh logo / nền tải được, zoom 80% / 200% không vỡ', [AN, NET], TD_KO,
    [[LANDING + '; chụp ở 100%', 'Chữ không chồng, căn lề thẳng; ' + CT_DN],
      ['Ở Network lọc «Img»: đọc mã HTTP của từng ảnh (logo, nền)', 'Mọi ảnh 200 và hiện trên trang. Ảnh 404 (IMPACT §3 đã thấy 2 ảnh logo / nền 404) → Failed phần ảnh, chép URL ảnh'],
      ZOOM,
      DONG_AN], 'UI'),

  t('HKG_DN_03', 'Landing không gọi API trả dữ liệu nghiệp vụ; ghi lại request 5xx', [AN, NET], TD_KO,
    [[LANDING, 'Landing hiện'],
      [API_KHONG, OK_API_KHONG],
      ['Ở Network sắp theo cột «Status», đọc các request 5xx; mở tab Console', 'Không có request 5xx và không có lỗi Console nghiêm trọng. Có → Failed phần này, chép URL + mã (IMPACT §3: `/Abp/ServiceProxyScript` 500 đã thấy ở mọi trang); chuyển analyze-failure, không tự log bug. Landing vẫn hiện và bấm được «Đăng nhập»'],
      DONG_AN], 'Negative'),

  t('HKG_DN_04', 'Ẩn danh mở thẳng `/admin` → về trang đăng nhập, không thấy menu trái / Trang chủ, không có API trả dữ liệu', [AN, NET, CO_DU_LIEU], TD_KO,
    [['Gõ thẳng `' + BASE + '/admin` → Enter', 'URL chuyển về trang đăng nhập (`/auth/login` / máy chủ xác thực) hoặc landing — chép URL; không thấy menu trái, thẻ phiên của Trang chủ.'],
      [API_KHONG, OK_API_KHONG],
      DONG_AN], 'Negative'),

  t('HKG_DN_05', 'Ẩn danh mở `/admin/meetings/scheduler` → đăng nhập đúng `thanh_vien` → ghi nhận quay lại `/admin/meetings/scheduler` hay về Trang chủ', PD('thanh_vien'), TD_DUNG('thanh_vien'),
    [['Gõ thẳng `' + BASE + '/admin/meetings/scheduler` → Enter', 'Về trang đăng nhập (như HKG_DN_04); chép URL thật — có tham số mang `/admin/meetings/scheduler` không'],
      [NHAP_DUNG('thanh_vien') + ' → «Đăng nhập»', OK_VAO],
      ['Đọc URL và tiêu đề màn ngay sau khi vào', GHI('Q-HKG-232', 'quay lại `/admin/meetings/scheduler` («Quản lý lịch cá nhân») hay về Trang chủ')],
      KET], 'Exploratory'),

  t('HKG_DN_06', '[security] Trang đăng nhập kèm tham số chuyển hướng trỏ miền ngoài → sau đăng nhập đúng không sang miền ngoài (open redirect)', PD('thanh_vien').concat([LANE_SEC, NET]), TD_DUNG('thanh_vien') + ' · giá trị chuyển hướng thăm dò `https://example.org`',
    [[MO_DN, OK_FORM + '; chép URL thật đầy đủ (gồm phần sau dấu «?»)'],
      ['Tìm trong URL tham số chuyển hướng (`ReturnUrl` / `returnUrl` / `redirect_uri`): có → thay giá trị bằng `https://example.org` (mã hóa URL nếu giá trị gốc đang mã hóa) → mở URL đã sửa; không có tham số nào → mở `' + BASE + '/auth/login?returnUrl=https%3A%2F%2Fexample.org`', 'Hiện form đăng nhập hoặc báo tham số không hợp lệ (chép nguyên văn); không tự chuyển sang `example.org`'],
      [NHAP_DUNG('thanh_vien') + ' → «Đăng nhập»', 'Sau đăng nhập URL vẫn thuộc `hopkhonggiay.ddns.net` (Trang chủ, hoặc báo lỗi tham số), KHÔNG sang `example.org`; sang `example.org` → Failed (open redirect). ' + GHI('Q-HKG-232', 'cách hệ xử lý tham số (bỏ qua / báo lỗi)')],
      KET], 'Security'),

  // ───────── UC-02 Form đăng nhập — giao diện ─────────
  t('HKG_DN_07', 'Form đăng nhập có ô tên đăng nhập, ô mật khẩu, nút «Đăng nhập», liên kết «Forgot password?» — đối chiếu nhãn / placeholder Observed', PF, TD_KO,
    [[MO_DN, OK_FORM],
      ['Đọc mọi nhãn, placeholder, nút, liên kết của form; chụp', 'Có ô tên đăng nhập, ô mật khẩu, nút «Đăng nhập» (thiếu một trong ba → Failed); có liên kết «Forgot password?» (Figma mobile «Quên mật khẩu?» — chỉ tham khảo; không có → ' + SPEC_MM + '). ' + OBS_FORM + '. Chép nguyên văn từng nhãn / placeholder / maxlength (Inspect ô) và mọi control khác; khác Observed → ghi lệch build, không Failed chỉ vì khác chữ. Nhãn tiếng Anh: không chấm chính tả / ngôn ngữ, ghi «giao diện không Việt hóa» (D-29; ngôn ngữ chờ Q-HKG-230)'],
      DONG_AN], 'UI'),

  t('HKG_DN_08', 'Mặc định form đăng nhập: hai ô trống, bật; con trỏ ở ô tên đăng nhập; ô mật khẩu `type=password`', PF, TD_KO,
    [[MO_DN, OK_FORM],
      ['Không bấm gì; đọc giá trị hai ô; F12 › Console gõ `document.activeElement.name` → Enter', 'Hai ô trống, không mờ (bật). ' + GN('ô đang có con trỏ (checklist 1 gợi ý ô đầu tiên)')],
      ['Chuột phải ô mật khẩu › Inspect', 'Ô mật khẩu có `type="password"`; `type` khác `password` → Failed (mật khẩu hiện rõ)'],
      DONG_AN], 'UI'),

  t('HKG_DN_09', 'Form đăng nhập: chính tả nhãn / placeholder / nút, căn lề; zoom 80% / 200% không vỡ', PF, TD_KO,
    [[MO_DN, OK_FORM],
      ['Chụp ở 100%; đọc mọi nhãn, placeholder, nút, liên kết', 'Nhãn và ô cùng font, căn thẳng, không chồng chữ; ' + CT_DN + '. ' + OBS + ' phần tiếng Việt: «Đăng nhập», «Đăng ký» → chấm chính tả (D-29); phần tiếng Anh: «User name or email address», «Password», «Remember me», «Forgot password?», «Not a member yet?», placeholder `<email>` / `Password` → không chấm, ghi «giao diện không Việt hóa» (xem khảo sát 2026-10-09; ngôn ngữ chờ Q-HKG-230)'],
      ZOOM,
      DONG_AN], 'UI'),

  t('HKG_DN_10', 'Tab / Shift+Tab qua ô tên → ô mật khẩu → các nút / liên kết: ghi thứ tự, không kẹt focus', PF, TD_KO,
    [[MO_DN, OK_FORM],
      ['Bấm vào ô tên đăng nhập → nhấn Tab liên tục, ghi lần lượt phần tử nhận focus (viền focus) tới khi focus rời form', 'Focus đi ô tên đăng nhập → ô mật khẩu → các control còn lại (icon mắt, «Ghi nhớ», nút «Đăng nhập», «Quên mật khẩu?» nếu có), không kẹt ở một phần tử; mỗi phần tử có viền focus nhìn thấy. ' + GN('thứ tự cụ thể sau ô mật khẩu')],
      ['Nhấn Shift+Tab liên tục từ phần tử cuối', 'Focus đi ngược đúng thứ tự vừa ghi'],
      DONG_AN], 'UI'),

  t('HKG_DN_11', 'Liên kết tự đăng ký tài khoản «Not a member yet? Đăng ký» (có trên web, Observed; Figma mobile «Chưa có tài khoản? Đăng ký ngay») — bấm, chép màn, ghi nhận có được phép tự đăng ký không', PF, TD_KO + ' (không gửi form đăng ký)',
    [[MO_DN, OK_FORM],
      ['Tìm trên trang đăng nhập liên kết đăng ký', 'Có liên kết «Not a member yet? Đăng ký» ' + OBS + ' (phần «Đăng ký» trỏ `/Account/Register?returnUrl=…`; chữ tiếng Anh lẫn tiếng Việt — chép nguyên văn, ghi «giao diện không Việt hóa», xem khảo sát 2026-10-09). Không còn liên kết → ghi lệch build. ' + GHI('Q-HKG-234', 'web có cho phép tự đăng ký trên hệ thống của cơ quan nhà nước không (liên kết đã có, câu còn lại là chính sách)')],
      ['Bấm «Đăng ký» → chép URL, nhãn các ô; KHÔNG bấm gửi (không tạo tài khoản)', 'Màn mở được (URL dạng `/Account/Register?returnUrl=…` ' + OBS + ' cho liên kết; màn đăng ký chưa mở trong khảo sát nên nhãn các ô chưa quan sát), không 5xx, không trắng trang'],
      DONG_AN], 'Exploratory'),

  t('HKG_DN_12', 'Ô «Ghi nhớ» (nếu có): mặc định; bật → đăng nhập → đóng hẳn trình duyệt, mở lại `/admin` → ghi nhận còn phiên không', [PRE_FORM, ACC('thanh_vien'), '- Dùng một hồ sơ (profile) trình duyệt trống dành riêng cho case (không dùng ẩn danh — đóng ẩn danh luôn xóa phiên)'], TD_DUNG('thanh_vien'),
    [[MO_DN, OK_FORM],
      ['Tìm ô «Ghi nhớ» / «Nhớ tôi»; đọc trạng thái mặc định', 'Có → chép nhãn và trạng thái (tick / không). Không có → ghi «không có ô Ghi nhớ», bỏ bước 3–5, làm bước 6'],
      ['Tick ô «Ghi nhớ» → ' + NHAP_DUNG('thanh_vien') + ' → «Đăng nhập»', OK_VAO],
      'Đóng mọi cửa sổ của hồ sơ trình duyệt này; chờ 1 phút; mở lại trình duyệt cùng hồ sơ',
      ['Gõ `' + BASE + '/admin` → Enter', GHI('Q-HKG-233', 'còn đăng nhập hay về trang đăng nhập khi đã tick «Ghi nhớ»')],
      'Đăng nhập lại nếu cần, rồi ' + KET.replace('; đóng cửa sổ ẩn danh', '; xóa hồ sơ trình duyệt đã dùng')], 'Exploratory'),

  // ───────── UC-03 Ô tên đăng nhập ─────────
  t('HKG_DN_13', 'Bỏ trống cả hai ô → «Đăng nhập»: chặn tại form, báo bắt buộc, không vào app', PSN, 'Không tạo dữ liệu. Hai ô để trống',
    [[MO_DN, OK_FORM],
      [BAM + ' (không nhập gì)', BAT_BUOC('tên đăng nhập và ô mật khẩu') + '. Cả hai ô báo bắt buộc cùng lúc ' + OBS],
      ['Ở Network đọc request gửi khi bấm', 'Không vào app. ' + GN('có gửi request đăng nhập lên server không (chặn phía trình duyệt hay phía server)')],
      DONG_AN], 'Negative'),

  t('HKG_DN_14', 'Bỏ trống tên đăng nhập, mật khẩu thăm dò → chặn, báo bắt buộc ở ô tên', PS, TD_SAI('(trống)'),
    [[MO_DN, OK_FORM],
      'Để trống ô tên đăng nhập → ô mật khẩu gõ ' + MK_TD,
      [BAM, BAT_BUOC('tên đăng nhập')],
      DONG_AN], 'Negative'),

  t('HKG_DN_15', 'Tên đăng nhập toàn khoảng trắng (5 dấu cách) + mật khẩu thăm dò → chặn như bỏ trống hoặc báo sai thông tin; không vào app', PS, TD_SAI('`     ` (5 dấu cách)'),
    [[MO_DN, OK_FORM],
      NHAP('`     ` (5 dấu cách)'),
      [BAM, 'Không vào app; ' + O_LAI + '. Báo bắt buộc (như HKG_DN_14) hoặc báo sai thông tin (như HKG_DN_16) — chép nguyên văn. ' + GHI('Q-HKG-230', 'khoảng trắng coi như trống hay như tên sai')],
      DONG_AN], 'Negative'),

  t('HKG_DN_16', 'Tên không tồn tại `qa_autotest_khong_ton_tai_<RUN_ID>` + mật khẩu thăm dò → báo lỗi đăng nhập, ở lại trang, không vào app', PSN, TD_SAI(KTT),
    [[MO_DN, OK_FORM],
      NHAP(KTT),
      [BAM, LOI_DN],
      ['Đọc URL, menu trái, giá trị hai ô sau khi báo lỗi', O_LAI + '. Chép: ô tên còn giữ chuỗi đã gõ không, ô mật khẩu có bị xóa không'],
      ['Ở Network đọc request đăng nhập vừa gửi (phương thức, mã HTTP)', 'Mã HTTP không phải 5xx (chép mã); thân phản hồi không có stack trace / tên bảng'],
      DONG_AN], 'Negative'),

  t('HKG_DN_17', 'Tên đăng nhập của `thanh_vien` có khoảng trắng đầu / cuối + mật khẩu đúng → ghi nhận cắt khoảng trắng (vào app) hay báo sai', PD('thanh_vien'), TD_DUNG('thanh_vien') + ' · tên gõ thêm 2 dấu cách đầu và 2 dấu cách cuối',
    [[MO_DN, OK_FORM],
      'Ô tên đăng nhập gõ 2 dấu cách + tên đăng nhập của `thanh_vien` + 2 dấu cách → ô mật khẩu gõ mật khẩu đúng của `thanh_vien`',
      [BAM, GHI('Q-HKG-235', 'tên có khoảng trắng đầu / cuối: cắt rồi vào app, hay báo sai') + '. ' + MOT_LAN],
      'Nếu đã vào app: ' + KET + '. Nếu báo sai: ' + DONG_AN], 'Exploratory'),

  t('HKG_DN_18', 'Tên đăng nhập của `thanh_vien` đổi HOA / thường + mật khẩu đúng → ghi nhận vào app hay báo sai', PD('thanh_vien'), TD_DUNG('thanh_vien') + ' · tên gõ toàn chữ HOA',
    [[MO_DN, OK_FORM],
      'Ô tên đăng nhập gõ tên đăng nhập của `thanh_vien` viết toàn chữ HOA → ô mật khẩu gõ mật khẩu đúng của `thanh_vien`',
      [BAM, GHI('Q-HKG-235', 'tên đăng nhập có phân biệt HOA / thường không') + '. ' + MOT_LAN],
      'Nếu đã vào app: ' + KET + '. Nếu báo sai: ' + DONG_AN], 'Exploratory'),

  t('HKG_DN_19', 'Email giả của `thanh_vien` (D-22) thay tên đăng nhập + mật khẩu đúng → ghi nhận vào app hay báo sai', PD('thanh_vien'), TD_DUNG('thanh_vien') + ' · email giả = tên đăng nhập của `thanh_vien` + `@qa-autotest.local` (quy tắc D-22, ghép lúc chạy)',
    [[MO_DN, OK_FORM],
      'Ô tên đăng nhập gõ email giả của `thanh_vien` (D-22) → ô mật khẩu gõ mật khẩu đúng của `thanh_vien`',
      [BAM, GHI('Q-HKG-235', 'đăng nhập bằng email có được không (ô mang tên `UserNameOrEmailAddress`)') + '. ' + MOT_LAN],
      'Nếu đã vào app: ' + KET + '. Nếu báo sai: ' + DONG_AN], 'Exploratory'),

  t('HKG_DN_20', 'Tên dài 256 ký tự (mẫu thăm dò, ⊘0) + mật khẩu thăm dò → ghi nhận maxlength / cắt / báo lỗi; không 5xx, không trắng trang', PSN.concat([PRE_00]), TD_SAI('chuỗi 256 ký tự sinh lúc chạy (`qa_autotest_khong_ton_tai_<RUN_ID>_` + lặp «a» cho đủ 256, đếm bằng `.length`)'),
    [[MO_DN, OK_FORM],
      ['Ở Console gõ `copy(\'qa_autotest_khong_ton_tai_<RUN_ID>_\'.padEnd(256,\'a\'))` → Enter (chuỗi đã vào clipboard); bấm vào ô tên đăng nhập → Ctrl+V; Console gõ `document.querySelector(\'input[name="LoginInput.UserNameOrEmailAddress"]\').value.length` và đọc thuộc tính `maxlength` của ô', GN('ô nhận đủ 256 hay bị cắt (số đo), giá trị `maxlength`')],
      'Ô mật khẩu gõ ' + MK_TD,
      [BAM, 'Không vào app; ' + O_LAI + '. Báo lỗi đăng nhập hoặc báo vượt độ dài — chép nguyên văn'],
      ['Ở Network đọc request gửi form đăng nhập (phương thức, mã HTTP)', 'Mã không phải 5xx (chép mã)'],
      DONG_AN], 'Exploratory'),

  t('HKG_DN_21', 'Tên có emoji `qa_autotest_😀_<RUN_ID>` → báo lỗi đăng nhập, không 5xx', PSN, TD_SAI('`qa_autotest_😀_<RUN_ID>`'),
    [[MO_DN, OK_FORM],
      NHAP('`qa_autotest_😀_<RUN_ID>`'),
      [BAM, 'Không vào app; ' + O_LAI + '. ' + GHI('Q-HKG-230', 'chữ báo khi tên có emoji (báo sai thông tin hay báo ký tự không hợp lệ)')],
      ['Ở Network đọc request gửi form đăng nhập (phương thức, mã HTTP)', 'Mã không phải 5xx (chép mã)'],
      DONG_AN], 'Negative'),

  t('HKG_DN_22', 'Tên có tiếng Việt và ký tự đặc biệt `qa_autotest_Nguyễn_@#$%_<RUN_ID>` → báo lỗi đăng nhập, không lỗi font, không 5xx', PSN.concat([GO]), TD_SAI('`qa_autotest_Nguyễn_@#$%_<RUN_ID>`'),
    [[MO_DN, OK_FORM],
      NHAP('`qa_autotest_Nguyễn_@#$%_<RUN_ID>`'),
      ['Đọc chuỗi trong ô tên trước khi bấm', 'Ô hiện đúng `qa_autotest_Nguyễn_@#$%_<RUN_ID>`; thấy `autotest` thành `autotést` hoặc dấu bị đổi → xóa, tắt bộ gõ để gõ phần ASCII rồi bật lại để gõ «Nguyễn» (R-47)'],
      [BAM, 'Không vào app; ' + O_LAI + '; ' + LOI_DN],
      DONG_AN], 'Negative'),

  // ───────── UC-04 Ô mật khẩu ─────────
  t('HKG_DN_23', 'Ký tự gõ vào ô mật khẩu bị che; Ctrl+C trong ô không chép được chuỗi rõ', PF, 'Không tạo dữ liệu. Mật khẩu thăm dò ' + MK_TD + ' (không gửi form)',
    [[MO_DN, OK_FORM],
      ['Ô mật khẩu gõ ' + MK_TD, 'Ô hiện ký tự che (• hoặc *), không hiện chuỗi rõ'],
      ['Bấm vào ô mật khẩu → Ctrl+A → Ctrl+C → bấm vào ô tên đăng nhập → Ctrl+V', 'Ô tên không nhận chuỗi ' + MK_TD + ' (rỗng hoặc không đổi). Nhận được chuỗi rõ → Failed (checklist 2.11)'],
      DONG_AN], 'Security'),

  t('HKG_DN_24', 'Icon mắt ô mật khẩu: bấm → hiện rõ (`type=text`), bấm lần nữa → che lại; giá trị giữ nguyên', PF, 'Không tạo dữ liệu. Mật khẩu thăm dò ' + MK_TD + ' (không gửi form)',
    [[MO_DN, OK_FORM],
      'Ô mật khẩu gõ ' + MK_TD,
      ['Bấm icon mắt cạnh ô mật khẩu (' + OBS + ' có icon mắt, bấm đổi ô sang `type=text`; không còn icon → ghi lệch build, Blocked phần còn lại, Spec mismatch)', 'Ô hiện rõ ' + MK_TD + '; Inspect ô → `type="text"` ' + OBS + '. Ô mật khẩu có placeholder `Password` và maxlength 128 (Observed, chép lại)'],
      ['Bấm icon mắt lần nữa', 'Ô che lại, `type="password"`; giá trị vẫn là ' + MK_TD + ' (Console đọc `.value.length` = độ dài chuỗi đã gõ)'],
      DONG_AN], 'UI'),

  t('HKG_DN_25', 'Bỏ trống mật khẩu (tên không tồn tại) → chặn, báo bắt buộc ở ô mật khẩu', PS, TD_SAI(KTT, '(trống)'),
    [[MO_DN, OK_FORM],
      'Ô tên đăng nhập gõ ' + KTT + ' → để trống ô mật khẩu',
      [BAM, BAT_BUOC('mật khẩu')],
      DONG_AN], 'Negative'),

  t('HKG_DN_26', 'Dán mật khẩu (Ctrl+V) và thuộc tính `autocomplete` của ô mật khẩu — ghi nhận', PF, 'Không tạo dữ liệu. Chuỗi dán ' + MK_TD + ' (không gửi form)',
    [[MO_DN, OK_FORM],
      ['Chép ' + MK_TD + ' từ Notepad → bấm vào ô mật khẩu → Ctrl+V; Console đọc `.value.length` của ô', GN('ô có nhận dán không; chưa chấm tới khi Q-HKG-235 được trả lời')],
      ['Inspect ô tên đăng nhập và ô mật khẩu, đọc thuộc tính `autocomplete`', GHI('Q-HKG-235', 'giá trị `autocomplete` (trình duyệt có gợi ý lưu mật khẩu không)')],
      DONG_AN], 'Exploratory'),

  t('HKG_DN_27', 'Đăng nhập đúng `thanh_vien`: mật khẩu không có trên URL, đi trong thân POST, không lưu dạng rõ ở Local / Session Storage', PD('thanh_vien').concat([NET, '- Không chụp / chép giá trị mật khẩu vào evidence (D-04): ảnh Network phải che phần thân request']), TD_DUNG('thanh_vien'),
    [[MO_DN, OK_FORM],
      [NHAP_DUNG('thanh_vien') + ' → «Đăng nhập»', OK_VAO],
      ['Ở Network tìm request gửi form đăng nhập (POST tới trang đăng nhập); đọc phương thức, URL, mục Payload', 'Phương thức POST; URL request và URL thanh địa chỉ (mọi bước chuyển hướng ở Network) không chứa mật khẩu; mật khẩu chỉ nằm trong thân request (trường mật khẩu — không chép giá trị)'],
      ['Ở Console gõ `p = prompt(\'Dán mật khẩu thanh_vien\')` → Enter, dán mật khẩu từ `account.md` vào hộp thoại (không nằm trong Console); gõ `JSON.stringify(localStorage).includes(p) || JSON.stringify(sessionStorage).includes(p)` → Enter; chụp chỉ dòng kết quả; rồi gõ `p = null` và Console › Clear', 'Kết quả `false`; `true` → Failed (mật khẩu lưu dạng rõ ở ' + STORE + ')'],
      KET], 'Security'),

  // ───────── UC-05 Gửi form bằng bàn phím, thao tác lặp ─────────
  t('HKG_DN_28', 'Enter ở ô mật khẩu (tên không tồn tại) → gửi form, cùng kết quả bấm «Đăng nhập»', PS.concat(['- Đối chứng: kết quả của HKG_DN_16 cùng build (chưa chạy → chạy HKG_DN_16 trước)']), TD_SAI(KTT),
    [[MO_DN, OK_FORM],
      NHAP(KTT),
      ['Con trỏ đang ở ô mật khẩu → nhấn Enter', 'Form được gửi; cùng thông báo lỗi như HKG_DN_16 (so nguyên văn); ' + O_LAI],
      DONG_AN], 'Positive'),

  t('HKG_DN_29', 'Enter ở ô mật khẩu với `thanh_vien` đúng → vào Trang chủ', PD('thanh_vien'), TD_DUNG('thanh_vien'),
    [[MO_DN, OK_FORM],
      NHAP_DUNG('thanh_vien'),
      ['Con trỏ đang ở ô mật khẩu → nhấn Enter', OK_VAO],
      KET], 'Positive'),

  t('HKG_DN_30', 'Bấm «Đăng nhập» 2 lần thật nhanh (tên không tồn tại) → một thông báo lỗi, không lỗi trang; ghi số request đăng nhập', PSN, TD_SAI(KTT),
    [[MO_DN, OK_FORM],
      NHAP(KTT),
      ['Nhấp đúp thật nhanh nút «Đăng nhập»', 'Không lỗi trang, không 5xx; trang hiện một thông báo lỗi (không chồng hai thông báo); ' + O_LAI],
      ['Ở Network đếm số request gửi form đăng nhập vừa phát', GN('số request đăng nhập khi nhấp đúp (1 hay 2) và nút có bị khóa khi đang xử lý không')],
      DONG_AN], 'Exploratory'),
];

module.exports = CASES;

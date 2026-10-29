// Sheet «Mẫu phiếu» — phần A: HKG_MP_01…46 (UC-01 Quyền · UC-02 Danh sách · UC-03 Form, Tiêu đề, Mô tả · UC-04 Nội dung phiếu)
// Blueprint wave 5 §2 (QA duyệt sinh 2026-10-08) · nhãn theo khảo sát results/survey-wave5-2026-10-08T08-13-49/BAO-CAO-KHAO-SAT.md
// Mỗi case tự tạo mẫu `QA-AUTOTEST <MÃ> <RUN_ID>` bằng admin_A rồi xóa ngay sau case (R-38, D-01).
const W = require('./_w5');
const { t, DN, DN_ADMIN, TD_MOI, GO, GHI, SAN, TEN, MO_MP, P_MP, TIM_MP, VD, PA, THEM_MAU, LUU_MAU_OK, SUA_MAU, DON_MP, GN, SPEC_MM, XSS, CHUOI, NHAN_KHAC, CHINH_TA, NET } = W;

const P = P_MP.concat([GO]);
const PN = P.concat([NET]);
const LEN = 'bấm vào ô, Console gõ `document.activeElement.value.length`';
const XAC_QUYEN = ['Đăng nhập tài khoản ở tiên quyết; xác nhận tài khoản thiếu đúng quyền cần kiểm (hỏi người cấp tài khoản / màn phân quyền)', 'Có tài khoản đúng như tiên quyết; không có → Blocked ngay, dừng case, không tạo dữ liệu'];
const TD = (m, them = '') => TD_MOI + ' · mẫu ' + TEN(m) + them;
const PRE_QUYEN = '- Cần tài khoản bị bỏ riêng một quyền mẫu phiếu (#4048). Chưa có màn phân quyền / tài khoản chia quyền (Q-HKG-45, Q-HKG-167) → case Blocked, không Failed';
const LOAI = (l) => 'ở Vấn đề đang sửa chọn radio «' + l + '»';
const MO_THEM = 'Bấm «Thêm mới» → modal «Tạo mới mẫu phiếu biểu quyết»';
const LUU = 'Bấm «Lưu»';
const MO_LAI = (m, hau = '') => SUA_MAU(m, hau) + ' (mở lại để đọc giá trị đã lưu)';
const HUY_FORM = 'Bấm «Hủy» đóng modal';
const KHONG_POST = 'F12 › Network không có `POST /api/voting` thành công (2xx)';

const CASES = [
  // ───────── UC-01 Quyền truy cập & menu ─────────
  t('HKG_MP_01', 'admin_A mở «Mẫu phiếu» từ menu «Quản lý phiếu»: đúng URL, tiêu đề, nút Thêm mới · Xóa mẫu phiếu đã chọn và icon Sao chép · Sửa · Xóa trên dòng', P, TD('MP_01'),
    [['Menu trái bấm «Quản lý phiếu»; đọc các mục con', 'Có «Mẫu phiếu», «Phiếu lấy ý kiến», «Phiếu của tôi» (Observed)'],
      ['Bấm «Mẫu phiếu»', 'URL `/admin/votings`; tiêu đề «Danh sách mẫu phiếu»; có nút «Làm mới», «Thêm mới», «Xóa mẫu phiếu đã chọn»'],
      [THEM_MAU('MP_01'), LUU_MAU_OK],
      [TIM_MP(TEN('MP_01')) + '; đọc cột Hành động của dòng', 'Dòng có icon «Sao chép», «Sửa», «Xóa» (Observed)'],
      DON_MP], 'Happy path'),

  t('HKG_MP_02', 'thanh_vien (Cán bộ): menu «Quản lý phiếu» không có «Mẫu phiếu»; mở thẳng `/admin/votings` → `/auth/unauthorized` «Không đủ quyền truy cập», không lộ mẫu nào', [DN_ADMIN, '- ' + MO_MP, GO, NET], TD('MP_02') + ' (admin_A tạo để đối chứng)',
    [[THEM_MAU('MP_02'), LUU_MAU_OK],
      ['Đăng xuất, đăng nhập `thanh_vien`; menu trái bấm «Quản lý phiếu» (nếu có), đọc các mục', 'Không có «Mẫu phiếu» (Observed KS: chỉ có «Phiếu của tôi»)'],
      ['Mở F12 › Network (tick «Preserve log») → gõ thẳng URL `https://hopkhonggiay.ddns.net/admin/votings` → Enter', 'Chuyển `/auth/unauthorized`, trang «Không đủ quyền truy cập» (Observed §1.6); không thấy tiêu đề ' + TEN('MP_02') + ' hay lưới mẫu nào'],
      ['F12 › Network: tìm request đọc danh sách mẫu (`/api/voting…` hoặc `/odata/…Voting…`) trong lúc mở URL', 'Không có request trả 200 kèm danh sách mẫu; có thì chép URL + mã HTTP, Failed'],
      DON_MP], 'Negative'),

  t('HKG_MP_03', 'chu_tri (Lãnh đạo): menu không có «Mẫu phiếu»; mở `/admin/votings` → «Không đủ quyền truy cập»', [DN('chu_tri')], 'Không tạo dữ liệu — case chỉ mở màn',
    [['Menu trái bấm «Quản lý phiếu»; đọc các mục', 'Có «Phiếu lấy ý kiến», «Phiếu của tôi»; không có «Mẫu phiếu» (Observed)'],
      ['Gõ thẳng URL `https://hopkhonggiay.ddns.net/admin/votings` → Enter', 'Trang «Không đủ quyền truy cập» (Observed), không có lưới mẫu; case không tạo dữ liệu nên không có gì để dọn']], 'Negative'),

  t('HKG_MP_04', 'Tài khoản có quyền Quản lý mẫu phiếu nhưng không có quyền Tạo: thấy lưới, không có Thêm mới; ghi nhận icon Sao chép', [DN('<tài khoản có Quản lý mẫu, không có Tạo>'), PRE_QUYEN], 'Tài khoản chia quyền theo Q-HKG-167 · mẫu ' + TEN('MP_04') + ' do admin_A tạo trước',
    [XAC_QUYEN,
      [DN_ADMIN.slice(2) + ' → ' + MO_MP + ' → ' + THEM_MAU('MP_04'), LUU_MAU_OK],
      ['Đăng xuất, đăng nhập tài khoản ở tiên quyết → ' + MO_MP, 'Thấy lưới, có dòng ' + TEN('MP_04')],
      ['Đọc thanh nút và cột Hành động của dòng', 'Không có «Thêm mới» (MPLYK_9); ' + GHI('Q-HKG-167', 'có icon «Sao chép» hay không (MPLYK_30, #4048 — Sao chép đang là quyền riêng)')],
      DON_MP], 'Negative'),

  t('HKG_MP_05', 'Tài khoản không có quyền Sửa mẫu phiếu: không có icon Sửa trên dòng', [DN('<tài khoản không có Sửa mẫu>'), PRE_QUYEN], 'Tài khoản chia quyền theo Q-HKG-167 · mẫu ' + TEN('MP_05') + ' do admin_A tạo trước',
    [XAC_QUYEN,
      [DN_ADMIN.slice(2) + ' → ' + MO_MP + ' → ' + THEM_MAU('MP_05'), LUU_MAU_OK],
      ['Đăng xuất, đăng nhập tài khoản ở tiên quyết → ' + MO_MP + ' → ' + TIM_MP(TEN('MP_05')), 'Có dòng'],
      ['Đọc cột Hành động', 'Không có icon «Sửa» (MPLYK_51)'],
      DON_MP], 'Negative'),

  t('HKG_MP_06', 'Tài khoản không có quyền Xóa mẫu phiếu: không có icon Xóa và nút «Xóa mẫu phiếu đã chọn»', [DN('<tài khoản không có Xóa mẫu>'), PRE_QUYEN], 'Tài khoản chia quyền theo Q-HKG-167 · mẫu ' + TEN('MP_06') + ' do admin_A tạo trước',
    [XAC_QUYEN,
      [DN_ADMIN.slice(2) + ' → ' + MO_MP + ' → ' + THEM_MAU('MP_06'), LUU_MAU_OK],
      ['Đăng xuất, đăng nhập tài khoản ở tiên quyết → ' + MO_MP + ' → ' + TIM_MP(TEN('MP_06')), 'Có dòng'],
      ['Đọc thanh nút và cột Hành động', 'Không có icon «Xóa» trên dòng, không có nút «Xóa mẫu phiếu đã chọn» (MPLYK_72)'],
      DON_MP], 'Negative'),

  // ───────── UC-02 Danh sách & tìm kiếm ─────────
  t('HKG_MP_07', 'Mặc định màn danh sách: cột Tiêu đề · Người tạo · Thời gian tạo · Thời gian sửa · Hành động; bộ lọc Tìm theo tiêu đề, Người tạo, Thời gian sửa Từ/Đến; nút Làm mới · Thêm mới · Xóa mẫu phiếu đã chọn · Xóa bộ lọc', P, TD('MP_07'),
    [[THEM_MAU('MP_07'), LUU_MAU_OK],
      ['Bấm «Làm mới»; đọc tiêu đề cột lưới', '«Tiêu đề · Người tạo · Thời gian tạo · Thời gian sửa · Hành động» (Observed); spec MPLYK_4 ghi «Thời gian chỉnh sửa» — ' + SPEC_MM],
      ['Đọc các ô lọc phía trên lưới', 'Ô «Tìm theo tiêu đề» (placeholder đúng chữ), ô Người tạo, ô Thời gian sửa «Từ» – «Đến» (Observed); spec không có hai lọc sau — ' + SPEC_MM],
      ['Đọc các nút', '«Làm mới», «Thêm mới», «Xóa mẫu phiếu đã chọn», «Xóa bộ lọc»; mỗi dòng có ô tick đầu dòng'],
      DON_MP], 'UI'),

  t('HKG_MP_08', 'Tổng thể màn danh sách: bố cục, font, chính tả; zoom 80% và 200% không vỡ lưới', P, TD('MP_08'),
    [[THEM_MAU('MP_08'), LUU_MAU_OK],
      ['Chụp màn ở 100%; đọc mọi nhãn, nút, tiêu đề cột', 'Không lỗi chính tả, không chữ chồng (MPLYK_3); lỗi chính tả → Failed (D-29)'],
      ['Ctrl+- tới 80%, chụp; Ctrl++ tới 200%, chụp; Ctrl+0', 'Lưới không vỡ cột, nút không bị che; 200% cuộn ngang được nếu tràn'],
      DON_MP], 'UI'),

  t('HKG_MP_09', 'Mẫu vừa tạo: Người tạo = admin_A, Thời gian tạo = lúc Lưu (dd/mm/yyyy hh:mm); ghi nhận vị trí dòng mới', P, TD('MP_09'),
    ['Ghi giờ máy lúc bắt đầu (HH:mm)',
      [THEM_MAU('MP_09'), LUU_MAU_OK],
      ['Bấm «Làm mới», không tìm; đọc dòng ' + TEN('MP_09'), 'Người tạo = tên hiển thị của admin_A; Thời gian tạo nằm trong [giờ ghi ở bước 1, giờ thấy toast], định dạng `dd/mm/yyyy HH:mm`; Thời gian sửa trống hoặc bằng Thời gian tạo — chép'],
      ['Ghi dòng mới nằm ở vị trí nào trong lưới (đầu / cuối / giữa)', GHI('Q-HKG-72', 'thứ tự sắp xếp mặc định')],
      DON_MP], 'Positive'),

  t('HKG_MP_10', 'Tìm tiêu đề đầy đủ `QA-AUTOTEST MP_10 <RUN_ID> A` + Enter → chỉ đúng dòng đó', P, TD('MP_10', ' A, ' + TEN('MP_10', 'B')),
    [[THEM_MAU('MP_10', 'A'), LUU_MAU_OK], [THEM_MAU('MP_10', 'B'), LUU_MAU_OK],
      [TIM_MP(TEN('MP_10', 'A')), 'Lưới đúng 1 dòng ' + TEN('MP_10', 'A') + '; không có dòng B (MPLYK_5)'],
      DON_MP], 'Happy path'),

  t('HKG_MP_11', 'Tìm chuỗi con «<RUN_ID>» → mọi mẫu chứa chuỗi đó, không có mẫu khác', P, TD('MP_11', ' A, ' + TEN('MP_11', 'B')),
    [[THEM_MAU('MP_11', 'A'), LUU_MAU_OK], [THEM_MAU('MP_11', 'B'), LUU_MAU_OK],
      [TIM_MP('`MP_11 <RUN_ID>`'), 'Có đủ 2 dòng A và B; mọi dòng trả về đều chứa «MP_11 <RUN_ID>» (MPLYK_6)'],
      DON_MP], 'Positive'),

  t('HKG_MP_12', 'Tìm tiêu đề không tồn tại → trạng thái trống, không lỗi; ghi chữ thật', P_MP, 'Từ khóa `QA-KHONG-TON-TAI-<RUN_ID>` — case không tạo dữ liệu',
    [[TIM_MP('`QA-KHONG-TON-TAI-<RUN_ID>`'), 'Lưới 0 dòng, không toast lỗi, không 5xx; ' + GHI('Q-HKG-173', 'chữ trạng thái trống (Observed «Trống»; spec MPLYK_7 «Không có dữ liệu nào để hiển thị»)')],
      ['Xóa từ khóa → Enter', 'Lưới hiện lại danh sách; không có dữ liệu để dọn']], 'Negative'),

  t('HKG_MP_13', 'Tìm chữ thường / không dấu với tiêu đề có dấu («mẫu phiếu đợt» ↔ «mau phieu dot») — ghi nhận', P, TD('MP_13', ' Mẫu Phiếu Đợt'),
    [[THEM_MAU('MP_13', 'Mẫu Phiếu Đợt'), LUU_MAU_OK],
      [TIM_MP('`mp_13 <RUN_ID> mẫu phiếu đợt`'), GHI('Q-HKG-76', 'tìm chữ thường có ra dòng không')],
      [TIM_MP('`MP_13 <RUN_ID> Mau Phieu Dot`'), GHI('Q-HKG-76', 'tìm không dấu có ra dòng không')],
      DON_MP], 'Negative'),

  t('HKG_MP_14', 'Từ khóa «%», «_», «</td>» → không lỗi, không trả toàn bộ danh sách, chữ hiện dạng text', P, TD('MP_14'),
    [[THEM_MAU('MP_14'), LUU_MAU_OK],
      [TIM_MP('`%`'), 'Không 5xx; không trả mọi mẫu như khi để trống (hoặc trả đúng các mẫu có ký tự «%» trong tiêu đề) — ' + GHI('Q-HKG-85', 'kết quả cụ thể')],
      [TIM_MP('`_`'), 'Như trên'],
      [TIM_MP('`</td>`'), 'Không vỡ lưới; ô tìm vẫn hiện nguyên văn `</td>`'],
      DON_MP], 'Negative'),

  t('HKG_MP_15', 'Lọc Người tạo = admin_A → chỉ mẫu admin_A tạo; «Xóa bộ lọc» → về đủ danh sách', P, TD('MP_15'),
    [[THEM_MAU('MP_15'), LUU_MAU_OK],
      ['Ô «Người tạo» chọn đúng tên hiển thị của tài khoản vừa tạo mẫu (admin_A) → áp dụng lọc', 'Có dòng ' + TEN('MP_15') + '; mọi dòng cột Người tạo = tên đã chọn. Lưới trống dù vừa tạo → Failed (L-111/#8510)'],
      ['Bấm «Xóa bộ lọc»', 'Ô Người tạo trống; danh sách về như lúc chưa lọc'],
      DON_MP], 'Positive'),

  t('HKG_MP_16', 'Lọc Thời gian sửa: Từ = Đến = hôm nay → có mẫu vừa sửa; Từ > Đến → ghi nhận chặn hay báo', P, TD('MP_16'),
    [[THEM_MAU('MP_16'), LUU_MAU_OK],
      [SUA_MAU('MP_16') + ' → Mô tả = `QA sửa` → «Lưu»', 'Lưu thành công; cột Thời gian sửa = hôm nay'],
      ['Ô Thời gian sửa «Từ» = hôm nay, «Đến» = hôm nay → áp dụng', 'Có dòng ' + TEN('MP_16')],
      ['Đổi «Từ» = ngày mai, «Đến» = hôm nay', GN('chặn chọn / báo lỗi / trả 0 dòng')],
      DON_MP], 'Boundary'),

  t('HKG_MP_17', 'Làm mới khi đang có từ khóa; F5 khi đang có từ khóa — ghi nhận giữ hay xóa từ khóa', P, TD('MP_17'),
    [[THEM_MAU('MP_17'), LUU_MAU_OK],
      [TIM_MP(TEN('MP_17')) + ' → bấm «Làm mới»', GHI('Q-HKG-55', 'ô tìm giữ hay xóa từ khóa, lưới lọc hay đủ')],
      [TIM_MP(TEN('MP_17')) + ' → nhấn F5', GHI('Q-HKG-55', 'sau tải lại có giữ từ khóa')],
      DON_MP], 'UI'),

  // ───────── UC-03 Form Thêm mới — giao diện, Tiêu đề, Mô tả ─────────
  t('HKG_MP_18', 'Mặc định modal «Tạo mới mẫu phiếu biểu quyết»: Tiêu đề * trống, Mô tả trống, Vấn đề 1 radio «Biểu quyết», icon Nhân bản · Xóa, nút Thêm vấn đề · Lưu · Hủy; chưa Lưu thì không báo lỗi bắt buộc', P_MP, 'Form Thêm mới, không lưu — case chỉ soi giao diện',
    [[MO_THEM, 'Modal tiêu đề «Tạo mới mẫu phiếu biểu quyết» (Observed); nút X góc phải; không có lỗi đỏ dưới Tiêu đề / Nội dung biểu quyết / Phương án (L-73/#8423 — mở form không kích hoạt validate)'],
      ['Đọc các ô', '«Tiêu đề *» trống (maxlength 256); «Mô tả» trống; khối «Nội dung phiếu» có «Vấn đề 1»'],
      ['Đọc khối Vấn đề 1', '«Loại biểu quyết *» dạng radio: «Biểu quyết» (đang chọn) · «Chọn 1 phương án» · «Chọn nhiều phương án»; «Nội dung biểu quyết *» trống; phần «Phương án» có 2 ô; icon «Nhân bản», «Xóa» ở đầu vấn đề (Observed); vẫn không có thông báo «Nội dung biểu quyết không được để trống»'],
      ['Đọc 2 ô phương án của loại Biểu quyết', 'Đồng ý / Không đồng ý, không sửa được (MPLYK_19) — Observed ghi placeholder «Phương án 1», «Phương án 2»: ô sửa được hoặc chữ khác → ' + SPEC_MM],
      ['Đọc chân modal', '«Thêm vấn đề», «Lưu», «Hủy»'],
      [HUY_FORM, 'Modal đóng, lưới không đổi; không có dữ liệu để dọn']], 'UI'),

  t('HKG_MP_19', 'Tổng thể form: dấu * ở Tiêu đề, Loại biểu quyết, Nội dung biểu quyết; chính tả; Tab đi lần lượt qua các ô', P_MP, 'Form Thêm mới, không lưu',
    [MO_THEM,
      ['Đọc nhãn có dấu *', 'Có * ở «Tiêu đề», «Loại biểu quyết», «Nội dung biểu quyết»; không có * ở «Mô tả»'],
      ['Đọc mọi chữ trong modal', 'Không lỗi chính tả (MPLYK_10; D-29)'],
      ['Bấm vào ô Tiêu đề, nhấn Tab liên tục tới nút «Lưu»; ghi thứ tự focus', 'Focus có viền nhìn thấy; đi Tiêu đề → Mô tả → các control vấn đề → nút; ' + GHI('Q-HKG-70', 'thứ tự thế nào là hợp lý')],
      [HUY_FORM, 'Modal đóng; không có dữ liệu để dọn']], 'UI'),

  t('HKG_MP_20', 'Để trống cả form → Lưu: toast «Vui lòng nhập đầy đủ thông tin», lỗi dưới ô Tiêu đề và Nội dung biểu quyết, không tạo mẫu', P_MP.concat([NET]), 'Form trống, không lưu',
    [MO_THEM,
      [LUU, 'Toast «Vui lòng nhập đầy đủ thông tin»; dưới Tiêu đề «Tiêu đề của mẫu không được để trống»; dưới Nội dung biểu quyết «Nội dung biểu quyết không được để trống» (Observed); modal vẫn mở; ' + KHONG_POST],
      [HUY_FORM + ' → bấm «Làm mới»', 'Không có dòng mới; không có dữ liệu để dọn']], 'Negative'),

  t('HKG_MP_21', 'Tiêu đề chỉ khoảng trắng → Lưu bị chặn như để trống', PN, TD('MP_21') + ' (không được tạo)',
    [MO_THEM + ' → Tiêu đề = 3 dấu cách → Vấn đề 1 Nội dung biểu quyết = ' + VD('MP_21'),
      [LUU, 'Lỗi bắt buộc dưới Tiêu đề, không lưu (MPLYK_13, #3167); ' + KHONG_POST],
      [HUY_FORM + ' → ' + TIM_MP('`MP_21 <RUN_ID>`'), 'Không có mẫu nào; có → Failed, xóa theo «Sau case»'],
      DON_MP], 'Negative'),

  t('HKG_MP_22', 'Tiêu đề có khoảng trắng đầu / cuối → Lưu → lưới và form Sửa hiện tiêu đề đã cắt', P, TD('MP_22'),
    [MO_THEM + ' → Tiêu đề = 2 dấu cách + `QA-AUTOTEST MP_22 <RUN_ID>` + 2 dấu cách → Vấn đề 1 Nội dung biểu quyết = ' + VD('MP_22'),
      [LUU, LUU_MAU_OK],
      [TIM_MP(TEN('MP_22')) + '; F12 › Elements đọc chuỗi ô Tiêu đề của dòng', 'Không còn khoảng trắng đầu / cuối (MPLYK_15)'],
      [MO_LAI('MP_22') + '; đọc `.value` của ô Tiêu đề (Console: `document.activeElement.value.length` sau khi bấm vào ô)', 'Giá trị = `QA-AUTOTEST MP_22 <RUN_ID>`, không khoảng trắng hai đầu'],
      HUY_FORM, DON_MP], 'Positive'),

  t('HKG_MP_23', 'Tiêu đề trùng mẫu đã có → toast «Tạo mới mẫu phiếu biểu quyết thất bại. Tiêu đề đã tồn tại. Vui lòng kiểm tra lại!», 403, không thêm dòng', PN, TD('MP_23'),
    [[THEM_MAU('MP_23'), LUU_MAU_OK],
      [THEM_MAU('MP_23') + ' (cùng tiêu đề lần nữa)', 'Toast «Tạo mới mẫu phiếu biểu quyết thất bại. Tiêu đề đã tồn tại. Vui lòng kiểm tra lại!»; Network `POST /api/voting` 403 (Observed); modal vẫn mở'],
      [HUY_FORM + ' → ' + TIM_MP(TEN('MP_23')), 'Đúng 1 dòng'],
      DON_MP], 'Negative'),

  t('HKG_MP_24', 'Tiêu đề chỉ khác HOA / thường, hoặc trùng sau khi cắt khoảng trắng → ghi nhận chặn hay cho lưu', P, TD('MP_24', ' Trùng'),
    [[THEM_MAU('MP_24', 'Trùng'), LUU_MAU_OK],
      [MO_THEM + ' → Tiêu đề = `qa-autotest mp_24 <RUN_ID> trùng` → Nội dung biểu quyết = ' + VD('MP_24') + ' → «Lưu»', GHI('Q-HKG-169', 'chặn trùng không phân biệt HOA/thường hay cho lưu')],
      ['Nếu modal còn mở: «Hủy». ' + MO_THEM + ' → Tiêu đề = 1 dấu cách + `QA-AUTOTEST MP_24 <RUN_ID> Trùng` + 1 dấu cách → Nội dung biểu quyết = ' + VD('MP_24') + ' → «Lưu»', GHI('Q-HKG-169', 'cắt khoảng trắng rồi so trùng hay không')],
      [HUY_FORM + ' (nếu còn mở) → ' + TIM_MP('`MP_24 <RUN_ID>`'), 'Đếm số dòng, chép vào evidence'],
      DON_MP], 'Negative'),

  t('HKG_MP_25', 'Tiêu đề có dấu và ký tự đặc biệt «Mẫu #1 — (Đợt 2) & ‘ý kiến’» → lưu, hiện đúng nguyên văn', P, TD('MP_25', ' Mẫu #1 — (Đợt 2) & ‘ý kiến’'),
    [[THEM_MAU('MP_25', 'Mẫu #1 — (Đợt 2) & ‘ý kiến’'), LUU_MAU_OK],
      [TIM_MP('`MP_25 <RUN_ID>`'), 'Lưới hiện đúng từng ký tự `QA-AUTOTEST MP_25 <RUN_ID> Mẫu #1 — (Đợt 2) & ‘ý kiến’`, không thành `&amp;`'],
      [MO_LAI('MP_25'), 'Ô Tiêu đề khớp từng ký tự'],
      HUY_FORM, DON_MP], 'Positive'),

  t('HKG_MP_26', 'Tiêu đề đúng 256 ký tự → lưu, lưới và form Sửa hiện đủ 256', P, TD('MP_26') + ' · Tiêu đề = ' + CHUOI(256),
    [[MO_THEM + ' → dán Tiêu đề = ' + CHUOI(256) + ' → Nội dung biểu quyết = ' + VD('MP_26') + ' → «Lưu»', LUU_MAU_OK],
      [TIM_MP('`MP_26 <RUN_ID>`') + '; đọc ô Tiêu đề của dòng', 'Ô Tiêu đề ở lưới hiện đủ, hoặc cắt «…» kèm tooltip đủ 256 ký tự; chép cách hiển thị'],
      ['Sửa dòng đó; ' + LEN, '`.length` = 256 (MPLYK_16; maxlength=256 Observed)'],
      HUY_FORM, DON_MP], 'Boundary'),

  t('HKG_MP_27', 'Gõ ký tự thứ 257 vào Tiêu đề → ô không nhận thêm, giữ 256', P_MP, 'Tiêu đề = ' + CHUOI(256) + ' rồi gõ thêm «b» — không lưu',
    [MO_THEM + ' → dán Tiêu đề = ' + CHUOI(256),
      ['Đặt con trỏ cuối ô, gõ thêm «b»; ' + LEN, '`.length` = 256, ký tự «b» không vào ô (MPLYK_37); ' + GHI('Q-HKG-168', 'có thông báo kèm không')],
      [HUY_FORM, 'Modal đóng, không lưu; không có dữ liệu để dọn']], 'Boundary'),

  t('HKG_MP_28', 'Dán 300 ký tự (có khoảng trắng giữa từ) vào Tiêu đề → ghi nhận cắt đúng 256 hay lùi về từ gần 256', P, TD('MP_28') + ' · chuỗi 300 ký tự = `QA-AUTOTEST MP_28 <RUN_ID> ` + lặp «abcde » (có khoảng trắng) cho đủ 300',
    [MO_THEM + ' → dán Tiêu đề = chuỗi 300 ký tự ở Test Data',
      [LEN.replace('bấm', 'Bấm') + '; rồi gõ `document.activeElement.value.slice(-10)` đọc 10 ký tự cuối', GHI('Q-HKG-168', 'cắt đúng 256 (MPLYK_37) hay lùi về khoảng trắng gần ký tự 256 (MPLYK_16, #3318)') + '; `.length` > 256 → Failed'],
      ['Nội dung biểu quyết = ' + VD('MP_28') + ' → «Lưu»', 'Lưu được hoặc báo rõ; không 5xx'],
      DON_MP], 'Boundary'),

  t('HKG_MP_29', 'Mô tả để trống → Lưu được (Mô tả không bắt buộc)', P, TD('MP_29'),
    [[THEM_MAU('MP_29') + ' (Mô tả để trống)', LUU_MAU_OK + '; không có lỗi dưới ô Mô tả'],
      DON_MP], 'Positive'),

  t('HKG_MP_30', 'Mô tả 5.000 ký tự có xuống dòng → ghi nhận giới hạn / cắt, không 5xx (5.000 là mẫu, không phải ngưỡng)', P.concat(['- 5.000 ký tự là dữ liệu thăm dò, không phải ngưỡng (K-01): chỉ ghi số ký tự lưu được']), TD('MP_30') + ' · Mô tả = 50 dòng × 100 ký tự sinh lúc chạy (`"QA-AUTOTEST MP_30 <RUN_ID> "` + lặp «a», nối bằng xuống dòng)',
    [MO_THEM + ' → Tiêu đề = ' + TEN('MP_30') + ' → dán Mô tả ở Test Data → Nội dung biểu quyết = ' + VD('MP_30'),
      ['Trước khi Lưu, ở ô Mô tả: ' + LEN, GHI('Q-HKG-170', 'số ký tự ô nhận')],
      [LUU, 'Lưu thành công hoặc báo rõ; không 5xx'],
      [MO_LAI('MP_30') + '; đọc độ dài và các xuống dòng của Mô tả', GHI('Q-HKG-170', 'độ dài lưu được, xuống dòng còn không')],
      HUY_FORM, DON_MP], 'Boundary'),

  // ───────── UC-04 Nội dung phiếu ─────────
  t('HKG_MP_31', 'Loại «Biểu quyết» (mặc định): 2 phương án Đồng ý / Không đồng ý cố định, không sửa / xóa / thêm phương án', P, TD('MP_31'),
    [MO_THEM + ' → Tiêu đề = ' + TEN('MP_31') + ' → Nội dung biểu quyết = ' + VD('MP_31'),
      ['Đọc phần «Phương án» của Vấn đề 1 (radio «Biểu quyết» đang chọn)', '2 phương án Đồng ý / Không đồng ý (MPLYK_19); không có nút «Thêm phương án», không có icon xóa phương án'],
      ['Bấm vào ô phương án 1, thử gõ «x»', 'Không sửa được; sửa được hoặc chữ khác → ' + SPEC_MM + ' (Observed placeholder «Phương án 1/2»)'],
      [LUU, LUU_MAU_OK],
      [MO_LAI('MP_31'), 'Vấn đề 1 vẫn radio «Biểu quyết», 2 phương án như bước 2'],
      HUY_FORM, DON_MP], 'Happy path'),

  t('HKG_MP_32', 'Đổi sang «Chọn 1 phương án» → 2 ô phương án trống + «Thêm phương án»; điền 2 phương án → Lưu được; đổi loại chưa Lưu không báo lỗi trống', P, TD('MP_32', ' · phương án ' + PA(1) + ', ' + PA(2)),
    [MO_THEM + ' → Tiêu đề = ' + TEN('MP_32') + ' → Nội dung biểu quyết = ' + VD('MP_32'),
      [LOAI('Chọn 1 phương án'), '2 ô phương án trống (placeholder «Phương án 1», «Phương án 2»), có nút «Thêm phương án» (Observed); không hiện «Nội dung phương án không được bỏ trống» khi chưa Lưu (L-73/#8423)'],
      ['Phương án 1 = ' + PA(1) + ', Phương án 2 = ' + PA(2) + ' → «Lưu»', LUU_MAU_OK],
      [MO_LAI('MP_32'), 'Radio «Chọn 1 phương án»; 2 phương án đúng chữ, đúng thứ tự'],
      HUY_FORM, DON_MP], 'Positive'),

  t('HKG_MP_33', 'Đổi sang «Chọn nhiều phương án» → 2 ô trống + «Thêm phương án»; điền 3 phương án → Lưu được', P, TD('MP_33', ' · phương án ' + PA(1) + ', ' + PA(2) + ', ' + PA(3)),
    [MO_THEM + ' → Tiêu đề = ' + TEN('MP_33') + ' → Nội dung biểu quyết = ' + VD('MP_33'),
      [LOAI('Chọn nhiều phương án'), '2 ô phương án trống, có «Thêm phương án» (Observed)'],
      ['Điền ' + PA(1) + ', ' + PA(2) + ' → «Thêm phương án» → ô 3 = ' + PA(3) + ' → «Lưu»', LUU_MAU_OK],
      [MO_LAI('MP_33'), 'Radio «Chọn nhiều phương án»; 3 phương án đúng chữ, đúng thứ tự'],
      HUY_FORM, DON_MP], 'Positive'),

  t('HKG_MP_34', 'Chọn 1 / Chọn nhiều để trống ô phương án → Lưu: lỗi «Nội dung phương án không được bỏ trống» ở đúng ô', PN, TD('MP_34') + ' (không được tạo)',
    [MO_THEM + ' → Tiêu đề = ' + TEN('MP_34') + ' → Nội dung biểu quyết = ' + VD('MP_34') + ' → ' + LOAI('Chọn 1 phương án') + ' → Phương án 1 = ' + PA(1) + ', Phương án 2 để trống',
      [LUU, 'Dưới ô Phương án 2: «Nội dung phương án không được bỏ trống» (Observed); ô Phương án 1 không báo; không lưu; ' + KHONG_POST],
      [LOAI('Chọn nhiều phương án') + ' → Phương án 1 = ' + PA(1) + ', Phương án 2 để trống (điền lại nếu đổi loại làm mất chữ) → «Lưu»', 'Như bước 2: lỗi dưới ô Phương án 2, không lưu (MPLYK_21)'],
      [HUY_FORM + ' → ' + TIM_MP(TEN('MP_34')), '0 dòng'],
      DON_MP], 'Negative'),

  t('HKG_MP_35', 'Chọn 1 đã điền 2 phương án → đổi về «Biểu quyết» → phương án về Đồng ý / Không đồng ý; đổi lại Chọn 1 → ghi nhận phương án cũ', P_MP, 'Form Thêm mới, không lưu · phương án ' + PA(1) + ', ' + PA(2),
    [MO_THEM + ' → Nội dung biểu quyết = ' + VD('MP_35') + ' → ' + LOAI('Chọn 1 phương án') + ' → Phương án 1 = ' + PA(1) + ', Phương án 2 = ' + PA(2),
      [LOAI('Biểu quyết'), 'Phương án thành Đồng ý / Không đồng ý (hoặc như HKG_MP_31), không còn ' + PA(1)],
      [LOAI('Chọn 1 phương án'), GN('phương án cũ ' + PA(1) + ', ' + PA(2) + ' còn hay ô trống')],
      [HUY_FORM, 'Modal đóng, không lưu; không có dữ liệu để dọn']], 'UI'),

  t('HKG_MP_36', 'Phương án chỉ khoảng trắng → chặn như ô trống', P, TD('MP_36') + ' (không được tạo)',
    [MO_THEM + ' → Tiêu đề = ' + TEN('MP_36') + ' → Nội dung biểu quyết = ' + VD('MP_36') + ' → ' + LOAI('Chọn 1 phương án') + ' → Phương án 1 = ' + PA(1) + ', Phương án 2 = 3 dấu cách',
      [LUU, 'Lỗi «Nội dung phương án không được bỏ trống» dưới Phương án 2; không lưu (MPLYK_20)'],
      [HUY_FORM + ' → ' + TIM_MP(TEN('MP_36')), '0 dòng; có → Failed'],
      DON_MP], 'Negative'),

  t('HKG_MP_37', 'Hai phương án trùng chữ trong cùng vấn đề → ghi nhận chặn hay cho lưu', P, TD('MP_37'),
    [MO_THEM + ' → Tiêu đề = ' + TEN('MP_37') + ' → Nội dung biểu quyết = ' + VD('MP_37') + ' → ' + LOAI('Chọn 1 phương án') + ' → Phương án 1 = ' + PA(1) + ', Phương án 2 = ' + PA(1),
      [LUU, GHI('Q-HKG-170', 'chặn trùng hay cho lưu')],
      [HUY_FORM + ' (nếu còn mở)', 'Không 5xx'],
      DON_MP], 'Negative'),

  t('HKG_MP_38', 'Thêm phương án → ô mới ở cuối; xóa phương án giữa (3 phương án) → còn 2, giữ thứ tự', P, TD('MP_38'),
    [MO_THEM + ' → Tiêu đề = ' + TEN('MP_38') + ' → Nội dung biểu quyết = ' + VD('MP_38') + ' → ' + LOAI('Chọn 1 phương án') + ' → điền ' + PA(1) + ', ' + PA(2),
      ['Bấm «Thêm phương án» → ô mới = ' + PA(3), 'Ô mới nằm sau ' + PA(2) + ' (MPLYK_41)'],
      ['Bấm icon xóa (thùng rác) ở ô ' + PA(2), 'Còn ' + PA(1) + ', ' + PA(3) + ' theo thứ tự đó (MPLYK_42)'],
      [LUU + ' → ' + MO_LAI('MP_38'), 'Đúng 2 phương án ' + PA(1) + ', ' + PA(3)],
      HUY_FORM, DON_MP], 'UI'),

  t('HKG_MP_39', 'Chọn 1: xóa dần phương án đến 1 rồi 0 → ghi nhận icon xóa còn không và Lưu báo gì', P, 'Form Thêm mới · phương án ' + PA(1) + ', ' + PA(2),
    [MO_THEM + ' → Tiêu đề = ' + TEN('MP_39') + ' → Nội dung biểu quyết = ' + VD('MP_39') + ' → ' + LOAI('Chọn 1 phương án') + ' → điền ' + PA(1) + ', ' + PA(2),
      ['Xóa ' + PA(2), GN('còn icon xóa ở phương án cuối cùng không')],
      ['Nếu còn icon: xóa nốt ' + PA(1) + ' → «Lưu»', GHI('Q-HKG-170', 'số phương án tối thiểu của Chọn 1 và chữ báo')],
      [HUY_FORM + ' (nếu còn mở) → ' + TIM_MP(TEN('MP_39')), 'Có dòng (lưu được với < 2 phương án) → chép, dọn theo «Sau case»'],
      DON_MP], 'Boundary'),

  t('HKG_MP_40', '20 phương án trong một vấn đề → không vỡ bố cục, Lưu rồi mở Sửa đủ 20 (20 là mẫu, không phải ngưỡng)', P, TD('MP_40') + ' · phương án `QA phương án 1` … `QA phương án 20`',
    [MO_THEM + ' → Tiêu đề = ' + TEN('MP_40') + ' → Nội dung biểu quyết = ' + VD('MP_40') + ' → ' + LOAI('Chọn nhiều phương án'),
      ['Điền 2 ô đầu, bấm «Thêm phương án» 18 lần, điền tới ' + PA(20), 'Thêm đủ 20 ô, HOẶC bị chặn ở ô thứ n → ghi n + chữ báo (' + GHI('Q-HKG-170', 'giới hạn số phương án') + '); chấm cứng: modal cuộn được, nút «Lưu» vẫn bấm được, bố cục không vỡ'],
      [LUU, LUU_MAU_OK + '; không 5xx'],
      [MO_LAI('MP_40'), 'Đủ mọi phương án đã nhận ở bước 2, đúng thứ tự — không mất phương án nào (số lượng ghi nhận, không chấm 20)'],
      HUY_FORM, DON_MP], 'Boundary'),

  t('HKG_MP_41', 'Thêm vấn đề → «Vấn đề 2» loại mặc định Biểu quyết', P, TD('MP_41'),
    [MO_THEM + ' → Tiêu đề = ' + TEN('MP_41') + ' → Vấn đề 1 Nội dung biểu quyết = ' + VD('MP_41', 1),
      ['Bấm «Thêm vấn đề»', 'Hiện «Vấn đề 2» ở dưới Vấn đề 1, radio «Biểu quyết» đang chọn, Nội dung biểu quyết trống (MPLYK_22; Observed)'],
      ['Vấn đề 2 Nội dung biểu quyết = ' + VD('MP_41', 2) + ' → «Lưu»', LUU_MAU_OK],
      [MO_LAI('MP_41'), 'Đủ 2 vấn đề, tiêu đề khối «Vấn đề 1: …», «Vấn đề 2: …» (Observed)'],
      HUY_FORM, DON_MP], 'UI'),

  t('HKG_MP_42', 'Nhân bản vấn đề Chọn nhiều có 3 phương án → vấn đề mới cùng nội dung, loại, phương án, đánh số kế tiếp', P, TD('MP_42'),
    [MO_THEM + ' → Tiêu đề = ' + TEN('MP_42') + ' → Vấn đề 1: Nội dung biểu quyết = ' + VD('MP_42') + ', ' + LOAI('Chọn nhiều phương án') + ', phương án ' + PA(1) + ', ' + PA(2) + ', ' + PA(3),
      ['Bấm icon «Nhân bản» của Vấn đề 1', '«Vấn đề 2» xuất hiện: cùng Nội dung biểu quyết, radio «Chọn nhiều phương án», đủ 3 phương án (MPLYK_24)'],
      ['Sửa Vấn đề 2 Nội dung = ' + VD('MP_42', 2) + ' → «Lưu»', LUU_MAU_OK],
      [MO_LAI('MP_42'), 'Vấn đề 1 không đổi theo Vấn đề 2 (độc lập); Vấn đề 2 đủ 3 phương án'],
      HUY_FORM, DON_MP], 'UI'),

  t('HKG_MP_43', 'Xóa vấn đề giữa (3 vấn đề) → còn 2, đánh số lại Vấn đề 1, 2', P, TD('MP_43'),
    [MO_THEM + ' → Tiêu đề = ' + TEN('MP_43') + ' → Vấn đề 1 = ' + VD('MP_43', 1) + ' → «Thêm vấn đề» → Vấn đề 2 = ' + VD('MP_43', 2) + ' → «Thêm vấn đề» → Vấn đề 3 = ' + VD('MP_43', 3),
      ['Bấm icon «Xóa» của Vấn đề 2', 'Còn 2 khối, đánh số «Vấn đề 1» (' + VD('MP_43', 1) + '), «Vấn đề 2» (' + VD('MP_43', 3) + ') (MPLYK_23)'],
      [LUU + ' → ' + MO_LAI('MP_43'), 'Đúng 2 vấn đề, nội dung 1 và 3'],
      HUY_FORM, DON_MP], 'UI'),

  t('HKG_MP_44', 'Xóa đến vấn đề cuối cùng → ghi nhận còn nút xóa không; xóa được thì Lưu phải chặn', P, 'Form Thêm mới, không lưu nếu bị chặn',
    [MO_THEM + ' → Tiêu đề = ' + TEN('MP_44') + ' → Vấn đề 1 = ' + VD('MP_44'),
      ['Tìm icon «Xóa» ở Vấn đề 1 (vấn đề duy nhất); có thì bấm', GHI('Q-HKG-171', 'icon có / bị ẩn / bị mờ')],
      ['Nếu đã xóa được: bấm «Lưu»', 'Bị chặn, báo «Nội dung mẫu không được bỏ trống» (MPLYK_17); chữ khác → ' + SPEC_MM + '; lưu được → Failed'],
      [HUY_FORM + ' → ' + TIM_MP(TEN('MP_44')), '0 dòng; có → dọn theo «Sau case»'],
      DON_MP], 'Boundary'),

  t('HKG_MP_45', 'Vấn đề 2 để trống Nội dung biểu quyết → Lưu: lỗi ở đúng vấn đề 2, vấn đề 1 không báo', P, TD('MP_45') + ' (không được tạo)',
    [MO_THEM + ' → Tiêu đề = ' + TEN('MP_45') + ' → Vấn đề 1 = ' + VD('MP_45') + ' → «Thêm vấn đề» (Vấn đề 2 để trống)',
      [LUU, 'Dưới Nội dung biểu quyết của Vấn đề 2: «Nội dung biểu quyết không được để trống»; Vấn đề 1 không có lỗi; không lưu (MPLYK_18; Observed)'],
      [HUY_FORM + ' → ' + TIM_MP(TEN('MP_45')), '0 dòng'],
      DON_MP], 'Negative'),

  t('HKG_MP_46', '30 vấn đề → không vỡ, Lưu rồi mở Sửa đủ 30 (30 là mẫu, không phải ngưỡng)', P, TD('MP_46') + ' · vấn đề `QA vấn đề 1 MP_46` … `QA vấn đề 30 MP_46`',
    [MO_THEM + ' → Tiêu đề = ' + TEN('MP_46') + ' → Vấn đề 1 = ' + VD('MP_46', 1),
      ['Bấm «Thêm vấn đề» 29 lần, mỗi vấn đề điền ' + VD('MP_46', '<i>'), 'Thêm đủ 30 khối, HOẶC bị chặn ở vấn đề thứ n → ghi n + chữ báo (' + GHI('Q-HKG-170', 'giới hạn số vấn đề') + '); chấm cứng: modal cuộn được, bố cục không vỡ'],
      [LUU + '; ghi thời gian từ lúc bấm tới khi có toast', LUU_MAU_OK + '; không 5xx; thời gian chỉ ghi số (K-01)'],
      [MO_LAI('MP_46'), 'Đủ mọi vấn đề đã nhận ở bước 2, đúng thứ tự — không mất vấn đề nào (số lượng ghi nhận, không chấm 30)'],
      HUY_FORM, DON_MP], 'Boundary'),
];

module.exports = CASES;

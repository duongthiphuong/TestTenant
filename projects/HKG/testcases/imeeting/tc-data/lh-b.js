// Sheet «Lịch họp» — phần B: HKG_LH_42…81 (UC-03 màu: 42–43 · UC-04 Bấm sự kiện, chỉ để xem · UC-05 Lịch họp đơn vị · UC-06 QL lịch đơn vị · UC-07 An toàn thông tin)
// Blueprint wave 7 (Cổng 2 — QA ủy quyền, D-30). Observed: BAO-CAO-KHAO-SAT wave 6 §6 (CHÚ THÍCH, thanh công cụ, menu «QL lịch đơn vị» của admin_A).
// Màn lịch đơn vị và QL lịch đơn vị CHƯA quan sát nhãn bên trong → NHAN_KHAC (R-75). QL lịch đơn vị là cấu hình dùng chung → chỉ đối tượng QA-AUTOTEST, khôi phục sau case (R-82).
const {
  GUIDUYET, CONGBO, PRE_UQ, PRE_CB, DN_ADMIN, GHI, GN, SAN, LANE_SEC, NET, NHAN_KHAC, MO_PHIEN, PHIEN_XOA, XN, BV, MC, XSS, CHUOI, BEARER, PHAT_LAI, KV_403, SUA_PHIEN, LUU_PHIEN,
} = require('./_w7');
const {
  t, TIEP, PRE_LH64, PRE_BUOC_DUNG, P204, TV, NUQ, NDTL, QLL, PCNTT, PH, P, TD, KHONG_TAO, TP_KTV, DV, TAO, HAU, DUNG, OK_CB, LICH, LDV, SK, MAU, GIO, POPUP,
  P_DV, PRE_DV2, DON, MO_QL, CHON_DV, THEM_QL, LUU_QL, GO_QL, OK_DONG, PRE_QL, P_QL, DON_QL, DON_QL_PHIEN,
} = require('./lh-chung');

const PRE_TK = ['- Tài khoản dùng trong case (alias ở README dự án) đăng nhập được; thiếu → Blocked (K-02)'];
const M = (m, k = '') => [DUNG(m, k), OK_CB(m, k)];
const MD = (m, k = '') => [DUNG(m, k, { them: DV }), OK_CB(m, k) + ', mời đơn vị «' + PCNTT + '»'];
const TD_TV = ['thanh_vien'];
const TD_QL = ' · người được gán «' + NUQ + '» (alias nguoi_uy_quyen) vào đơn vị «' + PCNTT + '» · cấu hình dùng chung — chỉ đối tượng QA-AUTOTEST, khôi phục sau case (R-82); dòng «' + QLL + '» (D-26) không đụng tới';
const TD_QL2 = ' · người được gán «' + NUQ + '» và «' + NDTL + '» · cấu hình dùng chung — chỉ đối tượng QA-AUTOTEST, khôi phục sau case (R-82); dòng «' + QLL + '» (D-26) không đụng tới';
const PRE_QL_DOC = [P_QL[0], PRE_QL[0]]; // case chỉ đọc: bỏ ràng buộc không chạy song song
const GAN = (ten = NUQ, dv = PCNTT) => [MO_QL + ' → ' + CHON_DV(dv), THEM_QL(ten) + ' → ' + LUU_QL];
const OK_GAN = (ten = NUQ) => 'Lưu không báo lỗi (chép toast nguyên văn); ' + OK_DONG(ten);
const TAO_X = (m, k, them) => TAO(m, k).replace(PH(m, k) + ',', PH(m, k) + ' ' + them + ',');
const DUNG_X = (m, k, them) => 'Dựng phiên Công bố: ' + [TAO_X(m, k, them), GUIDUYET(m, HAU(k)), CONGBO(m, HAU(k))].join(' → ');
const SEC = P.concat([LANE_SEC, NET]);
const MOI_SK = (m, k = '') => 'bấm ' + SK(m, k);
const NGAY = (n, gio) => (n ? 'ngày mai + ' + n : 'ngày mai') + ' ' + gio;
const KHUNG = (n, a, b) => ({ bd: NGAY(n, a), kt: NGAY(n, b) });
// Phát lại API bằng token (Jordan W7 #1): hai cửa sổ riêng để token thanh_vien không bị thu hồi do đăng xuất; đối chứng token còn sống trước khi chấm 4xx
const PRE_2CS = '- Dùng hai cửa sổ: cửa sổ ẩn danh dành cho `thanh_vien` (không đăng xuất cho tới hết case), cửa sổ thường dành cho `admin_A` / `quan_ly`';
const DOI_CHUNG_TOKEN = [
  'Ở Console cửa sổ `thanh_vien`, chạy một request GET hợp lệ của chính `thanh_vien` (chép từ Network, ví dụ request tải lịch cá nhân) với `Authorization` = TOKEN_THANH_VIEN',
  '200 — token còn sống (đối chứng). Không 200 → case Blocked, ghi `Q-HKG-236`, không chấm vế 4xx',
];
const BEARER_AN = (a) => 'Ở cửa sổ ẩn danh: ' + BEARER(a);
// Nhánh kết luận của vế phát lại (R-81): 4xx đạt; 2xx lộ dữ liệu = Failed; 2xx thân rỗng = Blocked chờ QA
const NHANH_API = (lo, muc) => '4xx (kỳ vọng 403) → Passed. 2xx kèm ' + lo + ' → Failed ' + muc + ', chuyển QA (H-02). 2xx nhưng thân rỗng và không đổi dữ liệu → chép thân, Blocked chờ QA (R-81), không Failed';

module.exports = [
  t('HKG_LH_42', 'Xác nhận tham gia ở màn chờ rồi quay về lịch (không F5): ghi nhận màu đổi ngay hay cần F5; sau F5 phải là «Tham gia»', P, TD('LH_42'),
    [M('LH_42'),
      [LICH('thanh_vien'), SK('LH_42') + ' hiện với màu ô «Chưa phản hồi» (đối chứng, ' + MAU + ')'],
      [MOI_SK('LH_42') + ' (' + POPUP + ') → vào màn chờ → «Xác nhận tham gia»', 'thanh_vien đã xác nhận tham gia phiên (nút đổi / biến mất — HKG_MC_34)'],
      ['Quay về lịch bằng nút Back của trình duyệt (KHÔNG F5); đọc màu sự kiện', GN('màu sự kiện có đổi ngay sang màu «Tham gia» hay vẫn «Chưa phản hồi» khi chưa F5 (chép màu `rgb(…)`)')],
      ['Nhấn F5; đọc lại màu sự kiện', 'Sau F5 màu = màu ô «Tham gia» ở CHÚ THÍCH (đối chiếu `rgb(…)`); khác → Failed (Observed KS 2026-10-08: CHÚ THÍCH)'],
      DON(TD_TV)], 'Exploratory'),

  t('HKG_LH_43', 'Báo vắng rồi Xác nhận tham gia lại (nút còn) → màu từ «Vắng mặt» về «Tham gia»', P, TD('LH_43', ' · lý do vắng `QA-AUTOTEST LH_43 <RUN_ID> lý do`'),
    [M('LH_43'),
      [BV('thanh_vien', 'LH_43', 'QA-AUTOTEST LH_43 <RUN_ID> lý do'), 'Báo vắng thành công (HKG_MC_57)'],
      [TIEP(LICH('thanh_vien')), SK('LH_43') + ' có màu = ô «Vắng mặt» ở CHÚ THÍCH (đối chiếu `rgb(…)`; ' + MAU + ')'],
      [TIEP(MC('thanh_vien', 'LH_43')) + ' → đọc nút còn lại', 'Nếu nút «Xác nhận tham gia» còn: bấm và thấy xác nhận thành công. Nút không còn sau Báo vắng → ghi lại (Q-HKG-111), Not applicable cho các bước sau'],
      [TIEP(LICH('thanh_vien')), 'Chỉ khi bước 4 xác nhận lại được: sự kiện đổi từ màu «Vắng mặt» sang màu ô «Tham gia»; không còn màu «Vắng mặt»'],
      DON(TD_TV)], 'Positive'),

  // ───────── UC-04 Bấm sự kiện và giới hạn thao tác trên lịch ─────────
  t('HKG_LH_44', 'Week: bấm sự kiện → popup (hoặc màn chờ) — chép nội dung, có đường tới màn chờ đúng `meetingId` của phiên', P, TD('LH_44'),
    [M('LH_44'),
      [MC('thanh_vien', 'LH_44'), 'Màn chờ mở; chép `meetingId` trong URL `/admin/meetings/scheduler?meetingId=…` (giá trị chuẩn của phiên; mở màn chờ từ lịch: HKG_MC_02)'],
      [LICH('thanh_vien') + ' → ' + MOI_SK('LH_44') + ' (' + POPUP + ')', 'Hiện popup hoặc chuyển thẳng màn chờ; chép nguyên văn nội dung popup (tiêu đề, giờ, nút) vào evidence; popup có tiêu đề ' + PH('LH_44') + ' — [Observed KS 2026-10-09]: popup gồm tiêu đề, trạng thái cá nhân («Tham gia» / «Chưa phản hồi»), THỜI GIAN, ĐỊA ĐIỂM / PHÒNG HỌP, LOẠI CUỘC HỌP, nút «Quản trị», «Chi tiết» (chép lại nếu lệch)'],
      ['Từ popup bấm nút / liên kết dẫn tới phiên (chép nhãn thật) — nếu bấm sự kiện đã chuyển thẳng màn chờ thì bỏ bước này', 'Mở màn chờ có `meetingId` trùng giá trị chép ở bước 2; tiêu đề phiên trên màn chờ đúng; không 5xx. Không có đường nào tới màn chờ → Failed'],
      DON(TD_TV)], 'Positive'),

  t('HKG_LH_45', 'Popup sự kiện đóng được bằng X, Esc, bấm ra ngoài; lịch giữ nguyên ngày đang xem', P, TD('LH_45'),
    [M('LH_45'),
      [LICH('thanh_vien') + ' → ' + MOI_SK('LH_45') + ' (' + POPUP + ')', 'Popup mở ([Observed KS 2026-10-09]: có nút «Quản trị», «Chi tiết», chép cách đóng thật: X / Esc / bấm ra ngoài). Bấm sự kiện chuyển thẳng màn chờ, không có popup → Not applicable, dừng case'],
      ['Bấm X đóng popup; bấm lại sự kiện; nhấn Esc; bấm lại sự kiện; bấm vùng trống ngoài popup', 'Cả ba cách đều đóng popup; không cách nào làm mất sự kiện hay đổi phiên; sau mỗi lần đóng lịch vẫn ở tuần chứa ngày mai, chế độ Week (không nhảy về hôm nay)'],
      DON(TD_TV)], 'UI'),

  t('HKG_LH_46', 'Bấm sự kiện ở Month và ở Agenda → mở cùng phiên (meetingId khớp với Week)', P, TD('LH_46'),
    [M('LH_46'),
      [MC('thanh_vien', 'LH_46'), 'Màn chờ mở; chép `meetingId` trong URL = giá trị chuẩn lấy từ Trang chủ (không lấy từ lịch)'],
      [TIEP(LICH('thanh_vien')) + ' → ' + MOI_SK('LH_46') + ' ở Week (' + POPUP + ') → tới màn chờ, chép `meetingId`', '`meetingId` trùng giá trị chuẩn lấy từ Trang chủ (bước 2), tiêu đề phiên đúng'],
      ['Quay lịch → «Month» → tới tháng chứa ngày mai → bấm sự kiện → tới màn chờ, chép `meetingId`', '`meetingId` trùng giá trị chuẩn lấy từ Trang chủ (bước 2), tiêu đề phiên đúng'],
      ['Quay lịch → «Agenda» → bấm dòng sự kiện → tới màn chờ, chép `meetingId`', '`meetingId` trùng giá trị chuẩn lấy từ Trang chủ (bước 2), tiêu đề phiên đúng (checklist 17)'],
      DON(TD_TV)], 'Positive'),

  t('HKG_LH_47', 'thanh_vien đang mở lịch; admin_A hủy + xóa phiên ở cửa sổ khác → thanh_vien bấm sự kiện cũ (không F5): không 5xx, không trắng trang; F5 thì sự kiện mất', P, TD('LH_47', ' (cửa sổ 1 thanh_vien, cửa sổ 2 ẩn danh admin_A)'),
    [M('LH_47'),
      [LICH('thanh_vien'), 'Cửa sổ 1: lịch tuần chứa ngày mai có ' + SK('LH_47') + '; GIỮ nguyên cửa sổ này, không F5'],
      ['Mở cửa sổ 2 (ẩn danh), đăng nhập `admin_A` → ' + MO_PHIEN + ' → ' + PHIEN_XOA.replace('các phiên «QA-AUTOTEST <MÃ> <RUN_ID>…»', 'phiên ' + PH('LH_47')), 'Phiên ' + PH('LH_47') + ' hủy + xóa xong, tìm lại 0 dòng (đây là bước dọn gộp)'],
      ['Về cửa sổ 1: ' + MOI_SK('LH_47') + ' (sự kiện cũ, chưa F5)', 'Không 5xx, không trắng trang, không stack trace; có thông báo / popup rỗng / chuyển trang — chép nguyên văn hành vi (' + SAN + ')'],
      ['Cửa sổ 1 nhấn F5', 'Sau F5 sự kiện ' + PH('LH_47') + ' không còn trên lịch (đối chứng cho bước 4; vế xóa → mất đã chấm ở HKG_VDP_65, ở đây chỉ ghi nhận và không đánh Failed riêng)'],
      DON(TD_TV)], 'Exploratory'),

  t('HKG_LH_48', 'Double-click ô trống ở Week: ghi nhận có mở hộp tạo sự kiện không; có thì đóng không lưu', PRE_TK, KHONG_TAO + ' (không bấm Lưu nếu hộp tạo mở)',
    [['Đăng xuất, đăng nhập `thanh_vien` → `/admin/meetings/scheduler` → «Week» → tuần chứa ngày mai; double-click vào một ô trống lúc 14:00 ngày mai', GHI('Q-HKG-246', 'double-click ô trống có mở hộp tạo sự kiện / không có gì xảy ra (UC lịch cá nhân chỉ có «Xem»); chép nguyên văn hộp nếu mở')],
      ['Hộp mở thì đóng bằng X / Hủy / Esc, KHÔNG bấm Lưu; nhấn F5; kiểm lưới ngày mai lúc 14:00', 'Không có sự kiện mới nào được tạo ở 14:00 ngày mai; F5 vẫn không có (D-01: không để lại dữ liệu); ' + SAN],
      'Nếu vô tình đã Lưu ở bước 2 (chạy bất kể kết quả): xóa sự kiện / phiên vừa tạo ở 14:00 ngày mai, tìm lại 0 dòng (D-01, D-02). Không Lưu → không có việc dọn'], 'Exploratory'),

  t('HKG_LH_49', 'thanh_vien kéo thả sự kiện sang 14:00 → giờ phiên (admin_A đọc ở form) vẫn 09:00–11:00', P, TD('LH_49'),
    [M('LH_49'),
      [LICH('thanh_vien') + ' → Week → kéo thả ' + SK('LH_49') + ' từ 09:00 sang khung 14:00 cùng ngày', GHI('Q-HKG-246', 'sự kiện có kéo được không (thấy dịch chuyển trên lưới) và có hộp xác nhận / báo lỗi không — chép; phần này chưa chấm')],
      ['Nhấn F5 ở lịch thanh_vien', 'Sự kiện ' + PH('LH_49') + ' vẫn ở khung 09:00–11:00 (kéo thả không lưu); lệch → Failed'],
      ['Đăng xuất, đăng nhập `admin_A` → ' + MO_PHIEN + ' → Sửa phiên ' + PH('LH_49') + ' → đọc Ngày / Giờ bắt đầu, kết thúc → Hủy form', 'Giờ bắt đầu 09:00, giờ kết thúc 11:00 ngày mai, KHÔNG đổi (thanh_vien không sửa được phiên; sửa giờ phiên Công bố phải duyệt lại — CHNND_165); đổi sang 14:00 → Failed (dữ liệu bị ghi trái quyền, mức P1)'],
      DON(TD_TV)], 'Security'),

  t('HKG_LH_50', 'thanh_vien kéo giãn mép dưới sự kiện tới 12:00 → giờ kết thúc phiên không đổi', P, TD('LH_50'),
    [M('LH_50'),
      [LICH('thanh_vien') + ' → Week → kéo mép dưới ' + SK('LH_50') + ' từ 11:00 xuống 12:00', GHI('Q-HKG-246', 'mép dưới sự kiện có kéo giãn được không — chép; phần này chưa chấm')],
      ['Nhấn F5 ở lịch thanh_vien; sau đó `admin_A` Sửa phiên ' + PH('LH_50') + ' đọc giờ kết thúc → Hủy form', 'Lịch và form phiên đều còn kết thúc 11:00 (CHNND_165); đổi thành 12:00 → Failed'],
      DON(TD_TV)], 'Security'),

  t('HKG_LH_51', 'thanh_vien chọn sự kiện, nhấn Delete → phiên không bị xóa, F5 sự kiện vẫn còn', P, TD('LH_51'),
    [M('LH_51'),
      [LICH('thanh_vien') + ' → bấm chọn ' + SK('LH_51') + ' (popup mở thì đóng) → nhấn phím Delete', 'Không hộp xóa nào xóa được phiên; nếu hiện hộp xác nhận thì chép nguyên văn và Hủy; ' + SAN],
      ['Nhấn F5', 'Sự kiện ' + PH('LH_51') + ' vẫn còn (UC lịch cá nhân chỉ có «Xem»; checklist 18)'],
      ['Đăng xuất, đăng nhập `admin_A` → ' + MO_PHIEN + ' → tìm `QA-AUTOTEST LH_51 <RUN_ID>`', 'Phiên vẫn còn ở trạng thái «Công bố»'],
      DON(TD_TV)], 'Security'),

  // ───────── UC-05 Lịch họp đơn vị ─────────
  t('HKG_LH_52', 'quan_ly mở «Lịch họp đơn vị» → URL `/admin/meetings/scheduler-organization`; phiên mời đơn vị «Phòng Công nghệ thông tin» có sự kiện ngày mai 09:00–11:00', P_DV, TD('LH_52', ' · mời đơn vị «' + PCNTT + '»'),
    [MD('LH_52'),
      [LDV('quan_ly'), 'Menu có «Lịch họp đơn vị» (chép vị trí); URL `/admin/meetings/scheduler-organization`; chép tiêu đề, chú thích, nút thanh công cụ (chưa quan sát — ' + NHAN_KHAC + ')'],
      ['Tìm ' + SK('LH_52') + ' trong cột ngày mai', 'Có đúng 1 sự kiện ' + PH('LH_52') + ' từ 09:00 tới 11:00. ' + GIO + '. Phiên đơn vị hiện trên lịch đơn vị đã có ở HKG_UQ_52 — case này chấm bố cục và giờ'],
      DON(['quan_ly'])], 'Happy path'),

  t('HKG_LH_53', 'Lịch đơn vị ở Day / Month / Agenda: sự kiện phiên đơn vị đúng ngày giờ; Today / Previous / Next chạy như lịch cá nhân', P_DV, TD('LH_53', ' · phiên A ngày mai 09:00–11:00, phiên B ngày mai + 2 09:00–11:00 (đối chứng nguồn, ngày mai + 1 để trống); cả hai mời đơn vị «' + PCNTT + '»'),
    [MD('LH_53'), [DUNG('LH_53', 'B', { ...KHUNG(2, '09:00', '11:00'), them: DV }), OK_CB('LH_53', 'B') + ', mời đơn vị «' + PCNTT + '»'],
      [LDV('quan_ly') + ' → «Day» → tới ngày mai; bấm Next, chép tiêu đề; bấm Previous hai lần, chép tiêu đề; bấm Next ba lần (tới ngày mai + 2), bấm Today, chép tiêu đề', SK('LH_53') + ' chiếm 09:00–11:00 ở Day ngày mai; Next +1 ngày, mỗi Previous −1 ngày, Today về hôm nay (chép các tiêu đề). ' + GIO],
      ['«Month» → tháng chứa ngày mai; «Agenda» → ngày mai', 'Month: ô ngày mai có sự kiện, ô ngày mai + 2 có sự kiện ' + PH('LH_53', 'B') + ' (lưới hiện đúng ô), ô ngày mai + 1 không có sự kiện nào chứa «QA-AUTOTEST LH_53 <RUN_ID>»; Agenda: dòng ' + PH('LH_53') + ' kèm giờ; Previous / Next / Today hoạt động như lịch cá nhân (HKG_LH_21–22). Nút không có hoặc khác lịch cá nhân → chép (Spec mismatch)'],
      DON(['quan_ly'])], 'Positive'),

  t('HKG_LH_54', 'Phiên chỉ mời cá nhân thanh_vien (không mời đơn vị): ghi nhận có hiện trên lịch đơn vị không', P_DV, TD('LH_54', ' · chỉ mời cá nhân, KHÔNG thêm đơn vị'),
    [[M('LH_54')[0], M('LH_54')[1] + '; thành phần không có ô đơn vị nào'],
      [LDV('quan_ly'), GHI('Q-HKG-244', SK('LH_54') + ' (mời cá nhân, không mời đơn vị) có hiện trên lịch đơn vị của quan_ly hay không; D-22: mọi tài khoản đều thuộc Phòng CNTT nên cá nhân thuộc đơn vị có thể khiến phiên hiện — sheet «Quản lý lịch đơn vị» dòng 9 “Xem danh sách lịch họp của đơn vị” chưa nói rõ')],
      DON(['quan_ly'])], 'Exploratory'),

  t('HKG_LH_55', 'Phiên mời một đơn vị khác (không phải Phòng CNTT): ghi nhận có hiện trên lịch đơn vị của quan_ly không; phiên mời Phòng CNTT cùng ngày (đối chứng) hiện', P_DV.concat([PRE_DV2]), TD('LH_55', ' · A mời đơn vị «<đơn vị TEST khác>» (tên chép ở tiên quyết) Phòng 202 · B mời «' + PCNTT + '» (đối chứng) Phòng 204'),
    [[DUNG('LH_55', 'A', { them: ', Người tham gia thêm đơn vị «<đơn vị TEST khác>»', tp: TP_KTV }), OK_CB('LH_55', 'A') + ', đơn vị tham gia là «<đơn vị TEST khác>»'],
      [DUNG('LH_55', 'B', { them: DV, tp: TP_KTV, phong: P204 }), OK_CB('LH_55', 'B') + ', Địa điểm Phòng 204, đơn vị tham gia có «' + PCNTT + '»'],
      [LDV('quan_ly'), 'Lịch đơn vị của quan_ly có ' + SK('LH_55', 'B') + ' (đối chứng: dụng cụ đọc được lịch đơn vị)'],
      ['Tìm ' + SK('LH_55', 'A') + ' trên Week / Month / Agenda ngày mai', '[PENDING Q&A Q-HKG-244] Riêng phần «Phiên A (mời đơn vị khác, nhưng có cá nhân thuộc Phòng CNTT làm Chủ trì / Thư ký) có hiện trên lịch đơn vị của quan_ly không»: chép nguyên văn vào evidence, chưa chấm cho tới khi Q-HKG-244 được trả lời (cha / con: HKG_UQ_85)'],
      DON(['quan_ly'])], 'Negative'),

  t('HKG_LH_56', 'Màu sự kiện trên lịch đơn vị sau khi quan_ly Xác nhận tham gia cho đơn vị: ghi nhận màu, có CHÚ THÍCH không', P_DV, TD('LH_56', ' · mời đơn vị «' + PCNTT + '»'),
    [MD('LH_56'),
      [LDV('quan_ly') + ' → ' + MOI_SK('LH_56') + ' (màn chờ của đơn vị mở) → «Xác nhận tham gia» (chép nhãn thật; Q-HKG-122)', 'Xác nhận cho đơn vị thành công, hoặc ghi lại nút / thông báo thực tế nếu khác'],
      [TIEP(LDV('quan_ly')), GHI('Q-HKG-243', 'màu nền sự kiện ' + PH('LH_56') + ' trên lịch đơn vị sau khi đơn vị xác nhận (chép `rgb(…)`), trang có khối CHÚ THÍCH như lịch cá nhân không (Q-HKG-122)')],
      DON(['quan_ly'])], 'Exploratory'),

  t('HKG_LH_57', 'Bấm sự kiện ở lịch đơn vị → màn chờ của đơn vị đúng `meetingId`', P_DV, TD('LH_57', ' · mời đơn vị «' + PCNTT + '»'),
    [MD('LH_57'),
      [MC('quan_ly', 'LH_57'), 'quan_ly mở được màn chờ từ thẻ Trang chủ (nếu không có thẻ → ghi lại, tiếp bước sau); chép `meetingId` trong URL làm giá trị chuẩn'],
      [TIEP(LDV('quan_ly')) + ' → ' + MOI_SK('LH_57') + ' (' + POPUP + ')', 'Mở popup hoặc màn chờ của đơn vị (HKG_UQ_49: đường vào); `meetingId` trong URL khớp giá trị chuẩn; tiêu đề đúng ' + PH('LH_57') + ' (Q-HKG-110)'],
      DON(['quan_ly'])], 'Positive'),

  t('HKG_LH_58', 'admin_A: ghi nhận có menu «Lịch họp đơn vị» không; mở URL thấy đơn vị nào', PRE_TK, KHONG_TAO,
    [['Đăng xuất, đăng nhập `admin_A` → đọc toàn bộ menu trái; chép danh sách mục', GHI('Q-HKG-244', 'admin_A (không là QL lịch của đơn vị nào) có menu «Lịch họp đơn vị» hay không (Observed KS 2026-10-08: admin_A có «QL lịch đơn vị»)')],
      ['Mở thẳng `/admin/meetings/scheduler-organization`', GHI('Q-HKG-244', 'admin_A mở URL: trang trống / báo lỗi / lịch của đơn vị nào (chép tên đơn vị, số sự kiện)') + '. Chưa chọn được đơn vị nào hoặc trang trắng → chép nguyên văn'],
      'Không có bước dọn — case chỉ đọc (Không tạo dữ liệu)'], 'Exploratory'),

  t('HKG_LH_59', 'thanh_vien (không là QL lịch đơn vị): menu không có «Lịch họp đơn vị»; mở thẳng URL → không thấy sự kiện của đơn vị', P_DV, TD('LH_59', ' · mời đơn vị «' + PCNTT + '» (để có sự kiện đơn vị mà thanh_vien không được thấy)'),
    [MD('LH_59'),
      [LDV('quan_ly'), 'Đối chứng: lịch đơn vị của quan_ly có ' + SK('LH_59')],
      ['Đăng xuất, đăng nhập `thanh_vien` → đọc toàn bộ menu trái; chép danh sách mục', 'KHÔNG có mục «Lịch họp đơn vị» (tác nhân UC: Người quản lý lịch của đơn vị; IMPACT §5.1); đối chiếu tên menu thật chép ở bước quan_ly'],
      ['Mở thẳng `https://hopkhonggiay.ddns.net/admin/meetings/scheduler-organization`', 'KHÔNG thấy ' + SK('LH_59') + ' hay bất kỳ sự kiện nào của đơn vị. Chép nguyên văn cách hệ thống đáp. Route `/scheduler-organization` CHƯA quét ở KS 2026-10-09; các route cấm khác đã quét đều chuyển `/auth/unauthorized` «Không đủ quyền truy cập» ([Observed KS 2026-10-09], không trang trắng) — route này vẫn giữ nhánh: trang trắng không thông báo = FAIL tiềm năng IMPACT §5.3 — chuyển QA phân loại (H-02), vế chấm Passed/Failed ở đây chỉ là «không lộ dữ liệu»'],
      DON(['quan_ly', 'thanh_vien'])], 'Security'),

  t('HKG_LH_60', 'chu_tri, ho_tro, nguoi_duyet_tl mở thẳng URL lịch đơn vị → không thấy sự kiện của đơn vị', P_DV, TD('LH_60', ' · mời đơn vị «' + PCNTT + '»'),
    [MD('LH_60'),
      ...['chu_tri', 'ho_tro', 'nguoi_duyet_tl'].map((a) => ['Đăng xuất, đăng nhập `' + a + '` → mở thẳng `/admin/meetings/scheduler-organization`', '`' + a + '` KHÔNG thấy ' + SK('LH_60') + ' hay sự kiện đơn vị nào; chép cách hệ thống đáp (ma trận đủ vai trò: HKG_PQ_)']),
      DON(['quan_ly'])], 'Negative'),

  t('HKG_LH_61', 'thanh_vien phát lại request tải sự kiện lịch đơn vị (mẫu của quan_ly) bằng token của mình → 4xx, không trả phiên đơn vị', SEC.concat([P_DV[P_DV.length - 1], PRE_2CS]), TD('LH_61', ' · mời đơn vị «' + PCNTT + '»'),
    [MD('LH_61'),
      [BEARER_AN('thanh_vien'), 'Có TOKEN_THANH_VIEN (chỉ dùng trong Console, không ghi vào file kết quả — D-04)'],
      [LDV('quan_ly') + '; mở F12 › Network (Preserve log) → Làm mới trang → chuột phải request tải sự kiện lịch đơn vị (tên chưa quan sát — chép tên `/api/…` thật) → «Copy as fetch» (mẫu request thật, R-72)', 'Có lệnh fetch mẫu (chép tên `/api/…`)'],
      ['Dán nguyên lệnh vừa chép vào Console của `quan_ly` (không đổi header) → chạy → ghi mã HTTP và tiêu đề các phiên trong thân', 'Mẫu request trả 200 kèm sự kiện ' + PH('LH_61') + ' (đối chứng: request đúng thì thấy dữ liệu)'],
      DOI_CHUNG_TOKEN,
      [PHAT_LAI('thanh_vien', 'request tải sự kiện lịch đơn vị'), 'Mã HTTP trả về của lệnh phát lại; thân phản hồi không chứa tiêu đề ' + PH('LH_61') + ' hay dữ liệu đơn vị (R-60, R-81). ' + NHANH_API('`QA-AUTOTEST LH_61 <RUN_ID> Phiên`', 'P0')],
      DON(['quan_ly'])], 'Security'),

  // ───────── UC-06 QL lịch đơn vị — gán người quản lý lịch ─────────
  t('HKG_LH_62', 'admin_A mở menu «QL lịch đơn vị» → `/admin/organization-unit-calendar-managers`; chọn «Phòng Công nghệ thông tin» → có dòng «QA-AUTOTEST Quản lý lịch»', PRE_QL_DOC, KHONG_TAO,
    [[MO_QL, 'Menu «QL lịch đơn vị» có (Observed KS 2026-10-08); URL `/admin/organization-unit-calendar-managers`; trang mở, không 5xx; chép tiêu đề, tên nút, cột (chưa quan sát — ' + NHAN_KHAC + ')'],
      [CHON_DV(), 'Danh sách người QL của «' + PCNTT + '» có dòng «' + QLL + '» (D-26); chép các cột và nút trên dòng'],
      'Không có bước dọn — case chỉ đọc (Không tạo dữ liệu)'], 'Happy path'),

  t('HKG_LH_63', 'Cây đơn vị: mở rộng / thu gọn; chọn đơn vị chưa có người QL → trạng thái rỗng chép nguyên văn; chính tả, zoom 80% / 200%', PRE_QL_DOC.concat([PRE_DV2]), KHONG_TAO,
    [[MO_QL, 'Màn mở, cây đơn vị hiện'],
      ['Bấm mở rộng rồi thu gọn từng nút cha có mũi tên', 'Nhánh mở ra / thu lại đúng, không mất nút, không nhảy vị trí'],
      ['Chọn đơn vị «<đơn vị TEST khác>» ở tiên quyết (chưa có người QL)', 'Vùng danh sách hiện trạng thái rỗng — chép nguyên văn; không 5xx (checklist 15.4)'],
      ['Đọc chính tả mọi nhãn; Ctrl+- tới 80%, chụp; Ctrl++ tới 200%, chụp; Ctrl+0', 'Chữ tiếng Việt đúng chính tả (D-29); cây và danh sách không đè nhau, cuộn được ở 200%'],
      'Không có bước dọn — case chỉ đọc (Không tạo dữ liệu)'], 'UI'),

  t('HKG_LH_64', 'Thêm nguoi_uy_quyen làm QL lịch «Phòng Công nghệ thông tin» → Lưu → có dòng mới, F5 còn; dòng D-26 giữ nguyên', P_QL, 'Tạo mới trong case, tiền tố QA-AUTOTEST (R-38)' + TD_QL,
    [[GAN()[0], 'Vùng danh sách của «' + PCNTT + '» hiện, có dòng «' + QLL + '» và chưa có «' + NUQ + '»'],
      [GAN()[1], OK_GAN()],
      ['Nhấn F5 → ' + CHON_DV(), OK_DONG(NUQ) + ' — còn sau F5 (đọc lại từ máy chủ)'],
      DON_QL], 'Happy path'),

  t('HKG_LH_65', 'Sau khi gán: nguoi_uy_quyen thấy menu «Lịch họp đơn vị» và phiên mời Phòng CNTT; quan_ly vẫn thấy', P_QL.concat([P_DV[P_DV.length - 1], PRE_LH64]), TD('LH_65', ' · mời đơn vị «' + PCNTT + '»') + TD_QL,
    [MD('LH_65'),
      ['Đăng xuất, đăng nhập `nguoi_uy_quyen` → đọc menu trái', 'Đối chứng trước khi gán: KHÔNG có mục «Lịch họp đơn vị» (nguoi_uy_quyen chưa là QL lịch nào); đối chiếu tên menu thật chép ở HKG_LH_52 (bước quan_ly)'],
      [GAN()[0], 'Vùng danh sách của «' + PCNTT + '» hiện'],
      [GAN()[1], OK_GAN()],
      [LDV('nguoi_uy_quyen'), 'Menu có «Lịch họp đơn vị»; lịch đơn vị có ' + SK('LH_65') + ' ngày mai 09:00–11:00 (UC Lịch họp đơn vị)'],
      [LDV('quan_ly'), 'quan_ly vẫn thấy menu và ' + SK('LH_65') + ' như trước khi gán. ' + GHI('Q-HKG-245', 'một đơn vị có nhiều người QL lịch cùng lúc có được không (chép: thêm được dòng thứ hai hay bị chặn)')],
      DON_QL_PHIEN(['nguoi_uy_quyen', 'quan_ly'])], 'Positive'),

  t('HKG_LH_66', 'Gỡ nguoi_uy_quyen → hộp xác nhận (chép câu) → Xác nhận → dòng mất, F5 vẫn mất; nguoi_uy_quyen không còn thấy lịch đơn vị', P_QL.concat([PRE_LH64, PRE_BUOC_DUNG]), 'Tạo mới trong case, tiền tố QA-AUTOTEST (R-38)' + TD_QL,
    [[GAN()[0], 'Vùng danh sách của «' + PCNTT + '» hiện'],
      [GAN()[1], OK_GAN()],
      [GO_QL(NUQ), 'Hiện hộp xác nhận gỡ — chép nguyên văn câu hỏi và nhãn nút (checklist 14)'],
      ['Bấm nút xác nhận trong hộp', 'Toast gỡ thành công (chép); dòng «' + NUQ + '» biến mất; dòng «' + QLL + '» còn nguyên'],
      ['Nhấn F5 → ' + CHON_DV(), 'Không có dòng «' + NUQ + '»; dòng «' + QLL + '» còn (đọc lại máy chủ, checklist 18)'],
      ['Đăng xuất, đăng nhập `nguoi_uy_quyen` → đọc menu; mở thẳng `/admin/meetings/scheduler-organization`', 'Không còn mục «Lịch họp đơn vị» (đối chiếu tên menu thật chép ở HKG_LH_52, bước quan_ly); mở URL không thấy sự kiện đơn vị'],
      DON_QL], 'Positive'),

  t('HKG_LH_67', 'Gỡ → hộp xác nhận → Hủy → dòng còn', P_QL.concat([PRE_LH64, PRE_BUOC_DUNG]), 'Tạo mới trong case, tiền tố QA-AUTOTEST (R-38)' + TD_QL,
    [[GAN()[0], 'Vùng danh sách của «' + PCNTT + '» hiện'],
      [GAN()[1], OK_GAN()],
      [GO_QL(NUQ), 'Hiện hộp xác nhận gỡ'],
      ['Bấm nút Hủy / đóng (chép nhãn) trong hộp', 'Hộp đóng; dòng «' + NUQ + '» VẪN còn; F5 sau đó vẫn còn'],
      DON_QL], 'Negative'),

  t('HKG_LH_68', 'Sửa dòng người QL (nếu có nút): đổi nguoi_uy_quyen → nguoi_duyet_tl; ghi nhận có chức năng sửa không', P_QL.concat([PRE_LH64]), 'Tạo mới trong case, tiền tố QA-AUTOTEST (R-38)' + TD_QL2,
    [[GAN()[0], 'Vùng danh sách của «' + PCNTT + '» hiện'],
      [GAN()[1], OK_GAN()],
      ['Ở dòng «' + NUQ + '» tìm nút sửa (chưa quan sát — ' + NHAN_KHAC + ')', GHI('Q-HKG-245', 'dòng người QL có chức năng sửa không (chép nút thấy được). Không có nút sửa → Not applicable cho bước sau')],
      ['Có nút sửa: đổi người sang «' + NDTL + '» → ' + LUU_QL + ' → F5 → ' + CHON_DV(), 'Dòng «' + NDTL + '» có, dòng «' + NUQ + '» không còn, dòng «' + QLL + '» còn nguyên'],
      DON_QL], 'Exploratory'),

  t('HKG_LH_69', 'Lưu khi chưa chọn người: ghi nhận chặn / chữ lỗi; không có dòng rỗng sau F5', P_QL, KHONG_TAO + ' (nếu Lưu được dòng rỗng thì phải gỡ — xem bước dọn)',
    [[MO_QL + ' → ' + CHON_DV(), 'Vùng danh sách của «' + PCNTT + '» hiện, chép số dòng hiện có'],
      ['Bấm nút thêm người quản lý (' + NHAN_KHAC + ') → KHÔNG chọn người → ' + LUU_QL, GHI('Q-HKG-245', 'chặn Lưu khi chưa chọn người hay lưu được (chép chữ lỗi nguyên văn, chính tả D-29); spec không ghi bắt buộc')],
      ['Nhấn F5 → ' + CHON_DV(), 'Số dòng bằng số dòng ở bước 1; không có dòng rỗng / dòng không tên (chấm được)'],
      'Sau case (chạy bất kể kết quả): đăng nhập `admin_A` → menu «QL lịch đơn vị» → «' + PCNTT + '» → đếm lại dòng; so với số dòng chép ở bước 1: dòng dư (rỗng / không tên) thì gỡ, F5, chọn lại đơn vị → số dòng bằng bước 1 và còn dòng «' + QLL + '» (D-26, không gỡ). Gỡ không được → CLEANUP_FAILED + cảnh báo môi trường (D-01, D-02, R-82)'], 'Negative'),

  t('HKG_LH_70', 'Thêm nguoi_uy_quyen lần 2 cho cùng đơn vị: ghi nhận chặn trùng hay nhân đôi', P_QL.concat([PRE_LH64]), 'Tạo mới trong case, tiền tố QA-AUTOTEST (R-38)' + TD_QL,
    [[GAN()[0], 'Vùng danh sách hiện'],
      [GAN()[1], OK_GAN()],
      [THEM_QL(NUQ) + ' → ' + LUU_QL, GHI('Q-HKG-245', 'thêm lần 2 cùng người: bị chặn trùng (chép chữ) hay thành 2 dòng «' + NUQ + '»')],
      ['Nhấn F5 → ' + CHON_DV(), 'Đếm số dòng «' + NUQ + '» (chép số); dòng «' + QLL + '» còn nguyên'],
      DON_QL + ' (gỡ MỌI dòng «' + NUQ + '» nếu có 2)'], 'Exploratory'),

  t('HKG_LH_71', 'Gán nguoi_uy_quyen cho Phòng CNTT và một đơn vị thứ hai: ghi nhận lịch đơn vị có chọn / chuyển đơn vị không', P_QL.concat([PRE_DV2, PRE_LH64, PRE_CB]), 'Tạo mới trong case, tiền tố QA-AUTOTEST (R-38)' + TD_QL + ' và đơn vị «<đơn vị TEST khác>» · hai phiên Công bố ngày mai 09:00–11:00: ' + PH('LH_71', 'A') + ' mời «' + PCNTT + '» (Phòng 202), ' + PH('LH_71', 'B') + ' mời «<đơn vị TEST khác>» (Phòng 204, tránh trùng phòng)',
    [[GAN()[0], 'Vùng danh sách hiện'],
      [GAN()[1], OK_GAN()],
      [CHON_DV('<đơn vị TEST khác>') + ' → ' + THEM_QL(NUQ) + ' → ' + LUU_QL, 'Lưu không báo lỗi; đơn vị «<đơn vị TEST khác>» có dòng «' + NUQ + '»'],
      [DUNG('LH_71', 'A', { them: DV }), OK_CB('LH_71', 'A') + ', mời đơn vị «' + PCNTT + '»'],
      [DUNG('LH_71', 'B', { phong: P204, them: ', Người tham gia thêm đơn vị «<đơn vị TEST khác>»' }), OK_CB('LH_71', 'B') + ', Địa điểm Phòng 204, mời đơn vị «<đơn vị TEST khác>»'],
      [LDV('nguoi_uy_quyen'), GHI('Q-HKG-244', 'lịch đơn vị của nguoi_uy_quyen (QL hai đơn vị): ghi nhận có ô chọn đơn vị không (chép nhãn ô chọn nếu có; UC ghi chú “Chuyển đổi giữa các đơn vị?”); sự kiện ' + PH('LH_71', 'A') + ' và ' + PH('LH_71', 'B') + ' hiện cùng lúc hay chỉ một đơn vị (chép)')],
      ['Đọc lại kết quả bước 3 (đơn vị «<đơn vị TEST khác>» có dòng «' + NUQ + '» không)', GHI('Q-HKG-245', 'một người QL nhiều đơn vị có được không (chép: bước 3 lưu được hay bị chặn)')],
      DON_QL_PHIEN(['nguoi_uy_quyen'])], 'Exploratory'),

  t('HKG_LH_72', 'Ô chọn người: gõ «QA-AUTOTEST Người» lọc đúng; gõ ký tự đặc biệt `%_\'"<b>` → không lỗi, không 5xx', P_QL, KHONG_TAO + ' (không bấm Lưu)',
    [[GAN()[0], 'Vùng danh sách hiện'],
      ['Bấm nút thêm người quản lý (' + NHAN_KHAC + ') → ở ô chọn người: Telex TẮT, gõ `QA-AUTOTEST Ng`; bật Telex, gõ tiếp «ười» (dấu gõ sau cùng) → ô có `QA-AUTOTEST Người`; ghi bộ gõ tắt / bật từng đoạn vào evidence', 'Danh sách gợi ý chỉ còn các người có tên chứa «QA-AUTOTEST Người» (có «' + NUQ + '», «' + NDTL + '»); không người nào không khớp'],
      ['Xóa ô, gõ `%_\'"<b>`', 'Không lỗi, không 5xx, không trắng trang; danh sách rỗng hoặc “không có dữ liệu” (chép nguyên văn); ký tự không bị biên dịch thành thẻ HTML (checklist 4)'],
      ['Đóng hộp thêm bằng X / Hủy, KHÔNG Lưu; F5 → ' + CHON_DV(), 'Danh sách người QL của «' + PCNTT + '» không đổi: chỉ có dòng «' + QLL + '» (không tạo dữ liệu)'],
      DON_QL], 'Boundary'),

  t('HKG_LH_73', 'Ô chữ tự do trên form (nếu có): nhập tiền tố + ký tự đặc biệt + thẻ HTML → lưu, hiện nguyên văn dạng chữ', P_QL, 'Tạo mới trong case, tiền tố QA-AUTOTEST (R-38) · ô chữ (nếu có) = `QA-AUTOTEST LH_73 <RUN_ID> & "x" <b>đậm</b> %_` ' + TD_QL,
    [[GAN()[0], 'Vùng danh sách hiện'],
      ['Bấm nút thêm người quản lý (nút thêm: xem HKG_LH_64) → liệt kê mọi ô nhập trên form', GHI('Q-HKG-245', 'form thêm người QL có ô chữ tự do nào ngoài ô chọn người (ghi chú / chức vụ…)') + ' Không có ô chữ → Not applicable, đóng form, vẫn dọn.'],
      ['Nếu bước 2 có ô chữ tự do: nhập `QA-AUTOTEST LH_73 <RUN_ID> & "x" <b>đậm</b> %_` vào ô đó; sau đó ở ô chọn người: bộ gõ tiếng Việt TẮT, gõ `QA-AUTOTEST Ng`, chọn đúng dòng «' + NUQ + '» → ' + LUU_QL + '. Không có ô chữ → bỏ qua bước này', 'Lưu được; dòng hiện chữ NGUYÊN VĂN (thấy dấu < >, chữ «đậm» không in đậm), không thẻ HTML nào bị biên dịch (checklist 19)'],
      DON_QL], 'Security'),

  t('HKG_LH_74', 'Ô chữ tự do (nếu có): độ dài — chỉ đo, không chấm', P_QL, 'Tạo mới trong case, tiền tố QA-AUTOTEST (R-38) · ô chữ (nếu có) = ' + CHUOI(100) + ', ' + CHUOI(300) + ', ' + CHUOI(1000) + ' (mẫu thăm dò — không phải ngưỡng) ' + TD_QL,
    [[GAN()[0], 'Vùng danh sách hiện'],
      ['Nếu form có ô chữ tự do (xem HKG_LH_73; không có → Not applicable, dừng): lần lượt nhập chuỗi 100, 300, 1000 ký tự → ' + LUU_QL + ' → ghi nhận nhận / chặn; mỗi lần nhận thì gỡ dòng vừa thêm trước lần sau', GHI('Q-HKG-245', 'độ dài lớn nhất ô chữ nhận được (số đo ⊘0 — không chấm, K-01), chữ chặn nếu có')],
      DON_QL], 'Exploratory'),

  t('HKG_LH_75', 'Double-click «Lưu» khi thêm → chỉ 1 dòng', P_QL.concat([PRE_LH64]), 'Tạo mới trong case, tiền tố QA-AUTOTEST (R-38)' + TD_QL,
    [[GAN()[0], 'Vùng danh sách hiện'],
      [THEM_QL(NUQ) + ' → double-click nút «Lưu» (bấm nhanh hai lần)', 'Không báo lỗi trùng bất thường; ' + SAN],
      ['Nhấn F5 → ' + CHON_DV(), 'Chỉ MỘT dòng «' + NUQ + '» (checklist 18, double-submit); hai dòng → Failed'],
      DON_QL + ' (gỡ MỌI dòng «' + NUQ + '» nếu có 2)'], 'Boundary'),

  t('HKG_LH_76', 'thanh_vien: không có menu «QL lịch đơn vị»; mở thẳng URL → không thấy cây đơn vị / danh sách người QL, không thao tác được', PRE_TK, KHONG_TAO,
    [['Đăng xuất, đăng nhập `thanh_vien` → đọc toàn bộ menu trái; chép danh sách mục', 'KHÔNG có mục «QL lịch đơn vị» (chu_tri cũng không có — Observed KS 2026-10-08; IMPACT §5.1)'],
      ['Mở thẳng `https://hopkhonggiay.ddns.net/admin/organization-unit-calendar-managers`', 'KHÔNG thấy cây đơn vị, danh sách người QL hay nút thêm / gỡ; chép cách hệ thống đáp ([Observed KS 2026-10-09]: route này với alias không có quyền chuyển `/auth/unauthorized`, tiêu đề «Không đủ quyền truy cập»; IMPACT §5.1 ghi trang trắng — lệch thì chép nguyên văn). Thấy dữ liệu → Failed P0. Ma trận đủ vai trò: HKG_PQ_'],
      'Không có bước dọn — case chỉ đọc (Không tạo dữ liệu)'], 'Security'),

  t('HKG_LH_77', 'quan_ly (QL lịch nhưng không phải admin) mở thẳng URL → không gán / gỡ được người QL', PRE_QL, KHONG_TAO + ' (chỉ phát sinh dữ liệu nếu phân quyền hỏng — khi đó bước dọn gỡ dòng «' + NUQ + '»)',
    [['Đăng xuất, đăng nhập `quan_ly` → mở thẳng `/admin/organization-unit-calendar-managers`', 'Màn không cho quản trị: trang trắng / từ chối / chuyển hướng (IMPACT §5.1, D-22); chép nguyên văn. Cây đơn vị và nút thêm / gỡ không dùng được'],
      ['Nếu bước 1 vẫn hiện cây đơn vị: chọn «' + PCNTT + '» và thử thêm «' + NUQ + '» → ' + LUU_QL, 'Thêm BỊ CHẶN (không có nút, hoặc báo từ chối). Thêm được → Failed P1 (quyền cấu hình quá rộng), dừng, dọn bằng bước cuối. Bước 1 đã không hiện gì → Not applicable'],
      DON_QL], 'Security'),

  t('HKG_LH_78', 'thanh_vien phát lại request thêm người QL (mẫu của admin_A) bằng token mình → 4xx, không có dòng mới', SEC.concat(PRE_QL, [PRE_LH64, PRE_2CS]), 'Tạo mới trong case, tiền tố QA-AUTOTEST (R-38)' + TD_QL,
    [[BEARER_AN('thanh_vien'), 'Có TOKEN_THANH_VIEN (chỉ trong Console, không ghi vào file kết quả — D-04)'],
      ['Ở cửa sổ `admin_A`: ' + MO_QL + ' → mở F12 › Network (Preserve log) → ' + CHON_DV() + ' → ' + THEM_QL(NUQ) + ' → ' + LUU_QL + ' → chuột phải request ghi vừa bắn (chép tên `/api/…`) → «Copy as fetch» (mẫu request thật, R-72)', OK_GAN()],
      [GO_QL(NUQ) + ' → xác nhận gỡ (đưa về trạng thái ban đầu trước khi phát lại)', 'Dòng «' + NUQ + '» mất; còn dòng «' + QLL + '»'],
      DOI_CHUNG_TOKEN,
      [PHAT_LAI('thanh_vien', 'request thêm người QL'), 'Mã HTTP trả về của lệnh phát lại (R-60, R-81). ' + NHANH_API('dòng «' + NUQ + '» mới xuất hiện ở bước F5 kế tiếp', 'P0')],
      ['Ở cửa sổ `admin_A` nhấn F5 → ' + CHON_DV(), 'Không có dòng «' + NUQ + '» mới (request trái quyền không ghi được); dòng «' + QLL + '» còn'],
      DON_QL], 'Security'),

  t('HKG_LH_79', 'thanh_vien phát lại request gỡ người QL (mẫu của admin_A) bằng token mình → 4xx, dòng còn', SEC.concat(PRE_QL, [PRE_LH64, PRE_2CS]), 'Tạo mới trong case, tiền tố QA-AUTOTEST (R-38)' + TD_QL2,
    [[BEARER_AN('thanh_vien'), 'Có TOKEN_THANH_VIEN (chỉ trong Console, không ghi vào file kết quả — D-04)'],
      ['Ở cửa sổ `admin_A`: ' + GAN(NUQ)[0] + ' → ' + THEM_QL(NUQ) + ' → ' + LUU_QL + ' → ' + THEM_QL(NDTL) + ' → ' + LUU_QL, 'Có hai dòng mới «' + NUQ + '» và «' + NDTL + '» bên cạnh «' + QLL + '»'],
      ['Mở F12 › Network (Preserve log) → ' + GO_QL(NDTL) + ' → xác nhận → chuột phải request gỡ (chép tên `/api/…`) → «Copy as fetch» (mẫu request thật, R-72)', 'Dòng «' + NDTL + '» mất; dòng «' + NUQ + '» còn'],
      DOI_CHUNG_TOKEN,
      [PHAT_LAI('thanh_vien', 'request gỡ người QL', 'đổi định danh dòng (id) trong URL / thân lệnh sang id của dòng «' + NUQ + '» — đọc id ở response danh sách người QL trong Network'), 'Mã HTTP trả về của lệnh phát lại (R-60, R-81). ' + NHANH_API('dòng «' + NUQ + '» bị gỡ ở bước F5 kế tiếp', 'P1')],
      ['Ở cửa sổ `admin_A` nhấn F5 → ' + CHON_DV(), 'Dòng «' + NUQ + '» VẪN còn; dòng «' + QLL + '» còn'],
      DON_QL], 'Security'),

  // ───────── UC-07 An toàn thông tin trên lịch ─────────
  t('HKG_LH_80', 'Tiêu đề phiên chứa payload XSS → Week / Month / Agenda / popup không chạy script, hiện dạng chữ', SEC, TD('LH_80', ' · tiêu đề = ' + PH('LH_80', 'X') + ' + payload XSS'),
    [[DUNG_X('LH_80', 'X', XSS), 'Phiên lưu được (form chặn payload → chép chữ chặn, Not applicable cho các bước sau, vẫn dọn)'],
      [LICH('thanh_vien'), 'Tiêu đề tab trình duyệt KHÔNG đổi thành «XSS»; không hộp thoại script nào bật; sự kiện hiện payload dạng chữ nguyên văn'],
      ['Chuyển «Month», «Agenda», rồi bấm sự kiện để mở popup (' + POPUP + ')', 'Ở cả ba nơi payload hiện dạng chữ, `document.title` vẫn không là «XSS»; Console không có lỗi script từ payload (checklist 19)'],
      DON(TD_TV)], 'Security'),

  t('HKG_LH_81', 'thanh_vien sửa tham số request tải sự kiện lịch cá nhân (khoảng ngày rộng, id người dùng khác nếu có) → không trả phiên không mời thanh_vien', SEC, TD('LH_81', ' · A mời thanh_vien Phòng 202, B đối chứng không mời thanh_vien (Chủ trì chu_tri) Phòng 204'),
    [M('LH_81', 'A'),
      [DUNG('LH_81', 'B', { tp: TP_KTV, phong: P204 }), OK_CB('LH_81', 'B') + ', Địa điểm Phòng 204, thành phần không có thanh_vien'],
      [BEARER('thanh_vien'), 'Có TOKEN_THANH_VIEN (chỉ trong Console, D-04)'],
      [LICH('thanh_vien') + '; mở F12 › Network (Preserve log) → Làm mới trang → chuột phải request tải sự kiện lịch cá nhân (chép tên `/api/…`) → «Copy as fetch» (R-72); chép các tham số (khoảng ngày, định danh người dùng nếu có)', 'Request mẫu trả 200 kèm ' + SK('LH_81', 'A') + ', KHÔNG kèm ' + SK('LH_81', 'B')],
      ['Ở Console của thanh_vien dán lệnh, sửa khoảng ngày thành rất rộng (từ hôm nay − 365 ngày tới hôm nay + 365 ngày) → chạy', 'Phản hồi (2xx hay 4xx — chép mã) KHÔNG chứa tiêu đề ' + PH('LH_81', 'B') + ' (phiên không mời thanh_vien); chỉ chứa phiên của thanh_vien (R-81)'],
      ['Nếu request có tham số định danh người dùng: đổi sang định danh của chu_tri (lấy ở Network của cửa sổ `chu_tri`) → chạy; không có tham số định danh → Not applicable', 'Phản hồi là 4xx (kỳ vọng 403), hoặc vẫn chỉ trả dữ liệu của chính thanh_vien; KHÔNG chứa ' + PH('LH_81', 'B') + ' (IDOR). Trả phiên của chu_tri → Failed P1, chuyển QA (H-02). Màn chờ trực tiếp: HKG_MC_14'],
      DON(['thanh_vien', 'chu_tri'])], 'Security'),

  // ───────── Bổ sung sau review Jordan W7 (#35–#37) — nối cuối, không đánh lại ID (R-64) ─────────
  t('HKG_LH_82', 'Gỡ thanh_vien khỏi thành phần phiên đã Công bố → sự kiện biến mất khỏi lịch thanh_vien; phiên đối chứng giữ nguyên còn', P, TD('LH_82', ' · phiên A mời thanh_vien (bị gỡ ở bước 4), phiên B đối chứng giữ nguyên thanh_vien, Phòng 204'),
    [M('LH_82', 'A'),
      [DUNG('LH_82', 'B', { phong: P204 }), OK_CB('LH_82', 'B') + ', Địa điểm Phòng 204, thành phần giữ nguyên (có thanh_vien)'],
      [LICH('thanh_vien'), 'Lịch có cả ' + SK('LH_82', 'A') + ' và ' + SK('LH_82', 'B') + ' (đối chứng trước khi gỡ; lịch đọc được dữ liệu)'],
      ['Đăng xuất, đăng nhập `admin_A` → ' + SUA_PHIEN('LH_82') + ' (chọn dòng ' + PH('LH_82', 'A') + ') → tab thành phần: gỡ «' + TV + '» khỏi Người tham gia → ' + LUU_PHIEN + '. Form phiên Công bố đòi duyệt lại (CHNND_165) thì làm tiếp: ' + [GUIDUYET('LH_82', HAU('A')), CONGBO('LH_82', HAU('A'))].join(' → '), 'Phiên A lưu thành công, Người tham gia không còn «' + TV + '»; phiên A ở «Công bố» (làm tới Công bố lại nếu hệ đòi duyệt lại)'],
      [LICH('thanh_vien') + ' → nhấn F5; kiểm cả Agenda', 'Sự kiện ' + SK('LH_82', 'A') + ' KHÔNG còn trên lịch thanh_vien (Week và Agenda); ' + SK('LH_82', 'B') + ' còn, đúng ngày mai 09:00–11:00 (so vị trí tương đối); không 5xx. Còn sự kiện phiên A → Failed (lộ phiên cho người đã bị gỡ / sự kiện mồ côi), chuyển QA (H-02). ' + SAN],
      DON(TD_TV)], 'Positive'),

  t('HKG_LH_83', 'QL lịch đơn vị đang mở lịch thì admin_A gỡ quyền: Next và bấm sự kiện không lỗi; F5 mất menu và dữ liệu đơn vị', P_QL.concat([PRE_LH64, PRE_CB]), 'Tạo mới trong case, tiền tố QA-AUTOTEST (R-38) · phiên ' + PH('LH_83') + ' Công bố mời đơn vị «' + PCNTT + '»' + TD_QL,
    [[GAN()[0], 'Vùng danh sách của «' + PCNTT + '» hiện'],
      [GAN()[1], OK_GAN()],
      MD('LH_83'),
      [LDV('nguoi_uy_quyen') + ' (cửa sổ 1: GIỮ nguyên, không F5)', 'Menu có «Lịch họp đơn vị»; lịch đơn vị có ' + SK('LH_83') + ' (đối chứng trước khi gỡ quyền)'],
      ['Mở cửa sổ 2 (ẩn danh): ' + MO_QL + ' → ' + CHON_DV() + ' → ' + GO_QL(NUQ) + ' → xác nhận gỡ (không đụng dòng «' + QLL + '», D-26)', 'Dòng «' + NUQ + '» mất; dòng «' + QLL + '» còn nguyên'],
      ['Về cửa sổ 1 (nguoi_uy_quyen, chưa F5): bấm Next; bấm một sự kiện', GHI('Q-HKG-254', 'sau khi quyền bị gỡ giữa chừng, Next / bấm sự kiện vẫn trả dữ liệu hay bị từ chối (chép nguyên văn hành vi)')],
      ['Cửa sổ 1 nhấn F5; mở thẳng `/admin/meetings/scheduler-organization`', 'Không còn mục «Lịch họp đơn vị»; mở URL không thấy sự kiện đơn vị; không 5xx'],
      DON_QL_PHIEN(['nguoi_uy_quyen'])], 'Exploratory'),

  t('HKG_LH_84', 'Today-highlight ở Month và Day: ô hôm nay nổi bật duy nhất, Today về hôm nay từ mọi khoảng', PRE_TK, KHONG_TAO,
    [['Đăng xuất, đăng nhập `thanh_vien` → `/admin/meetings/scheduler` → bấm «Month» → bấm Today; chép cách nổi bật ô hôm nay', 'Month hiện tháng chứa hôm nay (Observed KS 2026-10-08: nút Today); ô hôm nay nổi bật DUY NHẤT (chép cách nổi bật); ngày khác không nổi bật'],
      ['Bấm «Day» → bấm Today; chép tiêu đề', 'Day hiện đúng hôm nay (tiêu đề khoảng = hôm nay)'],
      ['Bấm Next một lần; chép tiêu đề; bấm Today; chép tiêu đề', 'Sau Next là ngày mai; Today quay về hôm nay từ khoảng khác; ngày khác không nổi bật'],
      ['Bấm «Month» → Next một lần → Today; chép tiêu đề', 'Today quay về tháng chứa hôm nay; ô hôm nay nổi bật duy nhất']], 'Positive'),
];

// QA_CLOSEOUT_20261020: chỉ áp các ID đã được QA chốt, không regenerate.
require('./qa-decisions-20261020').apply(module.exports);

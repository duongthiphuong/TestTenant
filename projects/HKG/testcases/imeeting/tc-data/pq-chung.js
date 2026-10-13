// Helper riêng sheet «Phân quyền tổng» (PQ). Không phải file case — pq.js chỉ gom pq-a, pq-b.
// Nhãn menu / route theo khảo sát wave 4–6 (Observed KS 2026-10-08): menu chu_tri (wave 6 §6), `/auth/unauthorized` + «Không đủ quyền truy cập» (wave 5 §1.1, §1.6).
// Kiểu chặn route quản trị (Loại phiên, Phòng, Khách mời, QL lịch đơn vị, Mẫu phiếu): Observed KS 2026-10-09 (khảo sát wave 7 §6) = chuyển `/auth/unauthorized`, tiêu đề «Không đủ quyền truy cập» cho 7 alias ngoài admin_A; IMPACT §5.1 ghi «trang trắng» → lệch, chờ QA xác nhận (xem khảo sát 2026-10-09). Route chưa quét (Lịch họp đơn vị `/admin/meetings/scheduler-organization`, route không có trong menu) giữ nhánh trang trắng / chưa quan sát (R-75).
// Ma trận quyền: `Thao tác cho từng thành phần tham gia.xlsx` — MT-chờ / MT-QT / MT-TG (dòng n = số dòng trong sheet; cột đọc từ chính file xlsx).
const W = require('./_w7');
const D = require('./dn-chung');
const {
  BASE, DN_ADMIN, MO, TIEU, CB, CB_NAY, ND2_NAY, THE, MC, XN, XN_TRUOC, BATDAU, GO, PRE_CB, LANE_SEC, NET, BEARER, PHAT_LAI, KV_403,
  GN, SPEC_MM, NHAN_KHAC, DON_PHIEN, L02, SC3_CHAY, TD_MOI, sauCase, UQ, PENDING,
} = W;

// Sàn chấm riêng sheet PQ (Jordan W7 #3): trang trắng KHÔNG tính lỗi (IMPACT §5.1) — chỉ chấm 5xx / stack trace / đường dẫn máy chủ.
// Ghi đè SAN / GHI chung (không sửa _w7 / _chung): GHI ghép đúng sàn này.
const SAN = 'sàn chấm được: không 5xx, không stack trace, không đường dẫn máy chủ (R-28); trang trắng không tính lỗi (IMPACT §5.1)';
const GHI = (q, viec) => PENDING(q, viec) + '; ' + SAN;
// Chứng minh «bị chặn» chứ không phải «chưa tải» (E-01)
const CHUNG_CHAN = 'chứng minh bị chặn chứ không phải chưa tải: chờ 5 giây, mở F12 › Network, chép mã HTTP của request `api` / `odata` đầu tiên phát sinh (401 / 403, hoặc không có request dữ liệu nào trả 2xx); còn spinner / đang tải sau 5 giây → ghi Blocked, không Passed';
// Giữ kín token (D-04, Jordan W7 #13)
const GIU_KIN = 'Chỉ giữ token trong Console / biến tạm; không dán vào evidence, ảnh chụp, ghi chú. Evidence lưu lệnh fetch với `Authorization: Bearer ***` và xóa dòng `cookie`';

const H = ' Phiên';
const PH = (m, hau = H) => TIEU(m, hau);

// ───── Route (đường dẫn thật đã gặp trong khảo sát / kịch bản wave 1–6) ─────
const R = {
  PHIEN: '/admin/meetings', LICH: '/admin/meetings/scheduler', LDV: '/admin/meetings/scheduler-organization',
  LPH: '/admin/meetings/types', PH: '/admin/meetings/rooms', KM: '/admin/meetings/guests', QL: '/admin/organization-unit-calendar-managers',
  MP: '/admin/votings', PL: '/admin/votings/surveys', MY: '/admin/votings/my', TV: '/admin/document-library', ADMIN: '/admin',
};
const TEN_R = {
  PHIEN: 'Phiên họp', LICH: 'Lịch họp cá nhân', LDV: 'Lịch họp đơn vị', LPH: 'Loại phiên họp', PH: 'Phòng họp', KM: 'Khách mời',
  QL: 'QL lịch đơn vị', MP: 'Mẫu phiếu', PL: 'Phiếu lấy ý kiến', MY: 'Phiếu của tôi', TV: 'Thư viện tài liệu', ADMIN: 'Trang chủ',
};
const URLR = (k) => BASE + R[k];
const MO_R = (k) => 'Gõ `' + URLR(k) + '` vào thanh địa chỉ → Enter; chép URL cuối cùng, tiêu đề trang và chữ hiện trên màn («' + TEN_R[k] + '»)';
const DN_TK = (a) => 'Đăng xuất (nếu đang ở tài khoản khác), đăng nhập `' + a + '` tại ' + BASE + '/auth/login → Trang chủ';

// Tiên quyết chung
const TD_KO = D.TD_KO;
const AN = D.AN;
const ACC = D.ACC;
const PRE_TV2 = '- Có cửa sổ ẩn danh (cửa sổ 2) cho tài khoản thứ hai đăng nhập song song; cửa sổ chính giữ tài khoản còn lại';
const PRE_L02 = [L02, PRE_TV2];
const PRE_MT = '- Ma trận quyền đọc từ file xlsx gốc (sheet màn chờ / màn quản trị / màn tham gia) — cột đánh x của mỗi dòng đã đối chiếu trực tiếp; số dòng ghi trong kỳ vọng là số dòng trong sheet';
const PRE_API = '- Endpoint lấy từ DevTools của chính ứng dụng (R-72, không bịa đường dẫn): xác thực bằng header `Authorization: Bearer …`. Không lấy được request mẫu → Blocked, không Failed';
const PRE_NET = NET;
const PRE_KIN = '- Token và lệnh «Copy as fetch» (có cả cookie) là bí mật (D-04): ' + GIU_KIN;
const SEC = (them = []) => [LANE_SEC, PRE_API, PRE_NET, PRE_KIN].concat(them);

// ───── Kỳ vọng dùng lại ─────
// Kiểu chặn: IMPACT §5.1 ghi «trang trắng», khảo sát wave 5 ghi unauthorized / «Không đủ quyền truy cập» → chép nguyên văn, không chấm kiểu
const CHAN = 'Không thấy lưới / dòng dữ liệu, không có nút «Thêm mới»; [Observed KS 2026-10-09] chuyển `/auth/unauthorized`, tiêu đề «Không đủ quyền truy cập» (cả 4 route, cả 7 alias ngoài admin_A); kiểu chặn khác (trang trắng / về đăng nhập) chép nguyên văn, ghi nhận lệch Observed, không chấm kiểu chặn; ' + CHUNG_CHAN + ' — ' + GHI('Q-HKG-67', 'kiểu chặn mong đợi');
const CHAN_NGAN = 'Không thấy lưới / dòng dữ liệu, không có nút «Thêm mới»; kiểu chặn chép nguyên văn (Q-HKG-67); ' + CHUNG_CHAN;
const MENU_KHONG_QT = 'Menu trái không có mục «Loại phiên họp», «Phòng họp», «Khách mời», «QL lịch đơn vị» (menu chung — [Observed KS 2026-10-08] chu_tri, thanh_vien; [Observed KS 2026-10-09] thu_ky, ho_tro, nguoi_duyet_tl, nguoi_uy_quyen: menu không có 4 mục này; mục lạ ghi nhận)';
const ADMIN_ONLY = ['LPH', 'PH', 'KM', 'QL'];

// Dựng phiên Công bố hôm nay / ngày mai
const DUNG = (m, hau = H) => 'Dựng phiên Công bố hôm nay: ' + CB_NAY(m, ND2_NAY, hau).join(' → ');
const OK_CB = (m, hau = H) => 'Phiên ' + PH(m, hau) + ' ở «Công bố»';
// Hậu tố (hau) đi xuống Tiêu đề và Tìm (Jordan W7 #1) — trước đây tham số thứ ba bị bỏ rơi
const DUNG_MAI = (m, extra = '', hau = H) => CB(m, extra, hau);
const DUNG_HN = (m, hau = H) => DUNG(m, hau) + ' (Giờ bắt đầu / Giờ kết thúc chọn sau cùng khi điền form, R-78); tới bước Xác nhận mà đã qua Giờ bắt đầu → dọn, dựng lại, không chấm';
const MO_TAB = 'thanh công cụ đáy bấm icon Điều hành (aria-label «solution») → panel Điều hành';
const OK_VAO = 'Vào được phòng, thấy thanh công cụ đáy. Chưa qua Giờ bắt đầu mà chưa có nút «Tham gia phiên họp» → chờ qua Giờ bắt đầu đã đặt, F5; vẫn không có → Blocked (L-02), dừng case, vẫn dọn';
const VAO_CT = (m) => XN('chu_tri', m, H) + ' → «Tham gia phiên họp» (URL có `&join=1`)';
const VAO_LAI = (a, m) => MC(a, m, H) + ' → «Tham gia phiên họp» (URL có `&join=1`)';
// Phiên Đang diễn ra: người dự Xác nhận trước (R-66), chu_tri Bắt đầu
const DUNG_CHAY = (m, ds) => [
  [DUNG_HN(m), OK_CB(m)],
  XN_TRUOC(m, ds, H),
  [BATDAU(m, H), 'Phiên «Đang diễn ra». Phiên vẫn «Công bố» → Blocked (L-02), dừng case, vẫn dọn'],
];
const VAO2 = (a, m) => 'Ở cửa sổ 2 (ẩn danh): đăng xuất (nếu đang ở tài khoản khác), đăng nhập `' + a + '` → ' + THE(m, H) + ' → «Tham gia phiên họp» (URL có `&join=1`); chép toàn bộ icon thanh công cụ đáy (aria-label)';

// Dữ liệu phiên
const TDP = (m, them = '') => TD_MOI + ' · phiên ' + PH(m) + ' Công bố (Chủ trì chu_tri, Thư ký thu_ky, Người tham gia thanh_vien, Người hỗ trợ ho_tro)' + them;
const TDX = (m, them) => TD_MOI + ' · ' + them;

// Dọn
const DON = DON_PHIEN;
const DON_CHAY = 'Sau case (chạy bất kể kết quả): ' + SC3_CHAY;
// Chỉ thêm bước «Đóng cửa sổ ẩn danh» ở case thật sự mở cửa sổ 2 (Jordan W7 #19)
const DON_ADMIN_KHONG = 'Case không tạo dữ liệu, không cần dọn';
const DON_AN_DANH = 'Đóng cửa sổ ẩn danh nếu đã mở (case không tạo dữ liệu, không cần dọn)';

// Dữ liệu thăm dò: bản ghi quản trị tạo qua UI bằng admin_A rồi dọn qua UI
const DON_QT = (ten, duong) => sauCase('đăng nhập `admin_A` → ' + duong + ', xóa mọi bản ghi «QA-AUTOTEST ' + ten + ' <RUN_ID>…»');

// API
// cuaSo: cửa sổ đang thao tác (Jordan W7 #2) — Điều hành chạy ở cửa sổ chính đang là chu_tri, KHÔNG phải admin_A
const CS_ADMIN = '`admin_A` (F12 › Network đã tick «Preserve log»)';
const CS_CT = 'chính (đang đăng nhập `chu_tri`; F12 › Network đã tick «Preserve log» TRƯỚC khi vào phòng)';
const CS_CT_QT = 'chính (đang đăng nhập `chu_tri`; F12 › Network đã tick «Preserve log»)';
const LAY_CHEP = (cuaSo, thaoTac, req) => req === undefined ? LAY_CHEP(CS_ADMIN, cuaSo, thaoTac) : 'Ở cửa sổ ' + cuaSo + ': ' + thaoTac + ' → chuột phải request `' + req + '` → «Copy as fetch» (mẫu request thật, R-72)';
const TOKEN = (a) => 'Ở cửa sổ 2 (ẩn danh): ' + BEARER(a) + '. ' + GIU_KIN;
const KT_2XX = 'Nếu 2xx: tải lại màn dữ liệu bằng `admin_A` — bản ghi bị đổi / mất / thêm → Failed (R-81; bản ghi thừa xóa ngay bằng `admin_A`); không đổi gì → chép thân phản hồi, Blocked chờ QA';

// Ủy quyền (nhãn theo uq.js — Observed KS wave 3)
const NUQ = 'QA-AUTOTEST Người được ủy quyền';
const DONGY = (a, m, hau = H) => MC(a, m, hau) + ' → «Đồng ý ủy quyền»';
const TUCHOI = (a, m, lydo, hau = H) => MC(a, m, hau) + ' → bấm «Từ chối ủy quyền» (popup lý do mở) → nhập lý do `' + lydo + '` → Gửi';
const BO_UQ = (ten) => 'bấm X đỏ cạnh «' + ten + '» trong mục «Đã ủy quyền»';

// Ủy quyền là bản ghi thứ hai trên lịch người nhận — dọn phiên xong phải đọc lại lịch người nhận (D-02)
const DON_UQ = DON_PHIEN + '. Sau đó đăng nhập `nguoi_uy_quyen` → «Lịch họp cá nhân», chuyển tới ngày của phiên → không còn sự kiện chứa «QA-AUTOTEST <MÃ> <RUN_ID>». Còn → CLEANUP_FAILED (ủy quyền mồ côi), ghi tên người nhận + ngày, báo QA';

// Panel Quản trị (Observed KS 2026-10-08, khảo sát wave 4): «Phiên họp» → tìm → nút «Quản trị» (bánh răng) → URL `?administrationMeetingId=<id>`
const QT_AS = (a, m, hau = H) => 'Đăng xuất, đăng nhập `' + a + '` → ' + MO.replace('- ', '') + ' → tìm ' + TIEU(m, hau) + ' → đọc các nút ở dòng phiên, bấm «Quản trị» (bánh răng)';
const URL_QT = (m, hau = H) => 'Ở `admin_A`: mở «Phiên họp» → tìm ' + TIEU(m, hau) + ' → bấm «Quản trị» → copy URL panel (dạng `/admin/meetings?administrationMeetingId=<id>`), ghi <id> (đừng đóng cửa sổ)';
const URL_QT_AB = (m) => 'Ở `admin_A`: mở «Phiên họp» → tìm ' + TIEU(m, ' A') + ' → bấm «Quản trị» → copy URL panel A; tìm ' + TIEU(m, ' B') + ' → bấm «Quản trị» → copy URL panel B (dạng `/admin/meetings?administrationMeetingId=<id>`), ghi <id A>, <id B> (đừng đóng cửa sổ)';
const OK_QT = 'Panel Quản trị mở, URL có `?administrationMeetingId=`, có 3 tab «Tài liệu · Phiếu biểu quyết · Thành phần tham dự» (Observed KS 2026-10-08)';

module.exports = {
  ...W, ...D,
  DON_UQ, QT_AS, URL_QT, URL_QT_AB, OK_QT, SAN, GHI, CHUNG_CHAN, GIU_KIN, PRE_KIN, DUNG_HN, DON_AN_DANH, CS_ADMIN, CS_CT, CS_CT_QT,
  H, PH, R, TEN_R, URLR, MO_R, DN_TK, TD_KO, AN, ACC, PRE_TV2, PRE_L02, PRE_MT, PRE_API, SEC,
  CHAN, CHAN_NGAN, MENU_KHONG_QT, ADMIN_ONLY, DUNG, OK_CB, DUNG_MAI, MO_TAB, OK_VAO, VAO_CT, VAO_LAI, DUNG_CHAY, VAO2,
  TDP, TDX, DON, DON_CHAY, DON_ADMIN_KHONG, DON_QT, LAY_CHEP, TOKEN, KT_2XX, NUQ, DONGY, TUCHOI, BO_UQ,
};

// Nửa sau portal + route công khai — LMPDK 18 + LMPSO 14 + LMPUB 4
import { make, DO } from './_lib.mjs';

const { CASES, SHEETS, S, G, C } = make();
export { CASES, SHEETS };

const VP = (man, px) => `Đặt cửa sổ ${px}; mở lại trang => ${DO(man)}`;
const CONG_DK = 'Mở cổng công khai Đông Kinh, không bắt buộc đăng nhập tài khoản cán bộ';
const CONG_SO = 'Mở cổng công khai Sở, không bắt buộc đăng nhập tài khoản cán bộ';
const CONG = 'Mở route công khai, không bắt buộc đăng nhập';
const P = { cong: 'portal', khongLogin: true };
const DK = 'https://elearning-portal-dongkinh.ddns.net';
const PSO = 'https://elearning-portal-so-gddt.ddns.net';

S('LMPDK', 'LM - Portal Đông Kinh live', CONG_DK);
G('LMPDK Portal Đông Kinh › [EP] Happy');
C('LMPDK_01', 'P0', 'EP', 'Happy path', 'Mở trang chủ portal Đông Kinh, đọc title và H1', [
  `Mở ${DK}/ => Trang tải, không 5xx; title hoặc H1 chứa «Phường Đông Kinh» hoặc chép live`,
], P);
G('LMPDK Portal Đông Kinh › [CL] Mặc định/control');
C('LMPDK_02', 'P1', 'CL', 'Positive', 'Header «Xã Tân Lập» chỉ ghi nhận, không chấm (D-14)', [
  `Mở ${DK}/; đọc dải trên và logo => Chép nguyên văn; D-14: đơn vị đúng là Phường Đông Kinh, header Tân Lập chỉ ghi nhận, không lấy làm oracle đạt`,
], P);
C('LMPDK_03', 'P1', 'CL', 'Positive', 'Menu Trang chủ, Khóa học, Tin tức thông báo, Liên hệ', [
  `Mở ${DK}/; đọc menu => Có Trang chủ, Khóa học, Tin tức thông báo, Liên hệ hoặc chép menu live`,
], P);
C('LMPDK_04', 'P1', 'CL', 'Positive', 'Ô tìm trên portal — Q-EL-195 chỉ ghi nhận phạm vi', [
  'Tìm nút «Tìm khóa học» hoặc «Tìm» => Có thì bấm, chép ô mở ra; không có: ghi nhận. Q-EL-195 chưa chốt phạm vi — không chấm kết quả tìm',
], P);
C('LMPDK_05', 'P1', 'EP', 'Positive', 'Mở danh sách khóa học /khoa-hoc', [
  `Mở ${DK}/khoa-hoc => Trang tải, không 5xx; chép tiêu đề. Không viết lại UIWKH`,
], P);
C('LMPDK_06', 'P1', 'EP', 'Positive', 'Mở tin tức /tin-tuc portal Đông Kinh', [
  `Mở ${DK}/tin-tuc => Trang tải, không 5xx; chép tiêu đề. Không viết lại UIWTT`,
], P);
C('LMPDK_07', 'P1', 'EP', 'Positive', 'Bấm Đăng nhập trên portal Đông Kinh', [
  `Mở ${DK}/; bấm «Đăng nhập» => Mở /Login hoặc form đăng nhập; chép URL`,
], P);
C('LMPDK_08', 'P1', 'CL', 'Positive', 'Không chấm số liệu mẫu trên trang chủ portal', [
  `Mở ${DK}/; đọc các ô số liệu nếu có => Chỉ chép; không assert số khóa, điểm học, lượt (D-14)`,
], P);
C('LMPDK_09', 'P1', 'CL', 'Positive', 'Khối Liên hệ trên trang chủ', [
  `Mở ${DK}/; bấm «Liên hệ» hoặc neo #lien-he => Khối liên hệ hiện; chép SĐT/địa chỉ dạng chữ, không gọi số thật`,
], P);
C('LMPDK_10', 'P2', 'CL', 'Positive', 'Nút Chữ lớn trên portal Đông Kinh', [
  `Mở ${DK}/; bấm «Chữ lớn» => Cỡ chữ đổi hoặc chép không đổi; không 5xx`,
], P);
C('LMPDK_11', 'P2', 'CL', 'Positive', 'Nút Tương phản cao trên portal Đông Kinh', [
  `Mở ${DK}/; bấm «Tương phản cao» => Giao diện đổi hoặc chép; không 5xx`,
], P);
C('LMPDK_12', 'P1', 'CL', 'Positive', 'Không viết lại UIWTC và UIWKH trên case live portal', [
  `Mở ${DK}/ => Chỉ đọc menu, CTA, tiêu đề live; không lặp case design UIWTC/UIWKH`,
], P);
G('LMPDK Portal Đông Kinh › [AUTHZ] Chưa đăng nhập');
C('LMPDK_13', 'P0', 'AUTHZ', 'Permission', 'Mở portal Đông Kinh khi chưa đăng nhập không 5xx', [
  `Không đăng nhập; mở ${DK}/ => Trang chủ hiện; không 5xx; không bắt buộc phiên cán bộ`,
], P);
G('LMPDK Portal Đông Kinh › [CL] Viewport');
C('LMPDK_14', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366 portal Đông Kinh', [VP('menu và CTA đọc được', '1366×768')], P);
C('LMPDK_15', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390 portal Đông Kinh', [VP('tràn ngang trang chủ portal', '390×844')], P);
G('LMPDK Portal Đông Kinh › [CL] Mặc định/control');
C('LMPDK_16', 'P1', 'EP', 'Positive', 'CTA Xem khóa học đang mở', [
  `Mở ${DK}/; bấm «Xem khóa học đang mở» => Tới /khoa-hoc hoặc trang khóa; không 5xx`,
], P);
C('LMPDK_17', 'P1', 'CL', 'Positive', 'Khối tin mới trên trang chủ — chỉ đọc nhãn', [
  `Mở ${DK}/; đọc «TIN MỚI» => Chép tiêu đề tin đang hiện; không dùng tin mẫu làm oracle nội dung`,
], P);
C('LMPDK_18', 'P2', 'CL', 'Positive', 'CTA Liên hệ Trung tâm', [
  `Mở ${DK}/; bấm «Liên hệ Trung tâm» => Cuộn tới khối liên hệ hoặc mở trang; không 5xx`,
], P);

S('LMPSO', 'LM - Portal Sở live', CONG_SO);
G('LMPSO Portal Sở › [EP] Happy');
C('LMPSO_01', 'P0', 'EP', 'Happy path', 'Mở trang chủ portal Sở, đọc title', [
  `Mở ${PSO}/ => Trang tải, không 5xx; title chứa Sở hoặc chép live`,
], P);
G('LMPSO Portal Sở › [CL] Mặc định/control');
C('LMPSO_02', 'P1', 'CL', 'Positive', 'Số 128 / 42 / 36.540 / 68% chỉ ghi nhận, không chấm (D-14)', [
  `Mở ${PSO}/; đọc 4 ô số liệu => Chép số đang hiện; không assert 128, 42, 36.540, 68% (D-14)`,
], P);
C('LMPSO_03', 'P1', 'CL', 'Positive', 'Menu Trang chủ, Giới thiệu, Các trung tâm, Khóa học, Tài liệu, Tin tức, Văn bản', [
  `Mở ${PSO}/; đọc menu => Chép mục live; đủ các mục blueprint hoặc ghi lệch`,
], P);
C('LMPSO_04', 'P1', 'EP', 'Positive', 'Mở tin tức portal Sở — đọc trang', [
  `Mở ${PSO}/tin-tuc => Trang tải, không 5xx. Không viết lại UIWSO`,
], P);
C('LMPSO_05', 'P1', 'EP', 'Positive', 'Mở khóa học portal Sở', [
  `Mở ${PSO}/khoa-hoc => Trang tải, không 5xx`,
], P);
C('LMPSO_06', 'P1', 'CL', 'Positive', 'Mục Tài liệu trên menu portal Sở', [
  `Mở ${PSO}/; bấm «Tài liệu» => Tới khối hoặc trang tài liệu; chép URL`,
], P);
C('LMPSO_07', 'P1', 'EP', 'Positive', 'Bấm Đăng nhập trên portal Sở', [
  `Mở ${PSO}/; bấm «Đăng nhập» => Mở form đăng nhập; chép URL`,
], P);
C('LMPSO_08', 'P1', 'CL', 'Positive', 'Ô tìm trên portal Sở — ghi nhận, không chấm Q-EL-195', [
  'Tìm «Tìm khóa học» hoặc «Tìm» => Có thì mở, chép; không chấm phạm vi tìm',
], P);
G('LMPSO Portal Sở › [AUTHZ] Chưa đăng nhập');
C('LMPSO_09', 'P0', 'AUTHZ', 'Permission', 'Mở portal Sở khi chưa đăng nhập không 5xx', [
  `Không đăng nhập; mở ${PSO}/ => Trang chủ hiện; không 5xx`,
], P);
G('LMPSO Portal Sở › [CL] Viewport');
C('LMPSO_10', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366 portal Sở — đọc live', [VP('menu portal Sở đọc được', '1366×768')], P);
C('LMPSO_11', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390 portal Sở — đọc live', [VP('tràn ngang trang chủ Sở', '390×844')], P);
G('LMPSO Portal Sở › [CL] Mặc định/control');
C('LMPSO_12', 'P1', 'CL', 'Positive', 'Không viết lại UIWSO trên case live portal Sở', [
  `Mở ${PSO}/ => Chỉ đọc menu và khối live; không lặp carousel/tab UIWSO`,
], P);
C('LMPSO_13', 'P1', 'CL', 'Positive', 'Mục Các trung tâm trên portal Sở', [
  `Mở ${PSO}/; bấm «Các trung tâm» => Tới khối hoặc trang; không 5xx`,
], P);
C('LMPSO_14', 'P1', 'CL', 'Positive', 'Mục Văn bản trên portal Sở', [
  `Mở ${PSO}/; bấm «Văn bản» => Tới khối văn bản; chép; không chấm tệp mẫu`,
], P);

S('LMPUB', 'LM - Route công khai live', CONG);
G('LMPUB Route công khai › [EP] Happy');
C('LMPUB_01', 'P0', 'EP', 'Happy path', 'Mở /download-app nếu route có trên host công khai', [
  `Mở ${DK}/download-app => Có trang: tải, không 5xx; 404: chép, không Failed vì route chưa có`,
  `Mở ${PSO}/download-app => Cùng cách ghi nhận`,
], P);
G('LMPUB Route công khai › [EG] Negative');
C('LMPUB_02', 'P1', 'EP', 'Negative', 'Trang 404 với đường dẫn không tồn tại', [
  `Mở ${DK}/khong-ton-tai-qa-autotest => HTTP 404 hoặc trang lỗi thân thiện; không 5xx; không stack trace`,
], P);
G('LMPUB Route công khai › [CL] Mặc định/control');
C('LMPUB_03', 'P1', 'CL', 'Positive', 'Điều khoản nếu có trên portal — ghi nhận', [
  `Mở ${DK}/; tìm liên kết điều khoản hoặc chính sách => Có thì mở, không 5xx; không có: ghi nhận, không bịa URL`,
], P);
G('LMPUB Route công khai › [AUTHZ] Chưa đăng nhập');
C('LMPUB_04', 'P0', 'AUTHZ', 'Permission', 'Mở route công khai không đăng nhập không 5xx', [
  `Không đăng nhập; mở ${DK}/ và ${PSO}/ => Cả hai trang chủ tải được; không 5xx`,
], P);

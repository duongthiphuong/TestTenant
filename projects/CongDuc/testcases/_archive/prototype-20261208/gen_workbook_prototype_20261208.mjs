/**
 * Gen workbook CongDuc theo blueprint prototype 2026-12-08.
 * Giữ sheet Report; archive sheet wave1 bằng prefix ARCHIVE_; thêm sheet mới.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import XLSX from 'xlsx';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');
const XLSX_PATH = path.join(ROOT, 'testcases/testcase_CongDuc.xlsx');
const OUT_MD = path.join(__dirname, 'tc_prototype_20261208.md');

const HEADERS = [
  'ID',
  'Requirement / Rule Ref',
  'Tên Test Case (scenario)',
  'Độ ưu tiên',
  'Điều kiện tiên quyết',
  'Test Data',
  'Các bước thực hiện',
  'Kết quả mong đợi',
  'Kỹ thuật',
  'Coverage Category',
  'Kết quả Dev',
  'Kết quả thực tế',
];

const pre = 'Tenant denkycung UAT mở được; mock VTB sẵn sàng nếu case thanh toán; prefix QA-AUTOTEST';

function tc(id, ref, name, pri, data, steps, expected, tech, cov, prereq = pre) {
  return {
    id,
    ref,
    name,
    pri,
    prereq,
    data,
    steps,
    expected,
    tech,
    cov,
  };
}

function group(label) {
  return { group: label };
}

/** @type {Record<string, any[]>} */
const sheets = {
  'Cong-thong-tin': [
    group('UC-01 Cổng thông tin › [EP] Shell / nav / hero'),
    tc('CT_01', 'UC-01', 'Mở trang chủ — brand, nav, CTA Công đức ngay', 'P0',
      'URL tenant denkycung/',
      '1. Mở trang chủ tenant\n2. Quan sát header/nav/hero',
      'Thấy logo/tên Đền Kỳ Cùng; nav đủ mục prototype; có CTA «Công đức ngay»',
      'EP', 'Happy path'),
    tc('CT_02', 'UC-01', 'Hero ảnh / slider toàn cảnh hiện', 'P1',
      'Desktop',
      '1. Ở trang chủ\n2. Quan sát vùng hero',
      'Có ảnh/slider toàn cảnh; không vỡ layout',
      'EP', 'UI display'),
    tc('CT_03', 'UC-01', 'Thông tin giờ mở cửa / vé / lễ hội', 'P1',
      'Giờ 6:00–18:00; vé Miễn phí; lễ hội Rằm tháng Giêng',
      '1. Đọc khối thông tin nhanh trên trang chủ',
      'Hiển thị đúng các nhãn theo prototype (giờ, vé miễn phí, lễ hội)',
      'EP', 'UI display'),
    tc('CT_04', 'UC-01', 'Lối tắt 5 chức năng', 'P0',
      'Công đức / Bảng vàng / Tra cứu / Thu chi / Bản đồ',
      '1. Click lần lượt từng lối tắt',
      'Mỗi lối tắt dẫn đúng khu vực/trang tương ứng; không 404',
      'EP', 'Navigation'),
    tc('CT_05', 'UC-01', 'Mobile — lối tắt + khám phá', 'P1',
      'Viewport mobile',
      '1. Mở trang chủ mobile\n2. Vuốt/accordion khám phá',
      'Lối tắt và khối khám phá dùng được; không che CTA chính',
      'EP', 'Responsive'),
    group('UC-01 Cổng thông tin › [EP] Khám phá di tích'),
    tc('CT_06', 'UC-01', 'Chọn điểm nổi bật 01–04 đổi nội dung', 'P1',
      '4 điểm theo prototype',
      '1. Chọn lần lượt điểm 01→04',
      'Nội dung/tiêu đề đổi theo điểm; có điều hướng ← → nếu desktop',
      'EP', 'Interaction'),
    tc('CT_07', 'UC-01', 'Đọc bài chi tiết từ điểm nổi bật', 'P2',
      'Điểm đang chọn',
      '1. Bấm «Đọc bài chi tiết»',
      'Mở bài/chi tiết liên quan hoặc thông báo rõ nếu chưa gắn',
      'EP', 'Navigation'),
    tc('CT_08', 'UC-01', 'Xem ảnh liên quan điểm nổi bật', 'P2',
      'Điểm 01',
      '1. Bấm xem ảnh liên quan (nếu có)',
      'Ảnh mở/xem được; không lỗi JS',
      'EP', 'UI display'),
    group('UC-01 Cổng thông tin › [EP][CL] Form Phát tâm công đức'),
    tc('CT_09', 'UC-01', 'Happy — Cá nhân + preset 500.000 + tạo QR', 'P0',
      'Tạo mới QA-AUTOTEST; danh nghĩa Cá nhân; tên QA-AUTOTEST Nguyen Van A; amount 500000; lời nguyện tùy chọn',
      '1. Mở form Phát tâm công đức\n2. Chọn Cá nhân/Gia đình\n3. Nhập họ tên\n4. Chọn preset 500.000\n5. Bấm Tạo mã QR công đức',
      'Hiện QR/VietQR; khối NH·STK·chủ TK·nội dung CD [mã] [tên]; không lỗi',
      'EP', 'Happy path'),
    tc('CT_10', 'UC-01', 'Tổ chức / Doanh nghiệp — tên tổ chức', 'P0',
      'Danh nghĩa Tổ chức; tên QA-AUTOTEST Cong ty XYZ; amount 100000',
      '1. Chọn Tổ chức/Doanh nghiệp\n2. Nhập tên tổ chức\n3. Chọn 100.000\n4. Tạo mã QR',
      'Field đúng ngữ tổ chức; tạo QR thành công',
      'EP', 'Happy path'),
    tc('CT_11', 'UC-01', 'Ẩn danh — tạo QR (PENDING bắt buộc tên)', 'P0',
      'Danh nghĩa Ẩn danh; amount 200000; [PENDING Q-P06]',
      '1. Chọn Ẩn danh\n2. Quan sát field tên\n3. Nhập đủ tiền\n4. Tạo QR',
      'Theo UI: cho phép tạo hoặc báo đúng field bắt buộc — ghi nhận hành vi; không bịa expected ẩn field',
      'EP', 'Business rule'),
    tc('CT_12', 'UC-01', 'Preset 100k / 1tr / 2tr chọn được', 'P1',
      'Lần lượt 100000, 1000000, 2000000',
      '1. Click từng preset\n2. Quan sát ô số tiền',
      'Ô số tiền nhận đúng giá trị preset',
      'EP', 'Input validation'),
    tc('CT_13', 'UC-01', 'Số tiền trống — không tạo QR', 'P0',
      'Tên hợp lệ; để trống/xóa amount',
      '1. Điền tên\n2. Để trống số tiền\n3. Bấm Tạo mã QR',
      'Không tạo QR; có thông báo lỗi tiếng Việt',
      'EP', 'Negative'),
    tc('CT_14', 'UC-01', 'Họ tên trống (không ẩn danh) — lỗi', 'P0',
      'Cá nhân; tên trống; amount 100000',
      '1. Để trống họ tên\n2. Chọn tiền\n3. Tạo QR',
      'Không tạo QR; báo bắt buộc họ tên',
      'EP', 'Negative'),
    tc('CT_15', 'UC-01', 'Checkbox hiển thị Bảng vàng on/off', 'P1',
      'Hai lần tạo: bật / tắt bảng vàng',
      '1. Bật bảng vàng + tạo QR (ghi nhận)\n2. Tắt + tạo QR khác',
      'Cả hai luồng tạo được; trạng thái checkbox phản ánh đúng lựa chọn lúc submit',
      'EP', 'Business rule'),
    tc('CT_16', 'UC-01', 'XSS name/note không thực thi', 'P1',
      'name=`<script>alert(1)</script>`; note tương tự; amount 100000',
      '1. Nhập payload\n2. Tạo QR / xem lại',
      'Không chạy script; dữ liệu được escape/hiển thị an toàn',
      'EG', 'Security'),
  ],

  'Tra-cuu-CD': [
    group('UC-02 Tra cứu công đức › [EP] Có kết quả'),
    tc('TCU_01', 'UC-02', 'Tra theo tên — có kết quả + mã CD + SĐT mask', 'P0',
      'Từ khóa mẫu theo UI: Hoàng Văn Bình (hoặc fixture QA sau khi có dữ liệu)',
      '1. Mở Tra cứu công đức\n2. Nhập tên\n3. Tra cứu',
      'Thấy danh sách khoản; có mã CD-…; SĐT (nếu có) được mask',
      'EP', 'Happy path'),
    tc('TCU_02', 'UC-02', 'Đóng kết quả tra cứu', 'P2',
      'Đang mở overlay kết quả',
      '1. Bấm Đóng',
      'Đóng lớp kết quả; về trạng thái trước đó',
      'EP', 'UI display'),
    group('UC-02 Tra cứu công đức › [EP] Không kết quả'),
    tc('TCU_03', 'UC-02', 'Mã không tồn tại — empty state', 'P0',
      'CD-261201-0099 (không có)',
      '1. Tra cứu bằng mã\n2. Xem kết quả',
      'Thấy empty state «Chưa tìm thấy…» + gợi ý kiểm tra lại',
      'EP', 'Negative'),
    tc('TCU_04', 'UC-02', 'Empty state — không assert số ngày bịa', 'P1',
      'Mã không có; [PENDING Q-P07]',
      '1. Quan sát câu đối soát trong empty state',
      'Có message hướng dẫn; không FAIL vì số ngày placeholder chưa chốt',
      'EP', 'Business rule'),
    group('UC-02 Tra cứu công đức › [EP] Theo SĐT / mã'),
    tc('TCU_05', 'UC-02', 'Tra theo SĐT (nếu UI hỗ trợ)', 'P1',
      'SĐT đã dùng khi công đức (mask/fixture)',
      '1. Nhập SĐT\n2. Tra cứu',
      'Trả kết quả khớp hoặc empty hợp lệ; không lỗi server',
      'EP', 'Happy path'),
    tc('TCU_06', 'UC-02', 'Tra theo mã CD đầy đủ', 'P0',
      'Mã CD từ phiếu đã tạo trong case khác cùng RUN',
      '1. Nhập đúng mã\n2. Tra cứu',
      'Tìm thấy đúng khoản tương ứng mã',
      'EP', 'Happy path'),
    group('UC-02 Tra cứu công đức › [EG] Thăm dò'),
    tc('TCU_07', 'UC-02', 'Ô tra cứu XSS / chuỗi dài', 'P1',
      '`<script>alert(1)</script>`; chuỗi 65 ký tự',
      '1. Nhập từng payload\n2. Tra cứu',
      'Không thực thi JS; hệ thống không treo; thông báo/empty hợp lệ',
      'EG', 'Security'),
  ],

  'Tin-tuc': [
    group('UC-03 Tin tức › [EP] Danh sách'),
    tc('TN_01', 'UC-03', 'Mở Tin tức — list + category + sắp xếp', 'P0',
      'Nav Tin tức',
      '1. Vào Tin tức',
      'Thấy danh sách bài; chip category; control sắp xếp',
      'EP', 'Happy path'),
    tc('TN_02', 'UC-03', 'Lọc category đại diện', 'P1',
      'Lễ hội; Bảo tồn',
      '1. Chọn Lễ hội\n2. Chọn Bảo tồn',
      'List đổi theo category; số đếm (nếu có) nhất quán UI',
      'EP', 'Filtering'),
    tc('TN_03', 'UC-03', 'Sắp xếp Mới nhất / Xem nhiều / Cũ nhất', 'P1',
      'Cùng category Tất cả',
      '1. Đổi lần lượt 3 kiểu sắp xếp',
      'Thứ tự bài thay đổi tương ứng lựa chọn',
      'EP', 'Sorting'),
    tc('TN_04', 'UC-03', 'Phân trang danh sách', 'P2',
      'List > 1 trang',
      '1. Chuyển trang / xem thêm',
      'Tải đúng trang; không trùng lỗi; meta «Hiển thị…» đúng hướng',
      'EP', 'Pagination'),
    group('UC-03 Tin tức › [ST] Chi tiết'),
    tc('TN_05', 'UC-03', 'Mở bài lễ hội — meta + chương trình', 'P0',
      'Bài «Khai mạc Lễ hội…» hoặc tương đương',
      '1. Mở chi tiết bài lễ hội',
      'Thấy tiêu đề, meta đăng, sapo; khối chương trình nếu là lễ hội',
      'ST', 'Happy path'),
    tc('TN_06', 'UC-03', 'Sao chép liên kết', 'P2',
      'Chi tiết bài',
      '1. Bấm Sao chép liên kết\n2. Dán clipboard',
      'Clipboard chứa URL bài; có phản hồi UI nếu có',
      'EP', 'Interaction'),
    tc('TN_07', 'UC-03', 'Bài trước / Bài sau', 'P2',
      'Chi tiết giữa chuỗi',
      '1. Bấm Bài trước\n2. Bấm Bài sau',
      'Điều hướng đúng bài kề; không 404',
      'EP', 'Navigation'),
    tc('TN_08', 'UC-03', 'Mobile — đọc chi tiết', 'P1',
      'Viewport mobile',
      '1. Mở chi tiết trên mobile',
      'Nội dung đọc được; không tràn ngang nghiêm trọng',
      'EP', 'Responsive'),
    group('UC-03 Tin tức › [CL] Bình luận'),
    tc('TN_09', 'UC-03', 'Gửi bình luận đủ field bắt buộc', 'P1',
      'Nội dung QA-AUTOTEST comment; email test@example.com; captcha đúng UI',
      '1. Điền đủ *\n2. Gửi bình luận',
      'Gửi thành công hoặc vào trạng thái chờ duyệt theo UI; không lỗi JS',
      'CL', 'Happy path'),
    tc('TN_10', 'UC-03', 'Thiếu field bắt buộc — lỗi', 'P1',
      'Để trống Nội dung hoặc Email hoặc captcha',
      '1. Submit thiếu từng field',
      'Không gửi; báo lỗi field còn thiếu',
      'CL', 'Negative'),
    tc('TN_11', 'UC-03', 'Email sai format — lỗi', 'P2',
      'Email=abc@@',
      '1. Nhập email sai\n2. Gửi',
      'Báo email không hợp lệ',
      'CL', 'Input validation'),
  ],

  'Tiep-nhan-CTV': [
    group('UC-04 Tiếp nhận CTV › [EP] Chọn điểm'),
    tc('TN_CTV_01', 'UC-04', 'Mở màn chọn điểm — filter + card', 'P0',
      'Role CTV; entry tiếp nhận Q-P05',
      '1. Mở Tiếp nhận công đức',
      'Thấy filter (Tất cả/Đang trực/…); danh sách card điểm',
      'EP', 'Happy path'),
    tc('TN_CTV_02', 'UC-04', 'Filter Đang có người trực', 'P1',
      'Có ≥1 điểm đang trực',
      '1. Chọn filter Đang có người trực',
      'Chỉ còn điểm đúng trạng thái (theo đếm UI)',
      'EP', 'Filtering'),
    tc('TN_CTV_03', 'UC-04', 'Chọn Chính điện — Bắt đầu tiếp nhận', 'P0',
      'Điểm Chính điện',
      '1. Chọn card Chính điện\n2. Xác nhận ĐIỂM ĐÃ CHỌN\n3. Bắt đầu tiếp nhận',
      'Vào form tạo phiếu; header hiện điểm + Đổi',
      'EP', 'Happy path'),
    tc('TN_CTV_04', 'UC-04', 'Đổi điểm sau khi vào form', 'P1',
      'Đang ở form; điểm Chính điện',
      '1. Bấm Đổi\n2. Chọn điểm khác khả dụng\n3. Quay lại form',
      'Điểm trên header đổi đúng',
      'EP', 'Interaction'),
    tc('TN_CTV_05', 'UC-04', 'Điểm Tạm đóng — PENDING hành vi', 'P1',
      'Điểm Tạm đóng; [PENDING Q-P03]',
      '1. Thử chọn / Bắt đầu trên điểm tạm đóng',
      'Ghi nhận: chặn hoặc cho phép theo UI; không bịa expected',
      'EP', 'Business rule'),
    group('UC-04 Tiếp nhận CTV › [EP][DT] Người × hình thức'),
    tc('TN_CTV_06', 'UC-04', 'Cá nhân + Tiền mặt + tiền khách/trả lại', 'P0',
      'Tạo mới QA-AUTOTEST; amount 200000; khách đưa 500000',
      '1. Cá nhân\n2. Tiền mặt\n3. Preset/nhập 200000\n4. Nhập tiền khách đưa 500000\n5. Xem tiền trả lại\n6. Tạo phiếu & in',
      'Tiền trả lại = 300000; tạo phiếu thành công',
      'DT', 'Happy path'),
    tc('TN_CTV_07', 'UC-04', 'Cá nhân + Chuyển khoản — CTA mã QR', 'P0',
      'amount 500000; tên QA-AUTOTEST',
      '1. Chọn CK\n2. Nhập tiền\n3. Tạo phiếu & mã QR',
      'CTV vào trạng thái chờ; màn khách hiện QR (UC-05)',
      'DT', 'Happy path'),
    tc('TN_CTV_08', 'UC-04', 'Tổ chức + Tiền mặt', 'P0',
      'Tên tổ chức QA-AUTOTEST Org; amount 100000',
      '1. Tổ chức\n2. Tiền mặt\n3. Tạo phiếu',
      'Field tên tổ chức; phiếu tạo thành công',
      'DT', 'Happy path'),
    tc('TN_CTV_09', 'UC-04', 'Ẩn danh + Chuyển khoản', 'P0',
      'Ẩn danh; amount 100000',
      '1. Ẩn danh\n2. CK\n3. Tạo mã QR',
      'Cho phép tạo theo UI; không lộ tên trên màn khách nếu ẩn danh',
      'DT', 'Business rule'),
    tc('TN_CTV_10', 'UC-04', 'Hiện vật — phân loại chuẩn 1 dòng', 'P0',
      'Phân loại Gạo tẻ·kg; SL=10; giá trị 500000; tình trạng Mới; [Q-P08 lệch D-08]',
      '1. Hiện vật\n2. Điền 1 dòng chuẩn\n3. Tạo phiếu',
      'Tạo phiếu OK; tổng giá trị phản ánh dòng',
      'DT', 'Happy path'),
    tc('TN_CTV_11', 'UC-04', 'Hiện vật — Khác + tên + đơn vị', 'P1',
      'Phân loại Khác; tên hiện vật QA-AUTOTEST; đơn vị chiếc; SL=1; GT 1000000',
      '1. Chọn Khác\n2. Điền tên/đơn vị/SL/GT\n3. Tạo',
      'Lưu đúng tên hiện vật Khác',
      'DT', 'Happy path'),
    tc('TN_CTV_12', 'UC-04', 'Hiện vật — thêm ≥2 dòng + tổng', 'P1',
      '2 hiện vật; tổng UI mẫu 6.000.000',
      '1. Thêm hiện vật thứ 2\n2. Điền đủ\n3. Xem tổng giá trị ước tính',
      'Tổng = tổng các dòng; tạo phiếu được',
      'DT', 'Calculation'),
    tc('TN_CTV_13', 'UC-04', 'Thiếu họ tên (không ẩn danh) — lỗi', 'P0',
      'Cá nhân; tên trống; tiền mặt 100000',
      '1. Để trống họ tên\n2. Tạo phiếu',
      'Không tạo; báo bắt buộc họ tên',
      'EP', 'Negative'),
    tc('TN_CTV_14', 'UC-04', 'Thiếu số tiền mặt/CK — lỗi', 'P0',
      'Có tên; để trống số tiền',
      '1. Chọn mặt hoặc CK\n2. Không nhập tiền\n3. Tạo',
      'Không tạo; báo lỗi số tiền',
      'EP', 'Negative'),
    group('UC-04 Tiếp nhận CTV › [ST] Voice tự điền'),
    tc('TN_CTV_15', 'UC-04', 'Nói câu mẫu — tự điền N thông tin', 'P0',
      'Mic OK; câu mẫu prototype về Nguyễn Văn An / 500k / CK / tu bổ',
      '1. Bấm Nói để tự điền\n2. Nói câu mẫu\n3. Kiểm tra field',
      'Banner «Đã tự điền N thông tin»; field khớp nội dung nói (cho phép sửa tay)',
      'ST', 'Happy path'),
    tc('TN_CTV_16', 'UC-04', 'Nói lại — ghi đè field', 'P1',
      'Đã tự điền lần 1; nói nội dung khác',
      '1. Bấm Nói lại\n2. Nói nội dung mới',
      'Field cập nhật theo lần nói mới',
      'ST', 'State transition'),
    tc('TN_CTV_17', 'UC-04', 'Lỗi mic/STT — vẫn nhập tay được', 'P1',
      'Chặn mic hoặc giả lập lỗi',
      '1. Thử voice khi không có mic\n2. Nhập tay form',
      'Có báo lỗi rõ; form thủ công vẫn tạo phiếu được',
      'EG', 'Error handling'),
    group('UC-04 Tiếp nhận CTV › [CL] Control form'),
    tc('TN_CTV_18', 'UC-04', 'Preset tiền 100k…2tr trên form CTV', 'P1',
      'Các preset prototype',
      '1. Click lần lượt preset',
      'Ô số tiền nhận đúng giá trị',
      'CL', 'Input validation'),
    tc('TN_CTV_19', 'UC-04', 'Tiền trả lại = khách đưa − số tiền', 'P0',
      'Số tiền 200000; khách đưa 500000',
      '1. Nhập hai giá trị\n2. Đọc Tiền trả lại',
      'Hiển thị 300.000 VND',
      'CL', 'Calculation'),
    tc('TN_CTV_20', 'UC-04', 'Hủy — không tạo phiếu', 'P1',
      'Form đã nhập dở',
      '1. Bấm Hủy',
      'Không phát sinh phiếu mới; thoát/reset theo UI',
      'EP', 'Negative'),
    tc('TN_CTV_21', 'UC-04', 'Xem trước phiếu', 'P2',
      'Form hợp lệ',
      '1. Bấm Xem trước',
      'Hiện preview đúng dữ liệu đã nhập',
      'EP', 'UI display'),
    group('UC-04 Tiếp nhận CTV › [EG] Double-submit'),
    tc('TN_CTV_22', 'UC-04', 'Double-submit Tạo phiếu — một mã', 'P1',
      'Form hợp lệ tiền mặt',
      '1. Double-click nhanh Tạo phiếu',
      'Chỉ một mã phiếu được tạo',
      'EG', 'Concurrency'),
    group('UC-04 Tiếp nhận CTV › [ST] Sau tạo'),
    tc('TN_CTV_23', 'UC-04', 'Tiền mặt/Hiện vật — màn thành công + In/Xem/Mới', 'P0',
      'Sau tạo tiền mặt; [In: Q-P10/D-09]',
      '1. Hoàn tất tạo tiền mặt\n2. Thử Xem phiếu / In / Tạo mới',
      'Màn thành công hiện mã phiếu; Xem/Mới chạy; In: OK hoặc BLOCKED thiếu phôi',
      'ST', 'Happy path'),
    tc('TN_CTV_24', 'UC-04', 'CK — chờ thanh toán + QR khách', 'P0',
      'Phiếu CK 500000',
      '1. Tạo CK\n2. Quan sát CTV chờ + màn khách',
      'CTV: đang chờ; khách: QR + số tiền; countdown hiện (ngưỡng Q-P09)',
      'ST', 'State transition'),
    tc('TN_CTV_25', 'UC-04', 'Xác nhận đã nhận tiền thủ công', 'P0',
      'Đang chờ CK',
      '1. Bấm Xác nhận đã nhận tiền',
      'Chuyển thành công trên CTV + khách',
      'ST', 'Happy path'),
    tc('TN_CTV_26', 'UC-04', 'Hủy phiếu khi đang chờ CK', 'P0',
      'Tạo mới QA-AUTOTEST; phiếu CK đang chờ; màn khách đang hiện QR',
      '1. Trên CTV màn chờ: bấm Hủy phiếu\n2. Xác nhận nếu có dialog\n3. Quan sát CTV + màn khách',
      'Phiếu bị hủy/không còn chờ thanh toán; màn khách về chờ (không còn QR cũ); không ghi nhận công đức thành công',
      'ST', 'Negative'),
    tc('TN_CTV_27', 'UC-04', 'Tạo lại mã QR khi đang chờ CK', 'P0',
      'Tạo mới QA-AUTOTEST; phiếu CK đang chờ; ghi nhận mã/QR cũ (ảnh hoặc nội dung CK)',
      '1. Trên CTV màn chờ: bấm Tạo lại mã QR\n2. So QR/nội dung/countdown mới với bản cũ\n3. Quan sát màn khách',
      'Sinh mã QR mới (khác bản cũ hoặc refresh countdown); màn khách cập nhật QR mới; phiếu vẫn ở trạng thái chờ; thanh toán theo QR mới vẫn khớp được',
      'ST', 'State transition'),
  ],

  'Man-hinh-khach': [
    group('UC-05 Màn khách › [ST] Chờ → QR → Thành công'),
    tc('KH_01', 'UC-05', 'Chờ khi chưa có phiếu CK', 'P0',
      'CTV chưa tạo CK',
      '1. Quan sát màn khách',
      'Màn chờ: mời phát tâm; «Đang chờ phiếu công đức»',
      'ST', 'UI display'),
    tc('KH_02', 'UC-05', 'Có phiếu CK — QR + countdown', 'P0',
      'CTV vừa tạo CK',
      '1. Xem màn khách',
      'Hiện PHIẾU + mã; QR; số tiền; countdown hiệu lực',
      'ST', 'State transition'),
    tc('KH_03', 'UC-05', 'Sau thanh toán — CÔNG ĐỨC THÀNH CÔNG', 'P0',
      'Thanh toán qua mock auto-pay hoặc xác nhận tay',
      '1. Hoàn tất tiền\n2. Xem màn khách',
      'Màn thành công: cảm ơn, số phiếu, số tiền, thông tin người',
      'ST', 'Happy path'),
    tc('KH_04', 'UC-05', 'Auto về chờ sau 15 giây', 'P1',
      'Đang màn thành công',
      '1. Đợi countdown 15s',
      'Tự về trang chờ',
      'ST', 'State transition'),
    group('UC-05 Màn khách › [EP] Nội dung QR'),
    tc('KH_05', 'UC-05', 'Nội dung CK có mã phiếu + tên', 'P0',
      'Phiếu CK có tên',
      '1. Đọc nội dung chuyển khoản trên màn',
      'Có mã phiếu/dạng CD… và tên người (trừ ẩn danh)',
      'EP', 'Output conformance'),
    tc('KH_06', 'UC-05', 'Cảnh báo không sửa số tiền', 'P1',
      'Màn QR',
      '1. Đọc hướng dẫn',
      'Có nhắc số tiền/nội dung đã điền sẵn — không chỉnh sửa',
      'EP', 'UI display'),
  ],

  'Mock-VTB': [
    group('UC-06 Mock VietinBank › [EP] Login / Client'),
    tc('MK_01', 'UC-06', 'Login vtb_sim_admin thành công', 'P0',
      'alias vtb_sim_admin',
      '1. Mở mock\n2. Đăng nhập đúng',
      'Vào Home mock',
      'EP', 'Happy path'),
    tc('MK_02', 'UC-06', 'Sai mật khẩu — không vào', 'P1',
      'Password sai',
      '1. Login sai',
      'Không vào được; có báo lỗi',
      'EP', 'Negative'),
    tc('MK_03', 'UC-06', 'Chọn đúng client môi trường UAT (nếu đa client)', 'P0',
      'Sandbox đa client',
      '1. Chọn client tương ứng UAT/tenant\n2. Thao tác Pay/Balance',
      'Giao dịch gắn đúng client; không nhầm Công Đức QC khi đang UAT',
      'EP', 'Configuration'),
    group('UC-06 Mock VietinBank › [ST] Auto-pay / Pay / Balance'),
    tc('MK_04', 'UC-06', 'Auto-pay ~3s sau QR công đức', 'P0',
      'Auto-pay bật (D-05); vừa tạo QR',
      '1. Tạo QR trên app\n2. Chờ ≥3s + buffer\n3. Xem mock + app',
      'Mock gửi thanh toán; app/CTV/khách cập nhật thành công',
      'ST', 'Happy path'),
    tc('MK_05', 'UC-06', 'Tắt auto-pay + Pay tay', 'P1',
      'Tắt auto-pay trên Settings',
      '1. Tạo QR\n2. Pay thủ công trên mock\n3. Bật lại auto-pay sau case',
      'Chỉ thanh toán khi Pay tay; app cập nhật',
      'ST', 'Alternate path'),
    tc('MK_06', 'UC-06', 'Balance CK khớp hóa đơn', 'P1',
      'STK nhận đúng; số tiền đúng; [Q-CONGDUC-14]',
      '1. Gửi biến động Balance khớp',
      'Khớp DirectTransfer; app ghi nhận',
      'ST', 'Happy path'),
    tc('MK_07', 'UC-06', 'Balance unmatched', 'P1',
      'Sai STK hoặc sai nội dung',
      '1. Gửi Balance không khớp',
      'Vào Unmatched; không ghi nhận sai phiếu',
      'ST', 'Negative'),
    tc('MK_08', 'UC-06', 'Trả Settings mock về mặc định', 'P0',
      'Sau case đổi Settings',
      '1. Bật lại auto-pay ~3s\n2. Xóa kịch bản lỗi',
      'Mock về mặc định đợt test (D-05)',
      'EP', 'Configuration'),
    group('UC-06 Mock VietinBank › [EG] Lỗi'),
    tc('MK_09', 'UC-06', 'Kịch bản notify lỗi — không ghi nhận sai', 'P2',
      'Settings lỗi chữ ký/HTTP nếu còn control',
      '1. Bật kịch bản lỗi\n2. Tạo QR\n3. Quan sát app',
      'App không đánh dấu thành công sai; có trạng thái chờ/lỗi rõ',
      'EG', 'Error handling'),
    tc('MK_10', 'UC-06', 'Settings thiếu control — Not test', 'P2',
      'Build mock thiếu UI Settings',
      '1. Kiểm tra có control kịch bản không',
      'Nếu thiếu: Not test (không Failed) — học wave1',
      'EG', 'Environment'),
  ],

  'Admin-smoke': [
    group('UC-07 Admin › [EP] Smoke'),
    tc('AD_01', 'UC-07', 'Login host_admin', 'P1',
      'alias host_admin',
      '1. Mở /Admin\n2. Login',
      'Vào được khu admin tenant',
      'EP', 'Happy path'),
    tc('AD_02', 'UC-07', 'Menu CÔNG ĐỨC mở được', 'P1',
      'Đã login',
      '1. Mở menu CÔNG ĐỨC / Merit CongDuc',
      'Dashboard/list mở được (smoke)',
      'EP', 'Smoke'),
    tc('AD_03', 'UC-07', 'Quản trị sâu theo prototype — Not test', 'P3',
      'Artifact Quản trị 0 artboard',
      '1. Đối chiếu prototype',
      'Not test chi tiết CMS Quản trị tới khi có artboard/spec',
      'EP', 'Out of scope'),
  ],
};

function rowsFromCases(cases) {
  const rows = [HEADERS];
  for (const c of cases) {
    if (c.group) {
      const g = new Array(HEADERS.length).fill('');
      g[0] = c.group;
      rows.push(g);
      continue;
    }
    rows.push([
      c.id,
      c.ref,
      c.name,
      c.pri,
      c.prereq,
      c.data,
      c.steps,
      c.expected,
      c.tech,
      c.cov,
      '',
      '',
    ]);
  }
  return rows;
}

function countCases(cases) {
  return cases.filter((c) => c.id).length;
}

function toMd() {
  let md = '# Test cases — Prototype CongDuc 2026-12-08\n\n';
  for (const [sheet, cases] of Object.entries(sheets)) {
    md += `\n## Sheet \`${sheet}\` (${countCases(cases)} TC)\n\n`;
    for (const c of cases) {
      if (c.group) {
        md += `\n### ${c.group}\n\n`;
        continue;
      }
      md += `### ${c.id} — ${c.name}\n`;
      md += `- Priority: ${c.pri} · Tech: ${c.tech} · Coverage: ${c.cov}\n`;
      md += `- Ref: ${c.ref}\n`;
      md += `- Data: ${c.data}\n`;
      md += `- Steps:\n${c.steps.split('\n').map((l) => `  ${l}`).join('\n')}\n`;
      md += `- Expected: ${c.expected}\n\n`;
    }
  }
  return md;
}

function main() {
  const wb = XLSX.readFile(XLSX_PATH);

  // Archive old functional sheets if present
  for (const name of ['Cong-duc-QR', 'Mua-ve-QR']) {
    if (wb.SheetNames.includes(name) && !wb.SheetNames.includes(`ARCHIVE_${name}`)) {
      wb.Sheets[`ARCHIVE_${name}`] = wb.Sheets[name];
      // keep old name removed after copy
      delete wb.Sheets[name];
      wb.SheetNames = wb.SheetNames.map((n) => (n === name ? `ARCHIVE_${name}` : n));
      // if map didn't catch (already transformed), ensure archived exists in names
      if (!wb.SheetNames.includes(`ARCHIVE_${name}`)) wb.SheetNames.push(`ARCHIVE_${name}`);
      // remove duplicate old name if still there
      wb.SheetNames = wb.SheetNames.filter((n, i, a) => n !== name && a.indexOf(n) === i);
    }
  }

  // Replace / add new sheets
  const order = [
    'Tổng quan',
    'Report',
    'Cong-thong-tin',
    'Tra-cuu-CD',
    'Tin-tuc',
    'Tiep-nhan-CTV',
    'Man-hinh-khach',
    'Mock-VTB',
    'Admin-smoke',
    'Case bổ sung',
    'Bug tự phát hiện',
    'Hướng dẫn',
  ];

  for (const [name, cases] of Object.entries(sheets)) {
    const aoa = rowsFromCases(cases);
    wb.Sheets[name] = XLSX.utils.aoa_to_sheet(aoa);
    if (!wb.SheetNames.includes(name)) wb.SheetNames.push(name);
  }

  // Keep ARCHIVE_* at end before helper sheets if exist
  const archives = wb.SheetNames.filter((n) => n.startsWith('ARCHIVE_'));
  const helpers = ['Case bổ sung', 'Bug tự phát hiện', 'Hướng dẫn'].filter((n) =>
    wb.SheetNames.includes(n),
  );
  const middle = order.filter((n) => wb.SheetNames.includes(n) && !n.startsWith('ARCHIVE_'));
  const rest = wb.SheetNames.filter(
    (n) => !middle.includes(n) && !archives.includes(n) && !helpers.includes(n),
  );
  wb.SheetNames = [...middle.filter((n) => n !== 'Case bổ sung' && n !== 'Bug tự phát hiện' && n !== 'Hướng dẫn'), ...archives, ...rest, ...helpers];

  // Tổng quan
  const tongQuan = [
    ['Tổng quan test CongDuc — Prototype UI 2026-12-08 (UAT + mock) · gen lại toàn bộ'],
    [],
    ['Sheet', 'Số case', 'Passed', 'Failed', 'Blocked', 'Not test', 'Lần chạy cuối', 'Môi trường'],
  ];
  for (const name of Object.keys(sheets)) {
    tongQuan.push([name, countCases(sheets[name]), '', '', '', '', '', 'UAT denkycung + mock']);
  }
  tongQuan.push([]);
  tongQuan.push(['Ghi chú', 'Sheet wave1 Cong-duc-QR / Mua-ve-QR → ARCHIVE_* ; Report giữ nguyên']);
  wb.Sheets['Tổng quan'] = XLSX.utils.aoa_to_sheet(tongQuan);

  XLSX.writeFile(wb, XLSX_PATH);
  fs.writeFileSync(OUT_MD, toMd(), 'utf8');

  const total = Object.values(sheets).reduce((s, c) => s + countCases(c), 0);
  console.log(JSON.stringify({ xlsx: XLSX_PATH, md: OUT_MD, total, perSheet: Object.fromEntries(Object.entries(sheets).map(([k, v]) => [k, countCases(v)])) }, null, 2));
}

main();

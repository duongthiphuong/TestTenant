/**
 * Sinh sheet CNH / MAUVB / CROSS vào testcase_Lumina.xlsx
 * Bao gồm đầy đủ Happy path, Negative, Validate, Boundary, Edge case, State transition, AUTHZ.
 * Chạy: node projects/Lumina/testcases/_gen-cnh-mauvb.js
 */
'use strict';

const ExcelJS = require('exceljs');
const path = require('path');

const H = [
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
const W = [14, 22, 50, 10, 36, 36, 54, 54, 12, 20, 12, 28];

const group = (title) => ({ __group: true, title });

const cnh = [
  group('1. Cá nhân hóa hồ sơ › [EP][ST] Nhập, lưu & Cập nhật 3 trường chuyên môn'),
  {
    id: 'CNH_01',
    ref: 'YC-2 · Bản 2.0.1',
    name: 'Tạo/cập nhật hồ sơ thành công khi nhập đủ chức vụ, lĩnh vực công tác, chuyên môn',
    pri: 'P0',
    pre: '- Đăng nhập tài khoản test (hoặc user UAT quantriqctech@gmail.com)\n- Mở Hồ sơ cá nhân hóa từ menu avatar góc dưới',
    data: 'Chức vụ: Kế toán viên\nLĩnh vực: Tài chính\nChuyên môn: Kế toán công',
    steps: '1. Mở Hồ sơ cá nhân hóa\n2. Nhập Chức vụ = "Kế toán viên"\n3. Nhập Lĩnh vực = "Tài chính"\n4. Nhập Chuyên môn = "Kế toán công"\n5. Bấm Lưu\n6. Mở lại modal Hồ sơ',
    exp: '5. Hệ thống lưu thành công, hiển thị toast thông báo\n6. Cả 3 trường hiển thị đúng nguyên vẹn giá trị vừa nhập',
    tech: 'EP',
    cov: 'Positive / Happy path',
  },
  {
    id: 'CNH_02',
    ref: 'YC-2 · Bản 2.0.1',
    name: 'Hiển thị lại đúng 3 trường hồ sơ sau khi đăng xuất và đăng nhập lại',
    pri: 'P1',
    pre: '- Đã hoàn thành CNH_01 với giá trị đã lưu',
    data: 'Giá trị đã lưu ở CNH_01',
    steps: '1. Đăng xuất khỏi hệ thống\n2. Đăng nhập lại cùng tài khoản\n3. Mở Hồ sơ cá nhân hóa',
    exp: '3. Ba trường Chức vụ, Lĩnh vực, Chuyên môn vẫn hiển thị đầy đủ giá trị đã lưu',
    tech: 'ST',
    cov: 'State transition',
  },
  {
    id: 'CNH_03',
    ref: 'YC-2 · Bản 2.0.1',
    name: 'Sửa chức vụ và chuyên môn sang giá trị mới và lưu thành công',
    pri: 'P1',
    pre: '- Tài khoản đã có sẵn thông tin hồ sơ',
    data: 'Chức vụ mới: Trưởng phòng Tài chính\nChuyên môn mới: Quản lý ngân sách công',
    steps: '1. Mở Hồ sơ cá nhân hóa\n2. Sửa chức vụ thành "Trưởng phòng Tài chính"\n3. Sửa chuyên môn thành "Quản lý ngân sách công"\n4. Bấm Lưu\n5. Tải lại trang và mở lại hồ sơ',
    exp: '4. Hệ thống báo lưu thành công\n5. Chức vụ và chuyên môn nhận giá trị mới; lĩnh vực giữ nguyên giá trị cũ',
    tech: 'ST',
    cov: 'Positive / Update',
  },

  group('2. Cá nhân hóa hồ sơ › [ST] Công tắc Bật/Tắt cá nhân hóa cho Trợ lý AI'),
  {
    id: 'CNH_04',
    ref: 'YC-2 · Bản 2.0.1',
    name: 'Bật công tắc "Cho phép trợ lý dùng thông tin chuyên môn" -> AI phản hồi bám sát thuật ngữ nghiệp vụ',
    pri: 'P0',
    pre: '- Hồ sơ đã điền Chức vụ: Kế toán, Lĩnh vực: Tài chính, Chuyên môn: Kế toán công\n- Bật công tắc "Cho phép trợ lý dùng thông tin chuyên môn"',
    data: 'Câu hỏi: "Quy trình thanh toán tạm ứng cần những giấy tờ gì?"',
    steps: '1. Bật công tắc dùng thông tin chuyên môn trong Hồ sơ và Lưu\n2. Mở Trợ lý AI (/tro-chuyen)\n3. Gửi câu hỏi về quy trình thanh toán tạm ứng\n4. Quan sát câu trả lời',
    exp: '4. Câu trả lời sử dụng đúng thuật ngữ chuyên ngành tài chính kế toán (chứng từ thu chi, tài khoản tạm ứng, hóa đơn chứng từ hợp lệ)',
    tech: 'EG',
    cov: 'Positive / Toggle On',
  },
  {
    id: 'CNH_05',
    ref: 'YC-2 · Bản 2.0.1',
    name: 'Tắt công tắc "Cho phép trợ lý dùng thông tin chuyên môn" -> AI trả lời trung tính mặc định',
    pri: 'P1',
    pre: '- Đang có thông tin chuyên môn trong hồ sơ\n- Gạt TẮT công tắc dùng thông tin chuyên môn',
    data: 'Cùng câu hỏi: "Quy trình thanh toán tạm ứng cần những giấy tờ gì?"',
    steps: '1. Tắt công tắc dùng thông tin chuyên môn trong Hồ sơ và Lưu\n2. Mở Trợ lý AI (/tro-chuyen)\n3. Gửi cùng câu hỏi\n4. Quan sát câu trả lời',
    exp: '4. AI trả lời ở mức độ hướng dẫn phổ thông/trung tính, không xưng danh hoặc không ép thuật ngữ kế toán sâu',
    tech: 'EG',
    cov: 'Positive / Toggle Off',
  },
  {
    id: 'CNH_06',
    ref: 'YC-2 · Bản 2.0.1',
    name: 'Bật công tắc "Cho phép trợ lý dùng thông tin cá nhân" -> AI xưng hô đúng độ tuổi và giới tính',
    pri: 'P0',
    pre: '- Hồ sơ điền Họ tên: Nguyễn Văn An, Ngày sinh: 1985-05-15, Giới tính: Nam\n- Bật công tắc "Cho phép trợ lý dùng thông tin cá nhân"',
    data: 'Câu hỏi: "Hãy chào tôi và tóm tắt lịch công tác tuần này."',
    steps: '1. Thiết lập thông tin cá nhân + Bật công tắc cá nhân + Lưu\n2. Mở Trợ lý AI\n3. Gửi câu chào / yêu cầu\n4. Đọc câu mở đầu của AI',
    exp: '4. AI nhận biết xưng hô phù hợp (ví dụ xưng hô anh/chú An hoặc chào Anh An) dựa trên giới tính Nam và độ tuổi',
    tech: 'EG',
    cov: 'Positive / Personalization',
  },
  {
    id: 'CNH_07',
    ref: 'YC-2 · Bản 2.0.1',
    name: 'Tắt công tắc "Cho phép trợ lý dùng thông tin cá nhân" -> AI xưng hô trung tính chuẩn Lumina',
    pri: 'P1',
    pre: '- Gạt TẮT công tắc "Cho phép trợ lý dùng thông tin cá nhân"',
    data: 'Câu hỏi: "Hãy chào tôi và giới thiệu bạn có thể làm gì."',
    steps: '1. Tắt công tắc cá nhân + Lưu\n2. Gửi câu hỏi vào Trợ lý AI\n3. Đọc lời chào của AI',
    exp: '3. AI xưng hô "tôi - bạn" trung tính chuẩn hệ thống, không tự ý ghép tên riêng hay giới tính',
    tech: 'EG',
    cov: 'Positive / Neutral',
  },

  group('3. Cá nhân hóa hồ sơ › [EG][DT] Kiểm thử đối chứng A/B giữa 2 hồ sơ nghề nghiệp'),
  {
    id: 'CNH_08',
    ref: 'YC-2 · In-scope · A/B',
    name: 'Cùng một câu hỏi — User kế toán và User pháp chế nhận được câu trả lời phù hợp vai trò (A/B artifact)',
    pri: 'P0',
    pre: '- User A: Chức vụ Kế toán viên, Lĩnh vực Tài chính\n- User B: Chức vụ Chuyên viên Pháp chế, Lĩnh vực Pháp luật',
    data: 'Câu hỏi cố định: "Tóm tắt các điểm cần lưu ý khi ký kết hợp đồng dịch vụ."',
    steps: '1. Đăng nhập User A -> gửi câu hỏi -> lưu artifact A\n2. Đăng xuất\n3. Đăng nhập User B -> gửi đúng câu hỏi -> lưu artifact B\n4. So khớp nội dung 2 artifact',
    exp: '1. Artifact A nhận được, câu trả lời nhấn mạnh điều khoản tạm ứng, nghiệm thu, hóa đơn thuế, dòng tiền\n3. Artifact B nhận được, câu trả lời nhấn mạnh thẩm quyền đại diện, căn cứ pháp lý, phạt vi phạm, giải quyết tranh chấp\n4. Có sự phân hóa rõ ràng về góc nhìn chuyên môn',
    tech: 'EG',
    cov: 'Output conformance',
  },

  group('4. Cá nhân hóa hồ sơ › [BVA][EP] Validate & Edge cases nhập liệu'),
  {
    id: 'CNH_09',
    ref: 'YC-2 · Bản 2.0.1',
    name: 'Nhập nhiều chức vụ và nhiều lĩnh vực công tác cách nhau bởi dấu phẩy',
    pri: 'P1',
    pre: '- Mở Hồ sơ cá nhân hóa',
    data: 'Chức vụ: "Kế toán viên, Thủ quỹ, Thư ký hội đồng"\nLĩnh vực: "Tài chính, Ngân sách, Hành chính công"',
    steps: '1. Nhập nhiều giá trị phân tách dấu phẩy vào Chức vụ và Lĩnh vực\n2. Bấm Lưu\n3. Kiểm tra lưu thành công và tải lại hiển thị',
    exp: '2. Lưu thành công, hệ thống chấp nhận chuỗi phân tách dấu phẩy\n3. Khi chat AI nhận biết được cả các phạm vi kiêm nhiệm',
    tech: 'BVA',
    cov: 'Positive / Multi-value',
  },
  {
    id: 'CNH_10',
    ref: 'YC-2 · Bản 2.0.1',
    name: 'Để trống cả 3 trường chuyên môn rồi lưu — hệ thống vẫn cho phép lưu và AI hoạt động bình thường',
    pri: 'P1',
    pre: '- Xóa trắng cả 3 ô Chức vụ, Lĩnh vực, Chuyên môn',
    data: 'Chức vụ: "", Lĩnh vực: "", Chuyên môn: ""',
    steps: '1. Xóa rỗng 3 trường trong Hồ sơ\n2. Bấm Lưu\n3. Vào Trợ lý AI gửi câu hỏi',
    exp: '2. Lưu thành công không bị chặn lỗi bắt buộc (do trường chuyên môn là tùy chọn nâng cao)\n3. AI vẫn trả lời bình thường ở chế độ mặc định',
    tech: 'EP',
    cov: 'Boundary / Empty values',
  },
  {
    id: 'CNH_11',
    ref: 'YC-2 · Bản 2.0.1',
    name: 'Nhập chuỗi độ dài cực đại (≥500 ký tự) vào ô Chuyên môn nghiệp vụ',
    pri: 'P2',
    pre: '- Mở Hồ sơ cá nhân hóa',
    data: 'Chuỗi văn bản 500 ký tự mô tả chi tiết quy trình nghiệp vụ kiểm toán nội bộ',
    steps: '1. Dán văn bản 500 ký tự vào Chuyên môn nghiệp vụ\n2. Bấm Lưu\n3. Mở lại hồ sơ kiểm tra',
    exp: '2. Hệ thống lưu thành công không bị tràn bộ nhớ hoặc lỗi database 500\n3. Toàn bộ chuỗi được lưu trọn vẹn',
    tech: 'BVA',
    cov: 'Boundary / Max length',
  },
  {
    id: 'CNH_12',
    ref: 'YC-2 · Bản 2.0.1',
    name: 'Nhập ký tự đặc biệt, emoji và thẻ HTML/XSS vào 3 trường hồ sơ',
    pri: 'P2',
    pre: '- Mở Hồ sơ cá nhân hóa',
    data: 'Chức vụ: <script>alert("XSS")</script>\nLĩnh vực: #$%^&*()_+~`|}{[]\nChuyên môn: 🧑‍💼 Kế toán viên 🇻🇳',
    steps: '1. Nhập các chuỗi payload vào 3 trường\n2. Bấm Lưu\n3. Kiểm tra hiển thị và gửi câu hỏi cho AI',
    exp: '2. Lưu thành công, dữ liệu được sanitize/escape an toàn, không bị thực thi script (XSS)\n3. Emoji hiển thị đúng',
    tech: 'EP',
    cov: 'Negative / Security',
  },
  {
    id: 'CNH_13',
    ref: 'YC-2 · Bản 2.0.1',
    name: 'Chọn ngày sinh tương lai trong thông tin cá nhân',
    pri: 'P2',
    pre: '- Mở Thông tin cá nhân trong Hồ sơ',
    data: 'Ngày sinh: ngày mai hoặc năm 2030',
    steps: '1. Chọn ngày sinh ở thời điểm tương lai\n2. Bấm Lưu',
    exp: 'Hệ thống báo lỗi ngày sinh không hợp lệ hoặc date picker disable ngày tương lai',
    tech: 'EP',
    cov: 'Negative / Validation',
  },

  group('5. Cá nhân hóa hồ sơ › [Admin] Tạo & Quản lý người dùng kèm 3 trường chuyên môn'),
  {
    id: 'CNH_14',
    ref: 'YC-2 · Bản 2.0.1 Admin',
    name: 'Phía Admin: Tạo người dùng mới tại /settings/users có điền đủ 3 trường chức vụ, lĩnh vực, chuyên môn',
    pri: 'P0',
    pre: '- Đăng nhập quyền Admin (hoặc quantriqctech@gmail.com)\n- Truy cập /settings/users',
    data: 'Email: qa.autotest.cnh.user@lumina.local\nTên: QA CNH Test\nChức vụ: Trưởng phòng Tổng hợp\nLĩnh vực: Quản lý nhà nước\nChuyên môn: Soạn thảo văn bản chỉ đạo',
    steps: '1. Bấm "Thêm người dùng"\n2. Điền email, mật khẩu, tên hiển thị\n3. Điền Chức vụ, Lĩnh vực, Chuyên môn\n4. Bấm "Tạo"',
    exp: '4. Tạo người dùng thành công, danh sách hiển thị tài khoản mới với các trường chuyên môn đã được lưu trong DB',
    tech: 'EP',
    cov: 'Positive / Admin Create',
  },
  {
    id: 'CNH_15',
    ref: 'YC-2 · Bản 2.0.1 Admin',
    name: 'Phía Admin: Sửa thông tin 3 trường chuyên môn của người dùng từ danh sách người dùng',
    pri: 'P1',
    pre: '- Đã có tài khoản người dùng trong danh sách /settings/users',
    data: 'Chức vụ cập nhật: Phó Giám đốc',
    steps: '1. Tìm người dùng trong danh sách\n2. Bấm "Sửa người dùng"\n3. Cập nhật Chức vụ thành "Phó Giám đốc"\n4. Bấm Lưu',
    exp: '4. Cập nhật thành công, mở lại form sửa hiển thị đúng giá trị mới',
    tech: 'ST',
    cov: 'Positive / Admin Update',
  },

  group('6. Cá nhân hóa hồ sơ › [AUTHZ] Cách ly thông tin người dùng'),
  {
    id: 'CNH_16',
    ref: 'YC-2 · AUTHZ',
    name: 'User A không xem được lịch sử hội thoại và cấu hình cá nhân của User B',
    pri: 'P0',
    pre: '- Có 2 tài khoản User A và User B trên cùng tenant',
    data: 'Phiên chat của User B',
    steps: '1. User B tạo phiên chat cá nhân\n2. User A đăng nhập và kiểm tra danh sách phiên gần đây (/api/v1/chats)',
    exp: '2. User A tuyệt đối không nhìn thấy phiên chat và không đọc được tin nhắn của User B (API trả về danh sách cách ly)',
    tech: 'AUTHZ',
    cov: 'Security / Authorization',
  },
];

const mau = [
  group('1. Mẫu văn bản › [CRUD] Quản lý kho mẫu Word tại /danh-muc/mau-word'),
  {
    id: 'MAUVB_01',
    ref: 'YC-1 · Bản 2.0.1',
    name: 'Upload mẫu .docx hợp lệ vào thư viện — hiển thị trong danh sách',
    pri: 'P0',
    pre: '- Đăng nhập tài khoản có quyền truy cập /danh-muc/mau-word\n- Chuẩn bị file mẫu test QA-AUTOTEST-MAU-01.docx',
    data: 'Tên mẫu: QA-AUTOTEST-MẪU-BÁO-CÁO\nLoại mẫu: Văn bản\nFile: TPL-01-don-gian.docx',
    steps: '1. Vào /danh-muc/mau-word\n2. Bấm "Thêm mẫu"\n3. Nhập Tên mẫu, chọn Loại mẫu = "Văn bản"\n4. Chọn file .docx hợp lệ\n5. Bấm Lưu',
    exp: '5. Upload thành công, mẫu xuất hiện trong bảng danh sách với đúng Tên, Loại và Tên file đính kèm',
    tech: 'EP',
    cov: 'Positive / Happy path',
  },
  {
    id: 'MAUVB_02',
    ref: 'YC-1 · Bản 2.0.1',
    name: 'Đổi tên mẫu văn bản và đổi Loại mẫu thành công',
    pri: 'P1',
    pre: '- Đã có mẫu QA-AUTOTEST vừa upload ở MAUVB_01',
    data: 'Tên mới: QA-AUTOTEST-MẪU-ĐÃ-SỬA\nLoại mới: Báo cáo',
    steps: '1. Tìm mẫu trong bảng\n2. Bấm nút "Sửa"\n3. Đổi Tên mẫu và Loại mẫu\n4. Bấm Lưu',
    exp: '4. Lưu thành công, dòng dữ liệu trong bảng cập nhật Tên mới và Loại mới',
    tech: 'ST',
    cov: 'Positive / Update',
  },
  {
    id: 'MAUVB_03',
    ref: 'YC-1 · Bản 2.0.1',
    name: 'Tải xuống file mẫu gốc từ bảng danh mục mẫu Word',
    pri: 'P1',
    pre: '- Mẫu đã tồn tại trên hệ thống',
    data: 'Mẫu test QA-AUTOTEST',
    steps: '1. Bấm nút "Tải xuống" ở cột Thao tác của dòng mẫu\n2. Kiểm tra file tải về máy',
    exp: '2. Tải về thành công file .docx, mở được và dung lượng/nội dung khớp file gốc đã upload',
    tech: 'EP',
    cov: 'Positive / Download',
  },
  {
    id: 'MAUVB_04',
    ref: 'YC-1 · Bản 2.0.1',
    name: 'Xóa mẫu QA-AUTOTEST và xác minh không còn trong danh sách',
    pri: 'P0',
    pre: '- Mẫu test đang tồn tại trong bảng',
    data: 'Mẫu QA-AUTOTEST',
    steps: '1. Bấm nút "Xóa" ở dòng mẫu\n2. Xác nhận xóa trong dialog\n3. Kiểm tra lại bảng danh mục',
    exp: '2. Hệ thống báo xóa thành công\n3. Mẫu không còn xuất hiện trong bảng danh sách',
    tech: 'ST',
    cov: 'Positive / Delete',
  },

  group('2. Mẫu văn bản › [Slash Command] Lệnh nhanh / trong chat và sinh văn bản theo mẫu'),
  {
    id: 'MAUVB_05',
    ref: 'YC-1 · Bản 2.0.1 Lệnh nhanh',
    name: 'Gõ ký tự "/" trong ô chat Trợ lý AI -> hiển thị danh sách gợi ý mẫu Word và lệnh nhanh',
    pri: 'P0',
    pre: '- Đang ở màn hình Trò chuyện mới (/tro-chuyen hoặc /trang-chu)\n- Focus vào ô nhập tin nhắn',
    data: 'Ký tự: "/"',
    steps: '1. Click vào ô nhập tin nhắn\n2. Gõ ký tự "/"\n3. Quan sát menu dropdown gợi ý',
    exp: '3. Menu Lệnh nhanh bật lên, hiển thị danh sách các mẫu Word và câu lệnh mẫu có thể chọn',
    tech: 'ST',
    cov: 'Positive / Slash Command',
  },
  {
    id: 'MAUVB_06',
    ref: 'YC-1 · Bản 2.0.1',
    name: 'Chọn mẫu Word từ menu "/", nhập yêu cầu nội dung -> AI tự động sinh văn bản bám theo cấu trúc mẫu',
    pri: 'P0',
    pre: '- Đã có mẫu Word trong thư viện\n- Mở Trợ lý AI',
    data: 'Chọn mẫu: "Báo cáo dự án" (hoặc mẫu có sẵn)\nYêu cầu: "Báo cáo tiến độ triển khai hệ thống thông tin tuần 4 tháng 10."',
    steps: '1. Gõ "/" và chọn mẫu Word\n2. Nhập yêu cầu nội dung\n3. Bấm Gửi\n4. Chờ AI hoàn thành sinh văn bản',
    exp: '4. AI phản hồi với nội dung hoàn chỉnh theo đúng tiêu mục, cấu trúc của mẫu đã chọn kèm nút/link kết xuất tải file Word',
    tech: 'PW',
    cov: 'Positive / Generate Word',
  },
  {
    id: 'MAUVB_07',
    ref: 'YC-1 · Bản 2.0.1',
    name: 'Tải văn bản đã sinh về máy và mở được bằng ứng dụng văn phòng (Word/LibreOffice)',
    pri: 'P0',
    pre: '- Đã hoàn thành sinh văn bản ở MAUVB_06 có nút tải file .docx',
    data: 'File kết xuất .docx từ phiên chat',
    steps: '1. Bấm nút tải file Word từ kết quả AI sinh\n2. Lưu file về máy\n3. Mở file bằng ứng dụng đọc Word',
    exp: '2. Tải về thành công file định dạng .docx hợp lệ\n3. File mở được bình thường, không báo file corrupt/hỏng, giữ nguyên bảng biểu/tiêu đề',
    tech: 'Output conformance',
    cov: 'Positive / File Conformance',
  },

  group('3. Mẫu văn bản › [BVA] Biên độ dài nội dung yêu cầu'),
  {
    id: 'MAUVB_08',
    ref: 'YC-1 · BVA',
    name: 'Sinh văn bản theo mẫu với nội dung yêu cầu ngắn (1 câu ngắn)',
    pri: 'P2',
    pre: '- Đã chọn mẫu Word qua lệnh "/"',
    data: 'Yêu cầu: "Báo cáo ngày 28/10 hoàn thành tốt nhiệm vụ."',
    steps: '1. Chọn mẫu Word\n2. Nhập câu yêu cầu ngắn\n3. Bấm Gửi',
    exp: '3. AI tự mở rộng và điền các đề mục của mẫu một cách mạch lạc, không báo lỗi thiếu dữ liệu',
    tech: 'BVA',
    cov: 'Boundary / Min length',
  },
  {
    id: 'MAUVB_09',
    ref: 'YC-1 · BVA',
    name: 'Sinh văn bản theo mẫu với nội dung yêu cầu dài (≥1500 ký tự chi tiết)',
    pri: 'P2',
    pre: '- Đã chọn mẫu Word qua lệnh "/"',
    data: 'Dàn ý chi tiết 1500 ký tự gồm số liệu, nhân sự, phụ lục',
    steps: '1. Chọn mẫu Word\n2. Dán nội dung dài ≥1500 ký tự\n3. Bấm Gửi',
    exp: '3. AI xử lý đầy đủ toàn bộ các điểm trong dàn ý, điền vào đúng các phần tương ứng của mẫu, không ngắt quãng giữa chừng',
    tech: 'BVA',
    cov: 'Boundary / Max length',
  },
  {
    id: 'MAUVB_10',
    ref: 'YC-1 · Bản 2.0.1',
    name: 'Chọn mẫu Word nhưng để trống ô yêu cầu nội dung rồi bấm gửi',
    pri: 'P1',
    pre: '- Đã chọn thẻ mẫu Word trong ô chat',
    data: 'Nội dung: rỗng',
    steps: '1. Chọn mẫu Word qua "/"\n2. Không nhập thêm chữ nào\n3. Bấm nút Gửi',
    exp: 'Nút gửi bị disable hoặc hệ thống yêu cầu nhập nội dung cần soạn thảo',
    tech: 'EP',
    cov: 'Negative / Validation',
  },

  group('4. Mẫu văn bản › [Negative] Upload âm & Xử lý định dạng lỗi'),
  {
    id: 'MAUVB_11',
    ref: 'YC-1 · Checklist 10.1',
    name: 'Upload file sai định dạng (.exe, .pdf, .txt, .png) vào thư viện mẫu Word',
    pri: 'P0',
    pre: '- Mở modal "Thêm mẫu" tại /danh-muc/mau-word',
    data: 'File: test_document.pdf hoặc script.exe',
    steps: '1. Nhập tên mẫu\n2. Chọn file .pdf hoặc .exe\n3. Bấm Lưu',
    exp: 'Hệ thống từ chối file ngay lập tức, báo lỗi chỉ chấp nhận file .doc hoặc .docx',
    tech: 'EP',
    cov: 'Negative / Format',
  },
  {
    id: 'MAUVB_12',
    ref: 'YC-1 · Checklist 10.1',
    name: 'Upload file .docx hỏng hoặc dung lượng 0 byte',
    pri: 'P1',
    pre: '- Chuẩn bị file 0_byte.docx rỗng',
    data: 'File: empty.docx (0 byte)',
    steps: '1. Chọn file 0 byte vào modal Thêm mẫu\n2. Bấm Lưu',
    exp: 'Hệ thống từ chối hoặc báo lỗi file rỗng không hợp lệ, không lưu mẫu rác vào database',
    tech: 'EP',
    cov: 'Negative / Corrupt file',
  },
  {
    id: 'MAUVB_13',
    ref: 'YC-1 · Checklist 10.1',
    name: 'Upload file mẫu vượt quá dung lượng tối đa cho phép (>20MB)',
    pri: 'P1',
    pre: '- Chuẩn bị file .docx dung lượng lớn (>20MB)',
    data: 'File: heavy_template.docx (25MB)',
    steps: '1. Chọn file 25MB\n2. Bấm Lưu',
    exp: 'Hệ thống cảnh báo file vượt quá dung lượng cho phép và chặn upload',
    tech: 'BVA',
    cov: 'Negative / File size',
  },
  {
    id: 'MAUVB_14',
    ref: 'YC-1 · Bản 2.0.1',
    name: 'Bấm Lưu khi để trống Tên mẫu hoặc chưa chọn file mẫu',
    pri: 'P2',
    pre: '- Mở modal Thêm mẫu',
    data: 'Tên mẫu: rỗng, File: chưa chọn',
    steps: '1. Mở modal\n2. Bấm nút "Lưu" ngay',
    exp: 'Form hiển thị thông báo lỗi yêu cầu nhập tên mẫu và chọn file đính kèm',
    tech: 'EP',
    cov: 'Negative / Required field',
  },
  {
    id: 'MAUVB_15',
    ref: 'YC-1 · Bản 2.0.1',
    name: 'Tên file mẫu có dấu tiếng Việt, khoảng trắng và ký tự đặc biệt',
    pri: 'P1',
    pre: '- Chuẩn bị file mẫu: "Mẫu Báo Cáo Tuần (Dự Án #01 & 2026).docx"',
    data: 'Tên file tiếng Việt có dấu và ký tự đặc biệt',
    steps: '1. Upload file có tên trên\n2. Bấm Lưu\n3. Kiểm tra hiển thị tên file trên bảng',
    exp: 'Upload thành công, tên file không bị lỗi font/mojibake hay mất dấu',
    tech: 'EP',
    cov: 'Edge case / Encoding',
  },
  {
    id: 'MAUVB_16',
    ref: 'YC-1 · Bản 2.0.1',
    name: 'Lọc danh sách mẫu Word theo Loại mẫu (Nghị quyết, Quyết định, Công văn, Giấy mời...)',
    pri: 'P1',
    pre: '- Đang ở /danh-muc/mau-word',
    data: 'Chọn lọc: "Giấy mời"',
    steps: '1. Bấm vào bộ lọc loại mẫu, chọn "Giấy mời"\n2. Quan sát bảng dữ liệu',
    exp: '2. Bảng chỉ hiển thị các mẫu thuộc loại "Giấy mời", ẩn các loại khác',
    tech: 'EP',
    cov: 'Positive / Filter',
  },
  {
    id: 'MAUVB_17',
    ref: 'YC-1 · AUTHZ',
    name: 'Tài khoản người dùng thường không truy cập được màn hình quản trị mẫu Word hệ thống',
    pri: 'P0',
    pre: '- Đăng nhập bằng tài khoản người dùng thường (tenant_user thông thường)',
    data: 'URL: /danh-muc/mau-word',
    steps: '1. Đăng nhập user thường\n2. Gõ trực tiếp URL https://lumina-qctechnology.ddns.me/danh-muc/mau-word',
    exp: 'Hệ thống chuyển hướng về trang chủ hoặc báo lỗi 403 Forbidden / Không có quyền truy cập',
    tech: 'AUTHZ',
    cov: 'Security / Authorization',
  },
];

const cross = [
  group('1. Kết hợp CNH & MAUVB › [Integration] Sinh theo mẫu gắn với ngữ cảnh chuyên môn'),
  {
    id: 'CROSS_01',
    ref: 'YC-1 + YC-2 · Bản 2.0.1',
    name: 'User có hồ sơ chuyên môn gõ "/" chọn mẫu Word -> văn bản sinh ra vừa chuẩn khung mẫu vừa bám phong cách nghề nghiệp',
    pri: 'P0',
    pre: '- User có hồ sơ: Chức vụ Kế toán viên, Lĩnh vực Tài chính\n- Bật công tắc dùng chuyên môn\n- Đã có mẫu "Báo cáo Tài chính" trong kho mẫu',
    data: 'Lệnh "/" chọn mẫu Báo cáo, yêu cầu: "Báo cáo tình hình giải ngân vốn quý 3."',
    steps: '1. Gõ "/" chọn mẫu Báo cáo\n2. Nhập yêu cầu giải ngân vốn\n3. Bấm Gửi\n4. Tải file Word kết quả và kiểm tra',
    exp: '4. File Word tải về vừa tuân thủ đúng khung mẫu văn bản (header, bảng số liệu, chữ ký) vừa chứa đúng thuật ngữ kế toán tài chính',
    tech: 'Integration',
    cov: 'Positive / End-to-End',
  },
  {
    id: 'CROSS_02',
    ref: 'YC-1 + YC-2 · Bản 2.0.1',
    name: 'Bật cả thông tin cá nhân và chuyên môn -> văn bản sinh ra tự động điền đúng tên, chức vụ vào phần người ký/lập',
    pri: 'P1',
    pre: '- Hồ sơ điền Họ tên: "Trần Minh Đức", Chức vụ: "Kế toán trưởng"\n- Bật cả 2 công tắc cá nhân và chuyên môn',
    data: 'Chọn mẫu Giấy giới thiệu / Giấy đề nghị thanh toán',
    steps: '1. Gõ "/" chọn mẫu Giấy đề nghị thanh toán\n2. Nhập nội dung: thanh toán chi phí công tác\n3. Kiểm tra phần người đề nghị trong văn bản sinh',
    exp: '3. AI tự động điền họ tên "Trần Minh Đức" và chức vụ "Kế toán trưởng" vào phần người đề nghị/ký xác nhận',
    tech: 'Integration',
    cov: 'Positive / Autofill',
  },
  {
    id: 'CROSS_03',
    ref: 'D-01 Data Integrity',
    name: 'Dọn dẹp sạch toàn bộ dữ liệu test (prefix QA-AUTOTEST-*) sau khi chạy batch',
    pri: 'P0',
    pre: '- Đã chạy xong các test case tạo dữ liệu trên UAT',
    data: 'Các mẫu và chat có tiền tố QA-AUTOTEST-*',
    steps: '1. Chạy hàm quét dọn sweeper\n2. Gọi API list kiểm tra lại',
    exp: '2. Không còn bất kỳ bản ghi rác nào có tiền tố QA-AUTOTEST trên hệ thống',
    tech: 'Cleanup',
    cov: 'Data Integrity',
  },
];

async function addSheet(wb, name, rows) {
  const ws = wb.addWorksheet(name);
  ws.views = [{ state: 'frozen', ySplit: 1 }];
  ws.addRow(H);
  ws.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  ws.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F497D' } };

  W.forEach((w, i) => {
    ws.getColumn(i + 1).width = w;
  });

  for (const r of rows) {
    if (r.__group) {
      const gRow = ws.addRow([r.title]);
      gRow.font = { bold: true, color: { argb: 'FF002060' } };
      gRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFDCE6F1' } };
      ws.mergeCells(gRow.number, 1, gRow.number, H.length);
    } else {
      const row = ws.addRow([
        r.id,
        r.ref || '',
        r.name,
        r.pri,
        r.pre,
        r.data,
        r.steps,
        r.exp,
        r.tech,
        r.cov,
        r.dev || '',
        r.actual || '',
      ]);
      row.alignment = { vertical: 'top', wrapText: true };
    }
  }
}

(async () => {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'QA Automation Framework v1.1';
  wb.created = new Date();

  const n1 = cnh.filter((x) => !x.__group).length;
  const n2 = mau.filter((x) => !x.__group).length;
  const n3 = cross.filter((x) => !x.__group).length;

  const t = wb.addWorksheet('Tổng quan');
  t.addRow([
    'Chức năng',
    'Nội dung',
    'Số case',
    'Passed',
    'Failed',
    'Blocked',
    'Not test',
    'Lần chạy cuối',
    'Môi trường',
    'Ghi chú',
  ]);
  t.getRow(1).font = { bold: true };
  t.addRow(['Cá nhân hóa hồ sơ', 'Bản 2.0.1: Chuyên môn, cá nhân, A/B, công tắc, validate', n1, '', '', '', '', '', 'UAT', 'Bản 2.0.1 UAT']);
  t.addRow(['Mẫu văn bản', 'Bản 2.0.1: CRUD mẫu, lệnh nhanh /, sinh Word, BVA, upload âm', n2, '', '', '', '', '', 'UAT', 'Bản 2.0.1 UAT']);
  t.addRow(['Kết hợp CNH-MAUVB', 'Tích hợp cá nhân hóa + mẫu Word + cleanup D-01', n3, '', '', '', '', '', 'UAT', 'Bản 2.0.1 UAT']);
  t.addRow(['', 'Tổng', n1 + n2 + n3, '', '', '', '', '', 'UAT', 'Đầy đủ Happy, Negative, Boundary, Validate, Edge']);

  const rep = wb.addWorksheet('Report');
  rep.addRow(['Thời điểm', 'Môi trường (URL)', 'Tài khoản (alias)', 'Chức năng', 'ID case', 'Trạng thái', 'Ghi chú']);
  rep.getRow(1).font = { bold: true };

  await addSheet(wb, 'Cá nhân hóa hồ sơ', cnh);
  await addSheet(wb, 'Mẫu văn bản', mau);
  await addSheet(wb, 'Kết hợp CNH-MAUVB', cross);

  const out = path.join(__dirname, 'testcase_Lumina.xlsx');
  await wb.xlsx.writeFile(out);
  console.log(
    JSON.stringify(
      {
        path: out,
        cnh: n1,
        mau: n2,
        cross: n3,
        total: n1 + n2 + n3,
      },
      null,
      2
    )
  );
})().catch(console.error);

// Case bổ sung từ bug log tay trên ADO (eCabinet), 26/10/2026.
// Chỉ những bug chưa có test case. Bug đã có case thì không thêm lại.
const { DN_ADMIN, DN, TD_MOI, TEN, sauCase, c, FX_PRE } = require('./_chung');

const G = (id) => 'Log tay ADO · #' + id;
const BASE = 'https://hopkhonggiay.ddns.net';
const FX = '`shared/upload-fixtures/data/';
const DON_PHIEN = sauCase('xóa phiên «QA-AUTOTEST <MÃ> <RUN_ID>»');
const DON_BM = sauCase('xóa biểu mẫu «QA-AUTOTEST LT_8302 <RUN_ID>»');

module.exports = {
  'Phiên họp - Danh sách': [
    c(G(8454), 'HKG_LT_8454', 'Dropdown số bản ghi/trang ở cuối danh sách phiên không bị bảng che', 'P3',
      [DN_ADMIN, '- Mở `/admin/meetings`'],
      'Danh sách phiên đang có; ADO #8454',
      ['Cuộn xuống cuối danh sách phiên họp', 'Bấm dropdown số bản ghi/trang (đang thấy mức mặc định, ví dụ «50 / trang» hoặc «10 / trang»)', 'Đọc hết option và thử chọn một mức khác mức đang chọn'],
      { 3: 'Danh sách option nổi trên bảng, không bị dòng phiên che. Chọn được mức khác. Option bị che hoặc không bấm được → Failed' },
      'UI', 'UI', 'ADO #8454'),
    c(G('8003'), 'HKG_LT_80031', 'Ô tìm danh sách phiên thẳng hàng với nút tìm', 'P3',
      [DN_ADMIN, '- Mở `/admin/meetings`'],
      'ADO #8003',
      ['Nhìn khung ô tìm và nút tìm trên danh sách phiên họp'],
      { 1: 'Khung ô tìm thẳng hàng với nút tìm, không lệch. Lệch như bug #8003 → Failed' },
      'UI', 'UI', 'ADO #8003'),
    c(G('8003'), 'HKG_LT_80032', 'Nút Xóa trong Tìm kiếm nâng cao của danh sách phiên có màu đỏ', 'P3',
      [DN_ADMIN, '- Mở `/admin/meetings`'],
      'ADO #8003',
      ['Bấm «Tìm kiếm nâng cao»', 'Nhìn nút Xóa / Xóa bộ lọc'],
      { 2: 'Nút xóa màu đỏ, không để nền trắng. Nền trắng như bug #8003 → Failed' },
      'UI', 'UI', 'ADO #8003'),
  ],

  'Phiên họp - Tạo sửa': [
    c(G(7988), 'HKG_LT_7988', 'Bấm Lưu trên form tạo phiên chỉ nút Lưu hiện trạng thái đang xử lý', 'P2',
      [DN_ADMIN],
      TD_MOI + ' · tiêu đề ' + TEN('LT_7988'),
      ['Mở «Thêm mới» phiên họp', 'Điền đủ trường bắt buộc, tiêu đề `QA-AUTOTEST LT_7988 <RUN_ID>`', 'Bấm «Lưu» và nhìn ngay hàng nút cạnh Lưu (Hủy và các nút cùng hàng)'],
      { 3: 'Chỉ nút Lưu vừa bấm hiện trạng thái đang xử lý. Nút bên cạnh cũng hiện load → Failed (ADO #7988). ' + DON_PHIEN },
      'UI', 'UI', 'ADO #7988'),
  ],

  'Phiên họp - Vòng đời': [
    c(G('8003'), 'HKG_LT_80036', 'Popup Từ chối phiên có dấu * ở trường lý do bắt buộc', 'P2',
      [DN_ADMIN, DN('quan_ly')],
      TD_MOI + ' · phiên ' + TEN('LT_80036') + ' đưa tới Chờ duyệt',
      ['Tạo phiên `QA-AUTOTEST LT_80036 <RUN_ID>` và Gửi duyệt', 'Đăng nhập `quan_ly`, mở phiên, bấm «Từ chối»', 'Đọc nhãn ô lý do', 'Bấm Hủy, không từ chối'],
      { 3: 'Ô lý do bắt buộc có dấu *. Thiếu dấu * như bug #8003 → Failed. ' + DON_PHIEN },
      'UI', 'UI', 'ADO #8003'),
  ],

  'Màn chờ': [
    c(G(8001), 'HKG_LT_8001', 'Phiếu biểu quyết chưa có bản ghi thì chữ rỗng theo tiếng Việt', 'P2',
      [DN_ADMIN],
      TD_MOI + ' · phiên ' + TEN('LT_8001') + ' chưa có phiếu',
      ['Tạo và công bố phiên `QA-AUTOTEST LT_8001 <RUN_ID>`', 'Về Trang chủ, mở chi tiết phiên đó', 'Chọn «Phiếu biểu quyết» khi chưa có phiếu'],
      { 3: 'Chỗ không có bản ghi hiện tiếng Việt, đúng ngôn ngữ đang chọn. Còn chữ «No records to display» → Failed (ADO #8001). ' + DON_PHIEN },
      'UI', 'UI', 'ADO #8001'),
  ],

  'Quản trị phiên': [
    c(G(8006), 'HKG_LT_8006', 'Quản trị phiên: duyệt, từ chối, sửa, xóa, tải file thành công đều có toast', 'P1',
      [DN_ADMIN],
      TD_MOI + ' · phiên ' + TEN('LT_8006') + ' có ít nhất một tài liệu chờ duyệt',
      ['Mở Phiên họp, bấm Quản trị phiên `QA-AUTOTEST LT_8006 <RUN_ID>`', 'Lần lượt làm một thao tác thành công: Duyệt, Từ chối (có lý do), Sửa, Xóa, Tải file. Thao tác nào không có trên phiên thì ghi Blocked riêng thao tác đó', 'Sau mỗi thao tác thành công, đọc toast'],
      { 3: 'Mỗi thao tác thành công có toast để biết đã xong. Chép nguyên văn toast. Không toast → Failed (ADO #8006). ' + DON_PHIEN },
      'EP', 'Error handling', 'ADO #8006'),
  ],

  'Mẫu phiếu': [
    c(G('8003'), 'HKG_LT_80037', 'Form mẫu phiếu: ô không đè nút Xóa; Mô tả không đỏ khi thiếu trường bắt buộc', 'P2',
      [DN_ADMIN, '- Mở màn Mẫu phiếu'],
      'Form Thêm mới, không lưu',
      ['Bấm «Thêm mới» mẫu phiếu biểu quyết', 'Nhìn ô nhập và nút Xóa của vấn đề', 'Để trống mọi trường bắt buộc, bấm «Lưu»', 'Nhìn ô Mô tả', 'Bấm «Hủy»'],
      { 2: 'Ô nhập không đè lên nút Xóa', 4: 'Ô Mô tả không chuyển đỏ vì Mô tả không bắt buộc. Đỏ cả Mô tả như bug #8003 → Failed' },
      'UI', 'Validation', 'ADO #8003'),
  ],

  'Phiếu trong phiên': [
    c(G(8383), 'HKG_LT_8383', 'Xác nhận công bố kết quả phiếu thì popup công bố đóng', 'P2',
      [DN('chu_tri')],
      'Phiên đang diễn ra, phiếu biểu quyết đã chạy. Chưa bắt đầu được phiên → Blocked, không Failed',
      ['Vào phiên đang diễn ra, mở phiếu đã chạy', 'Bấm công bố kết quả', 'Xác nhận trên popup «công bố kết quả»'],
      { 3: 'Popup đóng sau khi đã xác nhận. Popup còn mở như bug #8383 → Failed' },
      'EP', 'UI', 'ADO #8383'),
  ],

  'Đăng nhập': [
    c(G(8002), 'HKG_LT_8002', 'Gửi form đăng ký tài khoản hợp lệ không trả HTTP 500', 'P2',
      ['- Cửa sổ ẩn danh, mở ' + BASE + '/auth/login', '- F12 › Network'],
      'Dữ liệu thăm dò, không dùng email hay số điện thoại thật. Tên `qa-autotest-lt8002-<RUN_ID>`',
      ['Bấm «Đăng ký»', 'Điền mọi ô đang hiện trên form bằng dữ liệu thăm dò hợp lệ theo gợi ý trên chính form', 'Bấm gửi đăng ký', 'Đọc mã HTTP của request đăng ký'],
      { 4: 'Không HTTP 500 (ADO #8002). Có thông báo đăng ký thành công thì đạt. Form từ chối vì chính sách mà không phải 500 → ghi nguyên văn, không Failed vì 500. Nếu tạo được tài khoản: xóa tài khoản đó; không xóa được → CLEANUP_FAILED. Không ghi mật khẩu vào kết quả' },
      'EP', 'Error handling', 'ADO #8002'),
  ],

  'Trang chủ': [
    c(G(8004), 'HKG_LT_8004', 'Số trên card Đang diễn ra khớp số phiên đang diễn ra trong danh sách hôm nay', 'P2',
      [DN_ADMIN],
      'Dữ liệu đang có trên Trang chủ. Không tạo phiên chỉ để đổi số',
      ['Mở Trang chủ', 'Đếm phiên đang diễn ra trong danh sách phiên hôm nay', 'Đọc số trên card «Đang diễn ra»'],
      { 3: 'Hai số bằng nhau. Lệch như bug #8004 (danh sách ít hơn số trên card) → Failed' },
      'EP', 'Output conformance', 'ADO #8004'),
    c(G('8003'), 'HKG_LT_80033', 'Bật dark mode thì danh sách phiên và form thêm phiên vẫn đọc được', 'P3',
      [DN_ADMIN],
      'ADO #8003',
      ['Tìm chỗ chuyển dark mode (menu người dùng hoặc nút giao diện). Không thấy → Blocked, không Failed', 'Bật dark mode', 'Mở danh sách phiên họp và form Thêm mới', 'Tắt dark mode về như lúc đầu'],
      { 3: 'Nền và chữ tách nhau, đọc được. Chữ trùng màu nền → Failed' },
      'UI', 'UI', 'ADO #8003'),
    c(G('8003'), 'HKG_LT_80034', 'Thu gọn menu rồi rê chuột vào logo thì menu hiện đủ, không bị che', 'P3',
      [DN_ADMIN],
      'ADO #8003',
      ['Bấm thu gọn menu trái', 'Rê chuột vào logo trên menu'],
      { 2: 'Menu hiện ra đủ, không bị che. Vỡ hoặc bị che như bug #8003 → Failed. Mở lại menu như ban đầu' },
      'UI', 'UI', 'ADO #8003'),
    c(G('8003'), 'HKG_LT_80035', 'Lời chào trên Trang chủ khớp buổi của đồng hồ', 'P2',
      [DN_ADMIN],
      'Chạy khi đồng hồ máy đã sang buổi chiều. Đang buổi sáng → ghi nhận, không chấm vế chiều',
      ['Đăng nhập, đọc câu chào trên Trang chủ', 'Đối chiếu với buổi của đồng hồ máy'],
      { 2: 'Câu chào khớp buổi. Đã buổi chiều mà còn «buổi sáng» → Failed (ADO #8003)' },
      'EP', 'Output conformance', 'ADO #8003'),
  ],

  'Biểu mẫu': [
    c(G(8302), 'HKG_LT_8302', 'Sửa biểu mẫu thì vẫn thấy tệp mẫu PDF đã đính kèm lúc tạo; màn không trắng', 'P2',
      [DN_ADMIN, '- Mở `/admin/identity/dynamic-forms` (Quản trị hệ thống › Biểu mẫu › Danh sách mẫu)', FX_PRE],
      TD_MOI + ' · tên ' + TEN('LT_8302') + ' · PDF ' + FX + 'valid/valid_pdf_1KB.pdf`',
      ['Mở Danh sách mẫu', 'Thêm mới biểu mẫu, nhập đủ thông tin, đính kèm PDF hợp lệ, bấm Lưu', 'Ở danh sách, bấm Sửa đúng biểu mẫu vừa tạo', 'Đọc trường Tệp mẫu', 'Không chọn file mới, đóng form'],
      { 1: 'Màn load có layout/danh sách/toolbar — không trắng tinh (miss sếp #13)', 4: 'Thấy tên file PDF đã lưu, xem hoặc tải được file hiện tại. Trường trống như chưa có file → Failed (ADO #8302). ' + DON_BM },
      'EP', 'Positive', 'ADO #8302 · CASE-LIST 20261118 · URL identity/dynamic-forms'),
    c('Miss sếp 18/11', 'HKG_BM_01', 'Quản trị hệ thống › Biểu mẫu → Danh sách mẫu có UI; mở thiết kế không trắng', 'P0',
      [DN_ADMIN, '- Menu «Quản trị hệ thống» › «Biểu mẫu» (Danh sách mẫu)'],
      'URL đúng: `/admin/identity/dynamic-forms` (QA xác nhận 18/11). Không dùng `/admin/dynamic-forms` (route sai / Not found — lỗi phép đo)',
      ['Mở `/admin/identity/dynamic-forms` (hoặc bấm menu Quản trị hệ thống › Biểu mẫu)', 'Đọc tiêu đề/danh sách mẫu', 'Bấm Thêm mới hoặc Sửa / Thiết kế một mẫu (đúng nút sếp gọi «thiết kế biểu mẫu»)', 'Đọc màn sau click + console'],
      { 1: 'Màn Danh sách mẫu load được, không Not found / không trắng', 2: 'Có lưới hoặc empty rõ ràng', 3: 'Màn thiết kế/form không trắng tinh (miss sếp #13). Trắng sau click → Failed', 4: 'Không fatal console / 5xx' },
      'UI', 'UI', 'miss sếp #13 · CASE-LIST 20261118 · QA 18/11 URL identity/dynamic-forms'),
  ],

  'Ứng dụng': [
    c(G(7998), 'HKG_LT_7998', 'Thanh tab ứng dụng đúng bốn mục, không thừa Trang chủ, chữ là Tài liệu', 'P2',
      ['- Mở ứng dụng họp không giấy, đã đăng nhập'],
      'ADO #7998',
      ['Đọc thanh tab dưới cùng', 'Đọc chữ từng tab và thứ tự'],
      { 2: 'Đủ và đúng thứ tự: Phiên họp, Tài liệu, Thông báo, Cá nhân. Không có tab Trang chủ. Chữ là «Tài liệu», không phải «thư viện». Lệch → Failed' },
      'UI', 'UI', 'ADO #7998'),
    c(G(7999), 'HKG_LT_7999', 'Phiên còn hiệu lực hiện ở ngày nằm giữa khoảng ngày của phiên', 'P2',
      [DN_ADMIN, '- Ứng dụng họp không giấy, cùng tài khoản tạo phiên'],
      TD_MOI + ' · phiên ' + TEN('LT_7999') + ' bắt đầu trước hôm nay, kết thúc sau hôm nay, chưa kết thúc và chưa hủy',
      ['Trên web, tạo phiên `QA-AUTOTEST LT_7999 <RUN_ID>` có ngày bắt đầu trước hôm nay và ngày kết thúc sau hôm nay, công bố', 'Trên ứng dụng, mở lịch phiên và chọn hôm nay'],
      { 2: 'Thấy phiên đó. Chỉ hiện ngày bắt đầu hoặc báo không có phiên trong khi phiên chưa kết thúc và chưa hủy → Failed (ADO #7999). ' + DON_PHIEN },
      'EP', 'Positive', 'ADO #7999'),
  ],
};

const ExcelJS = require('exceljs');
const path = require('path');

const OUTPUT_PATH = path.join(__dirname, 'testcase_sandbox-ui_20260824.xlsx');

const COLS = [
  { header: 'ID', key: 'id', width: 20 },
  { header: 'Tên Test Case', key: 'caseName', width: 48 },
  { header: 'Độ ưu tiên', key: 'priority', width: 12 },
  { header: 'Điều kiện tiên quyết', key: 'prerequisites', width: 45 },
  { header: 'Các bước thực hiện', key: 'steps', width: 55 },
  { header: 'Kết quả mong đợi', key: 'expectedResult', width: 55 },
  { header: 'Kết quả Dev', key: 'resultDev', width: 14 },
  { header: 'Kết quả Stg', key: 'resultStg', width: 14 },
];

const HEADER_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } };
const MODULE_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2E75B6' } };
const WHITE_FONT = { color: { argb: 'FFFFFFFF' }, bold: true };
const WRAP_TOP = { wrapText: true, vertical: 'top' };

const EVIDENCE_NOTE =
  '- Tên nút/nhãn cột trong nhóm này lấy từ lượt khám phá 2026-08-24 (EXPLORATORY-LOGIN-20260824.md, ' +
  'EXPLORATORY-SANDBOX-UI-20260824.md); nếu giao diện lệch, ghi Blocked + cập nhật TC, KHÔNG ghi Failed (E-05)';

const JWT_WARNING =
  '- ⚠ D-04 khi thu bằng chứng: màn /admin/connection hiển thị JWT trần ở ô "Phiên đăng nhập" và ' +
  'mật khẩu ứng dụng ở mục "Nâng cao — phiên máy chủ". Ảnh chụp phải cắt bỏ hoặc bôi đen hai vùng này ' +
  'trước khi lưu vào reports/. Tuyệt đối không chép giá trị token vào file kết quả.';

const TEST_CASES = [
  // ===================================================================
  // UC-01 Đăng nhập "Họp không giấy" (outer app)
  // ===================================================================
  {
    group: 'UC-01 Đăng nhập "Họp không giấy" › [EP] Lớp tương đương — tài khoản',
    id: 'MM_INTEG_01',
    caseName: 'Đăng nhập thành công với tài khoản Quản trị (hkg_admin)',
    priority: 'High',
    prerequisites: 'Chưa đăng nhập, truy cập được https://integration-sandbox.ddns.net/login\nTài khoản hkg_admin (Tên đăng nhập + Mật khẩu lấy ở account.md — KHÔNG ghi vào file kết quả, D-04)',
    steps: '1. Truy cập https://integration-sandbox.ddns.net/login\n2. Nhập Tên đăng nhập của hkg_admin (account.md)\n3. Nhập Mật khẩu của hkg_admin (account.md)\n4. Click nút "Đăng nhập"',
    expectedResult: '4. Chuyển hướng tới /meetings. Góc phải trên hiển thị tên tài khoản "admin" và nhãn vai trò "Quản trị". Thanh điều hướng hiển thị đủ 5 mục: Cuộc họp, Cấu hình kết nối, Người dùng, Cấu hình bóc băng, Thử nghiệm',
  },
  {
    group: 'UC-01 Đăng nhập "Họp không giấy" › [EP] Lớp tương đương — tài khoản',
    id: 'MM_INTEG_02',
    caseName: 'Đăng nhập thành công với tài khoản Nhân viên (hkg_staff)',
    priority: 'High',
    prerequisites: 'Chưa đăng nhập\nTài khoản hkg_staff (account.md — D-04)',
    steps: '1. Truy cập https://integration-sandbox.ddns.net/login\n2. Nhập Tên đăng nhập của hkg_staff (account.md)\n3. Nhập Mật khẩu của hkg_staff (account.md)\n4. Click nút "Đăng nhập"',
    expectedResult: '4. Chuyển hướng tới /meetings. Góc phải trên hiển thị tên tài khoản "staff" và nhãn vai trò "Nhân viên". Thanh điều hướng CHỈ hiển thị 1 mục: Cuộc họp',
  },
  {
    group: 'UC-01 Đăng nhập "Họp không giấy" › [EP] Lớp tương đương — tài khoản',
    id: 'MM_INTEG_03',
    caseName: 'Đăng nhập thất bại khi sai mật khẩu (admin/sai-mat-khau-123)',
    priority: 'High',
    prerequisites: 'Chưa đăng nhập',
    steps: '1. Truy cập /login\n2. Nhập Tên đăng nhập: admin\n3. Nhập Mật khẩu: sai-mat-khau-123 (chuỗi bịa, không phải credential thật)\n4. Click nút "Đăng nhập"',
    expectedResult: '4. Ở lại /login. Hiển thị thông báo "Invalid username or password". Không có vùng nào của giao diện chuyển sang trạng thái đã đăng nhập',
  },
  {
    group: 'UC-01 Đăng nhập "Họp không giấy" › [EP] Lớp tương đương — tài khoản',
    id: 'MM_INTEG_04',
    caseName: 'Đăng nhập thất bại khi tên đăng nhập không tồn tại (khong-ton-tai-abc)',
    priority: 'Medium',
    prerequisites: 'Chưa đăng nhập',
    steps: '1. Truy cập /login\n2. Nhập Tên đăng nhập: khong-ton-tai-abc\n3. Nhập Mật khẩu: Qc-bat-ky-123 (chuỗi bịa)\n4. Click nút "Đăng nhập"',
    expectedResult: '4. Ở lại /login. Hiển thị CÙNG thông báo "Invalid username or password" như case sai mật khẩu (MM_INTEG_03) — không được lộ thông tin cho biết username có tồn tại hay không',
  },
  {
    group: 'UC-01 Đăng nhập "Họp không giấy" › [EP] Lớp tương đương — tài khoản',
    id: 'MM_INTEG_05',
    caseName: 'Đăng nhập thất bại khi bỏ trống Tên đăng nhập (mật khẩu hợp lệ)',
    priority: 'Medium',
    prerequisites: 'Chưa đăng nhập',
    steps: '1. Truy cập /login\n2. Để trống ô Tên đăng nhập\n3. Nhập Mật khẩu của hkg_admin (account.md)\n4. Click nút "Đăng nhập"\n5. Mở DevTools tab Network, kiểm tra request vừa gửi',
    expectedResult: '5. Không đăng nhập được: vẫn ở /login, KHÔNG chuyển sang /meetings, không có tài khoản nào hiển thị ở góc phải trên.\n- Ghi lại hành vi thật ở tab Network: có hay không request POST /api/auth/login; nếu có thì ghi mã trả về. Cả hai nhánh (chặn ở client / chặn ở server) đều chấp nhận được — điều KHÔNG chấp nhận được là request trả 2xx hoặc trang chuyển sang trạng thái đã đăng nhập.\n- Ghi lại nguyên văn thông báo hiển thị cho người dùng (nếu có) — dùng để đối chiếu với MM_INTEG_24/25.',
  },
  {
    group: 'UC-01 Đăng nhập "Họp không giấy" › [EP] Lớp tương đương — tài khoản',
    id: 'MM_INTEG_06',
    caseName: 'Đăng nhập thất bại khi bỏ trống Mật khẩu (tên đăng nhập hợp lệ)',
    priority: 'Medium',
    prerequisites: 'Chưa đăng nhập',
    steps: '1. Truy cập /login\n2. Nhập Tên đăng nhập: admin\n3. Để trống ô Mật khẩu\n4. Click nút "Đăng nhập"\n5. Mở DevTools tab Network, kiểm tra request vừa gửi',
    expectedResult: '5. Không đăng nhập được: vẫn ở /login, KHÔNG chuyển sang /meetings.\n- Ghi lại hành vi thật ở tab Network (có/không request, mã trả về nếu có) — cùng tiêu chí với MM_INTEG_05.\n- Ghi lại nguyên văn thông báo hiển thị (nếu có).',
  },
  {
    group: 'UC-01 Đăng nhập "Họp không giấy" › [EP] Lớp tương đương — tài khoản',
    id: 'MM_INTEG_07',
    caseName: 'Đăng nhập thất bại khi bỏ trống cả Tên đăng nhập và Mật khẩu',
    priority: 'Medium',
    prerequisites: 'Chưa đăng nhập',
    steps: '1. Truy cập /login\n2. Để trống ô Tên đăng nhập\n3. Để trống ô Mật khẩu\n4. Click nút "Đăng nhập"\n5. Mở DevTools tab Network, kiểm tra request vừa gửi',
    expectedResult: '5. KHÔNG có request POST /api/auth/login nào được gửi (chặn phía client trước khi gọi server — cả 2 field rỗng thường bị chặn sớm nhất). Vẫn ở lại /login.\n- Nếu vẫn có request gửi đi (khác dự kiến), ghi lại mã trả về, không tự kết luận là bug.',
  },
  {
    group: 'UC-01 Đăng nhập "Họp không giấy" › [EG] Đoán lỗi',
    id: 'MM_INTEG_08',
    caseName: 'Bấm nút Đăng nhập 2 lần liên tiếp với dữ liệu hợp lệ (double submit)',
    priority: 'Low',
    prerequisites: 'Chưa đăng nhập\nTài khoản hkg_admin (account.md)',
    steps: '1. Truy cập /login\n2. Nhập tài khoản hkg_admin (account.md)\n3. Mở DevTools tab Network trước khi bấm\n4. Click nhanh liên tiếp 2 lần vào nút "Đăng nhập"',
    expectedResult: '4. Ghi lại số request POST /api/auth/login thực tế gửi đi (1 hay 2). Dù là 1 hay 2: kết quả cuối vẫn ở /meetings với đúng tài khoản admin, không quay lại /login, không có lỗi đỏ mới ở Console. Nếu gửi 2 request mà cả hai đều trả 2xx → ghi nhận vào báo cáo (khả năng tạo phiên chồng), không tự kết luận là bug.',
  },
  {
    group: 'UC-01 Đăng nhập "Họp không giấy" › [EG] Đoán lỗi',
    id: 'MM_INTEG_09',
    caseName: 'Bấm Back của trình duyệt sau khi đã Đăng xuất',
    priority: 'Medium',
    prerequisites: 'Tài khoản hkg_admin (account.md)',
    steps: '1. Đăng nhập bằng hkg_admin (account.md)\n2. Click "Đăng xuất"\n3. Bấm nút Back của trình duyệt',
    expectedResult: '3. KHÔNG hiển thị lại nội dung trang /meetings từ cache trình duyệt — phải điều hướng về /login hoặc bị chặn bởi kiểm tra phiên còn hiệu lực',
  },
  {
    group: 'UC-01 Đăng nhập "Họp không giấy" › [EG] Đoán lỗi',
    id: 'MM_INTEG_10',
    caseName: 'Đăng nhập với Tên đăng nhập chứa ký tự đặc biệt và khoảng trắng đầu/cuối',
    priority: 'Medium',
    prerequisites: 'Chưa đăng nhập\nCâu trả lời trực tiếp cho Q-MYM-48 (mitigation nhóm ký tự đặc biệt)',
    steps: "1. Truy cập /login\n2. Nhập Tên đăng nhập: \" admin' <b>x</b> \" (giữ nguyên khoảng trắng đầu/cuối, dấu nháy đơn, thẻ HTML)\n3. Nhập Mật khẩu của hkg_admin (account.md)\n4. Click \"Đăng nhập\"",
    expectedResult: '4. Đăng nhập thất bại với đúng thông báo "Invalid username or password" — KHÔNG được đăng nhập vào bằng tài khoản admin (tức hệ không tự cắt khoảng trắng rồi bỏ qua phần còn lại), KHÔNG hiện thông báo lỗi hệ thống/stack trace, KHÔNG render thẻ <b> thành chữ đậm ở bất kỳ đâu trên trang',
  },

  // ===================================================================
  // UC-02 Liên kết "Phần mềm Bóc băng" (OAuth popup)
  // ===================================================================
  {
    group: 'UC-02 Liên kết "Phần mềm Bóc băng" › [ST] Chuyển trạng thái kết nối',
    id: 'MM_INTEG_11',
    caseName: 'Đăng nhập Phần mềm Bóc băng thành công bằng tài khoản MyMeeting hợp lệ (user_DEV)',
    priority: 'High',
    prerequisites: '- Đã đăng nhập "Họp không giấy" bằng hkg_admin\n- Có tài khoản user_DEV hợp lệ (account.md) — theo D-13, dùng đúng user_DEV, KHÔNG dùng user_QC (lệch tenant)',
    steps: '0. Vào /admin/connection. Nếu trạng thái đang là "đã đăng nhập" (mặc định thường gặp — xem EXPLORATORY-LOGIN-20260824.md §4), bấm "Đăng xuất Phần mềm Bóc băng" để đưa về "chưa đăng nhập". Bước này là dựng tiền đề, KHÔNG tính vào phép đo của case.\n1. Click "Đăng nhập Phần mềm Bóc băng"\n2. Ở popup mở ra, nhập tài khoản user_DEV\n3. Click "Đăng nhập" trên popup',
    expectedResult: '3. Popup tự đóng, quay lại trang chính. Trạng thái đổi thành "Trạng thái: đã đăng nhập". Hiển thị dòng "Đã đăng nhập Phần mềm Bóc băng. Có thể tiếp tục luồng họp."\n' + JWT_WARNING,
  },
  {
    group: 'UC-02 Liên kết "Phần mềm Bóc băng" › [ST] Chuyển trạng thái kết nối',
    id: 'MM_INTEG_12',
    caseName: 'Đăng xuất Phần mềm Bóc băng — outer app vẫn giữ nguyên phiên',
    priority: 'High',
    prerequisites: 'Đang ở trạng thái "đã đăng nhập Phần mềm Bóc băng" (sau MM_INTEG_11)\n- Nếu MM_INTEG_11 Failed/Blocked → case này ghi Blocked, không ghi Failed (E-05)',
    steps: '1. Click "Đăng xuất Phần mềm Bóc băng"',
    expectedResult: '1. Trạng thái đổi về "Trạng thái: chưa đăng nhập". Header chỉ còn 1 nút "Đăng xuất" (mất nút "Đăng xuất Phần mềm Bóc băng"). Tài khoản admin vẫn hiển thị — chưa bị đăng xuất khỏi "Họp không giấy"\n' + JWT_WARNING,
  },
  {
    group: 'UC-02 Liên kết "Phần mềm Bóc băng" › [ST] Chuyển trạng thái kết nối',
    id: 'MM_INTEG_13',
    caseName: 'Đăng xuất outer app rồi đăng nhập lại — trạng thái Phần mềm Bóc băng bị reset về chưa đăng nhập',
    priority: 'High',
    prerequisites: 'Đang ở trạng thái "đã đăng nhập Phần mềm Bóc băng" (lặp lại MM_INTEG_11 nếu cần)\n- Nếu MM_INTEG_11 Failed/Blocked → case này ghi Blocked, không ghi Failed (E-05)',
    steps: '1. Click "Đăng xuất" (nút chính của outer app, không phải nút Phần mềm Bóc băng)\n2. Đăng nhập lại bằng hkg_admin (account.md)\n3. Vào /admin/connection',
    expectedResult: '3. Trạng thái hiển thị "Trạng thái: chưa đăng nhập" dù trước đó (bước 1) đã từng đăng nhập — xác nhận trạng thái kết nối MyMeeting KHÔNG lưu qua vòng đăng xuất/đăng nhập lại của outer app\n' + JWT_WARNING,
  },
  {
    group: 'UC-02 Liên kết "Phần mềm Bóc băng" › [ST] Chuyển trạng thái kết nối',
    id: 'MM_INTEG_14',
    caseName: 'Huỷ popup đăng nhập Phần mềm Bóc băng giữa chừng (đóng tab popup, không hoàn tất)',
    priority: 'Medium',
    prerequisites: 'Trạng thái Phần mềm Bóc băng: chưa đăng nhập',
    steps: '1. Click "Đăng nhập Phần mềm Bóc băng"\n2. Ở popup vừa mở, đóng tab đó ngay lập tức (không nhập gì)',
    expectedResult: '2. Trang chính vẫn hiển thị "Trạng thái: chưa đăng nhập", không có spinner/nút nào kẹt ở trạng thái đang xử lý quá 10 giây. Console không có lỗi đỏ MỚI — ngoại lệ đã biết và được phép: cảnh báo "OIDC silent renew failed" (EXPLORATORY-LOGIN-20260824.md §4). Lỗi đỏ nào khác thì chép nguyên văn vào cột kết quả.',
  },
  {
    group: 'UC-02 Liên kết "Phần mềm Bóc băng" › [ST] Chuyển trạng thái kết nối',
    id: 'MM_INTEG_15',
    caseName: 'Kiểm tra kết nối khi đang ở trạng thái đã đăng nhập',
    priority: 'Medium',
    prerequisites: 'Đang ở trạng thái đã đăng nhập Phần mềm Bóc băng\n- Nếu MM_INTEG_11 Failed/Blocked → case này ghi Blocked, không ghi Failed (E-05)',
    steps: '1. Click "Kiểm tra kết nối"',
    expectedResult: '1. Hiển thị "Kết nối thành công tới https://mymeeting.vn."',
  },
  {
    group: 'UC-02 Liên kết "Phần mềm Bóc băng" › [ST] Chuyển trạng thái kết nối',
    id: 'MM_INTEG_16',
    caseName: 'Kiểm tra kết nối khi đang ở trạng thái chưa đăng nhập',
    priority: 'Medium',
    prerequisites: 'Trạng thái Phần mềm Bóc băng: chưa đăng nhập',
    steps: '1. Click "Kiểm tra kết nối"',
    expectedResult: '1. Ghi lại NGUYÊN VĂN thông báo hiển thị.\n- Bắt buộc: không phải màn trắng, không lỗi JS chưa bắt (kiểm Console).\n- Đối chiếu bắt buộc với MM_INTEG_15: nếu thông báo TRÙNG nguyên văn với lúc đã đăng nhập → nút "Kiểm tra kết nối" không phản ánh trạng thái phiên, ghi thành QUESTION cho dev và đánh dấu MM_INTEG_15 là phép đo không phân biệt được trạng thái (không tự kết luận là bug).\n- Nếu thông báo khác nhau: ghi cả hai chuỗi vào báo cáo để lần chạy sau dùng làm mốc.',
  },
  {
    group: 'UC-02 Liên kết "Phần mềm Bóc băng" › [ST] Chuyển trạng thái kết nối',
    id: 'MM_INTEG_17',
    caseName: 'Phiên MyMeeting hết hạn/bị thu hồi giữa chừng rồi quay lại mock',
    priority: 'Medium',
    prerequisites: 'Đang ở trạng thái đã đăng nhập Phần mềm Bóc băng (MM_INTEG_11)\n- Nếu MM_INTEG_11 Failed/Blocked → case này ghi Blocked, không ghi Failed (E-05)',
    steps: '1. Mở một tab khác, đăng nhập mymeeting.vn bằng user_DEV rồi Đăng xuất (thu hồi phiên user_DEV)\n2. Quay lại tab sandbox, không tải lại trang\n3. Click "Kiểm tra kết nối"\n4. Click tab "3. Diễn biến" của một cuộc họp test đã liên kết',
    expectedResult: '3-4. Ghi nhận hành vi thật: mock PHẢI phát hiện được phiên đã mất — đổi trạng thái hiển thị hoặc báo lỗi đọc được (ví dụ yêu cầu đăng nhập lại). KHÔNG được hiển thị iframe rỗng câm lặng như thể vẫn đang kết nối bình thường — nếu xảy ra, ghi thành QUESTION cho dev, không tự kết luận là bug.',
  },
  {
    group: 'UC-02 Liên kết "Phần mềm Bóc băng" › [ST] Chuyển trạng thái kết nối',
    id: 'MM_INTEG_18',
    caseName: 'Bấm "Đăng nhập Phần mềm Bóc băng" khi ĐANG ở trạng thái đã đăng nhập',
    priority: 'Medium',
    prerequisites: 'Đang ở trạng thái đã đăng nhập Phần mềm Bóc băng bằng user_DEV (MM_INTEG_11)\n- Nếu MM_INTEG_11 Failed/Blocked → case này ghi Blocked, không ghi Failed (E-05)',
    steps: '1. Click lại "Đăng nhập Phần mềm Bóc băng" (dù đang đã đăng nhập)',
    expectedResult: '1. Ghi nhận hành vi thật: KHÔNG tạo phiên chồng phiên, KHÔNG mở popup treo. Trạng thái sau thao tác vẫn là "đã đăng nhập" với ĐÚNG tài khoản user_DEV — kiểm không bị đổi sang tài khoản khác (bằng chứng EXPLORATORY-LOGIN-20260824.md §5 cho thấy hệ có hai đường lấy token với hai tài khoản khác nhau, cần chắc chắn không lẫn).',
  },
  {
    group: 'UC-02 Liên kết "Phần mềm Bóc băng" › [EG] Đoán lỗi',
    id: 'MM_INTEG_19',
    caseName: 'Đăng nhập popup bằng tài khoản MyMeeting đúng nhưng sai mật khẩu',
    priority: 'Medium',
    prerequisites: 'Trạng thái Phần mềm Bóc băng: chưa đăng nhập',
    steps: '1. Click "Đăng nhập Phần mềm Bóc băng"\n2. Ở popup, nhập tài khoản MyMeeting hợp lệ + mật khẩu sai\n3. Click "Đăng nhập" trên popup',
    expectedResult: '3. Popup hiển thị lỗi đăng nhập, KHÔNG tự đóng. Nếu đóng popup thủ công, tab chính vẫn ở "Trạng thái: chưa đăng nhập"',
  },
  {
    group: 'UC-02 Liên kết "Phần mềm Bóc băng" › [Phân quyền] Kiểm soát truy cập',
    id: 'MM_INTEG_20',
    caseName: 'Tài khoản Nhân viên không vào được /admin/connection bằng URL trực tiếp',
    priority: 'High',
    prerequisites: 'Đăng nhập bằng hkg_staff',
    steps: '1. Gõ thẳng URL https://integration-sandbox.ddns.net/admin/connection',
    expectedResult: '1. Bị chuyển hướng về /meetings. KHÔNG hiển thị ô "Phiên đăng nhập" (JWT), KHÔNG hiển thị mục "Nâng cao — phiên máy chủ", KHÔNG có nút "Đăng xuất Phần mềm Bóc băng". Kiểm thêm DevTools > Network: không có response nào trả về chuỗi token cho tài khoản này.',
  },
  {
    group: 'UC-02 Liên kết "Phần mềm Bóc băng" › [Phân quyền] Kiểm soát truy cập',
    id: 'MM_INTEG_21',
    caseName: 'Tài khoản Nhân viên không vào được /settings (Cấu hình bóc băng) bằng URL trực tiếp',
    priority: 'High',
    prerequisites: 'Đăng nhập bằng hkg_staff',
    steps: '1. Gõ thẳng URL https://integration-sandbox.ddns.net/settings',
    expectedResult: '1. Bị chuyển hướng về /meetings, không hiển thị nội dung màn Cấu hình. ⚠ D-04: nếu KHÔNG bị chặn, dừng lại ngay, chụp bằng chứng ở mức khung màn hình (không chụp danh sách Người nói) và báo QA — màn này chứa tên thật và hồ sơ giọng.',
  },

  // ===================================================================
  // UC-03 Quản lý người dùng (/admin/users) — chỉ Quản trị
  // ===================================================================
  {
    group: 'UC-03 Quản lý người dùng › [EP] Lớp tương đương — tạo người dùng',
    id: 'MM_INTEG_22',
    caseName: 'Tạo thành công người dùng vai trò Nhân viên (qa-autotest-nv-01)',
    priority: 'High',
    prerequisites: 'Đăng nhập hkg_admin, đang ở /admin/users\n' + EVIDENCE_NOTE,
    steps: '1. Nhập Tên đăng nhập: qa-autotest-nv-01\n2. Nhập Mật khẩu: Test@123456\n3. Giữ Vai trò mặc định "Nhân viên"\n4. Click "Tạo"',
    expectedResult: '4. Danh sách xuất hiện dòng mới "qa-autotest-nv-01" — cột Vai trò "Nhân viên", cột Đang dùng "Có"\n★ Giữ tài khoản này tới hết MM_INTEG_29/32/33/34 (dùng làm dữ liệu chuỗi ST), sau đó xoá ở /admin/users → tải lại trang xác nhận dòng đã mất (D-02)',
  },
  {
    group: 'UC-03 Quản lý người dùng › [EP] Lớp tương đương — tạo người dùng',
    id: 'MM_INTEG_23',
    caseName: 'Tạo thành công người dùng vai trò Quản trị viên (qa-autotest-qt-01)',
    priority: 'Medium',
    prerequisites: 'Đăng nhập hkg_admin, đang ở /admin/users',
    steps: '1. Nhập Tên đăng nhập: qa-autotest-qt-01\n2. Nhập Mật khẩu: Test@123456\n3. Chọn Vai trò "Quản trị viên"\n4. Click "Tạo"',
    expectedResult: '4. Danh sách xuất hiện dòng mới "qa-autotest-qt-01" — cột Vai trò "Quản trị viên"\n★ Nếu MM_INTEG_28 không chạy được, vẫn phải xoá qa-autotest-qt-01 ngay trong lượt — không để lại tài khoản Quản trị viên trên sandbox (D-01)',
  },
  {
    group: 'UC-03 Quản lý người dùng › [EP] Lớp tương đương — tạo người dùng',
    id: 'MM_INTEG_24',
    caseName: 'Tạo người dùng thất bại khi bỏ trống Tên đăng nhập',
    priority: 'Medium',
    prerequisites: 'Đăng nhập hkg_admin, đang ở /admin/users',
    steps: '1. Để trống ô Tên đăng nhập\n2. Nhập Mật khẩu: Test@123456\n3. Click "Tạo"\n4. Tải lại trang /admin/users (F5)',
    expectedResult: '3. KHÔNG thêm dòng mới vào danh sách. Hiển thị phản hồi lỗi (ghi nhận nội dung thật) — không phải màn trắng\n4. Sau khi tải lại, danh sách vẫn KHÔNG có dòng nào với Tên đăng nhập rỗng — xác nhận hệ chặn thật, không phải bảng chưa cập nhật',
  },
  {
    group: 'UC-03 Quản lý người dùng › [EP] Lớp tương đương — tạo người dùng',
    id: 'MM_INTEG_25',
    caseName: 'Tạo người dùng thất bại khi bỏ trống Mật khẩu',
    priority: 'Medium',
    prerequisites: 'Đăng nhập hkg_admin, đang ở /admin/users',
    steps: '1. Nhập Tên đăng nhập: qa-autotest-nv-02\n2. Để trống ô Mật khẩu\n3. Click "Tạo"\n4. Tải lại trang /admin/users (F5)',
    expectedResult: '3. KHÔNG thêm dòng "qa-autotest-nv-02" vào danh sách. Hiển thị phản hồi lỗi (ghi nhận nội dung thật)\n4. Sau khi tải lại, danh sách vẫn KHÔNG có dòng qa-autotest-nv-02',
  },
  {
    group: 'UC-03 Quản lý người dùng › [EG] Đoán lỗi',
    id: 'MM_INTEG_26',
    caseName: 'Tạo người dùng trùng tên đăng nhập đã tồn tại (qa-autotest-trung-01) — nghi ngờ ghi đè âm thầm',
    priority: 'High',
    prerequisites: '⚠ CẢNH BÁO AN TOÀN DỮ LIỆU: TC này tự tạo và tự dùng riêng user "qa-autotest-trung-01" — TUYỆT ĐỐI KHÔNG dùng admin/staff, và KHÔNG dùng qa-autotest-nv-01/qt-01 (đang là dữ liệu tiền đề của các TC khác). MM_INTEG_43 đã xác nhận thao tác "tạo trùng khoá" trong app này có thể ghi đè âm thầm dữ liệu cũ, không cảnh báo.',
    steps: '1. Ở /admin/users, tạo user qa-autotest-trung-01 / Test@123456, vai trò Nhân viên\n2. Ghi lại vai trò và trạng thái "Đang dùng" của dòng vừa tạo\n3. Nhập lại Tên đăng nhập: qa-autotest-trung-01 (trùng)\n4. Nhập Mật khẩu khác: Khac@123456\n5. Chọn Vai trò khác với bước 1: Quản trị viên\n6. Click "Tạo"',
    expectedResult: '6. Ghi nhận hành vi thật xảy ra — một trong hai: (a) báo lỗi trùng tên, danh sách vẫn đúng 1 dòng qa-autotest-trung-01, vai trò vẫn "Nhân viên"; hoặc (b) ghi đè âm thầm (vai trò đổi thành "Quản trị viên" và/hoặc mật khẩu cũ hết dùng được) mà không cảnh báo. Bắt buộc kiểm: số dòng qa-autotest-trung-01 trong danh sách sau khi tải lại trang (1 hay 2), vai trò hiện tại, và mật khẩu nào còn đăng nhập được. Nếu là (b) → xếp cùng loại ứng viên bug với MM_INTEG_43, báo QA xác nhận (H-02) trước khi log.\n★ Sau case: xoá qa-autotest-trung-01, tải lại trang xác nhận đã mất (D-02)',
  },
  {
    group: 'UC-03 Quản lý người dùng › [EG] Đoán lỗi',
    id: 'MM_INTEG_27',
    caseName: 'Không tự xoá được tài khoản đang đăng nhập',
    priority: 'Low',
    prerequisites: 'Đăng nhập hkg_admin, đang ở /admin/users',
    steps: '1. Tìm dòng chính tài khoản đang đăng nhập ("admin (bạn)")\n2. Quan sát nút "Xóa" ở dòng đó',
    expectedResult: '2. Nút "Xóa" ở trạng thái disabled, không bấm được',
  },
  {
    group: 'UC-03 Quản lý người dùng › [EG] Đoán lỗi',
    id: 'MM_INTEG_28',
    caseName: 'Xoá người dùng qua tài khoản Quản trị viên test ở trình duyệt/phiên thứ hai (kiểm chặn ở tầng server, không chỉ nút disabled)',
    priority: 'Low',
    prerequisites: 'user qa-autotest-qt-01 tồn tại (MM_INTEG_23)\nCó thể mở phiên trình duyệt thứ hai (ẩn danh) độc lập với phiên hkg_admin',
    steps: '1. Ở trình duyệt/tab ẩn danh thứ hai, đăng nhập bằng qa-autotest-qt-01/Test@123456\n2. Vào /admin/users\n3. Tìm dòng chính tài khoản đang đăng nhập ("qa-autotest-qt-01 (bạn)")\n4. Thử tự xoá chính nó (nút Xóa, hoặc gọi thẳng API xoá qua DevTools nếu nút bị disabled)',
    expectedResult: '3. Nút "Xóa" ở dòng chính mình cũng disabled (giống MM_INTEG_27, với vai trò Quản trị viên).\n4. Nếu thử qua DevTools/API: server cũng phải từ chối — không tự xoá được chính tài khoản đang đăng nhập ở TẦNG SERVER, không chỉ tầng giao diện. Ghi nhận mã lỗi trả về nếu có.\n★ Sau case: đăng xuất phiên thứ hai; xoá qa-autotest-qt-01 bằng hkg_admin ở phiên chính, tải lại xác nhận đã mất (D-02)',
  },
  {
    group: 'UC-03 Quản lý người dùng › [ST] Chuyển trạng thái — vòng đời người dùng',
    id: 'MM_INTEG_29',
    caseName: 'Vô hiệu hoá người dùng chặn được đăng nhập (có đối chứng dương)',
    priority: 'High',
    prerequisites: 'User qa-autotest-nv-01 đang hoạt động (MM_INTEG_22)\n- Nếu MM_INTEG_22 Failed/Blocked → case này ghi Blocked, không ghi Failed (E-05)',
    steps: '1. Đăng xuất khỏi admin, đăng nhập bằng qa-autotest-nv-01/Test@123456 (đối chứng dương)\n2. Đăng xuất, đăng nhập lại bằng hkg_admin, vào /admin/users\n3. Ở dòng qa-autotest-nv-01, click "Vô hiệu"\n4. Đăng xuất khỏi admin\n5. Thử đăng nhập lại bằng qa-autotest-nv-01/Test@123456',
    expectedResult: '1. Đăng nhập THÀNH CÔNG, vào /meetings với nhãn vai trò "Nhân viên" — đối chứng dương, nếu bước này đã thất bại thì cả case ghi Blocked, KHÔNG ghi Passed/Failed (E-04)\n3. Cột "Đang dùng" của dòng qa-autotest-nv-01 đổi từ "Có" sang giá trị biểu thị đã tắt (ghi lại nguyên văn giá trị thật)\n5. Ở lại /login, không vào được /meetings. Ghi lại nguyên văn thông báo — nếu trùng "Invalid username or password" thì ghi chú: thông báo không phân biệt được "sai mật khẩu" với "tài khoản bị vô hiệu" (ghi nhận, không tự kết luận là bug)',
  },
  {
    group: 'UC-03 Quản lý người dùng › [ST] Chuyển trạng thái — vòng đời người dùng',
    id: 'MM_INTEG_30',
    caseName: 'Kích hoạt lại người dùng đã vô hiệu — đăng nhập lại được',
    priority: 'Medium',
    prerequisites: 'Tiếp theo MM_INTEG_29 — qa-autotest-nv-01 đang ở trạng thái vô hiệu\n- Nếu MM_INTEG_29 Failed/Blocked → case này ghi Blocked, không ghi Failed (E-05)',
    steps: '1. Đăng nhập lại bằng hkg_admin\n2. Ở dòng qa-autotest-nv-01, click nút kích hoạt lại (đối xứng với "Vô hiệu")\n3. Đăng xuất\n4. Đăng nhập bằng qa-autotest-nv-01/Test@123456',
    expectedResult: '4. Đăng nhập THÀNH CÔNG',
  },
  {
    group: 'UC-03 Quản lý người dùng › [ST] Chuyển trạng thái — vòng đời người dùng',
    id: 'MM_INTEG_31',
    caseName: 'Xoá người dùng — biến mất khỏi danh sách, xác nhận đã mất thật (D-02)',
    priority: 'Medium',
    prerequisites: 'User qa-autotest-qt-01 (từ MM_INTEG_23) đang tồn tại, không phải tài khoản đang đăng nhập\n- Nếu MM_INTEG_23 Failed/Blocked → case này ghi Blocked, không ghi Failed (E-05)',
    steps: '1. Click "Xóa" ở dòng qa-autotest-qt-01\n2. Xác nhận nếu có hộp thoại — nếu xuất hiện hộp thoại xác nhận: ghi lại nguyên văn tiêu đề + nội dung hộp thoại rồi bấm nút xác nhận; nếu KHÔNG có hộp thoại: ghi rõ "xoá ngay không hỏi lại" vào cột kết quả\n3. Tải lại trang /admin/users (F5)\n4. Đăng xuất, thử đăng nhập bằng qa-autotest-qt-01/Test@123456',
    expectedResult: '2. Dòng qa-autotest-qt-01 không còn xuất hiện trong danh sách đang mở\n3. Sau khi tải lại, dòng qa-autotest-qt-01 vẫn không xuất hiện (D-02)\n4. Đăng nhập THẤT BẠI — tài khoản đã thực sự bị xoá, không chỉ ẩn khỏi danh sách',
  },
  {
    group: 'UC-03 Quản lý người dùng › [ST] Chuyển trạng thái — vòng đời người dùng',
    id: 'MM_INTEG_32',
    caseName: 'Chuyển ✗: đăng nhập bằng tài khoản đã bị xoá',
    priority: 'Medium',
    prerequisites: 'Ghi lại Tên đăng nhập + Mật khẩu của qa-autotest-qt-01 TRƯỚC khi xoá ở MM_INTEG_31\n- Nếu MM_INTEG_31 Failed/Blocked → case này ghi Blocked, không ghi Failed (E-05)',
    steps: '1. Sau khi qa-autotest-qt-01 đã bị xoá (MM_INTEG_31), thử đăng nhập lại bằng đúng Tên đăng nhập + Mật khẩu cũ',
    expectedResult: '1. Đăng nhập THẤT BẠI. Thông báo hiển thị (ghi nguyên văn) — không cần phân biệt "tài khoản không tồn tại" với "sai mật khẩu", chỉ cần chắc chắn KHÔNG đăng nhập được',
  },
  {
    group: 'UC-03 Quản lý người dùng › [ST] Chuyển trạng thái — vòng đời người dùng',
    id: 'MM_INTEG_33',
    caseName: 'Chuyển ✗: vô hiệu hoá tài khoản đang có phiên sống ở trình duyệt/tab thứ hai',
    priority: 'Medium',
    prerequisites: 'User qa-autotest-nv-01 đang hoạt động và có thể đăng nhập lại (sau MM_INTEG_30)\nCó thể mở phiên trình duyệt/tab ẩn danh thứ hai',
    steps: '1. Ở tab ẩn danh, đăng nhập bằng qa-autotest-nv-01/Test@123456, để nguyên phiên đó đang mở tại /meetings\n2. Ở tab chính (hkg_admin), vào /admin/users, click "Vô hiệu" ở dòng qa-autotest-nv-01\n3. Quay lại tab ẩn danh (phiên qa-autotest-nv-01 vẫn đang mở), thử điều hướng sang một trang khác trong app, ví dụ /meetings',
    expectedResult: '3. Ghi nhận hành vi thật, không tự chốt đúng/sai: HOẶC phiên bị chấm dứt ngay (bị đá về /login), HOẶC phiên vẫn thao tác được cho tới khi tự đăng xuất/hết hạn tự nhiên. Ghi rõ hành vi quan sát được vào báo cáo — đây là thông tin cho dev quyết định, không phải tiêu chí Pass/Fail cố định.',
  },
  {
    group: 'UC-03 Quản lý người dùng › [ST] Chuyển trạng thái — vòng đời người dùng',
    id: 'MM_INTEG_34',
    caseName: 'Chuyển ✗: bấm "Vô hiệu" hai lần liên tiếp trên tài khoản đã vô hiệu',
    priority: 'Low',
    prerequisites: 'User qa-autotest-nv-01 đang ở trạng thái vô hiệu (lặp lại MM_INTEG_29 nếu cần, KHÔNG chạy MM_INTEG_30 trước case này)',
    steps: '1. Ở dòng qa-autotest-nv-01 (đang vô hiệu), click "Vô hiệu" thêm một lần nữa',
    expectedResult: '1. Không đổi ngược trạng thái, không có lỗi giao diện. Cột "Đang dùng" vẫn giữ nguyên giá trị biểu thị đã tắt như trước khi bấm',
  },
  {
    group: 'UC-03 Quản lý người dùng › [Phân quyền] Kiểm soát truy cập',
    id: 'MM_INTEG_35',
    caseName: 'Tài khoản Nhân viên không vào được /admin/users bằng URL trực tiếp',
    priority: 'High',
    prerequisites: 'Đăng nhập bằng hkg_staff',
    steps: '1. Gõ thẳng URL https://integration-sandbox.ddns.net/admin/users',
    expectedResult: '1. Bị chuyển hướng về /meetings, không hiển thị nội dung trang Người dùng',
  },

  // ===================================================================
  // UC-04 Quản lý cuộc họp (/meetings, luồng 6 bước)
  // ===================================================================
  {
    group: 'UC-04 Quản lý cuộc họp › [EP] Lớp tương đương — tạo cuộc họp',
    id: 'MM_INTEG_36',
    caseName: 'Tạo cuộc họp thành công với đủ trường (mã tự sinh, tiêu đề, agenda)',
    priority: 'High',
    prerequisites: 'Đã đăng nhập (hkg_admin hoặc hkg_staff), đang ở /meetings\n' + EVIDENCE_NOTE,
    steps: '1. Giữ nguyên Mã cuộc họp tự sinh\n2. Nhập Tiêu đề: QA-AUTOTEST Họp kiểm thử\n3. Nhập Chương trình/agenda: Kiểm thử luồng tạo cuộc họp\n4. Click "Tạo & mở"',
    expectedResult: '4. Chuyển tới /meetings/{mã vừa tạo}. Hiển thị đúng Tiêu đề "QA-AUTOTEST Họp kiểm thử". Tab "1. Cuộc họp" đang active\n★ Ghi lại Mã cuộc họp — dùng làm dữ liệu tiền đề cho MM_INTEG_40/42/43/47. Sau khi các case đó chạy xong: xoá ở /meetings, rồi mở /lab → "Phiên họp" kiểm phiên tương ứng (mô tả "Created from partner sandbox", D-12) — nếu phiên còn sót bên MyMeeting thì ghi vào báo cáo, KHÔNG tự xoá dữ liệu tenant user_DEV mà chưa hỏi',
  },
  {
    group: 'UC-04 Quản lý cuộc họp › [EP] Lớp tương đương — tạo cuộc họp',
    id: 'MM_INTEG_37',
    caseName: 'Tạo cuộc họp thành công khi bỏ trống Agenda (optional)',
    priority: 'Medium',
    prerequisites: 'Đã đăng nhập, đang ở /meetings',
    steps: '1. Giữ nguyên Mã cuộc họp tự sinh\n2. Nhập Tiêu đề: QA-AUTOTEST Không agenda\n3. Để trống ô Chương trình/agenda\n4. Click "Tạo & mở"',
    expectedResult: '4. Chuyển tới /meetings/{mã vừa tạo}, Tiêu đề hiển thị "QA-AUTOTEST Không agenda". Vùng Chương trình/agenda hiển thị rỗng (hoặc chữ gợi ý mặc định — ghi lại nguyên văn), KHÔNG hiện thông báo lỗi ở ô Agenda và KHÔNG chèn giá trị lạ vào ô đó. Cuộc họp xuất hiện trong "Danh sách".\n★ Sau case: xoá cuộc họp (D-01)',
  },
  {
    group: 'UC-04 Quản lý cuộc họp › [EP] Lớp tương đương — tạo cuộc họp',
    id: 'MM_INTEG_38',
    caseName: 'Tạo cuộc họp khi bỏ trống Tiêu đề',
    priority: 'Medium',
    prerequisites: 'Đã đăng nhập, đang ở /meetings',
    steps: '1. Giữ nguyên Mã cuộc họp tự sinh\n2. Xoá trắng ô Tiêu đề\n3. Click "Tạo & mở"',
    expectedResult: '3. Ghi nhận hành vi thật: HOẶC bị chặn không tạo được, HOẶC tạo với tiêu đề rỗng/giá trị mặc định — không giả định trước kết quả nào đúng. Bắt buộc: không phải màn trắng, không lỗi JS chưa bắt.\n★ Nếu tạo được: sau case xoá cuộc họp (D-01)',
  },
  {
    group: 'UC-04 Quản lý cuộc họp › [ST] Chuyển trạng thái',
    id: 'MM_INTEG_39',
    caseName: 'Luồng 6 bước happy path: Cuộc họp → Tham dự → Diễn biến → Kết thúc → Bóc băng → Kết quả',
    priority: 'High',
    prerequisites: '- Cuộc họp test đã tạo (MM_INTEG_36)\n- Đã đăng nhập Phần mềm Bóc băng bằng user_DEV (MM_INTEG_11)\n- Nếu MM_INTEG_36 hoặc MM_INTEG_11 Failed/Blocked → case này ghi Blocked, không ghi Failed (E-05)',
    steps: '1. Từ trang Cuộc họp, click tab "2. Tham dự"\n2. Click tab "3. Diễn biến"\n3. Click tab "4. Kết thúc"\n4. Click tab "5. Bóc băng"\n5. Click tab "6. Kết quả"',
    expectedResult: '1. URL đổi sang /meetings/{mã}/attend. Ghi lại danh sách người tham dự hiển thị (kể cả khi rỗng — ghi "rỗng").\n2. URL đổi sang /meetings/{mã}/live. Hiển thị iframe có src trỏ tới mymeeting.vn (kiểm bằng DevTools > Elements), bên trong có nút "Bắt đầu bóc băng".\n3. URL đổi sang /meetings/{mã}/end.\n4. URL đổi sang /meetings/{mã}/boc-bang — xem MM_INTEG_41 cho phần kiểm lọc theo mã phiên.\n5. Điều hướng sang trang Kết quả của cuộc họp (ghi lại đường dẫn thật — có thể là /tasks/{taskId} nếu đã có bóc băng, xem EXPLORATORY-SANDBOX-UI-20260824.md). Nội dung hiển thị tương ứng đúng cuộc họp test — kiểm bằng Tiêu đề "QA-AUTOTEST Họp kiểm thử" xuất hiện trên trang, không phải cuộc họp khác.\n- Xuyên suốt 5 bước: không có bước nào rơi về /login hay /meetings (mất phiên giữa luồng).',
  },
  {
    group: 'UC-04 Quản lý cuộc họp › [ST] Chuyển trạng thái',
    id: 'MM_INTEG_40',
    caseName: 'Vào "Diễn biến" khi CHƯA đăng nhập Phần mềm Bóc băng',
    priority: 'High',
    prerequisites: '- Cuộc họp test đã tạo (MM_INTEG_36)\n- Trạng thái Phần mềm Bóc băng: chưa đăng nhập (MM_INTEG_12)',
    steps: '1. Vào trang cuộc họp test\n2. Click tab "3. Diễn biến"',
    expectedResult: '2. Ghi nhận hành vi thật: HOẶC chặn và nhắc đăng nhập Phần mềm Bóc băng trước, HOẶC hiển thị iframe lỗi/rỗng — không giả định trước. Bắt buộc: không phải màn trắng không rõ nguyên nhân, không lỗi JS chưa bắt',
  },
  {
    group: 'UC-04 Quản lý cuộc họp › [ST] Chuyển trạng thái',
    id: 'MM_INTEG_41',
    caseName: 'Xoá cuộc họp — biến mất khỏi danh sách, không còn mở được bằng URL trực tiếp',
    priority: 'Medium',
    prerequisites: 'Cuộc họp test độc lập đã tạo (KHÔNG dùng fixture "Họp điều hành 1/2")',
    steps: '1. Ở /meetings, click "Xóa" ở dòng cuộc họp test\n2. Xác nhận nếu có hộp thoại — nếu xuất hiện: ghi lại nguyên văn tiêu đề + nội dung rồi bấm xác nhận; nếu KHÔNG có: ghi rõ "xoá ngay không hỏi lại"\n3. Tải lại /meetings (F5)\n4. Truy cập thẳng URL /meetings/{mã cuộc họp vừa xoá}',
    expectedResult: '2. Cuộc họp không còn xuất hiện trong "Danh sách" đang mở\n3. Sau khi tải lại, cuộc họp vẫn không có trong "Danh sách"\n4. Không mở được trang chi tiết — hiển thị thông báo không tìm thấy, KHÔNG hiển thị dữ liệu cũ của cuộc họp đã xoá\n- Ghi lại: sau khi xoá cuộc họp, phiên tương ứng bên MyMeeting (mô tả "Created from partner sandbox", xem qua /lab → "Phiên họp") còn hay mất — chỉ ghi nhận, chưa kết luận (D-01/D-12)',
  },
  {
    group: 'UC-04 Quản lý cuộc họp › [EG] Đoán lỗi',
    id: 'MM_INTEG_42',
    caseName: 'Tạo lại cuộc họp với Mã cuộc họp TRÙNG mã đã tồn tại — ghi đè âm thầm (đã xác nhận thật, ứng viên bug)',
    priority: 'High',
    prerequisites: '⚠ CHỈ chạy trên cuộc họp test tự tạo. TUYỆT ĐỐI KHÔNG lặp lại trên "Họp điều hành 1" / "test - Họp điều hành 2" (đã bị ảnh hưởng một lần khi QA thăm dò 2026-08-24, mất liên kết Phiên họp/Bóc băng).\nCuộc họp test A đã tồn tại (mã X)',
    steps: '0. Trước khi tạo trùng: ghi lại Mã cuộc họp X, Tiêu đề, Mã phiên họp và Mã bóc băng hiện có của cuộc họp A (chụp màn hình làm mốc)\n1. Vào /meetings\n2. Nhập Mã cuộc họp = mã X (trùng cuộc họp A)\n3. Nhập Tiêu đề khác với cuộc họp A\n4. Click "Tạo & mở"\n5. Vào /lab, nhập Mã phiên họp đã ghi ở bước 0 vào ô "Mã phiên họp", click "Diễn biến theo mã"',
    expectedResult: '4. KHÔNG được ghi đè Tiêu đề và xoá liên kết Phiên họp/Bóc băng của cuộc họp A mà không cảnh báo. Nếu vẫn ghi đè âm thầm (Tiêu đề đổi, "Phiên họp"/"Bóc băng" chuyển thành "chưa có") như quan sát ban đầu 2026-08-24 → xác nhận lại đây là hành vi lặp lại được.\n5. Ghi rõ một trong hai: (a) phiên cũ VẪN mở được bên MyMeeting bằng mã đã ghi ⇒ chỉ mất con trỏ phía mock, dữ liệu còn; (b) phiên cũ KHÔNG còn ⇒ mất dữ liệu thật. Kết luận này bắt buộc phải có trong báo cáo trước khi trình QA ở cổng H-02 — nó quyết định mức độ nghiêm trọng của ứng viên bug.\n★ Sau case: xoá cả cuộc họp A và bản ghi đè; ghi lại Mã cuộc họp X và Mã phiên họp cũ vào báo cáo trước khi xoá (là bằng chứng cho ứng viên bug)',
  },
  {
    group: 'UC-04 Quản lý cuộc họp › [EG] Đoán lỗi',
    id: 'MM_INTEG_43',
    caseName: 'Tạo cuộc họp với Tiêu đề chứa Unicode, emoji và chuỗi rất dài (1.000 ký tự)',
    priority: 'Medium',
    prerequisites: 'Đã đăng nhập, đang ở /meetings\nCâu trả lời trực tiếp cho Q-MYM-48 (mitigation nhóm ký tự đặc biệt)',
    steps: '1. Giữ nguyên Mã cuộc họp tự sinh\n2. Nhập Tiêu đề: "QA Họp kiểm thử 🎤 <b>x</b> " + chuỗi ký tự "a" lặp lại 1.000 lần\n3. Click "Tạo & mở"',
    expectedResult: '3. Ghi nhận hành vi thật: HOẶC bị chặn kèm thông báo nêu giới hạn (ghi lại con số — đây là câu trả lời trực tiếp cho Q-MYM-48), HOẶC tạo thành công. Bắt buộc: tiêu đề hiển thị lại đúng nguyên văn phần đầu, không vỡ layout danh sách, không lỗi JS chưa bắt, và iframe "Diễn biến" vẫn nạp được với cuộc họp này.\n★ Sau case: xoá cuộc họp (D-01)',
  },
  {
    group: 'UC-04 Quản lý cuộc họp › [EG] Đoán lỗi',
    id: 'MM_INTEG_44',
    caseName: 'Reload (F5) giữa luồng 6 bước, và mở 2 tab cùng một cuộc họp',
    priority: 'Medium',
    prerequisites: 'Cuộc họp test đã tạo, đã đăng nhập Phần mềm Bóc băng',
    steps: '1. Vào tab "3. Diễn biến" của cuộc họp test\n2. Bấm F5 để reload trang\n3. Mở thêm một tab trình duyệt thứ hai, điều hướng tới CÙNG URL /meetings/{mã}/live',
    expectedResult: '2. Sau reload: không mất cuộc họp, không rơi về /login, iframe nạp lại được bình thường\n3. Ghi nhận hành vi thật (README §4.3 nói "chỉ 1 client được stream"): tab nào được phép bấm "Bắt đầu bóc băng"/stream, tab còn lại ở chế độ gì (quan sát, báo lỗi, hay cũng stream được — nếu cũng stream được thì ghi rõ, đây có thể là sai lệch so với thiết kế 1-client). Không tự kết luận đúng/sai, chỉ ghi nhận để đối chiếu với README §4.3.',
  },
  {
    group: 'UC-04 Quản lý cuộc họp › [Phân quyền] Kiểm soát truy cập',
    id: 'MM_INTEG_45',
    caseName: 'Cả hai vai trò Quản trị và Nhân viên đều thao tác được /meetings',
    priority: 'Medium',
    prerequisites: 'Có thể đăng nhập bằng hkg_staff',
    steps: '1. Đăng nhập hkg_staff\n2. Vào /meetings\n3. Tạo một cuộc họp test: Tiêu đề "QA-AUTOTEST Họp staff"',
    expectedResult: '2. Trang /meetings mở bình thường với hkg_staff — KHÔNG bị chuyển hướng, khác với /admin/users, /admin/connection, /settings và /lab (MM_INTEG_35, MM_INTEG_20, MM_INTEG_21, MM_INTEG_55). Form tạo cuộc họp hiển thị đầy đủ (Mã cuộc họp, Tiêu đề, nút "Tạo & mở") — tức vai trò Nhân viên có quyền thao tác, không chỉ quyền xem.\n3. Tạo thành công cuộc họp "QA-AUTOTEST Họp staff" — hiển thị trong "Danh sách".\n★ Sau case: xoá cuộc họp này (D-01)',
  },
  {
    group: 'UC-04 Quản lý cuộc họp › [Phân quyền] Kiểm soát truy cập',
    id: 'MM_INTEG_46',
    caseName: 'Phạm vi dữ liệu theo vai trò: Nhân viên có thấy/sửa/xoá được cuộc họp do Quản trị tạo không',
    priority: 'Medium',
    prerequisites: 'hkg_admin đã tạo một cuộc họp test (ví dụ dùng lại MM_INTEG_36)',
    steps: '1. Đăng nhập hkg_admin, tạo cuộc họp "QA-AUTOTEST Phạm vi vai trò"\n2. Đăng xuất, đăng nhập hkg_staff\n3. Vào /meetings, quan sát "Danh sách" có thấy cuộc họp vừa tạo không\n4. Nếu thấy: thử mở, thử click "Xóa"',
    expectedResult: '3. Ghi nhận hành vi thật: staff CÓ thấy hay KHÔNG thấy cuộc họp do admin tạo trong "Danh sách" (mock hiện chưa rõ có phân tách theo người tạo hay dùng chung 1 danh sách toàn tenant — đây chính là câu cần trả lời).\n4. Nếu thấy được: ghi rõ có mở được/sửa được/xoá được hay không. Đây là phép đo, chưa có kỳ vọng đúng/sai định trước — ghi kết quả thật vào báo cáo cho QA đánh giá có phải là thiếu sót phân quyền không.\n★ Sau case: xoá cuộc họp "QA-AUTOTEST Phạm vi vai trò" bằng tài khoản còn xoá được (D-01)',
  },
  // [ET] Charter ET-01 — xem charters_sandbox-ui_20260824.md, không phải TC

  // ===================================================================
  // UC-05 "/lab" — Thử nghiệm (widget tester) — chỉ Quản trị
  // ===================================================================
  {
    group: 'UC-05 "/lab" — Thử nghiệm › [CL] Mở nhanh — mở đúng widget MyMeeting',
    id: 'MM_INTEG_47',
    caseName: 'Nút "Phiên họp" mở đúng widget Quản lý phiên trực tuyến',
    priority: 'Medium',
    prerequisites: '- Đăng nhập hkg_admin\n- Đã đăng nhập Phần mềm Bóc băng bằng user_DEV (MM_INTEG_11) — nếu chưa, mọi widget ở /lab sẽ hiện màn đăng nhập MyMeeting và case ghi Blocked, không ghi Failed\n- Đang ở /lab\n- Trước khi bấm: đếm ở /meetings số cuộc họp có trường "Phiên họp" khác "chưa có" → ghi lại là N\n' + EVIDENCE_NOTE,
    steps: '1. Click nút "Phiên họp" trong khối "Mở nhanh"',
    expectedResult: '1. Hiển thị iframe "Quản lý phiên trực tuyến" của MyMeeting. Danh sách chứa ít nhất N phiên mang mô tả "Created from partner sandbox" (D-12) — ghi lại số đếm thật. Nếu lệch với N, ghi rõ lệch bao nhiêu và theo chiều nào; KHÔNG kết luận đúng/sai ngay (có thể do phiên tạo ngoài lượt này).',
  },
  {
    group: 'UC-05 "/lab" — Thử nghiệm › [CL] Mở nhanh — mở đúng widget MyMeeting',
    id: 'MM_INTEG_48',
    caseName: 'Nút "Diễn biến theo mã" mở đúng phiên theo Mã phiên họp đã nhập',
    priority: 'Medium',
    prerequisites: '- Đăng nhập hkg_admin, đã đăng nhập Phần mềm Bóc băng bằng user_DEV, đang ở /lab\n- Dùng Mã phiên họp của CUỘC HỌP TEST tự tạo (lấy ở tab "1. Cuộc họp" của cuộc họp tạo ở MM_INTEG_36, sau khi đã vào "3. Diễn biến" ít nhất một lần để phiên được sinh ra). TUYỆT ĐỐI KHÔNG dùng mã phiên của "Họp điều hành 1" / "test - Họp điều hành 2" (fixture thật, đã bị ảnh hưởng một lần)\n- Ghi lại giá trị mã đã dùng vào cột kết quả',
    steps: '1. Nhập Mã phiên họp (đã ghi ở tiền đề) vào ô "Mã phiên họp" trong khối "Ngữ cảnh"\n2. Click "Diễn biến theo mã"',
    expectedResult: '2. Iframe Diễn biến hiển thị đúng phiên vừa nhập — đối chiếu bằng tên phiên/Mã phiên hiển thị bên trong iframe khớp giá trị đã ghi ở tiền đề. Không hiển thị nội dung của phiên khác, không hiện danh sách nhiều phiên.',
  },
  {
    group: 'UC-05 "/lab" — Thử nghiệm › [CL] Mở nhanh — mở đúng widget MyMeeting',
    id: 'MM_INTEG_49',
    caseName: 'Nút "Bóc băng mới" mở đúng widget tạo bóc băng',
    priority: 'Medium',
    prerequisites: '- Đăng nhập hkg_admin, đã đăng nhập Phần mềm Bóc băng bằng user_DEV, đang ở /lab',
    steps: '1. Click nút "Bóc băng mới"',
    expectedResult: '1. Iframe nạp được với src trỏ tới mymeeting.vn (kiểm DevTools > Elements). Bên trong hiển thị đúng widget <tên widget nguyên văn — điền khi có bằng chứng> với ít nhất một control đặc trưng: nút "Tải lên"/ô chọn file. Không hiện màn đăng nhập MyMeeting, không khung trắng, không lỗi đỏ ở Console.',
  },
  {
    group: 'UC-05 "/lab" — Thử nghiệm › [CL] Mở nhanh — mở đúng widget MyMeeting',
    id: 'MM_INTEG_50',
    caseName: 'Nút "Danh sách bóc băng" mở đúng widget danh sách',
    priority: 'Medium',
    prerequisites: '- Đăng nhập hkg_admin, đã đăng nhập Phần mềm Bóc băng bằng user_DEV, đang ở /lab',
    steps: '1. Click nút "Danh sách bóc băng"',
    expectedResult: '1. Iframe nạp được với src trỏ tới mymeeting.vn (kiểm DevTools > Elements). Bên trong hiển thị đúng widget <tên widget nguyên văn — điền khi có bằng chứng> với ít nhất một control đặc trưng: cột "Trạng thái" và ô tìm kiếm. Không hiện màn đăng nhập MyMeeting, không khung trắng, không lỗi đỏ ở Console.',
  },
  {
    group: 'UC-05 "/lab" — Thử nghiệm › [CL] Mở nhanh — mở đúng widget MyMeeting',
    id: 'MM_INTEG_51',
    caseName: 'Nút "Bóc băng theo mã" mở đúng bóc băng theo Mã bóc băng đã nhập',
    priority: 'Medium',
    prerequisites: '- Đăng nhập hkg_admin, đã đăng nhập Phần mềm Bóc băng bằng user_DEV, đang ở /lab\n- Mã bóc băng lấy từ bản bóc băng do chính lượt test tạo (MM_INTEG_49 hoặc ET-01) — KHÔNG dùng bản bóc băng của "Họp điều hành 1/2"\n- Ghi lại giá trị mã đã dùng vào cột kết quả',
    steps: '1. Nhập Mã bóc băng (đã ghi ở tiền đề) vào ô "Mã bóc băng" trong khối "Ngữ cảnh"\n2. Click "Bóc băng theo mã"',
    expectedResult: '2. Hiển thị đúng iframe chi tiết bóc băng có mã vừa nhập — đối chiếu Mã bóc băng hiển thị trong iframe với giá trị đã nhập.',
  },
  {
    group: 'UC-05 "/lab" — Thử nghiệm › [CL] Mở nhanh — mở đúng widget MyMeeting',
    id: 'MM_INTEG_52',
    caseName: 'Nút "Cấu hình" mở đúng widget cấu hình ứng dụng (chỉ kiểm nạp được, không mở dữ liệu cá nhân)',
    priority: 'Low',
    prerequisites: '- Đăng nhập hkg_admin, đã đăng nhập Phần mềm Bóc băng bằng user_DEV, đang ở /lab\n- ⚠ D-04: widget Cấu hình là màn cấu hình gốc của MyMeeting, chứa tab "Quản lý Người nói" với tên thật và hồ sơ giọng. Chỉ kiểm widget có nạp được hay không. KHÔNG mở tab Người nói, KHÔNG mở hồ sơ nào, KHÔNG chụp ảnh vùng danh sách, KHÔNG chép tên vào file kết quả.',
    steps: '1. Click nút "Cấu hình"',
    expectedResult: '1. Iframe nạp được, có src trỏ tới mymeeting.vn (kiểm bằng DevTools > Elements), hiển thị tiêu đề màn Cấu hình. Không lỗi JS chưa bắt ở Console. Bằng chứng: chỉ chụp phần khung + tiêu đề, che phần nội dung danh sách.',
  },
  {
    group: 'UC-05 "/lab" — Thử nghiệm › [EG] Đoán lỗi',
    id: 'MM_INTEG_53',
    caseName: 'Nhập mã không tồn tại vào ô Mã phiên họp rồi "Mở theo mã đã nhập"',
    priority: 'Medium',
    prerequisites: 'Đăng nhập hkg_admin, đang ở /lab',
    steps: '1. Ở khối "Ngữ cảnh", nhập vào ô Mã phiên họp giá trị không tồn tại: KHONG-TON-TAI-999\n2. Click "Mở theo mã đã nhập"',
    expectedResult: '2. Hiển thị thông báo không tìm thấy rõ ràng — không phải màn trắng hoặc lỗi giao diện không rõ nghĩa\n- Ghi lại tên chính xác của ô đã dùng vào cột kết quả',
  },
  {
    group: 'UC-05 "/lab" — Thử nghiệm › [Phân quyền] Kiểm soát truy cập',
    id: 'MM_INTEG_54',
    caseName: 'Tài khoản Nhân viên không vào được /lab bằng URL trực tiếp',
    priority: 'High',
    prerequisites: 'Đăng nhập bằng hkg_staff',
    steps: '1. Gõ thẳng URL https://integration-sandbox.ddns.net/lab',
    expectedResult: '1. Bị chuyển hướng về /meetings',
  },
  // [ET] Charter ET-02 — xem charters_sandbox-ui_20260824.md, không phải TC
];

async function main() {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Test Cases');
  ws.columns = COLS;

  const headerRow = ws.getRow(1);
  headerRow.height = 30;
  COLS.forEach((_, i) => {
    const cell = headerRow.getCell(i + 1);
    cell.fill = HEADER_FILL;
    cell.font = { ...WHITE_FONT, size: 11 };
    cell.alignment = { ...WRAP_TOP, horizontal: 'center' };
  });

  let lastDataRow = 1;
  let currentGroup = null;
  const seenIds = new Set();
  const seenGroups = new Set();
  const seenNames = new Set();
  let expectedNext = 1;

  for (const tc of TEST_CASES) {
    const num = parseInt(tc.id.split('_').pop(), 10);
    if (num !== expectedNext) {
      throw new Error(`ID không liên tục: kỳ vọng MM_INTEG_${String(expectedNext).padStart(2, '0')}, gặp ${tc.id}`);
    }
    expectedNext += 1;
    if (seenIds.has(tc.id)) throw new Error(`ID trùng: ${tc.id}`);
    seenIds.add(tc.id);

    if (seenNames.has(tc.caseName)) throw new Error(`Tên case trùng: "${tc.caseName}" (${tc.id})`);
    seenNames.add(tc.caseName);

    if (tc.group !== currentGroup) {
      if (seenGroups.has(tc.group)) {
        throw new Error(`Nhóm bị mở lại: "${tc.group}" (tại ${tc.id}) — chèn TC sai chỗ, phải nằm liền trong nhóm`);
      }
      seenGroups.add(tc.group);
      currentGroup = tc.group;
      const groupRow = ws.addRow([tc.group]);
      ws.mergeCells(`A${groupRow.number}:H${groupRow.number}`);
      const cell = groupRow.getCell(1);
      cell.fill = MODULE_FILL;
      cell.font = { ...WHITE_FONT, size: 11 };
      cell.alignment = { wrapText: true, vertical: 'middle', horizontal: 'left' };
      groupRow.height = 22;
    }

    const row = ws.addRow({
      id: tc.id,
      caseName: tc.caseName,
      priority: tc.priority,
      prerequisites: tc.prerequisites,
      steps: tc.steps,
      expectedResult: tc.expectedResult,
      resultDev: '',
      resultStg: '',
    });

    const lineCount = Math.max(
      (tc.steps || '').split('\n').length,
      (tc.expectedResult || '').split('\n').length,
      (tc.prerequisites || '').split('\n').length,
    );
    row.height = Math.max(20, lineCount * 16);
    COLS.forEach((_, i) => { row.getCell(i + 1).alignment = WRAP_TOP; });

    lastDataRow = row.number;
  }

  for (let r = 2; r <= lastDataRow; r++) {
    ['G', 'H'].forEach(col => {
      ws.getCell(`${col}${r}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: ['"Passed,Failed,Blocked,Not test"'],
      };
    });
  }

  // Sheet 2 — dấu vân tay môi trường (E-02) + quy ước cột
  const info = wb.addWorksheet('Thông tin lượt chạy');
  info.columns = [{ key: 'label', width: 22 }, { key: 'value', width: 100 }];
  const infoRows = [
    ['Môi trường', 'MOCK NỘI BỘ — https://integration-sandbox.ddns.net/ (decisions.md D-12). KHÔNG phải hệ thật của khách; PASS ở đây không chứng minh khớp hệ khách.'],
    ['Hệ liên kết', 'https://mymeeting.vn và https://mymeeting.vn:8443 (staging)'],
    ['Phiên bản', '⚠ chưa xác định — hệ không lộ phiên bản (Q-MYM-41)'],
    ['Thời điểm chạy', '<điền khi chạy>'],
    ['Tài khoản', 'hkg_admin / hkg_staff (mock) · user_DEV (MyMeeting) — alias, giá trị ở account.md (D-04)'],
    ['Quy ước cột', '"Kết quả Dev" = lượt chạy trên mock sandbox. "Kết quả Stg" = Not test cho toàn bộ bộ này (chưa có hệ khách thật — D-12, Q-MYM-05).'],
  ];
  infoRows.forEach(([label, value]) => {
    const row = info.addRow({ label, value });
    row.getCell(1).font = { bold: true };
    row.getCell(2).alignment = { wrapText: true };
  });

  await wb.xlsx.writeFile(OUTPUT_PATH);
  console.log(`✓ Đã tạo: ${OUTPUT_PATH} (${TEST_CASES.length} test cases)`);
}

main().catch(err => { console.error(err); process.exit(1); });

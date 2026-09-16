// Bộ TC «Lắng nghe dân nói» — RFT Excel 2026-09-15, LN_171 … LN_214
// Sửa Jordan · QA «tất cả» + duyệt TC phát sinh LN_205…214 (2026-09-15).
//
// Phạm vi: Web only · STT Excel 5(+Q-86), 6, 7, 9, 10, 11, 16
// Trích STT: docs/RFT-EXCEL-2026-09-15.md

const {
  CHUA_BUILD,
  PHAN_BIET_BLOCKED,
  don,
  donChuoi,
  fixture,
  TK_DAN,
  TK_MTTQ,
} = require('./_chung');

const WEB_ONLY =
  '- Phạm vi đợt RFT: **chỉ Web** (D-RFT-84 / QA 2026-09-15). App không thuộc bộ này';

const SEED_9 =
  'nông dân · công nhân · Cán bộ công chức viên chức · Thanh niên · phụ nữ · ' +
  'người cao tuổi · Cựu chiến binh · doanh nghiệp/HTX · Cử tri';

const CANH_BAO_5 =
  '- Nội dung 5 ý theo Excel STT 9 «Cảnh báo phía trên phần gửi» (bản đối chiếu):\n' +
  '  1) Nội dung phản ánh phải trung thực, chính xác, có căn cứ rõ ràng.\n' +
  '  2) Ghi rõ địa điểm, thời gian xảy ra sự việc.\n' +
  '  3) Không sử dụng ngôn từ xúc phạm, kích động, vi phạm pháp luật.\n' +
  '  4) Cung cấp đầy đủ thông tin liên hệ (họ tên, số điện thoại/email) để cơ quan chức năng phản hồi.\n' +
  '  5) Người phản ánh chịu trách nhiệm trước pháp luật về nội dung đã cung cấp.';

const PROBE_CHUA =
  '- Probe 2026-09-09 (`results/20260909-feature-matrix/MATRIX.md`) đo field/danh mục/cảnh báo = CHƯA build →\n' +
  '  BLOCKED là kết cục dự kiến cho đến khi Dev báo đã build, không phải bug mới tự suy';

const EX = (stt, tieuDe) =>
  `Excel STT ${stt} «${tieuDe}» — đối chiếu docs/RFT-EXCEL-2026-09-15.md (Q-MTTQ-91 nếu lệch Sheet)`;

module.exports = [
  // ══════════════ UC-00 Field «Bạn thuộc đối tượng» (Excel STT 5 · D-RFT-86) ══════════════
  {
    group: 'UC-00 Field «Bạn thuộc đối tượng» (Excel STT 5) › [EP] Lớp tương đương — chọn đối tượng',
    id: 'LN_171',
    caseName: 'Gửi kiến nghị thành công khi chọn đúng 1 đối tượng «Thanh niên»',
    priority: 'High',
    prerequisites:
      `${TK_DAN}\n${WEB_ONLY}\n` +
      `- Form gửi kiến nghị Web có trường «Bạn thuộc đối tượng» (bắt buộc, multi-select — ${EX(5, 'Bạn thuộc đối tượng')}).\n` +
      `${PHAN_BIET_BLOCKED}\n${PROBE_CHUA}\n` +
      `- Double submit form gửi: đã phủ LN_68 / LN_165 (bộ cũ) — không lặp trong case này.\n` +
      `${fixture('DT1', 'LN_171', 'LN_175')}\n${CHUA_BUILD}`,
    steps:
      '1. Đăng nhập dan_A, mở form gửi kiến nghị\n' +
      '2. Chọn đúng 1 giá trị: «Thanh niên»; điền đủ field bắt buộc khác với tiền tố QA-AUTOTEST-DT1-\n' +
      '3. Gửi hồ sơ; ghi mã HS\n' +
      '4. Mở màn xem chi tiết HS (nhãn «Đối tượng»)',
    expectedResult:
      '3. Gửi thành công, có mã hồ sơ\n' +
      '4. Chi tiết hiển thị «Đối tượng» = Thanh niên (không rỗng)\n' +
      `${don('hồ sơ nếu chưa tới case đóng chuỗi')}`,
  },
  {
    group: 'UC-00 Field «Bạn thuộc đối tượng» (Excel STT 5) › [EP] Lớp tương đương — chọn đối tượng',
    id: 'LN_172',
    caseName: 'Gửi kiến nghị thành công khi chọn nhiều đối tượng «Thanh niên» + «phụ nữ»',
    priority: 'High',
    prerequisites:
      `${TK_DAN}\n${WEB_ONLY}\n` +
      `- Nếu LN_171 Failed/Blocked → case này ghi Blocked (không ghi Failed)\n` +
      `- ${EX(5, 'Bạn thuộc đối tượng')}: cho phép chọn 1 hoặc nhiều\n${PROBE_CHUA}\n${CHUA_BUILD}`,
    steps:
      '1. Mở form gửi kiến nghị\n' +
      '2. Chọn đồng thời «Thanh niên» và «phụ nữ»; điền QA-AUTOTEST-DT1-\n' +
      '3. Gửi; mở chi tiết HS',
    expectedResult:
      '3. Gửi thành công; chi tiết «Đối tượng» có đủ cả hai giá trị đã chọn (thứ tự có thể khác)\n' +
      '   - Chỉ lưu 1 trong 2: Failed',
  },
  {
    group: 'UC-00 Field «Bạn thuộc đối tượng» (Excel STT 5) › [EP] Lớp tương đương — chọn đối tượng',
    id: 'LN_173',
    caseName: 'Gửi thất bại khi bỏ trống «Bạn thuộc đối tượng»',
    priority: 'High',
    prerequisites:
      `${TK_DAN}\n${WEB_ONLY}\n` +
      `- ${EX(5, 'Bạn thuộc đối tượng')}: bắt buộc nhập\n` +
      `- Nếu LN_171 Blocked (không có field) → Blocked\n${PROBE_CHUA}\n${CHUA_BUILD}`,
    steps:
      '1. Mở form gửi kiến nghị\n' +
      '2. Không chọn đối tượng nào; điền hợp lệ các field bắt buộc còn lại (tiền tố QA-AUTOTEST-)\n' +
      '3. Bấm Gửi; ghi thông báo',
    expectedResult:
      '3. Hệ chặn gửi; thông báo trỏ trường đối tượng (hoặc tương đương bắt buộc)\n' +
      '   - Không tạo hồ sơ mới với đối tượng rỗng\n' +
      '   - Vẫn gửi được: Failed',
  },
  {
    group: 'UC-00 Field «Bạn thuộc đối tượng» (Excel STT 5) › [EP] Lớp tương đương — nguồn danh mục',
    id: 'LN_174',
    caseName: 'Danh sách chọn trên form khớp seed danh mục đối tượng (đối chiếu đủ 9 tên)',
    priority: 'High',
    prerequisites:
      `${TK_DAN}\n${WEB_ONLY}\n` +
      `- Seed chuẩn ${EX(7, 'Danh mục đối tượng + seed')}: ${SEED_9}\n` +
      `- Nếu LN_171 Blocked → Blocked\n` +
      `- Nếu LN_182 đã tạo bản ghi QA-AUTOTEST-DT-CAT: loại trừ bản ghi đó khi đối chiếu, ghi rõ trong evidence\n` +
      `${PROBE_CHUA}\n${CHUA_BUILD}`,
    steps:
      '1. Mở form gửi kiến nghị, mở control «Bạn thuộc đối tượng»\n' +
      '2. Ghi toàn bộ option hiện có\n' +
      '3. Đối chiếu với 9 tên seed (khớp chữ, ghi lệch viết hoa/dấu nếu có)',
    expectedResult:
      '3. Có đủ 9 giá trị seed; không thiếu tên trong danh sách Excel STT 7\n' +
      '   - Thiếu ≥1 seed: Failed (trừ khi admin đã ẩn có chủ đích — ghi rõ)\n' +
      '   - Lệch viết hoa/dấu (vd «phụ nữ» vs «Phụ nữ»): ghi nguyên văn UI vào evidence, mở Q-MTTQ-92;\n' +
      '     KHÔNG tự chuẩn hoá rồi Pass, cũng không Failed vì chính tả khi BA chưa chốt (K-01)',
  },
  {
    group: 'UC-00 Field «Bạn thuộc đối tượng» (Excel STT 5) › [CL] Checklist — multi-select',
    id: 'LN_175',
    caseName: 'Bỏ chọn một đối tượng đã chọn rồi gửi — chỉ còn đối tượng còn lại',
    priority: 'Medium',
    prerequisites:
      `${TK_DAN}\n${WEB_ONLY}\n` +
      `- Case đóng chuỗi fixture DT1\n` +
      `- Nếu LN_172 Failed/Blocked → case này ghi Blocked\n${PROBE_CHUA}\n${CHUA_BUILD}`,
    steps:
      '1. Trên form chọn «Thanh niên» + «phụ nữ»\n' +
      '2. Bỏ chọn «phụ nữ», giữ «Thanh niên»\n' +
      '3. Gửi HS QA-AUTOTEST-DT1-; mở chi tiết',
    expectedResult:
      `3. Chi tiết chỉ còn «Thanh niên», không còn «phụ nữ»\n${donChuoi('DT1')}`,
  },

  // ══════════════ UC-01 Dashboard dân (Excel STT 6 · D-RFT-85) ══════════════
  {
    group: 'UC-01 Dashboard dân không hiện đối tượng (Excel STT 6) › [EG] Đoán lỗi — lộ đối tượng',
    id: 'LN_176',
    caseName: 'Dashboard dân không hiện nhãn/cột đối tượng cạnh hồ sơ đã gắn «Thanh niên»',
    priority: 'High',
    prerequisites:
      `${TK_DAN}\n${WEB_ONLY}\n` +
      `${fixture('DASH', 'LN_176', 'LN_178')}\n` +
      `- Tạo HS QA-AUTOTEST-DASH gắn đối tượng «Thanh niên». Nội dung HS không chứa chữ «Thanh niên»/«đối tượng».\n` +
      `- D-RFT-85: Dashboard = dashboard người dân (không phải Tổng quan admin)\n` +
      `- Nếu không vào được dashboard dân → BLOCKED\n${PROBE_CHUA}\n${CHUA_BUILD}`,
    steps:
      '1. Đăng nhập dan_A, tạo HS fixture DASH (nếu chưa có), mở Dashboard dân\n' +
      '2. Tìm thẻ/dòng hồ sơ QA-AUTOTEST-DASH\n' +
      '3. Quan sát mọi nhãn, cột, badge, tooltip, filter liên quan đối tượng trên Dashboard\n' +
      '4. Chụp ảnh vùng hồ sơ trên Dashboard',
    expectedResult:
      `3–4. Không có nhãn/cột/badge «Đối tượng» / tên đối tượng gắn cạnh hồ sơ trên Dashboard dân\n` +
      `   - Hiện đối tượng trên Dashboard: Failed (${EX(6, 'Không hiển thị đối tượng trên Dashboard')})\n` +
      `   - KHÔNG dọn HS ở case này (chuỗi DASH → LN_178)`,
  },
  {
    group: 'UC-01 Dashboard dân không hiện đối tượng (Excel STT 6) › [EG] Đoán lỗi — lộ đối tượng',
    id: 'LN_177',
    caseName: 'Đối chứng: chi tiết HS vẫn hiện «Đối tượng» = Thanh niên trong khi Dashboard không hiện',
    priority: 'High',
    prerequisites:
      `${TK_DAN}\n${WEB_ONLY}\n` +
      `- Dùng chung fixture QA-AUTOTEST-DASH-<timestamp> (LN_176…LN_178), KHÔNG dọn giữa chuỗi\n` +
      `- Nếu LN_176 Failed/Blocked → case này ghi Blocked\n${PROBE_CHUA}\n${CHUA_BUILD}`,
    steps:
      '1. Từ cùng tài khoản, mở chi tiết HS fixture DASH\n' +
      '2. Ghi giá trị trường «Đối tượng»\n' +
      '3. Quay Dashboard dân, xác nhận lại không lộ đối tượng',
    expectedResult:
      '2. Chi tiết CÓ «Đối tượng» = Thanh niên (chứng minh dữ liệu đã lưu)\n' +
      '3. Dashboard dân vẫn không hiện đối tượng\n' +
      '   - Chi tiết cũng không có đối tượng: Blocked (tiền đề STT 5/6)\n' +
      '   - Dashboard lộ mà chi tiết có: Failed STT 6',
  },
  {
    group: 'UC-01 Dashboard dân không hiện đối tượng (Excel STT 6) › [EG] Đoán lỗi — lộ đối tượng',
    id: 'LN_178',
    caseName: 'HS nhiều đối tượng (Thanh niên + phụ nữ) — Dashboard dân vẫn không lộ tên đối tượng',
    priority: 'Medium',
    prerequisites:
      `${TK_DAN}\n${WEB_ONLY}\n` +
      `- Case đóng chuỗi fixture DASH\n` +
      `- Nếu LN_176 Failed/Blocked → Blocked\n` +
      `- Có thể tạo thêm HS DASH-multi hoặc cập nhật fixture cùng chuỗi; nội dung không chứa tên đối tượng\n` +
      `${PROBE_CHUA}\n${CHUA_BUILD}`,
    steps:
      '1. Tạo/gửi HS QA-AUTOTEST-DASH chọn Thanh niên + phụ nữ (hoặc HS phụ trong cùng chuỗi)\n' +
      '2. Mở Dashboard dân, quét vùng hồ sơ (kể cả mở rộng thẻ nếu có)\n' +
      '3. Mở chi tiết để đối chứng còn đủ 2 đối tượng',
    expectedResult:
      `2. Dashboard không hiện bất kỳ tên đối tượng nào của HS\n` +
      `3. Chi tiết vẫn đủ 2 đối tượng\n${donChuoi('DASH')}`,
  },

  // ══════════════ UC-02 Danh mục + seed (Excel STT 7) ══════════════
  {
    group: 'UC-02 Danh mục «đối tượng» + seed (Excel STT 7) › [EP] Lớp tương đương — presence & seed',
    id: 'LN_179',
    caseName: 'Phân hệ Danh mục có mục «đối tượng» (cấu hình được)',
    priority: 'High',
    prerequisites:
      `- Tài khoản admin/cán bộ có quyền Danh mục (alias \`admin_A\` hoặc tương đương, tra account.md)\n` +
      `${WEB_ONLY}\n${PHAN_BIET_BLOCKED}\n${PROBE_CHUA}\n${CHUA_BUILD}`,
    steps:
      '1. Đăng nhập tài khoản có quyền Danh mục\n' +
      '2. Mở phân hệ Danh mục\n' +
      '3. Tìm mục «đối tượng» / «Đối tượng»',
    expectedResult:
      `3. Có danh mục «đối tượng» mở được danh sách cấu hình\n` +
      `   - Màn/menu chứa chức năng không tồn tại (404 / không có menu): BLOCKED chưa build\n` +
      `   - AccessDenied: BLOCKED quyền, ghi alias đã dùng\n` +
      `   - Màn Danh mục đã mở nhưng thiếu mục đối tượng: Failed (${EX(7, 'Danh mục đối tượng + seed')})`,
  },
  {
    group: 'UC-02 Danh mục «đối tượng» + seed (Excel STT 7) › [EP] Lớp tương đương — presence & seed',
    id: 'LN_180',
    caseName: 'Seed đủ 9 giá trị đối tượng đúng danh sách Excel STT 7',
    priority: 'High',
    prerequisites:
      `- Nếu LN_179 Failed/Blocked → case này ghi Blocked\n` +
      `- Danh sách seed: ${SEED_9}\n` +
      `- Nếu LN_182 đã tạo bản ghi QA-AUTOTEST-DT-CAT: loại trừ khi đối chiếu\n` +
      `${WEB_ONLY}\n${CHUA_BUILD}`,
    steps:
      '1. Mở danh sách danh mục đối tượng\n' +
      '2. Ghi toàn bộ bản ghi hiện có (kể cả trang 2 nếu có)\n' +
      '3. Tick từng tên seed Excel STT 7',
    expectedResult:
      '3. Đủ 9 tên seed; ghi bảng đối chiếu từng dòng\n' +
      '   - Thiếu tên: Failed\n' +
      '   - Thừa tên ngoài seed (trừ QA-AUTOTEST): ghi nhận',
  },
  {
    group: 'UC-02 Danh mục «đối tượng» + seed (Excel STT 7) › [EP] Lớp tương đương — dùng trên form',
    id: 'LN_181',
    caseName: 'Giá trị seed «Cử tri» chọn được trên form gửi và lưu ra chi tiết',
    priority: 'High',
    prerequisites:
      `${TK_DAN}\n${WEB_ONLY}\n` +
      `- Nếu LN_180 Failed (thiếu Cử tri) hoặc Blocked → Blocked\n${CHUA_BUILD}`,
    steps:
      '1. Form gửi: chọn «Cử tri», gửi HS QA-AUTOTEST-DM-\n' +
      '2. Mở chi tiết, đọc Đối tượng',
    expectedResult:
      `2. Đối tượng = Cử tri\n${don('HS QA-AUTOTEST-DM-')}`,
  },
  {
    group: 'UC-02 Danh mục «đối tượng» + seed (Excel STT 7) › [EG] Đoán lỗi — CRUD quan sát (D-RFT-87)',
    id: 'LN_182',
    caseName: 'Quan sát: danh mục có thêm/sửa/xoá (hoặc ẩn) đối tượng QA-AUTOTEST-* không',
    priority: 'Medium',
    prerequisites:
      `- D-RFT-87 chưa chốt CRUD → case ĐO, không chấm đạt/không đạt theo «phải có nút»\n` +
      `- Thứ tự bắt buộc: chạy SAU khi LN_174 và LN_180 đã ghi xong bảng đối chiếu seed.\n` +
      `  Nếu buộc chạy trước → LN_174/LN_180 phải đọc lại danh sách sau khi LN_183 dọn xong\n` +
      `- Alias admin_A\n${WEB_ONLY}\n${CHUA_BUILD}`,
    steps:
      '1. Trên danh mục đối tượng, tìm nút Thêm / Sửa / Xoá / Ẩn\n' +
      '2. Nếu có Thêm: tạo «QA-AUTOTEST-DT-CAT-<timestamp>», lưu\n' +
      '3. Nếu có Sửa/Xoá: thử trên đúng bản ghi QA-AUTOTEST vừa tạo (không đụng seed thật)\n' +
      '4. Ghi bảng: thao tác · có/không · kết quả',
    expectedResult:
      '4. Bảng quan sát đủ; khối sàn: không 5xx · không xoá nhầm seed thật\n' +
      '   - Không Fail chỉ vì thiếu nút CRUD (D-RFT-87)\n' +
      `   - Nếu tạo được bản ghi: ★ phải dọn ở LN_183 (D-01)\n` +
      `${don('bản ghi QA-AUTOTEST-DT-CAT nếu tạo được và chưa tới LN_183')}`,
  },
  {
    group: 'UC-02 Danh mục «đối tượng» + seed (Excel STT 7) › [GATE-CLEANUP] Cổng dọn dữ liệu',
    id: 'LN_183',
    caseName: 'Cleanup verify bản ghi danh mục QA-AUTOTEST (tick đã xoá + Lọc nếu có)',
    priority: 'High',
    prerequisites:
      `- Cổng cleanup (không đếm là TC sản phẩm kỹ thuật EG) — chỉ chạy nếu LN_182 đã tạo được bản ghi; không thì Not test\n` +
      `${WEB_ONLY}\n${CHUA_BUILD}`,
    steps:
      '1. Xoá/ẩn bản ghi QA-AUTOTEST-DT-CAT đã tạo\n' +
      '2. Mở lại list; nếu có cờ «hiển thị đã xoá» → tick + Lọc\n' +
      '3. Xác nhận không còn ở chế độ thường; ghi trạng thái ở chế độ đã xoá',
    expectedResult:
      '3. Dọn sạch theo D-02; thất bại → CLEANUP_FAILED',
  },

  // ══════════════ UC-03 Cảnh báo (Excel STT 9 · D-RFT-88) ══════════════
  {
    group: 'UC-03 Cảnh báo trên form gửi (Excel STT 9) › [EP] Lớp tương đương — nội dung cảnh báo',
    id: 'LN_184',
    caseName: 'Phía trên form gửi có khối «Lưu ý khi gửi phản ánh, kiến nghị» đủ 5 ý',
    priority: 'High',
    prerequisites:
      `- Mở được form gửi kiến nghị Web (đã login dan_A nếu hệ bắt buộc)\n` +
      `- Mở rộng LN_56 (bộ cũ): LN_56 đo có/không khối + ổn định sau tải lại; LN_184 đo ĐỦ 5 ý theo Excel STT 9.\n` +
      `  Chạy LN_56 trước nếu cùng batch; LN_184 không chỉ lặp presence.\n` +
      `${CANH_BAO_5}\n${WEB_ONLY}\n${PHAN_BIET_BLOCKED}\n${PROBE_CHUA}\n${CHUA_BUILD}`,
    steps:
      '1. Mở trang/form gửi phản ánh kiến nghị\n' +
      '2. Tìm khối cảnh báo / «Lưu ý khi gửi…» phía trên phần gửi\n' +
      '3. Đối chiếu từng ý với danh sách 5 ý ở Điều kiện tiên quyết; ghi ý nào thiếu',
    expectedResult:
      `2–3. Có khối cảnh báo; đủ 5 ý (diễn đạt gần đúng nhưng đủ nghĩa từng bullet)\n` +
      `   - Form đã mở nhưng thiếu khối/thiếu ý: Failed (${EX(9, 'Cảnh báo phía trên phần gửi')})\n` +
      `   - Form/màn gửi không tồn tại: BLOCKED chưa build\n` +
      `   - D-RFT-88: KHÔNG yêu cầu checkbox xác nhận`,
  },
  {
    group: 'UC-03 Cảnh báo trên form gửi (Excel STT 9) › [EP] Lớp tương đương — vị trí',
    id: 'LN_185',
    caseName: 'Khối cảnh báo nằm phía trên phần gửi, không chỉ ở footer hay trang Hướng dẫn',
    priority: 'Medium',
    prerequisites:
      `- Nếu LN_184 Failed/Blocked → case này ghi Blocked\n${WEB_ONLY}\n${CHUA_BUILD}`,
    steps:
      '1. Trên cùng màn form gửi, xác định vị trí khối cảnh báo so với các field nhập\n' +
      '2. Kiểm footer / menu Hướng dẫn riêng — ghi nếu chỉ có ở đó',
    expectedResult:
      `1. Cảnh báo nằm phía trên (hoặc đầu) phần gửi phản ánh trên cùng form\n` +
      `   - Chỉ có ở trang Hướng dẫn, form gửi không có: Failed (${EX(9, 'Cảnh báo phía trên phần gửi')})`,
  },
  {
    group: 'UC-03 Cảnh báo trên form gửi (Excel STT 9) › [EG] Đoán lỗi — hiển thị',
    id: 'LN_186',
    caseName: 'Nội dung cảnh báo đọc được đủ trên viewport desktop, không bị cắt mất ý',
    priority: 'Medium',
    prerequisites:
      `- Nếu LN_184 Failed/Blocked → case này ghi Blocked\n${WEB_ONLY}\n${CHUA_BUILD}`,
    steps:
      '1. Đặt viewport 1920×1080, sau đó lặp lại ở 1366×768 (cấu hình môi trường QA, không phải ngưỡng spec — ghi cả hai)\n' +
      '2. Đọc toàn bộ 5 ý không cần hover ẩn; cuộn trang và tải lại\n' +
      '3. Chụp ảnh khối cảnh báo',
    expectedResult:
      '2–3. Đủ 5 ý đọc được ở cả hai viewport; sau cuộn/tải lại khối vẫn hiển thị (đối chứng LN_56)\n' +
      '   - Phải bấm «xem thêm» vẫn Pass nếu mở ra đủ 5 ý; không mở được hết: Failed',
  },

  // ══════════════ UC-04 Báo cáo (Excel STT 10 · Q-75) ══════════════
  {
    group: 'UC-04 Báo cáo 4 trạng thái tiến độ (Excel STT 10) › [EP] Lớp tương đương — 4 nhãn',
    id: 'LN_187',
    caseName: 'Module Báo cáo (hoặc màn báo cáo liên quan) có đủ 4 nhãn phân loại tiến độ',
    priority: 'High',
    prerequisites:
      `- Tài khoản nội bộ xem được Báo cáo (alias phù hợp, tra account.md)\n` +
      `- 4 nhãn ${EX(10, 'Báo cáo phân loại trạng thái tiến độ')}: hoàn thành · chưa hoàn thành · đạt tiến độ · chậm tiến độ\n` +
      `- Mở rộng LN_82 (bộ cũ): LN_82 giữ ghi nguyên văn nhãn; LN_187 thêm đối chiếu đúng 4 nhãn Excel STT 10\n` +
      `  và cấm suy «Quá hạn» = «chậm tiến độ». Q-75 còn treo → không chấm công thức.\n` +
      `${WEB_ONLY}\n${PHAN_BIET_BLOCKED}\n${CHUA_BUILD}`,
    steps:
      '1. Mở phân hệ/màn Báo cáo liên quan kiến nghị\n' +
      '2. Tìm 4 nhãn/trạng thái tiến độ\n' +
      '3. Ghi đúng chữ trên UI',
    expectedResult:
      '3. Có đủ 4 nhãn (diễn đạt tương đương chấp nhận nếu đủ nghĩa)\n' +
      '   - Màn báo cáo không tồn tại: BLOCKED chưa build\n' +
      '   - Màn có nhưng thiếu nhãn / chỉ nhãn kiểu cũ không khớp 4 nhãn: Failed\n' +
      '   - Không tự suy «Quá hạn» = «chậm tiến độ» rồi Pass (K-01)',
  },
  {
    group: 'UC-04 Báo cáo 4 trạng thái tiến độ (Excel STT 10) › [EP] Lớp tương đương — lọc theo nhãn',
    id: 'LN_188',
    caseName: 'Lọc hoặc xem tập hồ sơ theo nhãn «hoàn thành»',
    priority: 'High',
    prerequisites:
      `- Nếu LN_187 Failed/Blocked → case này ghi Blocked\n${WEB_ONLY}\n${CHUA_BUILD}`,
    steps:
      '1. Chọn/lọc «hoàn thành»\n' +
      '2. Ghi số dòng N(hoàn thành) và mã HS đầu tiên (alias)\n' +
      '3. Mở 1 HS trong kết quả, đối chiếu trạng thái hiển thị (không chấm công thức Q-75)',
    expectedResult:
      '2–3. Lọc chạy được; danh sách đổi theo nhãn (hoặc báo trống hợp lệ)\n' +
      '   - Lọc không đổi dữ liệu / lỗi 5xx: Failed',
  },
  {
    group: 'UC-04 Báo cáo 4 trạng thái tiến độ (Excel STT 10) › [EP] Lớp tương đương — lọc theo nhãn',
    id: 'LN_189',
    caseName: 'Lọc hoặc xem tập hồ sơ theo nhãn «chưa hoàn thành»',
    priority: 'High',
    prerequisites:
      `- Nếu LN_187 Failed/Blocked → case này ghi Blocked\n${WEB_ONLY}\n${CHUA_BUILD}`,
    steps:
      '1. Chọn/lọc «chưa hoàn thành»\n2. Ghi số dòng N(chưa hoàn thành) và mã HS đầu tiên (alias)\n3. Đối chiếu nhanh trạng thái HS mẫu',
    expectedResult:
      '2–3. Lọc chạy được; không 5xx\n' +
      '   - Sau khi đổi filter, tập kết quả phải khác tập nhãn trước (số dòng hoặc mã HS đầu khác).\n' +
      '     Giống hệt từng byte → nghi filter không áp, ghi INVALIDATED và chạy lại (E-01b)',
  },
  {
    group: 'UC-04 Báo cáo 4 trạng thái tiến độ (Excel STT 10) › [EP] Lớp tương đương — lọc theo nhãn',
    id: 'LN_190',
    caseName: 'Lọc hoặc xem tập hồ sơ theo nhãn «đạt tiến độ»',
    priority: 'High',
    prerequisites:
      `- Nếu LN_187 Failed/Blocked → case này ghi Blocked\n` +
      `- Q-75 treo → không chấm đúng/sai tập HS thuộc nhãn\n${WEB_ONLY}\n${CHUA_BUILD}`,
    steps:
      '1. Chọn/lọc «đạt tiến độ»\n2. Ghi số dòng N(đạt tiến độ) / trống / lỗi và mã HS đầu (alias)\n3. Nếu có HS: ghi trạng thái + hạn xử lý đang hiện',
    expectedResult:
      '2–3. Lọc chạy; ghi nhận tập kết quả phục vụ Q-75; khối sàn không 5xx / không «Đang tải…» mãi',
  },
  {
    group: 'UC-04 Báo cáo 4 trạng thái tiến độ (Excel STT 10) › [EP] Lớp tương đương — lọc theo nhãn',
    id: 'LN_191',
    caseName: 'Lọc hoặc xem tập hồ sơ theo nhãn «chậm tiến độ»',
    priority: 'High',
    prerequisites:
      `- Nếu LN_187 Failed/Blocked → case này ghi Blocked\n` +
      `- Q-75 treo → không chấm công thức\n` +
      `- Đã chạy LN_188…LN_190 trong cùng batch để lấy N(các nhãn)\n${WEB_ONLY}\n${CHUA_BUILD}`,
    steps:
      '1. Chọn/lọc «chậm tiến độ»\n2. Ghi số dòng N(chậm tiến độ) / trống / lỗi và mã HS đầu\n3. Nếu có HS: ghi trạng thái + hạn xử lý',
    expectedResult:
      '2–3. Lọc chạy; ghi nhận cho Q-75; khối sàn không 5xx\n' +
      '   - Bất biến (chấm được, độc lập Q-75):\n' +
      '     · 4 tập kết quả KHÔNG được giống hệt nhau từng byte (E-01b)\n' +
      '     · N(hoàn thành) + N(chưa hoàn thành) = tổng HS trong cùng bộ lọc phạm vi/thời gian (nếu UI có tổng)\n' +
      '     · không HS nào xuất hiện đồng thời ở «hoàn thành» và «chưa hoàn thành»\n' +
      '     Lệch bất biến → Failed. Công thức đạt/chậm chỉ ghi nhận, trích Q-MTTQ-75',
  },
  {
    group: 'UC-04 Báo cáo 4 trạng thái tiến độ (Excel STT 10) › [EG] Đoán lỗi — vệ sinh số liệu',
    id: 'LN_192',
    caseName: 'Bốn nhãn không cùng hiện chuỗi rác «Đang tải…» / lỗi hệ thống thay cho số liệu',
    priority: 'Medium',
    prerequisites:
      `- Nếu LN_187 Failed/Blocked → case này ghi Blocked\n${WEB_ONLY}\n${CHUA_BUILD}`,
    steps:
      '1. Lần lượt mở/xem 4 nhãn\n' +
      '2. Ghi text/số hiển thị mỗi nhãn sau khi ổn định (chờ tới 60s nếu còn loading)\n' +
      '3. So với chuỗi mẫu rác: «Đang tải…», «Đang tìm kiếm», thông báo lỗi hệ thống',
    expectedResult:
      '2–3. Mỗi nhãn có số liệu hoặc empty state rõ; không lộ stack\n' +
      '   - E-01b: nếu cả 4 nhãn cùng trả một chuỗi mẫu rác giống hệt từng byte → ghi INVALIDATED\n' +
      '     cho LN_188…LN_192, chạy lại sau khi xác định nguyên nhân; CẤM trích số lượt này sang báo cáo\n' +
      '   - Failed chỉ khi UI ổn định mà vẫn kẹt «Đang tải…» sau 60s, kèm ảnh + tab Network',
  },

  // ══════════════ UC-05 Đơn vị đang xử lý (Excel STT 11 · D-RFT-89) ══════════════
  {
    group: 'UC-05 Đơn vị đang xử lý (Excel STT 11) › [EP] Lớp tương đương — ba màn hình',
    id: 'LN_193',
    caseName: 'HS đang xử lý: danh sách nội bộ hiện tên đơn vị đang xử lý',
    priority: 'High',
    prerequisites:
      `${TK_MTTQ}\n${WEB_ONLY}\n` +
      `${fixture('XL', 'LN_193', 'LN_198')}\n` +
      `- HS QA-AUTOTEST-XL ở trạng thái đang xử lý (tạo trong case)\n` +
      `- D-RFT-89: phủ list + chi tiết nội bộ + tra cứu dân (+ LN_81 chi tiết dân ở bộ cũ)\n` +
      `${PHAN_BIET_BLOCKED}\n${CHUA_BUILD}`,
    steps:
      '1. Mở danh sách hồ sơ kiến nghị (nội bộ)\n' +
      '2. Tìm HS fixture XL đang xử lý\n' +
      '3. Ghi tên đơn vị đang xử lý hiển thị trên dòng list',
    expectedResult:
      `3. List hiện được đơn vị đang xử lý (không rỗng khi đang xử lý)\n` +
      `   - Màn list không tồn tại: BLOCKED chưa build\n` +
      `   - List có nhưng không có cột/nhãn đơn vị: Failed (${EX(11, 'Đang xử lý phải thấy đơn vị')})\n` +
      `   - KHÔNG dọn giữa chuỗi XL`,
  },
  {
    group: 'UC-05 Đơn vị đang xử lý (Excel STT 11) › [EP] Lớp tương đương — ba màn hình',
    id: 'LN_194',
    caseName: 'HS đang xử lý: chi tiết hồ sơ (màn nội bộ) hiện tên đơn vị đang xử lý',
    priority: 'High',
    prerequisites:
      `- Dùng chung fixture QA-AUTOTEST-XL-<timestamp> (LN_193…LN_198), KHÔNG dọn giữa chuỗi\n` +
      `- Nếu LN_193 Failed/Blocked → Blocked\n` +
      `- Bề mặt «chi tiết của người dân» do LN_81 (bộ cũ) phủ — chạy kèm để đủ Q-89; nếu không chạy LN_81 thì ghi rõ Q-89 chưa phủ hết\n` +
      `${WEB_ONLY}\n${CHUA_BUILD}`,
    steps:
      '1. Mở chi tiết HS XL (màn nội bộ)\n' +
      '2. Tìm trường/nhãn đơn vị đang xử lý\n' +
      '3. Đối chiếu với tên trên list (LN_193)',
    expectedResult:
      '2–3. Chi tiết nội bộ hiện đơn vị đang xử lý; khớp list (một bên có một bên không → Failed)',
  },
  {
    group: 'UC-05 Đơn vị đang xử lý (Excel STT 11) › [EP] Lớp tương đương — ba màn hình',
    id: 'LN_195',
    caseName: 'HS đang xử lý: tra cứu dân (mã HS) hiện đơn vị đang xử lý',
    priority: 'High',
    prerequisites:
      `- Dùng chung fixture QA-AUTOTEST-XL; mã HS tra cứu được\n` +
      `- Nếu LN_193 Failed/Blocked → Blocked\n` +
      `- Không lộ PII thừa trong evidence (D-04)\n` +
      `${WEB_ONLY}\n${CHUA_BUILD}`,
    steps:
      '1. Mở trang Tra cứu công khai / cổng dân\n' +
      '2. Nhập mã HS fixture XL đang xử lý\n' +
      '3. Ghi có/không hiện đơn vị đang xử lý',
    expectedResult:
      `3. Kết quả tra cứu hiện đơn vị đang xử lý\n` +
      `   - Không hiện: Failed (${EX(11, 'Đang xử lý phải thấy đơn vị')} · D-RFT-89 gồm tra cứu dân)\n` +
      `   - Tra cứu guest bị tắt → BLOCKED, trích M-03 / Q-MTTQ-93 (REVIEW-BA-CONFIRM §B)`,
  },
  {
    group: 'UC-05 Đơn vị đang xử lý (Excel STT 11) › [EP] Lớp tương đương — trạng thái khác',
    id: 'LN_196',
    caseName: 'HS chưa tiếp nhận / chờ xử lý: không hiện nhầm đơn vị đang xử lý như đã nhận',
    priority: 'Medium',
    prerequisites:
      `- Dùng chung fixture XL hoặc HS QA-AUTOTEST khác ở trạng thái chưa «đang xử lý»; KHÔNG dọn fixture XL\n` +
      `${WEB_ONLY}\n${CHUA_BUILD}`,
    steps:
      '1. Mở list + chi tiết HS chưa đang xử lý\n' +
      '2. Ghi nhãn trạng thái và ô đơn vị đang xử lý',
    expectedResult:
      '2. Không gắn nhãn «đang xử lý» giả; ô đơn vị không chỉ đơn vị đã xử lý xong như đang xử lý\n' +
      '   - Spec im lặng về empty state → ghi nhận hành vi + khối sàn không 5xx (không bịa)',
  },
  {
    group: 'UC-05 Đơn vị đang xử lý (Excel STT 11) › [EP] Lớp tương đương — trạng thái khác',
    id: 'LN_197',
    caseName: 'HS đã hoàn thành: không còn thể hiện như đang xử lý tại đơn vị hiện hành',
    priority: 'Medium',
    prerequisites:
      `- Nguồn HS: hồ sơ QA-AUTOTEST do LN_79/LN_80 (bộ cũ) đưa tới trả kết quả + công khai,\n` +
      `  hoặc HS QA-AUTOTEST đã hoàn thành sẵn. Nếu không có → BLOCKED (thiếu dữ liệu tiền đề),\n` +
      `  TUYỆT ĐỐI không mutate HS công dân thật\n` +
      `- Không dọn fixture XL ở case này\n${WEB_ONLY}\n${CHUA_BUILD}`,
    steps:
      '1. Mở list + chi tiết HS đã hoàn thành\n' +
      '2. Ghi trạng thái và đơn vị hiển thị',
    expectedResult:
      '2. Trạng thái không còn «đang xử lý»; nếu vẫn hiện đơn vị đã xử lý thì phải gắn ngữ cảnh quá khứ/kết quả\n' +
      '   - Vẫn nhãn đang xử lý: Failed',
  },
  {
    group: 'UC-05 Đơn vị đang xử lý (Excel STT 11) › [ST] Chuyển trạng thái — đổi đơn vị',
    id: 'LN_198',
    caseName: 'Chuyển HS sang đơn vị khác: ba màn hình đổi sang tên đơn vị mới',
    priority: 'High',
    prerequisites:
      `${TK_MTTQ}\n` +
      `- Case đóng chuỗi fixture XL\n` +
      `- Nếu LN_193 Failed/Blocked → Blocked\n` +
      `- Đơn vị B phải là đơn vị test QA-AUTOTEST-*. Chỉ có đơn vị thật → cần QA/PO đồng ý trong CHÍNH lượt chạy,\n` +
      `  ghi tên người đồng ý, và ★ chuyển HS về lại đơn vị A ngay sau case trước khi dọn\n` +
      `- Nếu không có 2 đơn vị test → Blocked\n` +
      `- ST ✗ bổ sung: LN_208…210\n` +
      `${WEB_ONLY}\n${CHUA_BUILD}`,
    steps:
      '1. Ghi đơn vị đang xử lý hiện tại (list/chi tiết/tra cứu)\n' +
      '2. Chuyển HS sang đơn vị B (QA-AUTOTEST)\n' +
      '3. Đọc lại đơn vị trên list, chi tiết nội bộ, tra cứu dân',
    expectedResult:
      `3. Cả ba màn hình phản ánh đơn vị B (không còn A như đang xử lý)\n` +
      `   - Một màn lệch: Failed\n${donChuoi('XL')}`,
  },

  // ══════════════ UC-06 Media (Excel STT 16 · D-RFT-90) ══════════════
  // DT (đã ghi blueprint): R1 ảnh · R2 video · R3 ảnh+video · R4 khác · R5 ảnh+khác
  // Thiếu R6 video+khác · R7 cả ba · R8 không tệp → chờ TC phát sinh LN_206/207
  {
    group: 'UC-06 Media ở chi tiết kiến nghị (Excel STT 16) › [DT] Bảng quyết định — loại tệp',
    id: 'LN_199',
    caseName: 'Chi tiết HS chỉ có ảnh: hiển thị ảnh (không bắt buộc vùng video)',
    priority: 'High',
    prerequisites:
      `${TK_DAN}\n${WEB_ONLY}\n` +
      `${fixture('MED', 'LN_199', 'LN_204')}\n` +
      `- DT R1: chỉ ảnh. Tệp ảnh thăm dò (png/jpg) tiền tố tên QA-AUTOTEST\n` +
      `- D-RFT-90: chưa có rule định dạng/dung lượng — không Fail vì «sai định dạng» trừ khi UI tự công bố rule\n` +
      `${CHUA_BUILD}`,
    steps:
      '1. Gửi HS có ≥1 ảnh, không video, không file khác\n' +
      '2. Mở chi tiết kiến nghị\n' +
      '3. Ghi cách hiển thị ảnh (thumbnail / lightbox / inline)',
    expectedResult:
      `3. Ảnh được hiển thị trực quan (không chỉ tên file thuần nếu yêu cầu «hiển thị ảnh» — ${EX(16, 'Video/ảnh vs danh sách')})\n` +
      `   - HS chỉ có ảnh thì KHÔNG được xuất hiện player video rỗng, khung đen, hay chữ «undefined»/«null»\n` +
      `     ở vùng media — xuất hiện là Failed. Không có vùng video: đúng kỳ vọng\n` +
      `   - KHÔNG dọn giữa chuỗi MED`,
  },
  {
    group: 'UC-06 Media ở chi tiết kiến nghị (Excel STT 16) › [DT] Bảng quyết định — loại tệp',
    id: 'LN_200',
    caseName: 'Chi tiết HS chỉ có video: hiển thị video',
    priority: 'High',
    prerequisites:
      `${TK_DAN}\n${WEB_ONLY}\n` +
      `- Dùng chung fixture QA-AUTOTEST-MED-<timestamp> (LN_199…LN_204), KHÔNG dọn giữa chuỗi\n` +
      `- DT R2: chỉ video. Nếu bị chặn ngay lúc upload → ghi nhận Q-90/Q-69, không bịa ngưỡng\n` +
      `- Nếu LN_199 Blocked (không gửi được tệp) → Blocked\n${CHUA_BUILD}`,
    steps:
      '1. Gửi HS có video, không ảnh\n' +
      '2. Mở chi tiết\n' +
      '3. Thử play/preview nếu có control',
    expectedResult:
      `3. Video được hiển thị (player hoặc preview rõ là video)\n` +
      `   - Chỉ hiện tên file trong list như «định dạng khác»: Failed (${EX(16, 'Video/ảnh vs danh sách')})\n` +
      `   - Upload bị chặn không rõ rule: Blocked/ghi nhận Q-90, không Failed ngưỡng bịa`,
  },
  {
    group: 'UC-06 Media ở chi tiết kiến nghị (Excel STT 16) › [DT] Bảng quyết định — loại tệp',
    id: 'LN_201',
    caseName: 'Chi tiết HS có cả ảnh và video: hiện cả hai',
    priority: 'High',
    prerequisites:
      `- Dùng chung fixture MED, KHÔNG dọn giữa chuỗi\n` +
      `- DT R3: ảnh+video. Nếu LN_199 hoặc LN_200 Blocked theo hướng không hỗ trợ media → Blocked\n` +
      `${WEB_ONLY}\n${CHUA_BUILD}`,
    steps:
      '1. Gửi HS có ≥1 ảnh và ≥1 video\n' +
      '2. Mở chi tiết\n' +
      '3. Xác nhận vùng ảnh và vùng video đều có',
    expectedResult:
      '3. Hiện được ảnh VÀ video\n' +
      '   - Chỉ một trong hai: Failed',
  },
  {
    group: 'UC-06 Media ở chi tiết kiến nghị (Excel STT 16) › [DT] Bảng quyết định — loại tệp',
    id: 'LN_202',
    caseName: 'Chi tiết HS có file không phải ảnh/video (vd PDF): hiện danh sách, không nhầm player ảnh',
    priority: 'High',
    prerequisites:
      `- Dùng chung fixture MED, KHÔNG dọn giữa chuỗi\n` +
      `- DT R4: chỉ tệp khác. Tệp PDF (hoặc doc) thăm dò QA-AUTOTEST\n${WEB_ONLY}\n${CHUA_BUILD}`,
    steps:
      '1. Gửi HS chỉ đính PDF (không ảnh/video)\n' +
      '2. Mở chi tiết\n' +
      '3. Ghi cách hiển thị',
    expectedResult:
      `3. Hiện dạng danh sách tệp (tên/link tải); không render như ảnh/video giả\n` +
      `   - ${EX(16, 'Video/ảnh vs danh sách')}: định dạng khác ảnh → danh sách`,
  },
  {
    group: 'UC-06 Media ở chi tiết kiến nghị (Excel STT 16) › [EP] Lớp tương đương — danh sách file khác',
    id: 'LN_203',
    caseName: 'HS có ảnh + PDF: ảnh hiện trực quan, PDF nằm danh sách',
    priority: 'Medium',
    prerequisites:
      `- Dùng chung fixture MED, KHÔNG dọn giữa chuỗi\n` +
      `- DT R5 / mở rộng LN_202: PDF khi có ảnh cùng HS\n` +
      `- Nếu LN_199/LN_202 Blocked → Blocked\n${WEB_ONLY}\n${CHUA_BUILD}`,
    steps:
      '1. Gửi HS có ảnh và PDF\n' +
      '2. Mở chi tiết\n' +
      '3. Phân loại từng tệp trên UI',
    expectedResult:
      '3. Ảnh → hiển thị ảnh; PDF → danh sách\n' +
      '   - PDF bị nhét vào gallery ảnh: Failed',
  },
  {
    group: 'UC-06 Media ở chi tiết kiến nghị (Excel STT 16) › [EG] Đoán lỗi — spam tệp (D-RFT-90) + cleanup',
    id: 'LN_204',
    caseName: 'Spam thử nhiều ảnh/video/PDF liên tiếp — ghi nhận chặn/nhận; đóng chuỗi dọn MED',
    priority: 'Medium',
    prerequisites:
      `- Case đóng chuỗi fixture MED\n` +
      `- D-RFT-90: chưa có rule → ĐO bằng dữ liệu thăm dò, không tự đặt MB/định dạng để Failed\n` +
      `${WEB_ONLY}\n${CHUA_BUILD}`,
    steps:
      '1. Lần lượt thử: nhiều ảnh nhỏ · 1 video · 1 PDF · (tuỳ chọn) tệp đuôi lạ\n' +
      '2. Ghi bảng: tệp · upload OK/chặn · thông báo · hiện ở chi tiết thế nào',
    expectedResult:
      `2. Bảng quan sát đủ; khối sàn không 5xx / không treo upload vô hạn không thông báo\n` +
      `   - Không Failed chỉ vì hệ chặn dung lượng khi chưa có rule công bố\n` +
      `   - Hành vi đo được → bổ sung Q-MTTQ-90 / Q-69\n${donChuoi('MED')}`,
  },

  // ══════════════ TC phát sinh (QA duyệt 2026-09-15) ══════════════
  {
    group: 'UC-00 Field «Bạn thuộc đối tượng» (Excel STT 5) › [BVA] Giá trị biên — số đối tượng chọn',
    id: 'LN_205',
    caseName: 'Chọn hết cả 9 đối tượng seed rồi gửi — nguồn số 9 = Excel STT 7',
    priority: 'Medium',
    prerequisites:
      `${TK_DAN}\n${WEB_ONLY}\n` +
      `- Nguồn số 9 = danh sách seed Excel STT 7, KHÔNG phải ngưỡng tự đặt\n` +
      `- Nếu field đối tượng Blocked (LN_171) → Blocked\n` +
      `- Q-MTTQ-95: nếu UI chặn ở số < 9 → ĐO con số thực, không Failed\n${CHUA_BUILD}`,
    steps:
      '1. Mở form gửi, chọn đủ cả 9 giá trị seed\n' +
      '2. Điền QA-AUTOTEST-BVA9-, gửi\n' +
      '3. Mở chi tiết, đếm số đối tượng hiển thị; quan sát layout',
    expectedResult:
      `3. Gửi thành công; chi tiết đủ 9 giá trị; không cắt bớt / không tràn layout làm mất chữ\n` +
      `   - UI chặn ở N < 9: ghi N thực tế → Q-MTTQ-95, không Failed\n${don('HS QA-AUTOTEST-BVA9-')}`,
  },
  {
    group: 'UC-06 Media ở chi tiết kiến nghị (Excel STT 16) › [DT] Bảng quyết định — loại tệp (bổ sung)',
    id: 'LN_206',
    caseName: 'HS có video + PDF: video hiện player, PDF nằm danh sách',
    priority: 'High',
    prerequisites:
      `${TK_DAN}\n${WEB_ONLY}\n` +
      `${fixture('MED2', 'LN_206', 'LN_207')}\n` +
      `- DT R6: video + tệp khác. Nếu LN_200/LN_202 Blocked → Blocked\n${CHUA_BUILD}`,
    steps:
      '1. Gửi HS có ≥1 video và ≥1 PDF, không ảnh\n' +
      '2. Mở chi tiết\n' +
      '3. Phân loại cách hiện từng tệp',
    expectedResult:
      `3. Video → player/preview; PDF → danh sách\n` +
      `   - PDF vào gallery ảnh/video hoặc video chỉ ra list tên: Failed\n` +
      `   - KHÔNG dọn giữa chuỗi MED2`,
  },
  {
    group: 'UC-06 Media ở chi tiết kiến nghị (Excel STT 16) › [DT] Bảng quyết định — loại tệp (bổ sung)',
    id: 'LN_207',
    caseName: 'HS không đính tệp nào: chi tiết không khung media rỗng/vỡ, không 5xx',
    priority: 'Medium',
    prerequisites:
      `${TK_DAN}\n${WEB_ONLY}\n` +
      `- Case đóng chuỗi MED2 · DT R8 biên 0 tệp\n` +
      `- Nếu LN_206 Blocked chỉ vì không upload được video vẫn chạy được case này (HS không tệp)\n${CHUA_BUILD}`,
    steps:
      '1. Gửi HS QA-AUTOTEST-MED2- không đính tệp\n' +
      '2. Mở chi tiết\n' +
      '3. Quan sát vùng media / danh sách tệp',
    expectedResult:
      `3. Không player rỗng, không «undefined»/«null», không 5xx; empty state rõ hoặc ẩn vùng media\n${donChuoi('MED2')}`,
  },
  {
    group: 'UC-05 Đơn vị đang xử lý (Excel STT 11) › [ST] Chuyển trạng thái — chuyển không hợp lệ',
    id: 'LN_208',
    caseName: 'HS đã hoàn thành ──► ✗ chuyển sang đơn vị khác: bị chặn',
    priority: 'High',
    prerequisites:
      `${TK_MTTQ}\n${WEB_ONLY}\n` +
      `- HS QA-AUTOTEST đã hoàn thành (nguồn LN_79/LN_80 hoặc HS test sẵn). Thiếu → Blocked\n` +
      `- Không mutate HS công dân thật\n${CHUA_BUILD}`,
    steps:
      '1. Mở HS đã hoàn thành\n' +
      '2. Thử thao tác chuyển đơn vị (nếu còn nút)\n' +
      '3. Ghi lịch sử chuyển trước/sau',
    expectedResult:
      '2–3. Nút không có hoặc bị chặn; không tạo bản ghi chuyển mới\n' +
      '   - Chuyển thành công làm đổi đơn vị đang xử lý: Failed',
  },
  {
    group: 'UC-05 Đơn vị đang xử lý (Excel STT 11) › [ST] Chuyển trạng thái — chuyển không hợp lệ',
    id: 'LN_209',
    caseName: 'Chuyển ngược B ──► A: ba màn về A; hạn xử lý không rỗng / không Invalid Date',
    priority: 'High',
    prerequisites:
      `${TK_MTTQ}\n${WEB_ONLY}\n` +
      `${fixture('STX', 'LN_209', 'LN_210')}\n` +
      `- Hai đơn vị test QA-AUTOTEST; HS đang xử lý tại B sau khi đã từ A → B\n` +
      `- Chính sách reset/cộng dồn SLA chỉ ĐO, trích Q-MTTQ-78 — không Failed vì mô hình\n` +
      `- Nếu không có 2 đơn vị test → Blocked\n${CHUA_BUILD}`,
    steps:
      '1. Chuyển HS từ A sang B, ghi hạn xử lý tại B\n' +
      '2. Chuyển ngược B → A\n' +
      '3. Đọc đơn vị trên list, chi tiết, tra cứu; ghi hạn xử lý tại A\n' +
      '4. Kiểm thẻ quá hạn không đếm cùng HS ở hai đơn vị',
    expectedResult:
      `3. Cả ba màn về A; hạn không rỗng, không Invalid Date\n` +
      `4. Một HS không bị đếm quá hạn ở hai đơn vị cùng lúc (bất biến)\n` +
      `   - Mô hình SLA: ghi nhận → Q-78\n` +
      `   - KHÔNG dọn giữa chuỗi STX`,
  },
  {
    group: 'UC-05 Đơn vị đang xử lý (Excel STT 11) › [ST] Chuyển trạng thái — chuyển không hợp lệ',
    id: 'LN_210',
    caseName: 'Hai phiên cán bộ chuyển đồng thời: lịch sử đủ hai lần, trạng thái cuối một đơn vị',
    priority: 'Medium',
    prerequisites:
      `- Case đóng chuỗi STX\n` +
      `- Hai phiên đăng nhập cán bộ (hai alias hoặc hai cửa sổ) trên cùng HS QA-AUTOTEST-STX\n` +
      `- Nếu LN_209 Failed/Blocked → Blocked\n${WEB_ONLY}\n${CHUA_BUILD}`,
    steps:
      '1. Hai phiên cùng mở HS đang xử lý\n' +
      '2. Gần như đồng thời: phiên 1 chuyển sang đơn vị X, phiên 2 chuyển sang đơn vị Y\n' +
      '3. Đọc lịch sử chuyển và đơn vị đang xử lý cuối trên ba màn',
    expectedResult:
      `3. Khối sàn: lịch sử ghi đủ cả hai lần thao tác (hoặc một lần bị từ chối có log);\n` +
      `   trạng thái cuối chỉ trỏ MỘT đơn vị; không 5xx; không mất HS\n` +
      `   - Hai đơn vị «đang xử lý» cùng lúc trên cùng HS: Failed\n${donChuoi('STX')}`,
  },
  {
    group: 'UC-00 Field «Bạn thuộc đối tượng» (Excel STT 5) › [EG] Đoán lỗi — dẫn chiếu double submit',
    id: 'LN_211',
    caseName: 'Double submit form gửi — đã phủ LN_68/LN_165 (mốc ID, không lặp đo)',
    priority: 'Low',
    prerequisites:
      `- Jordan: không sinh case double submit mới vì đã có LN_68 (UI) và LN_165 (API)\n` +
      `- Case này giữ ID liên tục trong dải xuất; cột kết quả ghi Not test\n${WEB_ONLY}`,
    steps:
      '1. Xác nhận trong bộ Excel có LN_68 và LN_165\n' +
      '2. Không thao tác double submit thêm trên UAT trong case này',
    expectedResult:
      '1–2. Ghi Not test — đã phủ bởi LN_68/LN_165; tránh log bug trùng',
  },
  {
    group: 'UC-03 Cảnh báo trên form gửi (Excel STT 9) › [CL] Checklist — không chặn gửi',
    id: 'LN_212',
    caseName: 'Khối cảnh báo không chặn luồng gửi (bất biến D-RFT-88)',
    priority: 'High',
    prerequisites:
      `${TK_DAN}\n${WEB_ONLY}\n` +
      `- Nếu LN_184 Failed/Blocked → Blocked\n` +
      `- D-RFT-88: cảnh báo chỉ hiển thị, không tick\n${CHUA_BUILD}`,
    steps:
      '1. Mở form có khối cảnh báo\n' +
      '2. Không tick bất kỳ «đã đọc» (nếu không có thì bỏ qua)\n' +
      '3. Điền hợp lệ QA-AUTOTEST-CB-, chọn đối tượng nếu bắt buộc, Gửi',
    expectedResult:
      `3. Gửi thành công\n` +
      `   - Có checkbox/nút «Tôi đã đọc» bắt buộc mới gửi được: Failed (trái D-RFT-88)\n${don('HS QA-AUTOTEST-CB-')}`,
  },
  {
    group: 'UC-05 Đơn vị đang xử lý (Excel STT 11) › [EG] Đoán lỗi — tra cứu âm tính',
    id: 'LN_213',
    caseName: 'Tra cứu mã HS không tồn tại và mã sai định dạng — không lộ HS người khác',
    priority: 'High',
    prerequisites:
      `${WEB_ONLY}\n` +
      `- Âm tính cho LN_195. Mã thăm dò: QA-AUTOTEST-KHONGCO · chuỗi sai định dạng (vd «@@@»)\n` +
      `- Nếu tra cứu guest tắt (Q-MTTQ-93) → Blocked\n${CHUA_BUILD}`,
    steps:
      '1. Tra cứu mã không tồn tại\n' +
      '2. Tra cứu mã sai định dạng\n' +
      '3. Ghi thông báo và nội dung kết quả (che PII nếu có)',
    expectedResult:
      '1–2. Thông báo không tìm thấy (hoặc tương đương); KHÔNG lộ đơn vị/HS của người khác; không 5xx\n' +
      '   - Hiện dữ liệu HS lạ: Failed mức cao',
  },
  {
    group: 'UC-01 Dashboard dân không hiện đối tượng (Excel STT 6) › [EG] Đoán lỗi — màn nội bộ',
    id: 'LN_214',
    caseName: 'Đo: màn nội bộ/cán bộ có hiện «Đối tượng» trên list/chi tiết không',
    priority: 'Low',
    prerequisites:
      `${TK_MTTQ}\n${WEB_ONLY}\n` +
      `- Excel STT 6 chỉ cấm Dashboard dân — màn nội bộ CHƯA chốt (Q-MTTQ-94) → case ĐO, không Failed vì có/không\n` +
      `- Cần HS QA-AUTOTEST có đối tượng\n${CHUA_BUILD}`,
    steps:
      '1. Mở list hồ sơ nội bộ, tìm HS có đối tượng\n' +
      '2. Mở chi tiết nội bộ\n' +
      '3. Ghi có/không cột hoặc trường «Đối tượng»',
    expectedResult:
      '3. Bảng quan sát: list · chi tiết · có/không đối tượng\n' +
      '   - Khối sàn: không 5xx\n' +
      '   - Đưa kết quả vào Q-MTTQ-94; không tự chấm Failed (K-01)',
  },
];

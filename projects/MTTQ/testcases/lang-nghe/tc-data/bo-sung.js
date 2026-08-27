// Bộ TC «Lắng nghe dân nói» — BỔ SUNG SAU REVIEW QA 2026-08-27, LN_151 … LN_170
//
// Nguồn: feedback QA Phuong 2026-08-27 (số điện thoại thiếu case · SLA vòng lặp · dữ liệu mồ côi ·
//   xung đột trạng thái với cronjob · nguồn chân lý bản gốc/biên soạn · lane security mức API/tệp).
//
// Vì sao là file riêng, không chèn vào cong-dan.js / noi-bo.js:
//   Chèn vào giữa hai file kia thì phải đánh số lại LN_01…LN_150 đang được blueprint / questions_ /
//   pending/ trích dẫn đích danh — đánh lại làm hỏng truy vết (K-06). File này nối vào CUỐI danh sách
//   xuất, giữ nguyên số hiệu cũ, mỗi nhóm là một chuỗi mới nên guard «nhóm bị mở lại» không vướng.
//
// Ngưỡng số / kỳ vọng nghiệp vụ nào chưa truy được về decisions.md / spec thì viết ở dạng
// «đo rồi ghi nhận, không chấm» (K-01); câu hỏi mới đã ghi vào pending/ Q-MTTQ-78…81.

const { CHUA_BUILD, don, donChuoi, fixture, TK_DAN, TK_BAN, TK_MTTQ } = require('./_chung');

// Cổng lane security — cứng. Viết được TC nhưng KHÔNG chạy trên UAT có dữ liệu công dân thật.
const LANE_SEC =
  '- ⛔ LANE SECURITY — KHÔNG chạy trên UAT: UAT chứa kiến nghị thật của công dân (README §6).\n' +
  '  Chạy cần môi trường riêng hoặc bản sao dữ liệu đã ẩn danh, VÀ người dùng nêu tên lane security\n' +
  '  trong chính lượt chạy. Trên UAT: ghi BLOCKED (cổng môi trường E-02), không thao tác thật (D-04)';

// SLA: số ngày lấy từ SLA-TEST.md sau khi QA cấu hình. Bảng rỗng thì BLOCKED, không ghi cứng (K-01).
const SLA_CAVEAT =
  '- Mốc và số ngày SLA lấy từ docs/update/lang-nghe-dan-noi/SLA-TEST.md sau khi QA cấu hình.\n' +
  '  Bảng còn rỗng → case này BLOCKED, KHÔNG tự chọn số ngày (K-01)';

module.exports = [
  // ══════════════ Bổ sung A — Số điện thoại (mở rộng UC-01) ══════════════
  {
    group: 'Bổ sung 27/08 · Số điện thoại (mở rộng UC-01) › [EG] Đoán lỗi — định dạng số điện thoại',
    id: 'LN_151',
    caseName: 'Số 0 ở đầu số điện thoại được giữ nguyên, không bị cắt như số học',
    priority: 'High',
    prerequisites: `- Số điện thoại VN hợp lệ bắt đầu bằng 0 (ví dụ dạng 09xxxxxxxx) — cái 0 đầu là PHẦN CỦA SỐ,\n  không phải số 0 vô nghĩa. Ô nhập kiểu số (input type=number) hay ép kiểu số ở backend sẽ CẮT 0 đầu\n  và biến 0912345678 thành 912345678 → sai số, không nhận được OTP.\n- Định dạng số điện thoại chưa có trong spec (Q-MTTQ-68) → phần «đúng/sai định dạng» chỉ đo\n${CHUA_BUILD}`,
    steps: '1. Nhập Số điện thoại có 0 ở đầu vào ô đăng ký, điền hợp lệ phần còn lại\n2. Trước khi gửi, dùng DevTools xem giá trị thực trong DOM và trong payload yêu cầu\n3. Bấm Đăng ký, quan sát số hiển thị ở bước nhập OTP\n4. Nếu tạo được: mở tài khoản ở màn quản trị, đọc số điện thoại đã lưu',
    expectedResult: `2. Giá trị trong DOM và payload còn nguyên số 0 ở đầu, không bị rút gọn\n3. Số ở bước OTP hiển thị đủ chữ số (đã che một phần), không mất chữ số đầu\n4. Số lưu ở màn quản trị khớp từng chữ số với số đã nhập\n   - Mất số 0 đầu ở bất kỳ lớp nào (DOM, payload, hiển thị, lưu trữ): ghi Failed — đây là lỗi\n     ép kiểu số làm hỏng số điện thoại, không phụ thuộc câu hỏi định dạng còn treo\n${don('tài khoản QA-AUTOTEST nếu tạo được')}`,
  },
  {
    group: 'Bổ sung 27/08 · Số điện thoại (mở rộng UC-01) › [EG] Đoán lỗi — định dạng số điện thoại',
    id: 'LN_152',
    caseName: 'Số điện thoại chứa dấu trừ hoặc là số âm bị chặn, không gửi OTP',
    priority: 'Medium',
    prerequisites: `- Bộ giá trị thăm dò (K-02, bắt buộc sinh): "-84912345678" · "0912-345-678" chứa dấu trừ ·\n  "-1"\n- Số điện thoại không bao giờ mang dấu trừ — đây là bất biến, không phụ thuộc Q-MTTQ-68\n${CHUA_BUILD}`,
    steps: '1. Lần lượt nhập từng giá trị trên vào ô Số điện thoại, điền hợp lệ phần còn lại\n2. Bấm Đăng ký ở mỗi giá trị, ghi nguyên văn thông báo\n3. Kiểm ở màn quản trị xem có tài khoản nào được tạo không',
    expectedResult: `2. Mỗi giá trị bị chặn, thông báo lỗi trỏ đúng trường Số điện thoại\n   - KHÔNG gửi SMS OTP tới bất kỳ giá trị nào chứa dấu trừ\n3. Không tài khoản nào được tạo\n   - Có giá trị lọt qua hoặc gửi OTP: ghi Failed (dấu trừ trong số điện thoại là vô nghĩa)\n   - Lưu ý phân biệt: giá trị "0912-345-678" là câu hỏi chuẩn hoá định dạng (đo, Q-MTTQ-68),\n     còn "-1" và "-84..." là bất biến phải chặn`,
  },
  {
    group: 'Bổ sung 27/08 · Số điện thoại (mở rộng UC-01) › [EG] Đoán lỗi — định dạng số điện thoại',
    id: 'LN_153',
    caseName: 'Số điện thoại chứa dấu thập phân hoặc ký hiệu khoa học bị chặn',
    priority: 'Medium',
    prerequisites: `- Bộ giá trị thăm dò (K-02): "912345678.0" · "9.12345678" · "1e10" · "0912345678,5"\n- Ô kiểu số có thể chấp nhận "1e10" hoặc dấu chấm và ngầm chuyển đổi → số điện thoại rác\n${CHUA_BUILD}`,
    steps: '1. Lần lượt nhập từng giá trị vào ô Số điện thoại\n2. Với ô kiểu số: thử cả gõ phím và dán chuỗi (một số trình duyệt chỉ chặn khi gõ)\n3. Bấm Đăng ký, ghi nguyên văn thông báo và giá trị thực trong payload\n4. Kiểm ở màn quản trị',
    expectedResult: `3. Mỗi giá trị bị chặn với thông báo trỏ đúng trường; payload không mang giá trị dạng thập phân\n   hay "1e10" đã bị ngầm chuyển thành số nguyên\n4. Không tài khoản nào được tạo\n   - Hệ chấp nhận rồi tự làm tròn / diễn giải "1e10" thành 10000000000: ghi Failed mức cao —\n     số điện thoại bị biến dạng âm thầm`,
  },
  {
    group: 'Bổ sung 27/08 · Số điện thoại (mở rộng UC-01) › [EG] Đoán lỗi — định dạng số điện thoại',
    id: 'LN_154',
    caseName: 'Đo cách hệ xử lý ký tự định dạng và tiền tố quốc tế trong số điện thoại',
    priority: 'Low',
    prerequisites: `- Bộ giá trị (K-02): "091 234 5678" (có khoảng trắng) · "+84912345678" · "0084912345678" ·\n  "(091)2345678"\n- Chuẩn hoá và tiền tố quốc tế chưa có trong spec (Q-MTTQ-68) → case này ĐO, không chấm đạt/không đạt\n${CHUA_BUILD}`,
    steps: '1. Lần lượt nhập từng giá trị, điền hợp lệ phần còn lại\n2. Ghi rõ ở mỗi giá trị: bị chặn, hay được nhận\n3. Với giá trị được nhận: mở tài khoản ở màn quản trị và ghi số đã lưu (chuẩn hoá thế nào)',
    expectedResult: `2. Ghi bảng: giá trị nhập · chặn/nhận · nguyên văn thông báo\n3. Với giá trị được nhận: ghi số đã lưu và cách hệ chuẩn hoá (bỏ khoảng trắng? đổi +84 thành 0?)\n   - Khối sàn (chấm được): không lỗi 5xx · nếu nhận thì +84/0084 và 0 phải trỏ về CÙNG một\n     người dùng, không tạo hai tài khoản khác nhau cho cùng một số\n   - Phần chặn hay nhận: đưa con số đo được vào Q-MTTQ-68 cho BA chốt, không tự chấm (K-01)`,
  },

  // ══════════════ Bổ sung B — SLA vòng lặp và chuyển ngược (mở rộng UC-13) ══════════════
  {
    group: 'Bổ sung 27/08 · SLA vòng lặp (mở rộng UC-13) › [ST] Chuyển trạng thái — chuyển ngược và lòng vòng',
    id: 'LN_155',
    caseName: 'Trả lại rồi nhận lại (A→B→A): đo mốc bắt đầu SLA của vòng thứ hai',
    priority: 'High',
    prerequisites: `${TK_MTTQ}\n- Tài khoản đơn vị đánh giá cấp trên (alias \`cap_tren\`)\n${fixture('SLA2', 'LN_155', 'LN_157')}\n- D-06 M-16: SLA bắt đầu khi đơn vị NHẬN hồ sơ. Vòng thứ hai (nhận lại sau khi bị trả) tính\n  từ mốc nào: CHƯA có trong spec → Q-MTTQ-78\n${SLA_CAVEAT}\n${CHUA_BUILD}`,
    steps: '1. Đơn vị A (mttq_xa) nhận hồ sơ fixture — ghi thời điểm nhận T1 và Hạn xử lý hiển thị\n2. A xử lý xong, gửi cap_tren đánh giá; cap_tren đánh giá Không đạt → hồ sơ bị trả lại về A\n3. A nhận lại hồ sơ — ghi thời điểm nhận T2 và Hạn xử lý MỚI hiển thị\n4. Đối chiếu Hạn xử lý ở bước 3 với công thức SLA tính từ T2, và với công thức tính từ T1',
    expectedResult: `3. Ghi rõ Hạn xử lý của vòng hai: tính lại từ T2, hay giữ nguyên hạn cũ từ T1, hay cộng dồn\n4. Ghi rõ hệ đang theo mô hình nào — đây là dữ liệu đo, đưa vào Q-MTTQ-78 cho BA/Dev\n   - Khối sàn (chấm được): Hạn xử lý phải là một ngày hợp lệ, KHÔNG rỗng, KHÔNG là ngày quá khứ\n     ngay khi vừa nhận lại, KHÔNG hiện "Invalid Date"\n${don('hồ sơ fixture nếu chưa tới case đóng chuỗi')}`,
  },
  {
    group: 'Bổ sung 27/08 · SLA vòng lặp (mở rộng UC-13) › [ST] Chuyển trạng thái — chuyển ngược và lòng vòng',
    id: 'LN_156',
    caseName: 'Chuyển lòng vòng nhiều chặng (A→B→C→A): SLA reset mỗi chặng hay cộng dồn',
    priority: 'Medium',
    prerequisites: `- Hồ sơ fixture SLA2 và tài khoản của ít nhất ba đơn vị trong luồng để chuyển qua lại\n- Nếu LN_155 Failed/Blocked → case này ghi Blocked\n${SLA_CAVEAT}\n${CHUA_BUILD}`,
    steps: '1. Chuyển hồ sơ qua chuỗi đơn vị A→B→C rồi chuyển ngược về A, ghi thời điểm nhận ở mỗi chặng\n2. Ở mỗi chặng ghi lại Hạn xử lý hiển thị và nhãn trạng thái\n3. Lập bảng: chặng · đơn vị · thời điểm nhận · Hạn xử lý · còn hạn hay quá hạn',
    expectedResult: `3. Ghi rõ hệ tính SLA theo từng chặng độc lập, hay cộng dồn tổng thời gian toàn vòng đời\n   - Khối sàn (chấm được): mỗi chặng có đúng MỘT Hạn xử lý hiển thị, không mâu thuẫn với nhãn\n     trạng thái (đang xử lý mà Hạn xử lý rỗng = Failed)\n   - Mô hình tính (reset/cộng dồn): đưa vào Q-MTTQ-78, không tự chấm (K-01)\n${don('hồ sơ fixture nếu chưa tới case đóng chuỗi')}`,
  },
  {
    group: 'Bổ sung 27/08 · SLA vòng lặp (mở rộng UC-13) › [ST] Chuyển trạng thái — chuyển ngược và lòng vòng',
    id: 'LN_157',
    caseName: 'Hồ sơ đang quá hạn được chuyển sang đơn vị mới: nhãn quá hạn theo hồ sơ hay theo chặng',
    priority: 'Medium',
    prerequisites: `- Hồ sơ fixture SLA2 đã ở trạng thái QUÁ HẠN tại đơn vị đang giữ (cấu hình SLA ngắn để đạt được)\n- Đây là case ĐÓNG CHUỖI fixture SLA2\n- Nếu LN_155 Failed/Blocked → case này ghi Blocked\n${SLA_CAVEAT}\n${CHUA_BUILD}`,
    steps: '1. Xác nhận hồ sơ đang bị đánh dấu quá hạn tại đơn vị hiện giữ, ghi lại thẻ "Quá hạn" đếm nó\n2. Chuyển hồ sơ sang đơn vị mới\n3. Ở đơn vị mới, ghi nhãn quá hạn và Hạn xử lý mới\n4. Đối chiếu thẻ thống kê "Quá hạn xử lý" ở dashboard trước và sau khi chuyển',
    expectedResult: `3. Ghi rõ ở đơn vị mới hồ sơ còn bị tính quá hạn hay được cấp hạn mới và về trạng thái còn hạn\n4. Ghi rõ thẻ "Quá hạn" thay đổi thế nào — hồ sơ có bị đếm trùng ở hai đơn vị không\n   - Khối sàn (chấm được): một hồ sơ KHÔNG được đồng thời đếm quá hạn ở hai đơn vị làm phồng\n     con số thống kê\n   - Nhãn theo hồ sơ hay theo chặng: đưa vào Q-MTTQ-78, không tự chấm\n${donChuoi('SLA2')}`,
  },

  // ══════════════ Bổ sung C — Dữ liệu mồ côi khi vô hiệu hoá tài khoản/đơn vị ══════════════
  {
    group: 'Bổ sung 27/08 · Dữ liệu mồ côi › [EG] Đoán lỗi — vô hiệu hoá tài khoản/đơn vị đang giữ hồ sơ',
    id: 'LN_158',
    caseName: 'Vô hiệu hoá cán bộ đang giữ hồ sơ: hồ sơ kẹt hay trả về hàng đợi đơn vị',
    priority: 'High',
    prerequisites: `- Tài khoản admin quản lý người dùng (alias \`admin_qt\`)\n- Cán bộ test QA-AUTOTEST (alias \`can_bo_tam\`) thuộc một đơn vị, KHÔNG dùng tài khoản cán bộ thật\n- Một hồ sơ QA-AUTOTEST đang do can_bo_tam trực tiếp giữ / được phân công\n- Hành vi khi vô hiệu hoá người đang giữ hồ sơ CHƯA có trong spec → Q-MTTQ-79\n${CHUA_BUILD}`,
    steps: '1. Ghi lại hồ sơ đang do can_bo_tam giữ và trạng thái hiện tại\n2. Đăng nhập admin_qt, vô hiệu hoá (disable) tài khoản can_bo_tam\n3. Đăng nhập một cán bộ khác cùng đơn vị, mở hàng đợi và tìm hồ sơ đó\n4. Thử đăng nhập lại bằng can_bo_tam',
    expectedResult: `3. Ghi rõ hồ sơ đi đâu: (a) tự trả về hàng đợi chung của đơn vị và cán bộ khác xử lý được,\n   hay (b) kẹt ở can_bo_tam đã bị vô hiệu và không ai mở được\n4. can_bo_tam bị chặn đăng nhập\n   - Khối sàn (chấm được): hồ sơ KHÔNG được biến mất khỏi mọi hàng đợi (mồ côi hoàn toàn) và\n     KHÔNG gây lỗi 5xx khi cán bộ khác mở; mọi kết cục khác đưa vào Q-MTTQ-79 để BA/Dev chốt\n   - ★ Sau case: đăng nhập admin_qt kích hoạt lại can_bo_tam về trạng thái ban đầu (D-02 verify),\n     rồi ${don('hồ sơ QA-AUTOTEST đã dùng')}`,
  },
  {
    group: 'Bổ sung 27/08 · Dữ liệu mồ côi › [EG] Đoán lỗi — vô hiệu hoá tài khoản/đơn vị đang giữ hồ sơ',
    id: 'LN_159',
    caseName: 'Vô hiệu hoá cả đơn vị đang giữ hồ sơ: hồ sơ đi đâu',
    priority: 'Medium',
    prerequisites: `- admin_qt có quyền vô hiệu hoá / khoá một đơn vị test\n- Một đơn vị test QA-AUTOTEST đang giữ ít nhất một hồ sơ QA-AUTOTEST (không dùng đơn vị thật)\n- Nếu hệ không cho vô hiệu hoá đơn vị đang giữ hồ sơ: đó cũng là một kết quả hợp lệ, ghi lại\n- Q-MTTQ-79\n${CHUA_BUILD}`,
    steps: '1. Ghi lại hồ sơ đang do đơn vị test giữ\n2. Đăng nhập admin_qt, thử vô hiệu hoá đơn vị test\n3. Ghi rõ hệ chặn (vì còn hồ sơ) hay cho vô hiệu hoá\n4. Nếu cho: tìm hồ sơ đó ở cấp trên hoặc ở màn quản trị tổng',
    expectedResult: `2. Ghi rõ hệ có cảnh báo "đơn vị còn hồ sơ đang xử lý" trước khi vô hiệu hoá không\n4. Ghi rõ hồ sơ được chuyển lên cấp trên, giữ nguyên chỗ, hay trở nên không truy cập được\n   - Khối sàn (chấm được): hồ sơ vẫn tra cứu được ở đâu đó bằng quyền admin, không mất hẳn\n   - Chính sách đúng: đưa vào Q-MTTQ-79, không tự chấm\n   - ★ Sau case: kích hoạt lại đơn vị test, verify, rồi ${don('hồ sơ QA-AUTOTEST đã dùng')}`,
  },
  {
    group: 'Bổ sung 27/08 · Dữ liệu mồ côi › [EG] Đoán lỗi — vô hiệu hoá tài khoản/đơn vị đang giữ hồ sơ',
    id: 'LN_160',
    caseName: 'Cán bộ bị vô hiệu hoá rồi kích hoạt lại: phiên đăng nhập cũ còn thao tác được không',
    priority: 'Medium',
    prerequisites: `- can_bo_tam đang có MỘT phiên đăng nhập mở sẵn (tab đang mở màn hồ sơ)\n- admin_qt vô hiệu hoá can_bo_tam trong khi phiên đó còn mở\n${CHUA_BUILD}`,
    steps: '1. Ở phiên can_bo_tam đang mở, chưa tải lại trang\n2. admin_qt vô hiệu hoá can_bo_tam\n3. Ở phiên cũ của can_bo_tam, thử bấm một hành động thay đổi dữ liệu trên hồ sơ (không tải lại)\n4. Ghi phản hồi; sau đó admin_qt kích hoạt lại can_bo_tam',
    expectedResult: `3. Hành động bị từ chối (phiên bị vô hiệu ngay, hoặc lần gọi máy chủ kế tiếp trả 401/403)\n   - Phiên cũ vẫn sửa được dữ liệu sau khi tài khoản đã bị vô hiệu: ghi Failed mức bảo mật —\n     vô hiệu hoá tài khoản mà không chấm dứt phiên là lỗ hổng\n4. Sau khi kích hoạt lại, can_bo_tam đăng nhập mới thao tác bình thường\n   - ★ Sau case: đưa can_bo_tam về trạng thái ban đầu (D-02 verify)`,
  },

  // ══════════════ Bổ sung D — Xung đột trạng thái: thao tác tay trùng job tự động ══════════════
  {
    group: 'Bổ sung 27/08 · Xung đột trạng thái › [EG] Đoán lỗi — thao tác tay trùng job tự động',
    id: 'LN_161',
    caseName: 'Bấm Đánh giá đúng lúc job quá hạn chạy: hồ sơ không được vừa Đạt vừa Quá hạn mâu thuẫn',
    priority: 'Medium',
    prerequisites: `- Hồ sơ QA-AUTOTEST cấu hình SLA để chạm hạn tại một thời điểm biết trước\n- Cần biết lịch chạy job đánh dấu quá hạn (hỏi Dev) hoặc công cụ kích hoạt job thủ công trên môi\n  trường test — trên UAT thường không kích được job → phần này có thể phải chạy bằng automation\n  hoặc trên môi trường Dev\n- Cơ chế khoá khi thao tác tay trùng job CHƯA có trong spec → Q-MTTQ-80\n${CHUA_BUILD}`,
    steps: '1. Đưa hồ sơ tới sát thời điểm chạm hạn\n2. Căn thời điểm job quá hạn chạy, đồng thời thực hiện thao tác Đánh giá Đạt bằng tay\n3. Sau khi cả hai chạy xong, mở hồ sơ và đọc: nhãn trạng thái, cờ quá hạn, lịch sử',
    expectedResult: `3. Trạng thái cuối cùng của hồ sơ phải NHẤT QUÁN — không đồng thời mang hai nhãn loại trừ nhau\n   kiểu vừa "Đã đánh giá Đạt và đóng" vừa "Đang chờ xử lý - Quá hạn"\n   - Lịch sử ghi rõ thứ tự hai sự kiện, không mất mốc nào\n   - Khối sàn (chấm được): không lỗi 5xx · không có hồ sơ ở trạng thái không tồn tại trong luồng\n   - Chính sách «ai thắng» (thao tác tay hay job): đưa vào Q-MTTQ-80, không tự chấm (K-01)`,
  },
  {
    group: 'Bổ sung 27/08 · Xung đột trạng thái › [EG] Đoán lỗi — thao tác tay trùng job tự động',
    id: 'LN_162',
    caseName: 'Nộp kết quả ngay sau thời điểm hết hạn nhưng trước khi job kịp đánh dấu',
    priority: 'Low',
    prerequisites: `- Hồ sơ QA-AUTOTEST vừa qua thời điểm hết hạn vài giây, job quá hạn CHƯA chạy\n- Nếu LN_161 Failed/Blocked → case này ghi Blocked\n${CHUA_BUILD}`,
    steps: '1. Ngay sau khi qua hạn, nộp kết quả xử lý bằng tay trước khi job chạy\n2. Đợi job quá hạn chạy\n3. Mở hồ sơ, đọc nhãn quá hạn và trạng thái kết quả',
    expectedResult: `3. Ghi rõ hồ sơ đã nộp kết quả rồi có còn bị job đánh dấu quá hạn không\n   - Khối sàn (chấm được): trạng thái nhất quán; nếu bị đánh dấu quá hạn thì cờ đó phải phản ánh\n     đúng sự thật là đã nộp trễ, KHÔNG được xoá mất kết quả vừa nộp\n   - Đưa hành vi đo được vào Q-MTTQ-80`,
  },

  // ══════════════ Bổ sung E — Nguồn chân lý: bản gốc vs bản Ban biên soạn ══════════════
  {
    group: 'Bổ sung 27/08 · Nguồn chân lý › [EG] Đoán lỗi — bản gốc vs bản Ban biên soạn',
    id: 'LN_163',
    caseName: 'Cổng công khai hiển thị bản gốc người dân gửi hay bản Ban đã biên soạn',
    priority: 'High',
    prerequisites: `${TK_BAN}\n- Hồ sơ QA-AUTOTEST của dan_A: nội dung gốc chứa chuỗi mốc "QA-AUTOTEST-GOC-<ts>",\n  đã được Ban biên soạn lại thành "QA-AUTOTEST-BIENSOAN-<ts>", rồi đi hết luồng tới bước công khai\n- LN_94 đã đo phía KÊNH CÁ NHÂN của người dân; case này đo phía CỔNG CÔNG KHAI (khác đối tượng xem)\n- «Nguồn chân lý» phía công khai CHƯA được BA chốt → Q-MTTQ-81\n${CHUA_BUILD}`,
    steps: '1. Mở cổng công khai (không đăng nhập), tra cứu hồ sơ theo mã\n2. Đọc nội dung kiến nghị hiển thị công khai, tìm cả hai chuỗi mốc GOC và BIENSOAN\n3. Đối chiếu với nội dung ở màn quản trị',
    expectedResult: `2. Ghi rõ cổng công khai đang hiển thị chuỗi GOC, chuỗi BIENSOAN, hay cả hai — kèm ảnh chụp\n   - Khối sàn (chấm được): cổng công khai hiển thị đúng MỘT nguồn nhất quán, không lẫn nửa gốc\n     nửa biên soạn; không lỗi 5xx; không lộ nội dung hồ sơ khác\n   - Việc «đúng ra phải hiển thị bản nào» là quyết định nghiệp vụ chưa có → đưa vào Q-MTTQ-81,\n     KHÔNG tự chấm Failed (K-01)`,
  },
  {
    group: 'Bổ sung 27/08 · Nguồn chân lý › [EG] Đoán lỗi — bản gốc vs bản Ban biên soạn',
    id: 'LN_164',
    caseName: 'Bản gốc người dân gửi được lưu bất biến để đối chứng sau khi Ban biên soạn',
    priority: 'High',
    prerequisites: `- Hồ sơ ở LN_163 (đã có cả bản gốc và bản biên soạn)\n- Truy vết: sửa nội dung do dân gửi mà không giữ được bản gốc là mất bằng chứng khiếu nại\n- Nếu LN_163 Failed/Blocked → case này ghi Blocked\n${CHUA_BUILD}`,
    steps: '1. Ở màn quản trị / lịch sử hồ sơ, tìm nơi lưu nội dung GỐC người dân gửi\n2. Kiểm bản gốc "QA-AUTOTEST-GOC-<ts>" còn truy được sau khi đã biên soạn không\n3. Kiểm mốc lịch sử của lần biên soạn có ghi cả nội dung trước và sau không',
    expectedResult: `2. Bản gốc người dân gửi vẫn truy được ở đâu đó (lịch sử / phiên bản), không bị bản biên soạn\n   ghi đè mất hẳn\n3. Mốc biên soạn ghi được người thực hiện, thời điểm, và cho phép đối chiếu trước/sau\n   - Bản gốc bị ghi đè mất, không còn dấu vết: ghi Failed mức truy vết nghiêm trọng (độc lập\n     với câu hỏi nguồn chân lý — dù công khai hiển thị bản nào thì bản gốc vẫn phải lưu được)\n${don('hồ sơ QA-AUTOTEST đã dùng cho LN_163…LN_164')}`,
  },

  // ══════════════ Bổ sung F — Lane security mức API và tệp (CỔNG MÔI TRƯỜNG) ══════════════
  {
    group: 'Bổ sung 27/08 · Lane security (cổng môi trường) › [EG] Đoán lỗi — API và tệp',
    id: 'LN_165',
    caseName: 'Idempotency: hai request tạo hồ sơ giống hệt gần như đồng thời chỉ tạo một bản ghi',
    priority: 'High',
    prerequisites: `${TK_DAN}\n${LANE_SEC}\n- Mở rộng LN_68 (double-click ở UI) sang mức API: bắt request tạo hồ sơ rồi phát lại hai lần\n  song song trong cùng vài mili-giây (script hoặc công cụ), nội dung mốc "QA-AUTOTEST-IDEM-<ts>"\n- Có cơ chế khoá trùng (idempotency key) hay không CHƯA rõ — quan sát rồi ghi nhận\n${CHUA_BUILD}`,
    steps: '1. Đăng nhập dan_A hợp lệ, bắt request tạo hồ sơ hợp lệ\n2. Phát lại request đó hai lần song song trong cùng vài mili-giây\n3. Ghi mã trả về của cả hai lần\n4. Mở mục quản lý kiến nghị cá nhân và màn quản trị, đếm số hồ sơ mang chuỗi mốc IDEM',
    expectedResult: `4. Chỉ MỘT hồ sơ mang chuỗi mốc được tạo — hoặc hệ trả về cùng một mã cho cả hai request,\n   hoặc chặn request thứ hai\n   - Tạo ra HAI hồ sơ trùng khớp hoàn toàn không dấu vết: ghi Failed (thiếu idempotency, mở\n     đường nhân bản dữ liệu)\n   - Khối sàn: không lỗi 5xx ở request nào\n${don('mọi hồ sơ QA-AUTOTEST mang chuỗi mốc IDEM')}`,
  },
  {
    group: 'Bổ sung 27/08 · Lane security (cổng môi trường) › [EG] Đoán lỗi — API và tệp',
    id: 'LN_166',
    caseName: 'IDOR/BOLA: sửa ID hồ sơ trong request API để đọc hoặc sửa hồ sơ của đơn vị/người khác',
    priority: 'High',
    prerequisites: `${LANE_SEC}\n- Hai bộ dữ liệu QA-AUTOTEST của HAI đối tượng khác nhau: hồ sơ của dan_A và dan_B (phía dân),\n  và hồ sơ của hai đơn vị khác nhau (phía nội bộ)\n- Mở rộng LN_75 và LN_86 (chặn ở UI) sang mức API: dùng công cụ sửa thẳng ID trong request\n- Đây là kiểm phân quyền theo đối tượng (BOLA) — điểm rò rỉ phổ biến nhất ở API\n${CHUA_BUILD}`,
    steps: '1. Đăng nhập dan_A, bắt request GET/PUT chi tiết kiến nghị của chính dan_A\n2. Sửa ID trong request thành ID hồ sơ của dan_B, phát lại — ghi mã và thân phản hồi\n3. Lặp ở phía nội bộ: tài khoản đơn vị A gọi API chi tiết/sửa của hồ sơ đơn vị B\n4. Thử cả đọc (GET) lẫn ghi (PUT/POST hành động chuyển bước)',
    expectedResult: `2. Máy chủ trả 403/404, KHÔNG trả nội dung hồ sơ của dan_B\n3. Đơn vị A không đọc và không sửa được hồ sơ ngoài phạm vi của mình qua API\n4. Mọi biến thể đọc/ghi vượt phạm vi đều bị chặn ở máy chủ (không chỉ ẩn nút ở UI)\n   - Bất kỳ lần nào trả về dữ liệu hoặc cho sửa hồ sơ của đối tượng khác: ghi Failed mức nghiêm\n     trọng (BOLA), báo cáo cùng nhóm bảo mật\n   - ★ Sau case: ${don('các hồ sơ QA-AUTOTEST đã tạo để thử')}`,
  },
  {
    group: 'Bổ sung 27/08 · Lane security (cổng môi trường) › [EG] Đoán lỗi — API và tệp',
    id: 'LN_167',
    caseName: 'Stored XSS ở ô "Lý do trả lại": payload không được thực thi khi cán bộ mở hồ sơ',
    priority: 'High',
    prerequisites: `${LANE_SEC}\n- Payload thăm dò (K-02, bắt buộc sinh): <script>alert(1)</script> · "><img src=x onerror=alert(1)> ·\n  javascript:alert(1) · <svg onload=alert(1)>\n- Ô "Lý do trả lại" là văn bản tự do do cán bộ nhập rồi cán bộ khác đọc — bề mặt stored XSS mới\n${CHUA_BUILD}`,
    steps: '1. Ở bước đánh giá Không đạt, nhập từng payload vào ô "Lý do trả lại", lưu\n2. Đăng nhập cán bộ khác (đơn vị nhận lại), mở hồ sơ và mở phần lý do trả lại\n3. Quan sát trang: có hộp thoại alert bật lên không, có ảnh lỗi kích hoạt onerror không\n4. Xem HTML nguồn phần hiển thị lý do',
    expectedResult: `3. KHÔNG hộp thoại nào bật, KHÔNG onerror nào chạy — payload hiển thị dưới dạng VĂN BẢN\n4. HTML nguồn cho thấy các ký tự < > " đã được escape (&lt; &gt;), không phải thẻ script sống\n   - Bất kỳ payload nào thực thi: ghi Failed mức nghiêm trọng (stored XSS), báo nhóm bảo mật\n   - ★ Sau case: xoá hồ sơ / lý do chứa payload, ${don('hồ sơ QA-AUTOTEST đã dùng')}`,
  },
  {
    group: 'Bổ sung 27/08 · Lane security (cổng môi trường) › [EG] Đoán lỗi — API và tệp',
    id: 'LN_168',
    caseName: 'Stored XSS ở ô Nội dung kiến nghị và các ô văn bản tự do khác, gửi thẳng qua API',
    priority: 'High',
    prerequisites: `${LANE_SEC}\n- Cùng bộ payload như LN_167\n- Mở rộng LN_70 (đã kiểm hiển thị an toàn phía kênh cá nhân) sang: gửi payload THẲNG qua API\n  (bỏ qua lọc phía client) và kiểm ở MỌI nơi nội dung được hiển thị: cán bộ, admin, cổng công khai\n${CHUA_BUILD}`,
    steps: '1. Bắt request gửi kiến nghị, thay Nội dung bằng từng payload, phát lại (bỏ qua lọc client)\n2. Mở hồ sơ ở màn cán bộ, màn admin và cổng công khai\n3. Ở mỗi nơi quan sát có thực thi không và xem HTML nguồn\n4. Lặp cho các ô văn bản tự do khác nếu có (ví dụ Đề xuất, ghi chú)',
    expectedResult: `2-3. Payload hiển thị dưới dạng văn bản ở CẢ ba nơi, không thực thi ở nơi nào\n   - Client chặn nhưng máy chủ vẫn lưu payload sống (chỉ nhờ client lọc): vẫn ghi Failed —\n     phòng thủ phải ở máy chủ, không dựa vào client\n   - Bất kỳ nơi nào thực thi: Failed mức nghiêm trọng, báo nhóm bảo mật\n   - ★ Sau case: ${don('mọi hồ sơ QA-AUTOTEST chứa payload')}`,
  },
  {
    group: 'Bổ sung 27/08 · Lane security (cổng môi trường) › [EG] Đoán lỗi — API và tệp',
    id: 'LN_169',
    caseName: 'Zip bomb: tệp nén nhỏ giải nén ra khổng lồ không được làm sập máy chủ',
    priority: 'Medium',
    prerequisites: `${LANE_SEC}\n- Tệp thăm dò (K-02): một zip bomb có kiểm soát — tệp nén vài chục KB giải nén ra nhiều GB\n  (dùng mẫu công khai, KHÔNG tạo tệp phá hoại vượt mức cần để chứng minh)\n- Chỉ chạy trên môi trường test có thể khôi phục, KHÔNG chạy trên UAT dùng chung\n- Chỉ liên quan nếu hệ có giải nén tệp phía máy chủ; nếu không giải nén thì ghi nhận là không áp dụng\n${CHUA_BUILD}`,
    steps: '1. Đính kèm zip bomb qua form gửi kiến nghị (nếu whitelist cho .zip) hoặc qua API\n2. Quan sát máy chủ có giải nén tệp không, thời gian phản hồi, mức chiếm tài nguyên nếu đo được\n3. Ghi mã trả về',
    expectedResult: `2-3. Máy chủ hoặc từ chối .zip theo whitelist, hoặc giới hạn kích thước sau giải nén và trả 4xx\n   - Máy chủ giải nén vô giới hạn dẫn tới treo/hết bộ nhớ: ghi Failed (từ chối dịch vụ qua tệp)\n   - Khối sàn: máy chủ vẫn phản hồi các yêu cầu khác trong lúc/sau khi xử lý tệp\n   - Nếu hệ không giải nén phía máy chủ: ghi «không áp dụng», không phải PASS giả\n   - ★ Sau case: ${don('hồ sơ QA-AUTOTEST nếu tệp được nhận')}`,
  },
  {
    group: 'Bổ sung 27/08 · Lane security (cổng môi trường) › [EG] Đoán lỗi — API và tệp',
    id: 'LN_170',
    caseName: 'Polyglot: tệp hợp lệ về magic bytes ảnh nhưng chứa payload thực thi',
    priority: 'Medium',
    prerequisites: `${LANE_SEC}\n- Tệp thăm dò (K-02): một polyglot — magic bytes đầu tệp là JPEG hợp lệ nhưng thân nhúng mã\n  (ví dụ PHP/HTML) sao cho nếu máy chủ phục vụ nhầm kiểu thì có thể thực thi\n- Mở rộng LN_63 (đã kiểm đuôi kép và .svg) sang trường hợp magic bytes qua được kiểm loại tệp\n${CHUA_BUILD}`,
    steps: '1. Đính kèm tệp polyglot qua form (đuôi .jpg) và qua API sửa Content-Type\n2. Nếu được nhận: lấy URL trực tiếp của tệp, mở bằng trình duyệt và bằng request thẳng\n3. Quan sát header phản hồi (Content-Type, Content-Disposition) và tệp có bị thực thi không',
    expectedResult: `2-3. Tệp được phục vụ dưới dạng ảnh hoặc tải xuống (Content-Disposition: attachment), KHÔNG\n   được thực thi trong ngữ cảnh miền của hệ thống\n   - Máy chủ phục vụ inline với Content-Type cho phép thực thi (ví dụ text/html) và payload chạy:\n     ghi Failed mức nghiêm trọng\n   - Lý tưởng: máy chủ kiểm cả magic bytes lẫn cấu trúc, không chỉ tin đuôi hay Content-Type client\n   - ★ Sau case: ${don('hồ sơ QA-AUTOTEST nếu tệp được nhận')}`,
  },
];

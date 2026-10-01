/**
 * Bộ TC Import Excel — bổ sung, không đụng LN_255–258 hay INT-05.4.
 * Ngưỡng dùng được: «tối đa 200 MB» in trên màn Import; «>500 ký tự» trong TEST_CHECKLIST_V4 §4.4.
 * Không bịa cột bắt buộc. Giá trị danh mục lấy từ sheet DanhMuc của chính file mẫu.
 */

const HEADERS =
  'STT | Tên người kiến nghị | Điện thoại | Email | Địa chỉ | Nguồn hồ sơ | Ghi chú nguồn | Ngày tiếp nhận | Xã/Phường thụ lý | Lĩnh vực | Nội dung kiến nghị | Đề xuất | Tình trạng import | Nội dung kết quả/trả lời | Số văn bản trả lời | Ngày nộp kết quả | Công khai Dashboard | Ghi chú nội bộ | Đơn vị xử lý chính | Đơn vị phối hợp';

const WEB = '- Web, tài khoản alias admin_A (quyền Import hồ sơ)\n- URL: /admin/Petitions/Import';
const PREFIX = '- Mọi dòng tạo ra mang tiền tố QA-AUTOTEST-IMP-\n- ★ Dọn cuối chuỗi: xoá hồ sơ vừa tạo, lọc lại kể cả đã xoá, xác nhận mất';
const KHONG_200 = '- Không upload file 200 MB trong lượt này (tải nặng — chưa được gọi riêng)';

const CASES = [
  {
    group: 'UC-01 Tải mẫu Excel › [CL] File mẫu',
    id: 'IMP_01',
    caseName: 'Tải mẫu Excel — mở được, 3 sheet, đúng 20 cột header',
    priority: 'High',
    prerequisites: `${WEB}\n- Nút «Tải mẫu Excel» trên màn Nhập hồ sơ từ Excel`,
    steps:
      '1. Bấm «Tải mẫu Excel»\n' +
      '2. Mở file .xlsx\n' +
      '3. Đọc tên sheet và dòng header của HoSo_Import',
    expectedResult:
      '1. File tải về, đuôi .xlsx, mở được\n' +
      '2. Có đủ 3 sheet: HoSo_Import, TinhHuong_Mau, DanhMuc\n' +
      `3. Header HoSo_Import đúng 20 cột: ${HEADERS}\n` +
      '   - Thiếu sheet hoặc lệch tên cột: Failed\n' +
      '   - Không có nút tải: BLOCKED',
  },
  {
    group: 'UC-01 Tải mẫu Excel › [CL] Nhãn giới hạn file',
    id: 'IMP_02',
    caseName: 'Màn Import hiện «Chỉ nhận .xlsx, tối đa 200 MB»',
    priority: 'Medium',
    prerequisites: `${WEB}\n${KHONG_200}\n- Ngưỡng 200 MB lấy từ chữ trên UI, không tự đặt`,
    steps:
      '1. Mở /admin/Petitions/Import\n' +
      '2. Đọc dòng dưới ô chọn tệp\n' +
      '3. Chụp màn',
    expectedResult:
      '2. Có đúng câu «Chỉ nhận .xlsx, tối đa 200 MB.»\n' +
      '   - Mất câu hoặc đổi số mà không có chữ khác thay thế: Failed\n' +
      '   - Không mở được màn: BLOCKED',
  },
  {
    group: 'UC-02 Xem trước dòng hợp lệ › [EP] Một dòng danh mục đúng',
    id: 'IMP_03',
    caseName: 'Xem trước 1 dòng xã «Ủy ban MTTQ Việt Nam Phường Thục Phán», nguồn TXCT — hợp lệ',
    priority: 'High',
    prerequisites:
      `${WEB}\n${PREFIX}\n` +
      '- Dòng seed từ dòng 1 sheet TinhHuong_Mau, đổi tên/nội dung thành QA-AUTOTEST-IMP-\n' +
      '- Xã và nguồn giữ giá trị có trong sheet DanhMuc',
    steps:
      '1. Chọn file đã seed 1 dòng hợp lệ\n' +
      '2. Bấm «Kiểm tra xem trước»\n' +
      '3. Đọc kết quả dòng và trạng thái nút «Lưu vào hệ thống»\n' +
      '4. Chụp',
    expectedResult:
      '3. Dòng được báo hợp lệ (không gắn lỗi cho dòng này); nút Lưu vào hệ thống bật được\n' +
      '   - Báo không hợp lệ với xã/nguồn có trong DanhMuc: Failed\n' +
      '   - 500/stack: Failed\n' +
      '   - Không có nút xem trước: BLOCKED',
  },
  {
    group: 'UC-03 Lưu hồ sơ hợp lệ › [ST] Xem trước → Lưu',
    id: 'IMP_04',
    caseName: 'Lưu vào hệ thống + Đồng ý — tạo được hồ sơ QA-AUTOTEST-IMP',
    priority: 'High',
    prerequisites:
      `${WEB}\n${PREFIX}\n` +
      '- Nếu IMP_03 Failed/Blocked → Blocked\n' +
      '- Popup xác nhận thì phải bấm «Đồng ý»',
    steps:
      '1. Từ bản xem trước hợp lệ, bấm «Lưu vào hệ thống»\n' +
      '2. Nếu có hộp «Bạn chắc chắn» / «Đồng ý» thì bấm Đồng ý\n' +
      '3. Tìm hồ sơ theo tiền tố QA-AUTOTEST-IMP trên danh sách admin\n' +
      '4. Ghi mã hồ sơ, chụp',
    expectedResult:
      '3. Có đúng 1 hồ sơ mới, có mã hồ sơ, người gửi hoặc nội dung chứa tiền tố\n' +
      '   - Bấm Lưu mà không có hồ sơ: Failed\n' +
      '   - 500/stack: Failed\n' +
      '   - IMP_03 không đạt: BLOCKED',
  },
  {
    group: 'UC-03 Lưu hồ sơ hợp lệ › [EP] Tiếng Việt có dấu',
    id: 'IMP_05',
    caseName: 'Nội dung «đường phố, phường, xử lý» giữ nguyên dấu sau khi lưu',
    priority: 'High',
    prerequisites: `${WEB}\n- Nếu IMP_04 Failed/Blocked → Blocked\n- Chuỗi đối chiếu nằm trong nội dung dòng đã lưu`,
    steps:
      '1. Mở chi tiết hồ sơ vừa import\n' +
      '2. So nội dung lưu với chuỗi đã ghi trong file\n' +
      '3. Chụp hoặc lưu JSON chi tiết (không ghi mật khẩu)',
    expectedResult:
      '2. Chi tiết chứa nguyên cụm có dấu đã seed (không mất dấu, không thành dấu ?)\n' +
      '   - Mất dấu hoặc cụm không còn: Failed\n' +
      '   - API chi tiết không trả field nội dung: BLOCKED',
  },
  {
    group: 'UC-03 Lưu hồ sơ hợp lệ › [BVA] Độ dài nội dung',
    id: 'IMP_06',
    caseName: 'Nội dung 501 ký tự không bị cắt (nguồn checklist >500)',
    priority: 'Medium',
    prerequisites:
      `${WEB}\n` +
      '- Ngưỡng lấy từ TEST_CHECKLIST_V4 mục 4.4: nội dung dài (>500 ký tự) không bị cắt. Case dùng 501.\n' +
      '- Nếu IMP_04 Failed/Blocked → Blocked',
    steps:
      '1. Seed nội dung đúng 501 ký tự, có tiền tố QA-AUTOTEST-IMP\n' +
      '2. Sau khi lưu, đọc field nội dung đầy đủ ở chi tiết (không dùng đoạn preview danh sách)\n' +
      '3. Đếm độ dài và so từng ký tự',
    expectedResult:
      '2–3. Nội dung lưu đủ 501 ký tự, trùng chuỗi đã seed\n' +
      '   - Ngắn hơn 501 hoặc mất đoạn cuối: Failed\n' +
      '   - Chỉ có bản rút gọn trên danh sách, không có bản đầy đủ: BLOCKED',
  },
  {
    group: 'UC-03 Lưu hồ sơ hợp lệ › [EP] Tách đề xuất',
    id: 'IMP_07',
    caseName: 'Cột Đề xuất không bị gộp vào Nội dung kiến nghị',
    priority: 'High',
    prerequisites:
      `${WEB}\n` +
      '- Nếu IMP_04 Failed/Blocked → Blocked\n' +
      '- Đề xuất seed một câu riêng, không trùng câu nội dung',
    steps:
      '1. Đọc chi tiết hồ sơ vừa lưu\n' +
      '2. Tìm câu đề xuất và câu nội dung\n' +
      '3. Ghi tên field thực tế',
    expectedResult:
      '2. Câu đề xuất còn nguyên, và không nằm thay cho nội dung kiến nghị\n' +
      '   - Đề xuất biến mất hoặc đè lên nội dung: Failed\n' +
      '   - Không có field đề xuất để đọc: BLOCKED',
  },
  {
    group: 'UC-03 Lưu hồ sơ hợp lệ › [EP] Số điện thoại',
    id: 'IMP_08',
    caseName: 'Điện thoại 09xxxxxxxx giữ số 0 ở đầu',
    priority: 'Medium',
    prerequisites: `${WEB}\n- Nếu IMP_04 Failed/Blocked → Blocked\n- Số seed bắt đầu bằng 09, đủ 10 chữ số`,
    steps:
      '1. Đọc số điện thoại trên chi tiết hồ sơ vừa import\n' +
      '2. So với số đã ghi trong file',
    expectedResult:
      '2. Số lưu trùng số đã seed, còn chữ số 0 đầu\n' +
      '   - Mất số 0 (912… thay vì 0912…): Failed\n' +
      '   - Chi tiết không trả số điện thoại: BLOCKED',
  },
  {
    group: 'UC-03 Lưu hồ sơ hợp lệ › [ST] Tình trạng đã giải quyết',
    id: 'IMP_09',
    caseName: 'Tình trạng «Đã giải quyết tại xã/phường» kèm nội dung kết quả — hồ sơ ở trạng thái đã giải quyết',
    priority: 'High',
    prerequisites:
      `${WEB}\n` +
      '- Nếu IMP_04 Failed/Blocked → Blocked\n' +
      '- Giá trị tình trạng lấy từ DanhMuc (tt_code RESOLVED_XA). Không chấm đúng sai theo mã nội bộ nếu tên hiển thị đã là đã giải quyết',
    steps:
      '1. Dòng seed: Tình trạng import = «Đã giải quyết tại xã/phường», có Nội dung kết quả/trả lời\n' +
      '2. Sau khi lưu, đọc trạng thái hồ sơ\n' +
      '3. Ghi mã và tên trạng thái thực tế',
    expectedResult:
      '2. Trạng thái hồ sơ: «Đã xử lý, chờ công khai» (mã PUBLIC_DONE)\n' +
      '   Bước: «Công khai kết quả tại UBND xã». Quy trình: cấp xã / phường\n' +
      '   - Khác nhãn hoặc khác bước trên: Failed\n' +
      '   - Không đọc được trạng thái: BLOCKED',
  },
  {
    group: 'UC-04 Dòng không hợp lệ › [EP] Xã ngoài danh mục',
    id: 'IMP_10',
    caseName: 'Xã «QA-AUTOTEST đơn vị không có» — báo lỗi dòng, không 5xx, không lưu',
    priority: 'High',
    prerequisites:
      `${WEB}\n${PREFIX}\n` +
      '- Chỉ một giá trị sai: cột Xã/Phường. Các cột khác giữ như dòng mẫu hợp lệ\n' +
      '- Không bấm Lưu nếu bản xem trước đã báo lỗi',
    steps:
      '1. Seed 1 dòng, Xã/Phường = «QA-AUTOTEST đơn vị không có»\n' +
      '2. Kiểm tra xem trước\n' +
      '3. Đọc thông báo, có nêu dòng/lý do hay không\n' +
      '4. Không bấm Lưu. Tìm tiền tố — không được có hồ sơ',
    expectedResult:
      '3. Báo không hợp lệ và nói được dòng nào / vì sao (xã không có trong danh mục hoặc tương đương). Không 500/stack\n' +
      '4. Không tạo hồ sơ\n' +
      '   - Nhận dòng này là hợp lệ: Failed\n' +
      '   - 500/stack: Failed\n' +
      '   - Không có bản xem trước: BLOCKED',
  },
  {
    group: 'UC-04 Dòng không hợp lệ › [DT] Một dòng đúng một dòng sai',
    id: 'IMP_11',
    caseName: 'File 2 dòng: dòng 1 hợp lệ, dòng 2 xã sai — nêu đúng dòng lỗi, số hồ sơ tạo khớp thông báo',
    priority: 'High',
    prerequisites:
      `${WEB}\n${PREFIX}\n` +
      '- Nếu xem trước không cho Lưu vì còn dòng lỗi thì không ép lưu\n' +
      '- Hai hành vi đều chấm được: từ chối cả file, hoặc chỉ nhận dòng hợp lệ — miễn thông báo khớp số hồ sơ thật',
    steps:
      '1. Seed dòng 1 hợp lệ QA-AUTOTEST-IMP-MIX và dòng 2 cùng nội dung nhưng xã sai\n' +
      '2. Kiểm tra xem trước, ghi dòng nào lỗi\n' +
      '3. Nếu nút Lưu bật và UI nói sẽ nhận dòng hợp lệ thì bấm Lưu + Đồng ý\n' +
      '4. Đếm hồ sơ MIX thực tế\n' +
      '5. ★ Dọn hồ sơ MIX nếu có',
    expectedResult:
      '2. Thông báo chỉ ra dòng 2 (hoặc STT 2) là lỗi, không đổ lỗi sang dòng 1\n' +
      '4. Số hồ sơ tạo bằng số dòng UI nói đã nhận. Không được nhận một phần rồi báo thành công cả file\n' +
      '   - 500/stack: Failed\n' +
      '   - Không đọc được dòng nào lỗi: Failed\n' +
      '   - UI không nói số dòng sẽ nhận mà vẫn lưu: BLOCKED, ghi nguyên văn',
  },
  {
    group: 'UC-04 Dòng không hợp lệ › [EG] File sai định dạng',
    id: 'IMP_12',
    caseName: 'File .txt — từ chối, không 5xx',
    priority: 'Medium',
    prerequisites: `${WEB}\n- UI ghi chỉ nhận .xlsx\n- Payload thăm dò: file text thường, không phải Excel`,
    steps:
      '1. Chọn file .txt\n' +
      '2. Bấm «Kiểm tra xem trước» nếu nút còn bấm được\n' +
      '3. Đọc thông báo / HTTP',
    expectedResult:
      '2–3. Không 500/stack. Có từ chối hoặc không cho chọn file khác .xlsx\n' +
      '   - 500/stack: Failed\n' +
      '   - Nhận .txt và tạo hồ sơ: Failed',
  },
  {
    group: 'UC-04 Dòng không hợp lệ › [EG] Sheet không có dòng dữ liệu',
    id: 'IMP_13',
    caseName: 'File chỉ có dòng header — không 5xx, không tạo hồ sơ',
    priority: 'Medium',
    prerequisites: `${WEB}\n- Dùng đúng file mẫu vừa tải (sheet HoSo_Import chỉ có header)`,
    steps:
      '1. Chọn file mẫu gốc, chưa thêm dòng\n' +
      '2. Kiểm tra xem trước\n' +
      '3. Tìm tiền tố rỗng — không kỳ vọng hồ sơ mới từ file này',
    expectedResult:
      '2. Không 500/stack. Báo không có dòng để nhập, hoặc 0 dòng hợp lệ\n' +
      '3. Không tạo hồ sơ\n' +
      '   - 500/stack: Failed',
  },
  {
    group: 'UC-05 Không lưu › [ST] Dừng trước Lưu',
    id: 'IMP_14',
    caseName: 'Xem trước dòng hợp lệ rồi không bấm Lưu — không tạo hồ sơ',
    priority: 'Medium',
    prerequisites: `${WEB}\n${PREFIX}\n- Tiền tố riêng QA-AUTOTEST-IMP-NOSAVE, khác dòng đã lưu`,
    steps:
      '1. Seed 1 dòng hợp lệ với tiền tố NOSAVE\n' +
      '2. Kiểm tra xem trước, không bấm Lưu\n' +
      '3. Rời màn, tìm NOSAVE trên danh sách',
    expectedResult:
      '3. Không có hồ sơ NOSAVE\n' +
      '   - Đã có hồ sơ dù chưa bấm Lưu: Failed',
  },
  {
    group: 'UC-05 Không lưu › [CL] Xóa dòng trên bản xem trước',
    id: 'IMP_15',
    caseName: 'Xóa dòng trên bản xem trước rồi lưu — không tạo hồ sơ đã xóa',
    priority: 'Medium',
    prerequisites:
      `${WEB}\n` +
      '- Trang ghi «sửa/xóa dòng rồi mới lưu vào hệ thống»\n' +
      '- Nếu bản xem trước không có nút xóa dòng: BLOCKED, không Failed',
    steps:
      '1. Xem trước 1 dòng hợp lệ tiền tố QA-AUTOTEST-IMP-DEL\n' +
      '2. Bấm xóa dòng đó trên lưới xem trước\n' +
      '3. Bấm Lưu + Đồng ý nếu nút còn\n' +
      '4. Tìm DEL',
    expectedResult:
      '4. Không có hồ sơ DEL\n' +
      '   - Vẫn tạo hồ sơ sau khi đã xóa dòng: Failed\n' +
      '   - Không thấy control xóa dòng: BLOCKED',
  },
  {
    group: 'UC-03 Lưu hồ sơ hợp lệ › [CL] Lịch sử import',
    id: 'IMP_16',
    caseName: 'Hồ sơ vừa import có dấu vết nhập từ Excel trên lịch sử',
    priority: 'Medium',
    prerequisites:
      `${WEB}\n` +
      '- Nếu IMP_04 Failed/Blocked → Blocked\n' +
      '- Checklist 4.3: lịch sử có dòng ghi nhận import. Không thấy chỗ đọc lịch sử thì BLOCKED',
    steps:
      '1. Mở chi tiết hồ sơ IMP_04\n' +
      '2. Tìm lịch sử / routing\n' +
      '3. Đọc có dòng nhập Excel / import hay không',
    expectedResult:
      '3. Có một dòng lịch sử nói hồ sơ được nhập từ Excel (hoặc cùng nghĩa)\n' +
      '   - Có lịch sử nhưng không có dòng import: Failed\n' +
      '   - Không mở được lịch sử: BLOCKED',
  },
  {
    group: 'UC-06 Import bỏ qua Ban dân chủ › [ST] Không qua Ban DC',
    id: 'IMP_17',
    caseName: 'Import Excel — hồ sơ không đi qua bước «Ban dân chủ giám sát và phản biện xã hội»',
    priority: 'High',
    prerequisites:
      `${WEB}\n${PREFIX}\n` +
      '- Nguồn: Excel yêu cầu chỉnh sửa 23/09, STT 19 — Import không đi qua Ban DC\n' +
      '- Dòng seed tình trạng «Đang xử lý tại xã/phường» để hồ sơ còn đang trong quy trình, không dùng dòng đã giải quyết\n' +
      '- Đối chiếu thêm hàng đợi alias ban_tinh và ban_xa. Thiếu tài khoản thì vẫn chấm bằng đơn vị đang giữ và lịch sử trên chi tiết admin',
    steps:
      '1. Seed 1 dòng QA-AUTOTEST-IMP-BAN, xã có trong DanhMuc, tình trạng «Đang xử lý tại xã/phường»\n' +
      '2. Kiểm tra xem trước rồi Lưu + Đồng ý\n' +
      '3. Mở chi tiết: đọc đơn vị đang giữ, tên bước, lịch sử chuyển\n' +
      '4. Đăng nhập Ban dân chủ tỉnh và Ban dân chủ xã, tìm hồ sơ trong hàng đợi đang xử lý\n' +
      '5. ★ Dọn hồ sơ BAN',
    expectedResult:
      '3. Đơn vị đang giữ và tên bước không phải «Ban dân chủ giám sát và phản biện xã hội». Lịch sử không có bước đó\n' +
      '4. Hàng đợi Ban tỉnh và Ban xã không có hồ sơ này\n' +
      '   - Đang nằm ở Ban, hoặc lịch sử có bước Ban: Failed\n' +
      '   - Không tạo được hồ sơ: BLOCKED\n' +
      '   - Không đăng nhập được Ban nhưng chi tiết admin đã đủ đơn vị và lịch sử: vẫn chấm theo bước 3',
  },
  {
    group: 'UC-07 Đích theo từng tình trạng import › [ST] Đang xử lý tại xã/phường',
    id: 'IMP_18',
    caseName: 'Tình trạng «Đang xử lý tại xã/phường» — hồ sơ vào bước UBND xã tiếp nhận',
    priority: 'High',
    prerequisites:
      `${WEB}\n${PREFIX}\n` +
      '- Xã/Phường: «HĐND Phường Thục Phán». Không điền đơn vị phối hợp\n' +
      '- Mong muốn lấy từ nhãn «Sẽ lưu» trên màn xem trước ngày 01/10/2026. Chưa có văn bản BA riêng cho bảng ánh xạ',
    steps:
      '1. Seed 1 dòng QA-AUTOTEST-IMP-TT-DANG, tình trạng «Đang xử lý tại xã/phường»\n' +
      '2. Kiểm tra xem trước: đọc trạng thái, bước, quy trình ở cột Sẽ lưu\n' +
      '3. Lưu + Đồng ý. Mở chi tiết hồ sơ, đọc lại trạng thái và bước\n' +
      '4. ★ Dọn hồ sơ',
    expectedResult:
      '2–3. Trạng thái: «UBND tiếp nhận/giao xử lý» (ASSIGNED_UBND)\n' +
      '   Bước: «UBND xã tiếp nhận xử lý». Quy trình: cấp xã / phường\n' +
      '   Xem trước và chi tiết sau lưu phải cùng nhãn\n' +
      '   - Khác nhãn hoặc khác bước: Failed\n' +
      '   - Dòng không hợp lệ: BLOCKED, ghi nguyên văn lỗi',
  },
  {
    group: 'UC-07 Đích theo từng tình trạng import › [ST] Đã nộp lên HĐND tỉnh',
    id: 'IMP_19',
    caseName: 'Tình trạng «Đã nộp lên HĐND tỉnh» — hồ sơ vào bước phân loại HĐND tỉnh',
    priority: 'High',
    prerequisites:
      `${WEB}\n${PREFIX}\n` +
      '- Xã/Phường: «Ủy ban MTTQ Việt Nam Phường Thục Phán»\n' +
      '- Mong muốn lấy từ nhãn «Sẽ lưu» ngày 01/10/2026',
    steps:
      '1. Seed 1 dòng QA-AUTOTEST-IMP-TT-HDND, tình trạng «Đã nộp lên HĐND tỉnh»\n' +
      '2. Kiểm tra xem trước, đọc cột Sẽ lưu\n' +
      '3. Lưu + Đồng ý, mở chi tiết\n' +
      '4. ★ Dọn hồ sơ',
    expectedResult:
      '2–3. Trạng thái: «MTTQ đã phân loại» (CLASSIFIED_MTTQ)\n' +
      '   Bước: «Phân loại tại HĐND tỉnh». Quy trình: cấp tỉnh\n' +
      '   Xem trước và chi tiết sau lưu phải cùng nhãn\n' +
      '   - Khác nhãn hoặc khác bước: Failed\n' +
      '   - Dòng không hợp lệ: BLOCKED, ghi nguyên văn lỗi',
  },
  {
    group: 'UC-07 Đích theo từng tình trạng import › [ST] Đã trình UBND tỉnh',
    id: 'IMP_20',
    caseName: 'Tình trạng «Đã trình UBND tỉnh» — hồ sơ vào bước UBND tỉnh tiếp nhận',
    priority: 'High',
    prerequisites:
      `${WEB}\n${PREFIX}\n` +
      '- Xã/Phường: «Ủy ban MTTQ Việt Nam Phường Thục Phán»\n' +
      '- Mong muốn lấy từ nhãn «Sẽ lưu» ngày 01/10/2026',
    steps:
      '1. Seed 1 dòng QA-AUTOTEST-IMP-TT-UBND, tình trạng «Đã trình UBND tỉnh»\n' +
      '2. Kiểm tra xem trước, đọc cột Sẽ lưu\n' +
      '3. Lưu + Đồng ý, mở chi tiết\n' +
      '4. ★ Dọn hồ sơ',
    expectedResult:
      '2–3. Trạng thái: «HĐND đã phân loại» (CLASSIFIED_HDND)\n' +
      '   Bước: «Tiếp nhận và giao xử lý tại UBND tỉnh». Quy trình: cấp tỉnh\n' +
      '   Xem trước và chi tiết sau lưu phải cùng nhãn\n' +
      '   - Khác nhãn hoặc khác bước: Failed\n' +
      '   - Dòng không hợp lệ: BLOCKED, ghi nguyên văn lỗi',
  },
  {
    group: 'UC-07 Đích theo từng tình trạng import › [ST] Đã giao sở/ngành',
    id: 'IMP_21',
    caseName: 'Tình trạng «Đã giao sở/ngành» — hồ sơ vào bước sở ngành xử lý',
    priority: 'High',
    prerequisites:
      `${WEB}\n${PREFIX}\n` +
      '- Xã/Phường: «Ủy ban MTTQ Việt Nam Phường Thục Phán». Đơn vị xử lý chính: «Sở Nội vụ» (có trong DanhMuc)\n' +
      '- Mong muốn lấy từ nhãn «Sẽ lưu» ngày 01/10/2026',
    steps:
      '1. Seed 1 dòng QA-AUTOTEST-IMP-TT-SO, tình trạng «Đã giao sở/ngành», đơn vị xử lý chính «Sở Nội vụ»\n' +
      '2. Kiểm tra xem trước, đọc cột Sẽ lưu\n' +
      '3. Lưu + Đồng ý, mở chi tiết\n' +
      '4. ★ Dọn hồ sơ',
    expectedResult:
      '2–3. Trạng thái: «Đang xử lý» (IN_PROGRESS)\n' +
      '   Bước: «Sở ban ngành thẩm định, xử lý, gửi kết quả». Quy trình: cấp tỉnh\n' +
      '   Xem trước và chi tiết sau lưu phải cùng nhãn\n' +
      '   - Khác nhãn hoặc khác bước: Failed\n' +
      '   - Dòng không hợp lệ: BLOCKED, ghi nguyên văn lỗi',
  },
];

module.exports = { CASES, HEADERS };

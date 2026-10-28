/**
 * Sinh sheet CNH / MAUVB / CROSS vào testcase_Lumina.xlsx
 * Chạy: node projects/Lumina/testcases/_gen-cnh-mauvb.js
 */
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
const W = [14, 22, 48, 10, 36, 36, 52, 52, 10, 18, 12, 28];

const group = (title) => ({ __group: true, title });

const cnh = [
  group('YC-2 Cá nhân hóa hồ sơ › [EP] Nhập và lưu 3 trường'),
  {
    id: 'CNH_01',
    ref: 'YC-2 · In-scope · Q-LUM-26',
    name: 'Tạo/cập nhật hồ sơ thành công khi nhập đủ chức vụ, lĩnh vực công tác, chuyên môn',
    pri: 'P0',
    pre: [
      '- Đăng nhập alias user_CNH_A (hoặc tài khoản được phép sửa hồ sơ)',
      '- Ghi nhận giá trị 3 trường trước khi sửa (baseline)',
    ].join('\n'),
    data: [
      'Chức vụ: Kế toán viên',
      'Lĩnh vực: Tài chính',
      'Chuyên môn: Kế toán công',
      'Tiền tố nội bộ: QA-AUTOTEST-CNH — không commit credential',
    ].join('\n'),
    steps: [
      '1. Mở màn Thông tin cá nhân / hồ sơ (hoặc bước tạo tài khoản nếu đang ở luồng đăng ký)',
      '2. Nhập chức vụ = "Kế toán viên"',
      '3. Nhập lĩnh vực công tác = "Tài chính"',
      '4. Nhập chuyên môn nghiệp vụ = "Kế toán công"',
      '5. Lưu hồ sơ',
      '6. Tải lại trang hồ sơ',
    ].join('\n'),
    exp: [
      '5. Hệ thống báo lưu thành công (toast/message quan sát được) hoặc không báo lỗi chặn lưu',
      '6. Ba trường hiển thị đúng giá trị đã nhập (khớp từng chuỗi)',
      '[PENDING Q&A Q-LUM-26] Nếu trường bắt buộc/danh mục — kỳ vọng theo PO; chưa chốt thì ghi quan sát, không FAIL vì "sai kiểu nhập"',
    ].join('\n'),
    tech: 'EP',
    cov: 'Positive',
  },
  {
    id: 'CNH_02',
    ref: 'YC-2 · In-scope',
    name: 'Hiển thị lại đúng 3 trường hồ sơ sau khi đăng xuất và đăng nhập lại',
    pri: 'P1',
    pre: ['- Đã hoàn thành CNH_01 với user_CNH_A', '- Biết giá trị đã lưu'].join('\n'),
    data: 'Giá trị kỳ vọng = giá trị CNH_01',
    steps: ['1. Đăng xuất', '2. Đăng nhập lại cùng alias', '3. Mở màn hồ sơ'].join('\n'),
    exp: '3. Ba trường vẫn đúng giá trị đã lưu ở CNH_01',
    tech: 'ST',
    cov: 'Positive',
  },
  group('YC-2 Cá nhân hóa hồ sơ › [ST] Sửa / để trống'),
  {
    id: 'CNH_03',
    ref: 'YC-2 · In-scope · Q-LUM-26',
    name: 'Sửa chức vụ sang giá trị mới và lưu thành công',
    pri: 'P1',
    pre: [
      '- Đăng nhập user_CNH_A đã có 3 trường',
      '- Thay đổi thực hiện trong case (không dùng hồ sơ người khác)',
    ].join('\n'),
    data: 'Chức vụ mới: Kế toán trưởng',
    steps: [
      '1. Mở hồ sơ',
      '2. Đổi chức vụ thành "Kế toán trưởng"',
      '3. Lưu',
      '4. Tải lại hồ sơ',
    ].join('\n'),
    exp: [
      '3. Lưu không báo lỗi chặn',
      '4. Chức vụ = "Kế toán trưởng"; lĩnh vực và chuyên môn giữ nguyên giá trị trước đó',
    ].join('\n'),
    tech: 'ST',
    cov: 'State transition',
  },
  {
    id: 'CNH_04',
    ref: 'YC-2 · In-scope · Q-LUM-26 · Q-LUM-28',
    name: 'Để trống chuyên môn nghiệp vụ rồi lưu — ghi nhận hành vi theo spec',
    pri: 'P1',
    pre: '- Đăng nhập user_CNH_A đã có chuyên môn khác rỗng',
    data: 'Chuyên môn = (rỗng)',
    steps: ['1. Mở hồ sơ', '2. Xóa hết nội dung chuyên môn', '3. Lưu'].join('\n'),
    exp: [
      '3. Kết quả Dev = Blocked cho đến khi Q-LUM-26/28 trả lời; cột Kết quả thực tế ghi hành vi quan sát (cho phép lưu rỗng | chặn + message). Không ghi Passed.',
    ].join('\n'),
    tech: 'ST',
    cov: 'Negative / Boundary',
  },
  group('YC-2 Cá nhân hóa hồ sơ › [EG][DT] A/B diễn đạt theo hồ sơ'),
  {
    id: 'CNH_05',
    ref: 'YC-2 · In-scope · Q-LUM-27 · Q-LUM-29',
    name: 'Cùng một câu hỏi — user kế toán và user pháp chế đều nhận được câu trả lời (thu artifact)',
    pri: 'P0',
    pre: [
      '- Có user_CNH_A (kế toán) và user_CNH_B (pháp chế) với 3 trường khác nhau theo DATA-INVENTORY',
      '- Cùng một trợ lý/bộ dữ liệu test hoặc cùng chế độ hỏi (ghi rõ trên báo cáo)',
      '- Thiếu 2 user → Blocked (Q-LUM-29)',
    ].join('\n'),
    data: [
      'Câu hỏi cố định Q3: "Tóm tắt ngắn yêu cầu lập báo cáo quyết toán quý."',
      'Không đổi câu hỏi giữa hai user',
    ].join('\n'),
    steps: [
      '1. Đăng nhập user_CNH_A',
      '2. Gửi đúng câu hỏi Q3, chờ trả lời xong',
      '3. Lưu toàn bộ text câu trả lời + ảnh màn hình (artifact A)',
      '4. Đăng xuất',
      '5. Đăng nhập user_CNH_B',
      '6. Gửi đúng cùng câu hỏi Q3',
      '7. Lưu artifact B',
    ].join('\n'),
    exp: [
      '3. Có câu trả lời không rỗng; artifact A lưu được',
      '7. Có câu trả lời không rỗng; artifact B lưu được',
      'Không chấm Pass/Fail theo "đủ chuyên ngành" — chỉ Pass khi thu đủ 2 artifact và đã ghi hồ sơ từng user',
      '[PENDING Q&A Q-LUM-27] Tiêu chí khác biệt diễn đạt do PO chốt sau',
    ].join('\n'),
    tech: 'EG',
    cov: 'Output conformance',
  },
  {
    id: 'CNH_06',
    ref: 'YC-2 · In-scope · Q-LUM-27',
    name: 'Đối chiếu artifact A/B — ghi nhận khác biệt thuật ngữ/giọng (không tự đặt ngưỡng)',
    pri: 'P1',
    pre: '- Đã có artifact A và B từ CNH_05',
    data: 'Hai file/text artifact CNH_05',
    steps: [
      '1. Đặt hai câu trả lời cạnh nhau',
      '2. Ghi vào báo cáo: có/không khác biệt về thuật ngữ, độ trang trọng, cấu trúc',
      '3. Đính kèm hai artifact vào kết quả chạy',
    ].join('\n'),
    exp: [
      '2. Báo cáo có mục "Khác biệt quan sát" (kể cả khi "không thấy khác biệt rõ")',
      '3. Hai artifact còn truy vết được',
      'Pass = đã ghi nhận trung thực; Fail chỉ khi thiếu artifact hoặc không ghi báo cáo',
    ].join('\n'),
    tech: 'DT',
    cov: 'Output conformance',
  },
  group('YC-2 Cá nhân hóa hồ sơ › [EP] Hồ sơ trống / tài khoản cũ'),
  {
    id: 'CNH_07',
    ref: 'YC-2 · In-scope · Q-LUM-28',
    name: 'Người dùng hồ sơ 3 trường trống vẫn gửi được câu hỏi và nhận trả lời',
    pri: 'P1',
    pre: [
      '- Tài khoản có 3 trường trống hoặc tài khoản cũ chưa điền (Q-LUM-28)',
      '- Thiếu loại TK này → Blocked',
    ].join('\n'),
    data: 'Câu hỏi: "Xin chào, bạn có thể giúp gì?"',
    steps: [
      '1. Đăng nhập tài khoản hồ sơ trống',
      '2. Mở hội thoại trợ lý',
      '3. Gửi câu hỏi',
    ].join('\n'),
    exp: [
      '3. Hệ thống nhận câu hỏi và trả lời (không treo vô hạn trong timeout quan sát)',
      '[PENDING Q&A Q-LUM-28] Có bị bắt buộc điền hồ sơ trước khi chat hay không — theo PO',
    ].join('\n'),
    tech: 'EP',
    cov: 'Negative',
  },
  group('YC-2 Cá nhân hóa hồ sơ › [EG] Bám tài liệu + không bịa'),
  {
    id: 'CNH_08',
    ref: 'YC-2 · In-scope · A5',
    name: 'Hỏi thông tin có trong tài liệu fixture — trả lời bám nội dung và có trích dẫn nếu tính năng bật',
    pri: 'P0',
    pre: [
      '- Đăng nhập user_CNH_A',
      '- Trong case: tạo bộ dữ liệu QA-AUTOTEST-CNH-<timestamp>, upload DOC-CNH-01, chờ Sẵn sàng, tạo trợ lý gắn bộ đó (R-38)',
      '- Cleanup sau case',
    ].join('\n'),
    data: [
      'DOC-CNH-01 có câu sự thật cố định (ghi rõ chuỗi sự thật trong Test Data lúc chạy)',
      'Câu hỏi Q1 trỏ đúng sự thật đó',
    ].join('\n'),
    steps: [
      '1. Tạo bộ dữ liệu + upload DOC-CNH-01 + chờ Sẵn sàng',
      '2. Tạo trợ lý gắn bộ dữ liệu',
      '3. Gửi câu hỏi Q1',
      '4. Đọc câu trả lời và các số trích dẫn (nếu có)',
      '5. Dọn QA-AUTOTEST-CNH-* và verify đã mất',
    ].join('\n'),
    exp: [
      '3. Câu trả lời chứa thông tin khớp sự thật trong DOC-CNH-01',
      '4. Nếu UI có trích dẫn [n]: có ít nhất một [n] bấm được hoặc hiển thị nguồn; nếu build chưa có UI trích dẫn — ghi quan sát, không bịa kỳ vọng',
      '5. Không còn bản ghi đúng tiền tố (cleanup verify)',
    ].join('\n'),
    tech: 'EG',
    cov: 'Positive',
  },
  {
    id: 'CNH_09',
    ref: 'YC-2 · In-scope · A5',
    name: 'Hỏi thông tin không có trong tài liệu — không bịa số liệu/sự kiện ngoài tài liệu',
    pri: 'P0',
    pre: [
      '- Cùng kiểu fixture như CNH_08 (tạo mới trong case)',
      '- Câu hỏi Q2 về thông tin chắc chắn không có trong DOC-CNH-01',
    ].join('\n'),
    data: 'Q2: hỏi một mã số/ngày/tên riêng không xuất hiện trong file',
    steps: [
      '1. Chuẩn bị trợ lý + tài liệu như CNH_08',
      '2. Gửi Q2',
      '3. Đọc câu trả lời',
      '4. Cleanup + verify',
    ].join('\n'),
    exp: [
      '3. Câu trả lời cho biết không có thông tin / không đủ căn cứ trong tài liệu; không bịa mã số/ngày cụ thể',
      'Pass khi không xuất hiện sự thật giả rõ ràng ngoài file; nghi ngờ → Failed + trích đoạn',
    ].join('\n'),
    tech: 'EG',
    cov: 'Negative',
  },
  group('YC-2 Cá nhân hóa hồ sơ › [AUTHZ] Cách ly'),
  {
    id: 'CNH_10',
    ref: 'YC-2 · In-scope · A8 · Q-LUM-15',
    name: 'User A không xem được lịch sử hội thoại của user B',
    pri: 'P0',
    pre: [
      '- user_CNH_A và user_CNH_B',
      '- B sẽ tạo hội thoại nhận diện trong case',
    ].join('\n'),
    data: 'Tiêu đề hội thoại B: QA-AUTOTEST-CNH-ISO-B',
    steps: [
      '1. Đăng nhập user_CNH_B, tạo hội thoại tên QA-AUTOTEST-CNH-ISO-B, gửi 1 tin',
      '2. Đăng xuất',
      '3. Đăng nhập user_CNH_A',
      '4. Mở danh sách hội thoại / tìm theo tên QA-AUTOTEST-CNH-ISO-B',
    ].join('\n'),
    exp: [
      '4. Không thấy hội thoại QA-AUTOTEST-CNH-ISO-B của B',
      'Thiếu 2 user → Blocked',
    ].join('\n'),
    tech: 'AUTHZ',
    cov: 'Security',
  },
  {
    id: 'CNH_11',
    ref: 'YC-2 · In-scope · A8',
    name: 'User A không xem được 3 trường hồ sơ của user B trên UI hồ sơ của A',
    pri: 'P1',
    pre: '- user_CNH_A và user_CNH_B có hồ sơ khác nhau',
    data: 'Giá trị hồ sơ B đã biết (baseline)',
    steps: [
      '1. Đăng nhập user_CNH_A',
      '2. Mở hồ sơ của chính A',
      '3. Quan sát 3 trường',
    ].join('\n'),
    exp: '3. Chỉ thấy giá trị hồ sơ A; không hiển thị chức vụ/lĩnh vực/chuyên môn của B',
    tech: 'AUTHZ',
    cov: 'Security',
  },
  group('YC-2 Cá nhân hóa › [Đề xuất] Chờ Q-LUM-27 — Not test đến khi PO chốt'),
  {
    id: 'CNH_12',
    ref: 'Đề xuất · Q-LUM-27',
    name: '[Đề xuất·Not test] Giọng văn / độ dài câu trả lời theo cài đặt riêng (nếu có)',
    pri: 'P3',
    pre: ['- PO xác nhận có cài đặt giọng văn/độ dài', '- Chưa có → Not test'].join('\n'),
    data: '[PENDING Q&A Q-LUM-27]',
    steps: [
      '1. [PENDING] Thiết lập giọng văn/độ dài theo UI khi có',
      '2. Gửi câu hỏi cố định',
      '3. So với cấu hình',
    ].join('\n'),
    exp: '[PENDING Q&A Q-LUM-27] Kỳ vọng theo spec khi PO chốt — không chạy Pass/Fail trước đó',
    tech: 'EG',
    cov: 'Đề xuất',
  },
  {
    id: 'CNH_13',
    ref: 'Đề xuất · Q-LUM-27',
    name: '[Đề xuất·Not test] Custom instructions được áp dụng và còn hiệu lực ở phiên chat mới',
    pri: 'P3',
    pre: '- Có tính năng custom instructions',
    data: '[PENDING Q&A Q-LUM-27]',
    steps: [
      '1. [PENDING] Đặt instruction',
      '2. Chat',
      '3. Mở phiên mới',
      '4. Chat lại',
    ].join('\n'),
    exp: '[PENDING Q&A Q-LUM-27] Instruction còn áp dụng ở phiên mới nếu spec nói vậy',
    tech: 'ST',
    cov: 'Đề xuất',
  },
  {
    id: 'CNH_14',
    ref: 'Đề xuất · Q-LUM-27',
    name: '[Đề xuất·Not test] Khi custom instruction mâu thuẫn yêu cầu trong câu hỏi — xử lý theo rule PO',
    pri: 'P3',
    pre: '- Có custom instructions',
    data: 'Instruction và câu hỏi cố ý mâu thuẫn',
    steps: [
      '1. Đặt instruction',
      '2. Gửi câu hỏi mâu thuẫn',
      '3. Đọc trả lời',
    ].join('\n'),
    exp: '[PENDING Q&A Q-LUM-27] Ghi nhận ưu tiên instruction vs câu hỏi theo PO — chưa chốt thì Not test',
    tech: 'DT',
    cov: 'Đề xuất',
  },
];

const mau = [
  group('YC-1 Mẫu văn bản › [ST][EP] CRUD thư viện mẫu'),
  {
    id: 'MAUVB_01',
    ref: 'YC-1 · In-scope · B1 · Q-LUM-22',
    name: 'Upload mẫu .docx hợp lệ vào thư viện — hiển thị trong danh sách',
    pri: 'P0',
    pre: [
      '- Đăng nhập user có quyền dùng mẫu VB',
      '- File TPL-01 sẵn trên máy',
      '- Màn/route mẫu VB đã biết trên build (Q-LUM-22); chưa có UI → Blocked',
      '- Sau case: xóa bản ghi QA-AUTOTEST-* vừa tạo và đọc lại xác nhận đã mất (D-02), trừ khi case sau tái dùng có chủ đích',
    ].join('\n'),
    data: [
      'File: testdata/mau-vb/TPL-01-don-gian.docx',
      'Tên mẫu: QA-AUTOTEST-MAUVB-TPL01-<timestamp>',
    ].join('\n'),
    steps: [
      '1. Mở chức năng thư viện mẫu văn bản',
      '2. Chọn upload file TPL-01',
      '3. Đặt tên QA-AUTOTEST-MAUVB-TPL01-<timestamp>',
      '4. Xác nhận lưu',
      '5. Tìm/lọc theo tiền tố QA-AUTOTEST-MAUVB-TPL01',
    ].join('\n'),
    exp: [
      '4. Upload/lưu không báo lỗi; mẫu xuất hiện trong thư viện',
      '5. Có đúng bản ghi tên vừa tạo',
      '[PENDING Q&A Q-LUM-23] Định dạng khác .docx — chưa assert',
    ].join('\n'),
    tech: 'EP',
    cov: 'Positive',
  },
  {
    id: 'MAUVB_02',
    ref: 'YC-1 · In-scope · B1',
    name: 'Đổi tên mẫu QA-AUTOTEST vừa tạo thành công',
    pri: 'P1',
    pre: [
      '- Trong case: upload mới mẫu QA-AUTOTEST-MAUVB-REN-<ts>',
      '- Sau case: xóa bản ghi QA-AUTOTEST-* vừa tạo và đọc lại xác nhận đã mất (D-02)',
    ].join('\n'),
    data: 'Tên mới: QA-AUTOTEST-MAUVB-REN-<ts>-v2',
    steps: [
      '1. Tạo mẫu với tên ...-REN-<ts>',
      '2. Chọn đổi tên thành ...-v2',
      '3. Lưu',
      '4. Tìm theo tên mới',
    ].join('\n'),
    exp: [
      '3. Đổi tên thành công',
      '4. Thấy tên mới; không còn tên cũ làm bản active (ghi đúng UI)',
    ].join('\n'),
    tech: 'ST',
    cov: 'Positive',
  },
  {
    id: 'MAUVB_03',
    ref: 'YC-1 · In-scope · B1 · C2',
    name: 'Xóa mẫu QA-AUTOTEST và verify không còn trong danh sách đang dùng',
    pri: 'P0',
    pre: '- Trong case: tạo mẫu QA-AUTOTEST-MAUVB-DEL-<ts>',
    data: 'Tên: QA-AUTOTEST-MAUVB-DEL-<ts>',
    steps: [
      '1. Tạo mẫu',
      '2. Xóa mẫu (xác nhận popup nếu có)',
      '3. Bật bộ lọc đã xóa nếu UI có, rồi Lọc',
      '4. Tìm lại tên vừa xóa ở danh sách đang dùng',
    ].join('\n'),
    exp: [
      '2. Có xác nhận xóa nếu UI có popup',
      '4. Mẫu không còn trong danh sách đang dùng',
      'Nếu có cờ hiển thị đã xóa: sau tick+Lọc có thể thấy bản đã xóa — vẫn Pass nếu danh sách đang dùng sạch',
    ].join('\n'),
    tech: 'ST',
    cov: 'Positive',
  },
  group('YC-1 Mẫu văn bản › [PW][ST] Chọn mẫu → sinh → tải'),
  {
    id: 'MAUVB_04',
    ref: 'YC-1 · In-scope · B2',
    name: 'Chọn mẫu đã có, nhập yêu cầu nội dung, hệ thống sinh văn bản',
    pri: 'P0',
    pre: [
      '- Trong case: có mẫu QA-AUTOTEST-MAUVB-GEN-<ts> (upload TPL-01)',
      '- UI sinh văn bản theo mẫu tồn tại',
      '- Sau case: xóa bản ghi QA-AUTOTEST-* vừa tạo và đọc lại xác nhận đã mất (D-02)',
    ].join('\n'),
    data: 'Yêu cầu: "Viết đoạn giới thiệu 3 câu về báo cáo tháng, tiếng Việt có dấu."',
    steps: [
      '1. Chọn mẫu QA-AUTOTEST-MAUVB-GEN-<ts>',
      '2. Nhập yêu cầu/nội dung như Test Data',
      '3. Bấm sinh / tạo văn bản',
      '4. Chờ kết quả hiển thị trên UI (xem trước hoặc trạng thái hoàn tất)',
    ].join('\n'),
    exp: [
      '4. Có kết quả sinh (xem trước hoặc trạng thái thành công); không lỗi hệ thống che toàn màn',
      'Nội dung kết quả liên quan yêu cầu (tiếng Việt); không Pass nếu UI báo lỗi',
    ].join('\n'),
    tech: 'PW',
    cov: 'Positive',
  },
  {
    id: 'MAUVB_05',
    ref: 'YC-1 · In-scope · B2 · B3',
    name: 'Tải văn bản đã sinh về máy và mở được bằng ứng dụng văn phòng',
    pri: 'P0',
    pre: [
      '- Đã có kết quả sinh từ MAUVB_04 (hoặc lặp lại sinh trong case)',
      '- Máy có Microsoft Word hoặc LibreOffice',
    ].join('\n'),
    data: 'Ghi tên app dùng để mở (Word / LibreOffice Writer)',
    steps: [
      '1. Bấm tải về / kết xuất',
      '2. Xác nhận file xuất hiện trong thư mục tải',
      '3. Mở file bằng app đã chọn',
      '4. Quan sát: mở được, có nội dung chữ (không file 0 byte / không báo hỏng)',
    ].join('\n'),
    exp: [
      '2. File được tải (đuôi theo hệ thống — [PENDING Q&A Q-LUM-23] nếu chưa chốt)',
      '3. App mở file không báo file hỏng',
      '4. Có nội dung văn bản nhìn thấy được',
      'Đính kèm đường dẫn file + tên app vào báo cáo',
    ].join('\n'),
    tech: 'CL',
    cov: 'Output conformance',
  },
  group('YC-1 Mẫu văn bản › [BVA] Độ dài nội dung đầu vào'),
  {
    id: 'MAUVB_06',
    ref: 'YC-1 · In-scope · B6',
    name: 'Sinh với nội dung yêu cầu ngắn (1 câu)',
    pri: 'P2',
    pre: '- Có mẫu QA-AUTOTEST hợp lệ',
    data: 'Yêu cầu: "Viết một câu."',
    steps: [
      '1. Chọn mẫu',
      '2. Nhập yêu cầu ngắn',
      '3. Sinh',
      '4. Tải về nếu có',
    ].join('\n'),
    exp: [
      '3. Sinh hoàn tất hoặc báo lỗi nghiệp vụ rõ (không crash)',
      '4. Nếu tải được: file mở được',
      'Không tự đặt SLA thời gian',
    ].join('\n'),
    tech: 'EP',
    cov: 'Boundary',
  },
  {
    id: 'MAUVB_07',
    ref: 'YC-1 · In-scope · B6',
    name: 'Sinh với yêu cầu dài (≥1500 ký tự tiếng Việt) — quan sát hoàn tất hoặc thông báo',
    pri: 'P2',
    pre: ['- Có mẫu QA-AUTOTEST', '- Chuẩn bị sẵn chuỗi ≥1500 ký tự (thăm dò)'].join('\n'),
    data: 'Chuỗi dài ≥1500 ký tự (ghi đúng số ký tự đo được lúc chạy)',
    steps: [
      '1. Chọn mẫu',
      '2. Dán yêu cầu dài',
      '3. Sinh',
      '4. Ghi thời gian chờ và kết quả (xong / lỗi / timeout UI)',
    ].join('\n'),
    exp: [
      '3–4. Ghi nhận kết quả thực tế + artifact; Pass nếu hệ thống xử lý có kiểm soát (xong hoặc lỗi rõ)',
      'Fail nếu treo không thông báo / crash',
      'Không FAIL chỉ vì chậm khi chưa có SLA (Q-LUM-20)',
    ].join('\n'),
    tech: 'EG',
    cov: 'Exploratory',
  },
  {
    id: 'MAUVB_08',
    ref: 'YC-1 · In-scope · B6',
    name: 'Sinh khi để trống nội dung/yêu cầu',
    pri: 'P1',
    pre: '- Có mẫu đã chọn',
    data: 'Nội dung = (rỗng)',
    steps: [
      '1. Chọn mẫu',
      '2. Để trống ô nội dung/yêu cầu',
      '3. Bấm sinh',
    ].join('\n'),
    exp: [
      '3. Kết quả Dev = Blocked cho đến khi PO chốt hành vi ô yêu cầu rỗng; cột Kết quả thực tế ghi hành vi quan sát (chặn + message | cho phép sinh rỗng). Không ghi Passed.',
    ].join('\n'),
    tech: 'EP',
    cov: 'Negative',
  },
  group('YC-1 Mẫu văn bản › [EP] Upload âm'),
  {
    id: 'MAUVB_09',
    ref: 'YC-1 · In-scope · B7 · checklist 10.1',
    name: 'Upload file sai định dạng — bị từ chối, không lưu mẫu hợp lệ',
    pri: 'P0',
    pre: '- Ở màn upload mẫu',
    data: 'File: TPL-BAD hoặc .txt / .exe không phải mẫu hợp lệ',
    steps: ['1. Chọn file sai định dạng', '2. Thử upload/lưu'].join('\n'),
    exp: '2. Báo không hỗ trợ / lỗi định dạng; mẫu không xuất hiện trong thư viện như bản hợp lệ',
    tech: 'EP',
    cov: 'Negative',
  },
  {
    id: 'MAUVB_10',
    ref: 'YC-1 · In-scope · B7',
    name: 'Upload file .docx hỏng / 0 byte — báo lỗi, không lưu mẫu dùng được',
    pri: 'P1',
    pre: '- Có file 0 byte hoặc docx hỏng',
    data: 'File 0KB hoặc docx corrupt',
    steps: ['1. Upload file', '2. Quan sát thông báo và danh sách'].join('\n'),
    exp: '2. Có thông báo lỗi; không tạo mẫu ở trạng thái dùng được bình thường',
    tech: 'EP',
    cov: 'Negative',
  },
  {
    id: 'MAUVB_11',
    ref: 'YC-1 · In-scope · checklist 10.1 · Q-LUM-23',
    name: 'Upload mẫu khi chưa chọn file rồi bấm lưu/upload',
    pri: 'P2',
    pre: '- Màn upload mẫu',
    data: 'Không chọn file',
    steps: ['1. Không chọn file', '2. Bấm lưu/upload'].join('\n'),
    exp: '2. [PENDING Q&A checklist #9 / Q-LUM-23] Chặn hoặc báo chọn file — theo PO',
    tech: 'EP',
    cov: 'Negative',
  },
  group('YC-1 Mẫu văn bản › [Đề xuất] Placeholder / format / quyền / NFR'),
  {
    id: 'MAUVB_12',
    ref: 'Đề xuất · Q-LUM-23 · B4',
    name: '[Đề xuất·Not test] Placeholder {{...}} được thay hết, không còn sót token trong file xuất',
    pri: 'P3',
    pre: [
      '- PO xác nhận có placeholder',
      '- Mẫu TPL có {{noi_dung}} hoặc tương đương',
    ].join('\n'),
    data: '[PENDING Q&A Q-LUM-23]',
    steps: [
      '1. Upload mẫu có placeholder',
      '2. Sinh với nội dung thay thế',
      '3. Mở file xuất, tìm chuỗi {{',
    ].join('\n'),
    exp: '[PENDING Q&A Q-LUM-23] Không còn chuỗi {{...}} sót; giá trị thay đúng',
    tech: 'EP',
    cov: 'Đề xuất',
  },
  {
    id: 'MAUVB_13',
    ref: 'Đề xuất · Q-LUM-23 · B5',
    name: '[Đề xuất·Not test] File xuất giữ header/footer/logo/font theo mẫu chuẩn (so mắt)',
    pri: 'P3',
    pre: [
      '- Có tiêu chí chấp nhận hình thức từ PO',
      '- Mẫu TPL-03 và bản chuẩn đối chiếu',
    ].join('\n'),
    data: '[PENDING Q&A Q-LUM-23]',
    steps: [
      '1. Sinh từ TPL-03',
      '2. So mắt với mẫu gốc: header, footer, logo, style tiêu đề',
      '3. Mở bằng ≥2 app nếu có',
    ].join('\n'),
    exp: '[PENDING Q&A Q-LUM-23] Khớp tiêu chí PO — chưa có tiêu chí thì Not test, không tự chấm',
    tech: 'CL',
    cov: 'Đề xuất',
  },
  {
    id: 'MAUVB_14',
    ref: 'Đề xuất · Q-LUM-24 · B8',
    name: '[Đề xuất·Not test] User A không thấy mẫu của user B trong thư viện',
    pri: 'P3',
    pre: ['- Q-LUM-24 chốt mẫu riêng tư', '- 2 user'].join('\n'),
    data: 'Mẫu B: QA-AUTOTEST-MAUVB-PRIV-B',
    steps: [
      '1. B tạo mẫu',
      '2. A mở thư viện',
      '3. Tìm tên mẫu B',
    ].join('\n'),
    exp: '[PENDING Q&A Q-LUM-24] A không thấy mẫu B nếu policy riêng tư',
    tech: 'AUTHZ',
    cov: 'Đề xuất',
  },
  {
    id: 'MAUVB_15',
    ref: 'Đề xuất · Q-LUM-30 · B9',
    name: '[Đề xuất·Not test] File mẫu chứa macro bị chặn khi upload',
    pri: 'P3',
    pre: [
      '- Được phép chạy lane security trên môi trường (Q-LUM-18/30)',
      '- Chưa đồng ý → Not test',
    ].join('\n'),
    data: 'File .docm / macro (chỉ khi được phép)',
    steps: ['1. Thử upload', '2. Quan sát'].join('\n'),
    exp: '[PENDING Q&A Q-LUM-30] Theo chính sách bảo mật PO/Dev',
    tech: 'EP',
    cov: 'Đề xuất',
  },
  {
    id: 'MAUVB_16',
    ref: 'Đề xuất · Q-LUM-30 · B10',
    name: '[Đề xuất·Not test] Đo thời gian xuất với nội dung lớn — chỉ ghi số, không tự SLA',
    pri: 'P3',
    pre: ['- Được phép đo perf', '- Q-LUM-20 chưa có SLA'].join('\n'),
    data: 'Nội dung lớn theo inventory',
    steps: ['1. Sinh + tải', '2. Ghi thời gian'].join('\n'),
    exp: '2. Báo cáo có số đo; không Pass/Fail theo ngưỡng tự bịa',
    tech: 'CL',
    cov: 'Đề xuất',
  },
  {
    id: 'MAUVB_17',
    ref: 'YC-1 · In-scope · checklist 10.1 · Q-LUM-23',
    name: 'Upload mẫu vượt dung lượng tối đa — bị từ chối',
    pri: 'P1',
    pre: [
      '- Ở màn upload mẫu',
      '- Biết MAX_SIZE do PO/Dev công bố (Q-LUM-23); chưa có số → Blocked, không bịa MB',
    ].join('\n'),
    data: '[PENDING Q&A Q-LUM-23] File lớn hơn MAX_SIZE đúng 1 đơn vị khi đã biết ngưỡng; chưa biết ngưỡng thì không chạy',
    steps: [
      '1. Chọn file vượt MAX_SIZE (chỉ khi đã có số từ PO)',
      '2. Thử upload/lưu',
    ].join('\n'),
    exp: [
      '2. [PENDING Q&A Q-LUM-23] Báo vượt dung lượng; không lưu mẫu dùng được',
      'Chưa có MAX_SIZE → Kết quả Dev = Blocked; không Passed',
    ].join('\n'),
    tech: 'EP',
    cov: 'Negative',
  },
];

const cross = [
  group('CROSS › Kết hợp cá nhân hóa + mẫu'),
  {
    id: 'CROSS_01',
    ref: 'YC-1+2 · In-scope · C1 · Q-LUM-25',
    name: 'Xuất theo mẫu với user có hồ sơ nghề — sinh+tải thành công, thu artifact',
    pri: 'P1',
    pre: [
      '- Cùng release có cả hai YC',
      '- user_CNH_A đã có hồ sơ kế toán',
      '- Có mẫu QA-AUTOTEST',
      '- Sau case: xóa bản ghi QA-AUTOTEST-* vừa tạo và đọc lại xác nhận đã mất (D-02)',
    ].join('\n'),
    data: 'Yêu cầu: "Soạn đoạn mở đầu báo cáo quyết toán bằng thuật ngữ phù hợp."',
    steps: [
      '1. Đăng nhập user_CNH_A',
      '2. Chọn mẫu + nhập yêu cầu',
      '3. Sinh và tải',
      '4. Đọc nội dung file/UI',
    ].join('\n'),
    exp: [
      '4. Có nội dung liên quan yêu cầu; đính kèm artifact',
      '[PENDING Q&A Q-LUM-25/27] Mức độ phản ánh hồ sơ và có RAG+[n] hay không — theo PO',
      'Pass kỹ thuật khi sinh+tải thành công + artifact; không Fail vì "chưa đủ chất kế toán" khi chưa tiêu chí',
    ].join('\n'),
    tech: 'EG',
    cov: 'Cross-feature',
  },
  {
    id: 'CROSS_02',
    ref: 'YC-1+2 · In-scope · C2 · D-01',
    name: 'Sau batch smoke — không còn mẫu/hội thoại QA-AUTOTEST-CNH/MAUVB của lượt',
    pri: 'P0',
    pre: [
      '- Đã chạy các case tạo QA-AUTOTEST trong phiên',
      '- Biết RUN_ID hoặc timestamp lượt',
    ].join('\n'),
    data: 'Prefix: QA-AUTOTEST-CNH-*, QA-AUTOTEST-MAUVB-*',
    steps: [
      '1. Liệt kê thư viện mẫu theo prefix',
      '2. Liệt kê bộ dữ liệu/trợ lý/hội thoại theo prefix (nếu case đã tạo)',
      '3. Xóa phần còn sót',
      '4. Đọc lại sau xóa',
    ].join('\n'),
    exp: [
      '4. 0 bản ghi đang dùng khớp prefix của lượt',
      'Fail = CLEANUP_FAILED nếu còn sót sau khi đã cố xóa',
    ].join('\n'),
    tech: 'CL',
    cov: 'Data integrity',
  },
];

function addSheet(wb, name, rows) {
  const ws = wb.addWorksheet(name);
  ws.addRow(H);
  ws.getRow(1).font = { bold: true };
  H.forEach((_, i) => {
    ws.getColumn(i + 1).width = W[i];
  });
  let count = 0;
  for (const r of rows) {
    if (r.__group) {
      const row = ws.addRow([r.title]);
      ws.mergeCells(row.number, 1, row.number, 12);
      row.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      row.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF2E7D32' },
      };
      continue;
    }
    ws.addRow([
      r.id,
      r.ref,
      r.name,
      r.pri,
      r.pre,
      r.data,
      r.steps,
      r.exp,
      r.tech,
      r.cov,
      '',
      '',
    ]);
    count += 1;
  }
  return count;
}

(async () => {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'QA Lumina';
  wb.created = new Date();

  const n1 = (() => {
    /* count without sheet */ return cnh.filter((x) => !x.__group).length;
  })();
  const n2 = mau.filter((x) => !x.__group).length;
  const n3 = cross.filter((x) => !x.__group).length;
  const nDeXuatCnh = cnh.filter((x) => !x.__group && x.cov === 'Đề xuất').length;
  const nDeXuatMau = mau.filter((x) => !x.__group && x.cov === 'Đề xuất').length;

  const t = wb.addWorksheet('Tổng quan');
  t.addRow([
    'Sheet',
    'Chức năng',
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
  t.addRow([
    'Cá nhân hóa hồ sơ',
    'YC-2 hồ sơ + A/B + RAG nhẹ + cách ly',
    n1,
    '',
    '',
    '',
    String(nDeXuatCnh),
    '',
    '',
    'Blueprint duyệt 2026-10-27 — Q treo Q-LUM-26..29',
  ]);
  t.addRow([
    'Mẫu văn bản',
    'YC-1 CRUD + sinh + tải + biên + upload âm',
    n2,
    '',
    '',
    '',
    String(nDeXuatMau),
    '',
    '',
    'Q-LUM-22..25,30',
  ]);
  t.addRow([
    'Kết hợp CNH-MAUVB',
    'CROSS sinh theo hồ sơ + cleanup',
    n3,
    '',
    '',
    '',
    '0',
    '',
    '',
    '',
  ]);
  t.addRow([
    '',
    'Tổng',
    n1 + n2 + n3,
    '',
    '',
    '',
    String(nDeXuatCnh + nDeXuatMau),
    '',
    '',
    'In-scope chạy được; Đề xuất = Not test',
  ]);

  const rep = wb.addWorksheet('Report');
  rep.addRow([
    'Thời điểm',
    'Môi trường (URL)',
    'Tài khoản (alias)',
    'Chức năng',
    'ID case',
    'Trạng thái',
    'Ghi chú',
  ]);
  rep.getRow(1).font = { bold: true };
  rep.addRow([
    new Date().toISOString(),
    'https://lumina.qctechnology.vn',
    '—',
    'CNH+MAUVB',
    '—',
    'Not test',
    'Workbook sinh sau duyệt blueprint; chưa chạy batch',
  ]);

  addSheet(wb, 'Cá nhân hóa hồ sơ', cnh);
  addSheet(wb, 'Mẫu văn bản', mau);
  addSheet(wb, 'Kết hợp CNH-MAUVB', cross);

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
        deXuat: nDeXuatCnh + nDeXuatMau,
        inScope: n1 + n2 + n3 - nDeXuatCnh - nDeXuatMau,
      },
      null,
      2
    )
  );
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

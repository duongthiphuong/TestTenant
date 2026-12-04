// Case bổ sung từ bug log tay trên ADO (eCabinet), 26/10/2026.
// Chỉ những bug chưa có test case. Bug đã có case thì không thêm lại.
const { DN_ADMIN, DN, TD_MOI, TEN, sauCase, c, FX_PRE } = require('./_chung');

const G = (id) => 'Log tay ADO · #' + id;
const BASE = 'https://hopkhonggiay.ddns.net';
const FX = '`shared/upload-fixtures/data/';
const DON_PHIEN = sauCase('xóa phiên «QA-AUTOTEST <MÃ> <RUN_ID>»');
const DON_BM = sauCase('xóa biểu mẫu «QA-AUTOTEST LT_8302 <RUN_ID>»');


// === BEGIN sync ADO 2026-12-02 (auto) ===
const SYNC_20261202 = {
  'Phiên họp - Tạo sửa': [
    c(G(8514), 'HKG_LT_8514', 'Sau khi tạo user mới, tìm được user đó khi sửa thành phần phiên đã lưu nháp', 'P1',
      [DN_ADMIN, '- Có quyền tạo người dùng'],
      TD_MOI + ' · phiên ' + TEN('LT_8514'),
      ['Tạo phiên `QA-AUTOTEST LT_8514 <RUN_ID>`, điền tối thiểu, Lưu nháp', 'Mở màn người dùng, tạo user mới QA-AUTOTEST LT_8514-U <RUN_ID>, Lưu', 'Quay lại Sửa phiên vừa lưu → mục người tham gia → tìm user vừa tạo'],
      { 3: 'Thấy user vừa tạo trong kết quả tìm và chọn được. Không thấy → Failed (ADO #8514). ' + DON_PHIEN },
      'EP', 'Positive', 'ADO #8514 · L-161 · sync 2026-12-02'),
    c(G(8728), 'HKG_LT_8728', 'Panel chọn Chủ trì / Thư ký là chọn đơn, không checkbox multi', 'P2',
      [DN_ADMIN],
      TD_MOI,
      ['Mở Thêm mới phiên họp', 'Tại Thành phần tham dự, mở thêm người ở trường Chủ trì', 'Đọc control chọn (radio / single vs checkbox)', 'Làm tương tự với Thư ký; Hủy không lưu'],
      { 3: 'Chủ trì: chọn đơn (radio/single). Checkbox multi như bug #8728 → Failed', 4: 'Thư ký: chọn đơn theo nghiệp vụ hiện tại (1 thư ký). Checkbox multi → Failed' },
      'UI', 'UI', 'ADO #8728 · L-163 · sync 2026-12-02'),
    c(G(8853), 'HKG_LT_8853', 'Chọn phòng đã gắn 3 thư ký → ô Thư ký phiên chỉ liệt kê đúng 3 người đó, chọn tối đa 1, được để trống', 'P2',
      [DN_ADMIN, '- Đã có / tạo được phòng họp gắn sẵn ≥3 thư ký (A,B,C). Phòng họp được chọn nhiều thư ký; thư ký không bắt buộc'],
      TD_MOI + ' · phòng `QA-AUTOTEST LT_8853 <RUN_ID> PH` gắn thư ký A,B,C · phiên ' + TEN('LT_8853'),
      [
        'Ở «Quản lý phiên họp › Phòng họp»: tạo/sửa phòng gắn 3 thư ký A,B,C (multi OK) → Lưu',
        'Mở Thêm mới phiên họp → chọn đúng phòng vừa gắn 3 thư ký',
        'Đọc ô Thư ký trên form phiên: có đang prefill cả 3 không',
        'Mở danh sách/picker Thư ký — đọc các lựa chọn hiện ra',
        'Thử chọn 1 người trong 3 → đọc ô; thử chọn thêm người thứ hai',
        'Xóa hết thư ký (để trống) → Lưu nháp/Lưu nếu đủ trường khác bắt buộc',
      ],
      {
        3: 'Không tự gắn sẵn cả 3 thư ký vào ô phiên. Prefill cả A,B,C như bug #8853 → Failed',
        4: 'List Thư ký của phiên chỉ gồm đúng A,B,C đã gắn trên phòng (không lẫn người ngoài bộ 3). Thiếu người trong bộ 3 hoặc hiện người ngoài → Failed',
        5: 'Chọn được tối đa 1 thư ký; chọn người 2 thì thay người 1 hoặc bị chặn — không giữ ≥2. Giữ ≥2 → Failed',
        6: 'Để trống Thư ký vẫn Lưu được (thư ký không bắt buộc). Bắt buộc / chặn lưu vì thiếu thư ký → Failed. ' + DON_PHIEN,
      },
      'EP', 'Business rule', 'ADO #8853 · L-169 · QA chốt 02/12: phòng multi thư ký + không bắt buộc; phiên list lọc theo phòng, max 1')
  ],
  'Loại phiên họp': [
    c(G(8726), 'HKG_LT_8726', 'Tìm kiếm nâng cao Thành phần tham gia mặc định vẫn hiện danh sách đối tượng', 'P1',
      [DN_ADMIN, '- Mở Quản lý phiên họp › Loại phiên họp'],
      'Loại phiên đang có; không bắt buộc tạo mới',
      ['Mở Sửa một loại phiên', 'Tại Thành phần tham gia mặc định, mở thêm người ở một trường (Chủ trì / Thư ký / Người tham gia…)', 'Bấm Tìm kiếm nâng cao', 'Đọc tab Tất cả / Đơn vị / Nhóm'],
      { 4: 'Có danh sách đối tượng (không chỉ «Không tìm thấy giá trị tương ứng» khi hệ còn user). Trống cứng như bug #8726 → Failed' },
      'EP', 'UI', 'ADO #8726 · L-162 · sync 2026-12-02')
  ],
  'Giấy mời & Email': [
    c(G(8797), 'HKG_LT_8797', 'Popup công cụ soạn thảo giấy mời: label không đè input', 'P3',
      [DN_ADMIN],
      'Form tạo/sửa giấy mời; không bắt buộc lưu',
      ['Mở tạo mới giấy mời họp', 'Lần lượt mở popup: Chèn bảng, Phông chữ, Đoạn văn, Chèn siêu liên kết', 'Nhìn label và ô nhập trong từng popup'],
      { 3: 'Label nằm trên/cạnh rõ, không đè viền input. Đè/chồng như #8797 → Failed' },
      'UI', 'UI', 'ADO #8797 · L-164 · sync 2026-12-02'),
    c(G(8798), 'HKG_LT_8798', 'Popup Đoạn văn không hiện giá trị undefined trên dropdown', 'P3',
      [DN_ADMIN],
      'Form tạo giấy mời',
      ['Mở tạo mới giấy mời', 'Mở công cụ Đoạn văn', 'Đọc dropdown tab Thụt lề và Khoảng cách'],
      { 3: 'Giá trị đọc được, có đơn vị hợp lệ. Chuỗi kiểu undefined0/undefined5 → Failed (ADO #8798)' },
      'UI', 'UI', 'ADO #8798 · L-165 · sync 2026-12-02'),
    c(G(8821), 'HKG_LT_8821', 'Tạo giấy mời từ biểu mẫu: danh sách có cả mẫu PDF đã cấu hình', 'P1',
      [DN_ADMIN, '- Đã có biểu mẫu loại PDF trong Quản trị hệ thống › Biểu mẫu'],
      'Phiên đang có; biểu mẫu PDF đã tạo sẵn',
      ['Mở một phiên → Giấy mời → Tạo mới từ biểu mẫu', 'Đọc danh sách biểu mẫu'],
      { 2: 'Thấy cả mẫu Word và PDF đã cấu hình (nếu nghiệp vụ hỗ trợ PDF). Chỉ Word, thiếu PDF đã có → Failed (ADO #8821)' },
      'EP', 'Positive', 'ADO #8821 · L-167 · sync 2026-12-02'),
    c(G(8856), 'HKG_LT_8856', 'Nút Xác nhận chọn file đồng nhất khi mở thư mục bằng mũi tên hoặc click tên', 'P1',
      [DN_ADMIN],
      'Form giấy mời / chọn file từ thư viện',
      ['Mở luồng chọn file giấy mời từ thư mục', 'Mở một thư mục bằng mũi tên expand — đọc trạng thái nút Xác nhận chọn file', 'Quay lại, mở cùng thư mục bằng click tên thư mục — đọc lại nút'],
      { 3: 'Hai cách mở thư mục cho cùng trạng thái enable/disable của nút Xác nhận. Lệch như #8856 → Failed' },
      'UI', 'UI', 'ADO #8856 · L-170 · sync 2026-12-02')
  ],
  'Thư viện tài liệu': [
    c(G(8803), 'HKG_LT_8803', 'Xem trước file PDF trên thư viện tài liệu mở được nội dung', 'P1',
      [DN_ADMIN, '- Thư viện có sẵn ít nhất 1 PDF hợp lệ'],
      'PDF đang có trên thư viện dùng chung/nhóm',
      ['Mở Thư viện tài liệu', 'Mở thư mục chứa PDF', 'Bấm một file PDF để xem trước', 'Đọc vùng xem trước / thông báo'],
      { 4: 'Thấy nội dung PDF hoặc tải được file. Toast/màn «Không mở được tài liệu này» với PDF hợp lệ → Failed (ADO #8803)' },
      'EP', 'Positive', 'ADO #8803 · L-166 · sync 2026-12-02')
  ],
  'Biểu mẫu': [
    c(G(8822), 'HKG_LT_8822', 'Thiết kế biểu mẫu PDF vẫn hiện nội dung PDF trên vùng thiết kế', 'P1',
      [DN_ADMIN, '- Mở `/admin/identity/dynamic-forms`', FX_PRE],
      'Biểu mẫu PDF đã upload; xem trước OK',
      ['Chọn biểu mẫu PDF đã có', 'Mở Xem trước — xác nhận PDF hiện', 'Mở Thiết kế biểu mẫu', 'Đọc vùng thiết kế'],
      { 2: 'Xem trước có nội dung PDF', 4: 'Vùng thiết kế hiện PDF, không trắng. Trắng như #8822 / miss thiết kế → Failed' },
      'EP', 'UI', 'ADO #8822 · L-168 · sync 2026-12-02')
  ],
  'Ghi chú & Tài liệu cá nhân': [
    c(G(8865), 'HKG_LT_8865', 'Trong phiên Đang diễn ra vẫn tạo được thư mục mới ở khu vực Cá nhân (không 500)', 'P1',
      [DN('chu_tri'), '- Có phiên Đang diễn ra; nếu không bắt đầu được → Blocked L-02, không Failed'],
      'Phiên Đang diễn ra + quyền tài liệu cá nhân',
      ['Vào phòng phiên Đang diễn ra', 'Mở Tài liệu cá nhân / khu vực Cá nhân', 'Tạo thư mục mới, đọc response/toast'],
      { 3: 'Tạo thư mục thành công, không HTTP 500. 500 như #8865 → Failed' },
      'EP', 'Error handling', 'ADO #8865 · L-171 · sync 2026-12-02'),
    c(G(8869), 'HKG_LT_8869', 'Danh sách ghi chú hiện người tạo, thời gian tạo và thứ tự đúng', 'P2',
      [DN('chu_tri'), '- Phiên Đang diễn ra; Blocked nếu không vào phòng'],
      'Tạo ≥2 ghi chú cách nhau vài giây / bởi 2 user nếu được',
      ['Tạo hai ghi chú trong phiên', 'Mở danh sách ghi chú', 'Đọc meta từng dòng và thứ tự'],
      { 3: 'Mỗi dòng có người tạo + thời gian; thứ tự mới nhất đúng quy ước. Thiếu meta / đảo thứ tự như #8869 → Failed' },
      'EP', 'Output conformance', 'ADO #8869 · L-173 · sync 2026-12-02')
  ],
  'Trong phiên - Diễn biến': [
    c(G(8867), 'HKG_LT_8867', 'Dòng phát biểu hiện đúng tên và avatar người phát biểu (không lấy nhầm Chủ trì)', 'P1',
      [DN('chu_tri'), '- Phiên Đang diễn ra có Thư ký; nếu không vào được phòng → Blocked'],
      'Thư ký gửi một phát biểu; Chủ trì quan sát danh sách',
      ['Thu_ky gửi một nội dung phát biểu', 'Chu_tri đọc dòng phát biểu đó: tên + ảnh đại diện'],
      { 2: 'Hiện tên/ảnh Thư ký vừa gửi, không hiện thông tin Chủ trì thay thế. Sai như #8867 → Failed' },
      'EP', 'Output conformance', 'ADO #8867 · L-172 · sync 2026-12-02'),
    c(G(8870), 'HKG_LT_8870', 'Sau khi kết thúc phát biểu không còn thêm/sửa nội dung phát biểu đó', 'P1',
      [DN('chu_tri'), '- Phiên Đang diễn ra'],
      'Một phát biểu đã kết thúc',
      ['Kết thúc một lượt/nội dung phát biểu', 'Thử thêm hoặc sửa nội dung phát biểu đã kết thúc'],
      { 2: 'Không cho thêm/sửa (ẩn nút hoặc báo chặn). Vẫn sửa được như #8870 → Failed' },
      'EP', 'Business rule', 'ADO #8870 · L-174 · sync 2026-12-02')
  ],
  'Phiếu trong phiên': [
    c(G(8872), 'HKG_LT_8872', 'Chủ trì phiên (khác người tạo phiếu) bắt đầu chạy phiếu không bị 403', 'P1',
      [DN_ADMIN, '- Dựng phiên: người A tạo phiếu, chu_tri ≠ A; phiên Đang diễn ra'],
      TD_MOI + ' · phiếu do admin_A tạo, Chủ trì là chu_tri',
      ['Công bố / bắt đầu phiên với Chủ trì chu_tri', 'Đăng nhập chu_tri, mở phiếu, bấm bắt đầu chạy phiếu biểu quyết', 'Đọc HTTP/toast'],
      { 3: 'Chạy được, không 403 Forbidden. 403 như #8872 → Failed. ' + DON_PHIEN },
      'EP', 'Authorization', 'ADO #8872 · L-175 · sync 2026-12-02'),
    c(G(8876), 'HKG_LT_8876', 'Công bố phiên thì trạng thái phiếu biểu quyết đổi đúng vòng đời', 'P1',
      [DN_ADMIN],
      TD_MOI + ' · phiên có phiếu ở trạng thái trước công bố',
      ['Tạo phiên có phiếu biểu quyết, ghi trạng thái phiếu', 'Công bố phiên', 'Đọc lại trạng thái phiếu'],
      { 3: 'Trạng thái phiếu đổi theo quy tắc sau công bố (không kẹt trạng thái cũ). Không đổi như #8876 → Failed. ' + DON_PHIEN },
      'EP', 'State transition', 'ADO #8876 · L-178 · sync 2026-12-02')
  ],
  'Ủy quyền': [
    c(G(8875), 'HKG_LT_8875', 'B đã Đồng ý nhận ủy quyền từ A thì B chạy được phiếu biểu quyết thay A', 'P1',
      [DN('thanh_vien'), '- A ủy quyền cho B, B Đồng ý; phiên có phiếu'],
      'Chuỗi ủy quyền hoàn tất + phiếu sẵn sàng chạy theo quyền của A',
      ['B mở phiếu biểu quyết trong phiên', 'Thử thao tác chạy / biểu quyết đúng quyền đã nhận'],
      { 2: 'B thao tác được theo ủy quyền. Bị chặn dù đã Đồng ý như #8875 → Failed' },
      'EP', 'Authorization', 'ADO #8875 · L-177 · sync 2026-12-02'),
    c(G(8880), 'HKG_LT_8880', 'A ủy quyền cho B chưa Đồng ý: danh sách tham gia không hiện hai dòng A', 'P1',
      [DN('thanh_vien')],
      'A gửi ủy quyền cho B, B chưa Đồng ý',
      ['A gửi ủy quyền cho B, chưa xác nhận phía B', 'Mở Thành phần tham dự / danh sách người tham gia', 'Đếm dòng của A và B'],
      { 3: 'Không nhân đôi A thành 2 dòng. Hiện 2 A như #8880 → Failed' },
      'EP', 'Output conformance', 'ADO #8880 · L-180 · sync 2026-12-02'),
    c(G(8889), 'HKG_LT_8889', 'Popup từ chối ủy quyền: tiêu đề không lặp từ «Lí do từ chối ủy quyền»', 'P3',
      [DN('nguoi_uy_quyen'), '- Có lời mời ủy quyền đang chờ'],
      'Lời ủy quyền chờ Từ chối',
      ['Bấm Từ chối ủy quyền', 'Đọc tiêu đề modal'],
      { 2: 'Tiêu đề đúng một lần, không lặp từ. Lặp như #8889 → Failed' },
      'UI', 'UI', 'ADO #8889 · L-182 · sync 2026-12-02')
  ],
  'Tài liệu phiên - Tệp, nhóm': [
    c(G(8879), 'HKG_LT_8879', 'Cấu hình đối tượng truy cập tài liệu chỉ liệt kê người thuộc phiên', 'P1',
      [DN_ADMIN],
      TD_MOI + ' · phiên có thành phần đã chọn',
      ['Mở cấu hình đối tượng được truy cập tài liệu của phiên', 'Đọc danh sách người hiện ra'],
      { 2: 'Chỉ người đã thêm vào phiên. Hiện người ngoài phiên như #8879 → Failed. ' + DON_PHIEN },
      'EP', 'Authorization', 'ADO #8879 · L-179 · sync 2026-12-02')
  ],
  'Phiên họp - Danh sách': [
    c(G(8881), 'HKG_LT_8881', 'Phiên đã Công bố không còn nút Xóa (hoặc Xóa bị chặn rõ)', 'P2',
      [DN_ADMIN],
      TD_MOI + ' · phiên Công bố ' + TEN('LT_8881'),
      ['Tạo và công bố phiên `QA-AUTOTEST LT_8881 <RUN_ID>`', 'Trên danh sách/chi tiết, tìm nút Xóa', 'Nếu còn nút: bấm và đọc kết quả'],
      { 2: 'Không hiện nút Xóa cho phiên Công bố — hoặc hiện nhưng chặn kèm thông báo rõ. Còn nút xóa được im lặng như #8881 → Failed. ' + DON_PHIEN },
      'EP', 'Business rule', 'ADO #8881 · L-181 · sync 2026-12-02')
  ]
};

function mergeSync(target, extra) {
  for (const [k, arr] of Object.entries(extra)) {
    if (!target[k]) target[k] = [];
    target[k].push(...arr);
  }
  return target;
}
// === END sync ADO 2026-12-02 ===

const _LOG_TAY_BASE = {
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
module.exports = mergeSync(_LOG_TAY_BASE, SYNC_20261202);

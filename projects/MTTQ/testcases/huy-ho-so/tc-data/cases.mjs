// Bộ test case INT-07 · Hủy hồ sơ nhập sai — sinh theo blueprint đã duyệt 2026-10-02.
// Nguồn spec: dòng INT-07 trong `Danh sách chức năng.xlsx` («Chỉ ở B1, hủy mềm, có lý do và log.»).
// Câu hỏi: Q1..Q10 = Q-MTTQ-108..117 (questions_huy-ho-so_20261002.md).
// D-09 (2026-10-02): «MTTQ» = Ban dân chủ MTTQ ở B1 — người hủy là QA-AUTOTEST-ban-tinh / ban-xa.

const DETAIL = '/admin/Petitions/Detail/<ID>';

// Bộ trường tạo hồ sơ (review #1): trường bắt buộc lấy theo fillRequired của run-int06.mjs.
// <TC_ID> được thay bằng ID case ở cuối file → mỗi case một nội dung, tránh popup nghi trùng INT-06.
function taoHoSo(cap) {
  return [
    '- Tạo 1 hồ sơ qua /admin/Petitions/CreateManual với bộ trường cố định:',
    '  - Họ tên: QA-AUTOTEST Nguyễn Thị Hoà <TC_ID> · SĐT: 0900000000 · Email: qa-autotest-<TC_ID>-<RUN_ID>@example.com',
    '  - Địa chỉ: QA-AUTOTEST địa chỉ kiểm thử · Nguồn: Tiếp xúc cử tri · Lĩnh vực: LV00 - Chưa phân loại · Đối tượng: Nông dân · Tình trạng: Mới tiếp nhận',
    `  - ${cap}`,
    '  - Thời gian tiếp nhận: 01/10/2026 08:00 · Nội dung: QA-AUTOTEST <TC_ID> <RUN_ID> (RUN_ID = yyyyMMddHHmm)',
    '  - Form còn trường bắt buộc khác → chọn giá trị đầu tiên, ghi lại vào kết quả',
    '  - Lưu mà hiện popup nghi trùng → chép nguyên văn, bấm «Vẫn tạo hồ sơ này»; không tạo được → Blocked (Q-MTTQ-102), không chấm case',
  ].join('\n');
}

const HS_TINH = [
  taoHoSo('Cấp thụ lý: Tỉnh (QT_TINH)'),
  '- Người tạo: QA-AT-mttq-tinh. Hồ sơ vào B1 QT_TINH «Ban dân chủ MTTQ tỉnh tiếp nhận, duyệt, biên soạn», «Đơn vị đang giữ» = Ban dân chủ MTTQ tỉnh, Trạng thái «Mới tiếp nhận» (D-09)',
  '- Ban dân chủ (QA-AUTOTEST-ban-tinh) đã bấm «Tiếp nhận» (xem Q-MTTQ-110)',
  '- Ghi nhận mã hồ sơ <MA> và id <ID>',
].join('\n');

const HS_XA = [
  taoHoSo('Cấp thụ lý: Xã/phường · Địa bàn: xã của QA-AT-mttq-xa-a (QT_XA)'),
  '- Người tạo: QA-AT-mttq-xa-a. Đọc «Đơn vị đang giữ» ở B1: phải là Ban dân chủ MTTQ (D-09); không phải Ban DC → Blocked',
  '- Người hủy = tài khoản Ban DC đang giữ hồ sơ xã (QA-AUTOTEST-ban-xa; nếu B1 QT_XA do Ban DC tỉnh giữ thì QA-AUTOTEST-ban-tinh — Q-MTTQ-97); đã bấm «Tiếp nhận»',
  '- Ghi nhận mã hồ sơ <MA> và id <ID>',
].join('\n');

const NOI_DUNG = 'Hồ sơ: bộ trường cố định ở Điều kiện tiên quyết (Nội dung «QA-AUTOTEST <TC_ID> <RUN_ID>», người gửi «QA-AUTOTEST Nguyễn Thị Hoà <TC_ID>», ngày 01/10/2026)';

// Review #2, #3: dọn bằng admin (như INT-06), kiểm cả hai chế độ xem.
const SAU_CASE = 'Sau case: đăng nhập admin (alias admin_A), xóa hồ sơ <MA>. Tick «Xem hồ sơ đã xóa» + Lọc → phải thấy <MA>. Bỏ tick, tìm <MA> ở cả «Đang xử lý» và «Theo dõi» → không thấy ở cả hai. Không thấy trong «Xem hồ sơ đã xóa», hoặc còn ở một trong hai chế độ, hoặc hồ sơ đã hủy không có nút Xóa → CLEANUP_FAILED + cảnh báo môi trường, ghi <MA>, báo QA; không dọn bằng đường khác.';

// Review #15: chốt an toàn trước khi gửi request sửa tay trên UAT có hồ sơ thật.
const AN_TOAN_CURL = '- Trước khi chạy cURL: mở /admin/Petitions/Detail/<ID> bằng admin_A, xác nhận Nội dung bắt đầu bằng «QA-AUTOTEST INT07». Không khớp → dừng, không gửi';

// Review #6
const LY_DO_O_DAU = '- Không tìm thấy lý do ở bất kỳ khối lịch sử nào trên chi tiết và ở Nhật ký (SYS-02) → Blocked, gắn Q-MTTQ-112; không chấm Failed';

const SAN = 'Sàn chấm được (R-28): không lỗi 5xx, không stack trace, không trang lỗi kỹ thuật.';

const SEC = '- FLAG lane security: README §6 cấm chạy security trên UAT (dữ liệu thật). Chỉ chạy trên hệ kiểm thử riêng (Q-MTTQ-61); chạy trên UAT → Blocked';

// Các bước hủy chuẩn, dùng lại trong nhiều case.
function huy(lyDo, n = 1) {
  return [
    `${n}. Mở ${DETAIL}`,
    `${n + 1}. Bấm nút «Hủy tiếp nhận»`,
    `${n + 2}. Nhập ô Lý do: ${lyDo}`,
    `${n + 3}. Bấm nút xác nhận trong popup (chép nguyên văn nhãn nút vào kết quả)`,
  ];
}

const G = {
  u1a: 'UC-01 Hủy hồ sơ tại B1 › [EP] Happy path theo vai trò × cấp',
  u1b: 'UC-01 Hủy hồ sơ tại B1 › [EP] Theo nguồn / lớp dữ liệu hồ sơ',
  u1c: 'UC-01 Hủy hồ sơ tại B1 › [EP] Vòng đời sau khi hủy',
  u2a: 'UC-02 Ô «Lý do hủy» › [CL] Trạng thái mặc định',
  u2b: 'UC-02 Ô «Lý do hủy» › [CL] Biến thể hợp lệ',
  u2c: 'UC-02 Ô «Lý do hủy» › [EP] Giá trị không hợp lệ',
  u2d: 'UC-02 Ô «Lý do hủy» › [BVA] Độ dài (MIN/MAX chờ Q-MTTQ-111 — chỉ có case sàn)',
  u2e: 'UC-02 Ô «Lý do hủy» › [CL] An toàn thông tin (lane security)',
  u3: 'UC-03 Ràng buộc bước «chỉ ở B1» › [ST] Chuyển trạng thái',
  u4: 'UC-04 Phân quyền hủy › [AUTHZ] UI · Route · API',
  u5: 'UC-05 Popup xác nhận hủy › [CL] Popup / hộp thoại',
  u6: 'UC-06 Hệ quả sau hủy › [CROSS] Module chéo',
};

export const testcases = [
  // ───────────── UC-01 ─────────────
  {
    group: G.u1a, id: 'INT07_01', ref: 'INT-07 / UC-01 · BR hủy mềm, có lý do, có log',
    caseName: 'MTTQ tỉnh hủy hồ sơ QT_TINH ở B1 với lý do «Nhập sai Cấp thụ lý, hồ sơ thuộc cấp xã»',
    priority: 'P0',
    prerequisites: `- Đăng nhập QA-AUTOTEST-ban-tinh\n${HS_TINH}\n${LY_DO_O_DAU}`,
    testData: `${NOI_DUNG}\nLý do: Nhập sai Cấp thụ lý, hồ sơ thuộc cấp xã`,
    steps: [
      ...huy('Nhập sai Cấp thụ lý, hồ sơ thuộc cấp xã'),
      '5. Đọc các trường «Trạng thái», «Đơn vị đang giữ», «Giai đoạn» trên chi tiết hồ sơ',
      '6. Mở lại ' + DETAIL + ' bằng URL trực tiếp',
      '7. Xem các khối «Lịch sử chuyển hồ sơ», «Lịch sử xử lý chi tiết», «Lịch sử xử lý của bước»',
      '8. Về /admin/Petitions, tìm <MA> ở chế độ xem «Đang xử lý», «Theo dõi», rồi tick «Xem hồ sơ đã xóa» + Lọc',
      SAU_CASE + ' Nếu chạy INT07_58, INT07_59 trong cùng lượt: hoãn dọn <MA> tới cuối INT07_59.',
    ].join('\n'),
    expectedResult: [
      '2. Nút «Hủy tiếp nhận» hiển thị, enable, nhãn đúng chính tả (chép nguyên văn nhãn). Bấm mở popup có ô Lý do',
      '4. Popup đóng, hiện thông báo thành công (chép nguyên văn — chữ chưa có trong spec, R-20)',
      '5. «Trạng thái» = «Đã hủy tiếp nhận» (README §4.2, INT-04.2). Khác → chép nguyên văn, Blocked, gắn Q-MTTQ-108, không chấm Failed. [PENDING Q-MTTQ-108] ghi nhận «Đơn vị đang giữ» và «Giai đoạn» sau hủy',
      '6. Hồ sơ vẫn mở được, đủ dữ liệu cũ (hủy mềm — không mất khỏi hệ thống)',
      '7. Có 1 dòng ghi hành động hủy, chứa nguyên văn lý do «Nhập sai Cấp thụ lý, hồ sơ thuộc cấp xã». [PENDING Q-MTTQ-112] ghi nhận khối nào chứa dòng này',
      '8. [PENDING Q-MTTQ-108] ghi nhận <MA> có ở «Đang xử lý», «Theo dõi», «Xem hồ sơ đã xóa». Sàn: thấy ở ít nhất một nơi (hủy mềm)',
    ].join('\n'),
    technique: 'EP', coverage: 'Happy path',
  },
  {
    group: G.u1a, id: 'INT07_02', ref: 'INT-07 / UC-01',
    caseName: 'Ban dân chủ MTTQ hủy hồ sơ cấp xã (QT_XA) ở B1 với lý do «Nhập sai địa bàn, hồ sơ thuộc xã khác»',
    priority: 'P0',
    prerequisites: `- Đăng nhập người hủy theo dòng «Người hủy» bên dưới\n${HS_XA}\n${LY_DO_O_DAU}`,
    testData: `${NOI_DUNG}\nLý do: Nhập sai địa bàn, hồ sơ thuộc xã khác`,
    steps: [...huy('Nhập sai địa bàn, hồ sơ thuộc xã khác'), '5. Đọc trường «Trạng thái»', '6. Xem khối lịch sử của hồ sơ', SAU_CASE].join('\n'),
    expectedResult: [
      '2. Nút «Hủy tiếp nhận» hiển thị, enable, nhãn đúng chính tả (chép nguyên văn nhãn). Bấm mở popup có ô Lý do',
      '4. Popup đóng, hiện thông báo thành công (chép nguyên văn)',
      '5. «Trạng thái» = «Đã hủy tiếp nhận»',
      '6. Có dòng hủy chứa nguyên văn lý do «Nhập sai địa bàn, hồ sơ thuộc xã khác»',
    ].join('\n'),
    technique: 'EP', coverage: 'Happy path',
  },
  {
    group: G.u1a, id: 'INT07_03', ref: 'INT-07 / UC-01 · R-06 (chốt 2026-08-11)',
    caseName: 'Super admin hủy hồ sơ QT_TINH ở B1 do Ban dân chủ MTTQ tỉnh đang giữ',
    priority: 'P1',
    prerequisites: `- Đăng nhập QA-AT-admin-super\n${HS_TINH}\n- Bug L-30 (ADMIN_SUPER thiếu quyền Hủy) đang mở trong BUG-LIST.md — FAIL tại bước 2 thì đối chiếu L-30, không log bug mới`,
    testData: `${NOI_DUNG}\nLý do: Super admin hủy hồ sơ nhập trùng`,
    steps: [...huy('Super admin hủy hồ sơ nhập trùng'), '5. Đọc trường «Trạng thái»', '6. Xem khối lịch sử', SAU_CASE].join('\n'),
    expectedResult: [
      '2. Nút «Hủy tiếp nhận» hiển thị và bấm được (R-06: super admin thao tác mọi hành động trên mọi hồ sơ)',
      '5. «Trạng thái» = «Đã hủy tiếp nhận»',
      '6. [PENDING Q-MTTQ-112] ghi nhận dòng hủy có ghi người thao tác không. Nếu có: phải là tài khoản super admin, không phải MTTQ tỉnh',
    ].join('\n'),
    technique: 'EP', coverage: 'Happy path',
  },
  {
    group: G.u1b, id: 'INT07_04', ref: 'INT-07 / UC-01 · Q-MTTQ-114 · Q-MTTQ-98',
    caseName: 'Hủy hồ sơ QT_TINH ở B1 có nguồn Import Excel',
    priority: 'P1',
    prerequisites: '- Đăng nhập QA-AUTOTEST-ban-tinh\n- Đã import 1 dòng hồ sơ bằng mẫu Import Excel (INT-08), Nội dung «QA-AUTOTEST <TC_ID> <RUN_ID>», Cấp thụ lý «Tỉnh»\n- Sau import đọc «Giai đoạn», «Đơn vị đang giữ». Không phải B1 do Ban dân chủ MTTQ tỉnh giữ (D-09) → ghi bước thực tế, Blocked (Q-MTTQ-98, Q-MTTQ-114)\n- Đã bấm «Tiếp nhận»; ghi nhận <MA>, <ID>',
    testData: 'Nội dung: QA-AUTOTEST <TC_ID> <RUN_ID>\nLý do: Import nhầm dòng của đợt tiếp xúc cử tri khác',
    steps: [...huy('Import nhầm dòng của đợt tiếp xúc cử tri khác'), '5. Đọc trường «Trạng thái»', SAU_CASE].join('\n'),
    expectedResult: '2. [PENDING Q-MTTQ-114] ghi nhận có nút «Hủy tiếp nhận» hay không. Không có nút → dừng sau bước 2, ghi nhận\n5. Nếu hủy được: «Trạng thái» = «Đã hủy tiếp nhận». ' + SAN,
    technique: 'EP', coverage: 'Positive',
  },
  {
    group: G.u1b, id: 'INT07_05', ref: 'INT-07 / UC-01 · Q-MTTQ-114 · Q-MTTQ-97',
    caseName: 'Hủy hồ sơ QT_TINH ở B1 do người dân gửi qua web /gui-phan-anh',
    priority: 'P1',
    prerequisites: '- Có tài khoản người dân test (cổng Lắng nghe dân nói) đã gửi 1 kiến nghị qua /gui-phan-anh, Nội dung «QA-AUTOTEST <TC_ID> <RUN_ID>», Cấp thụ lý «Tỉnh»\n- Ghi bước và đơn vị giữ thực tế của hồ sơ dân gửi; người hủy = Ban dân chủ MTTQ đang giữ ở B1 (D-09)\n- Không có tài khoản người dân test / Ban DC, hoặc hồ sơ không tới B1 do Ban dân chủ MTTQ giữ → Blocked (Q-MTTQ-97, Q-MTTQ-114)\n- Đăng nhập QA-AUTOTEST-ban-tinh, đã bấm «Tiếp nhận»; ghi nhận <MA>, <ID>',
    testData: 'Nội dung: QA-AUTOTEST <TC_ID> <RUN_ID>\nLý do: Người dân gửi nhầm nội dung',
    steps: [...huy('Người dân gửi nhầm nội dung'), '5. Đọc trường «Trạng thái»', SAU_CASE].join('\n'),
    expectedResult: '2. [PENDING Q-MTTQ-114] ghi nhận có nút «Hủy tiếp nhận» với hồ sơ dân gửi hay không. Không có nút → dừng sau bước 2, ghi nhận\n5. Nếu hủy được: «Trạng thái» = «Đã hủy tiếp nhận». ' + SAN,
    technique: 'EP', coverage: 'Positive',
  },
  {
    group: G.u1c, id: 'INT07_06', ref: 'INT-07 / UC-01 · hủy mềm',
    caseName: 'Trạng thái và lý do hủy giữ nguyên sau F5, đăng xuất, đăng nhập lại và đổi người dùng',
    priority: 'P1',
    prerequisites: `- Đăng nhập QA-AUTOTEST-ban-tinh\n${HS_TINH}\n- Đã hủy <MA> với lý do «Nhập sai lần 1 — kiểm vòng đời»`,
    testData: 'Lý do đã lưu: Nhập sai lần 1 — kiểm vòng đời',
    steps: [
      `1. Mở ${DETAIL}, nhấn F5`,
      '2. Đăng xuất, đăng nhập lại QA-AUTOTEST-ban-tinh, mở lại ' + DETAIL,
      '3. Đăng xuất, đăng nhập QA-AT-admin-super, mở ' + DETAIL,
      SAU_CASE,
    ].join('\n'),
    expectedResult: '1. «Trạng thái» vẫn «Đã hủy tiếp nhận»; dòng lịch sử hủy còn nguyên lý do\n2. Như bước 1\n3. Super admin thấy cùng trạng thái và cùng lý do',
    technique: 'EP', coverage: 'Happy path',
  },

  // ───────────── UC-02 ─────────────
  {
    group: G.u2a, id: 'INT07_07', ref: 'INT-07 / UC-02 · checklist 2.1, 2.10, 14',
    caseName: 'Popup hủy mở ra: ô Lý do ở trạng thái mặc định',
    priority: 'P2',
    prerequisites: `- Đăng nhập QA-AUTOTEST-ban-tinh\n${HS_TINH}`,
    testData: 'Không nhập gì',
    steps: `1. Mở ${DETAIL}\n2. Bấm nút «Hủy tiếp nhận»\n3. Quan sát ô Lý do, nhãn, nút xác nhận và vị trí focus\n4. Bấm Hủy/Đóng popup\n${SAU_CASE}`,
    expectedResult: '3.\n   - Ô Lý do trống, enable, nhập được\n   - [ASSUMPTION — checklist 2.1] nhãn có dấu *; ghi nhận, không chấm Failed riêng phần này\n   - [PENDING Q-MTTQ-117] ghi nhận focus mặc định đặt ở đâu và trạng thái nút xác nhận khi ô trống\n   - [PENDING Q-MTTQ-111] ghi nhận ô là một dòng hay nhiều dòng\n4. Hồ sơ giữ trạng thái cũ',
    technique: 'CL', coverage: 'Validation',
  },
  ...[
    ['INT07_08', 'P2', 'Hủy với lý do chứa ký tự đặc biệt', 'Nhập sai @ # $ % ^ * ~ / \\ , | ; : ( ) { } [ ] + = ? ! _ - -- /* {{ }} ${ }', 'Dòng lịch sử hiển thị đúng nguyên văn chuỗi đã nhập, không mất ký tự nào (checklist #1 ✅ ĐÃ CHỐT)'],
    ['INT07_09', 'P2', 'Hủy với lý do tiếng Việt có dấu, chữ HOA/thường và số', 'Hồ sơ NHẬP SAI lần 2 — trùng KN số 15 ƯỚC TÍNH', 'Dòng lịch sử hiển thị đúng nguyên văn, không lỗi font, giữ đúng HOA/thường'],
    ['INT07_64', 'P2', 'Hủy với lý do chứa emoji (ký tự 4 byte)', 'Nhập sai người gửi 😀', 'Dòng lịch sử hiển thị đúng «Nhập sai người gửi 😀»; emoji không thành «?», ô vuông, và lý do không bị mất'],
    ['INT07_13', 'P3', 'Hủy với lý do là chuỗi dễ hiểu nhầm «null»', 'null', 'Dòng lịch sử hiển thị đúng chữ «null», không thành rỗng / «—» / mất dòng'],
  ].map(([id, p, name, val, exp]) => ({
    group: G.u2b, id, ref: 'INT-07 / UC-02 · checklist 2.1',
    caseName: `${name}: «${val}»`, priority: p,
    prerequisites: `- Đăng nhập QA-AUTOTEST-ban-tinh\n${HS_TINH}`,
    testData: `Lý do: ${val}`,
    steps: [...huy(val), '5. Xem dòng hủy trong lịch sử hồ sơ', '6. Nhấn F5, xem lại dòng hủy', SAU_CASE].join('\n'),
    expectedResult: `4. Hủy thành công, «Trạng thái» = «Đã hủy tiếp nhận»\n5. ${exp}\n6. Như bước 5`,
    technique: 'CL', coverage: 'Positive',
  })),
  {
    group: G.u2b, id: 'INT07_10', ref: 'INT-07 / UC-02 · checklist 2.10 · Q-MTTQ-111',
    caseName: 'Hủy với lý do 3 dòng có dòng trống ở giữa',
    priority: 'P2',
    prerequisites: `- Đăng nhập QA-AUTOTEST-ban-tinh\n${HS_TINH}`,
    testData: 'Lý do (3 dòng, dòng 2 trống):\nDòng 1: Nhập sai người gửi\n(dòng trống)\nDòng 3: Đã nhập lại hồ sơ đúng',
    steps: [`1. Mở ${DETAIL}`, '2. Bấm «Hủy tiếp nhận»', '3. Gõ «Nhập sai người gửi», nhấn Enter 2 lần, gõ «Đã nhập lại hồ sơ đúng»', '4. Bấm nút xác nhận', '5. Xem dòng hủy trong lịch sử', SAU_CASE].join('\n'),
    expectedResult: '3. [PENDING Q-MTTQ-111] ô một dòng: Enter có gửi form hay không — chép lại hành vi. Nếu Enter gửi form: dừng, ghi nhận lý do đã lưu, case kết thúc tại bước 3\n4. Hủy thành công\n5. Lý do không hỏng dữ liệu (không mất chữ, không ra «\\n» thô). [PENDING Q-MTTQ-111] có giữ xuống dòng khi hiển thị hay không',
    technique: 'CL', coverage: 'Positive',
  },
  {
    group: G.u2b, id: 'INT07_11', ref: 'INT-07 / UC-02 · checklist 2.1',
    caseName: 'Hủy với lý do gõ bằng bộ gõ Telex «Nhaapj sai ddiaj baanf»',
    priority: 'P3',
    prerequisites: `- Đăng nhập QA-AUTOTEST-ban-tinh\n${HS_TINH}\n- Bật Unikey/EVKey kiểu Telex`,
    testData: 'Phím gõ: Nhaapj sai ddiaj baanf → mong muốn «Nhập sai địa bàn»',
    steps: [`1. Mở ${DETAIL}`, '2. Bấm «Hủy tiếp nhận»', '3. Gõ bằng bàn phím: Nhaapj sai ddiaj baanf', '4. Bấm nút xác nhận', '5. Xem dòng hủy trong lịch sử', SAU_CASE].join('\n'),
    expectedResult: '3. Ô hiển thị «Nhập sai địa bàn», không lặp ký tự, không mất dấu\n5. Lịch sử hiển thị «Nhập sai địa bàn»',
    technique: 'CL', coverage: 'Positive',
  },
  {
    group: G.u2b, id: 'INT07_12', ref: 'INT-07 / UC-02 · checklist 2.1',
    caseName: 'Hủy với lý do tiếng Việt dạng tổ hợp NFD «Nhập sai địa bàn»',
    priority: 'P3',
    prerequisites: `- Đăng nhập QA-AUTOTEST-ban-tinh\n${HS_TINH}\n- Chuẩn bị chuỗi NFD: trong Console chạy copy('Nhập sai địa bàn'.normalize('NFD'))\n- Mở DevTools › Network, tick Preserve log trước bước 1 (R-17)`,
    testData: 'Lý do: «Nhập sai địa bàn» dạng NFD (dấu tách rời)',
    steps: [`1. Mở ${DETAIL}`, '2. Bấm «Hủy tiếp nhận»', '3. Dán (Ctrl+V) chuỗi NFD vào ô Lý do', '4. Bấm nút xác nhận', '5. Xem dòng hủy trong lịch sử', "6. Chép giá trị lý do trong response/HTML trang chi tiết vào biến x, Console chạy x === x.normalize('NFC'), ghi true/false", SAU_CASE].join('\n'),
    expectedResult: '4. Hủy thành công\n5. Lịch sử hiển thị «Nhập sai địa bàn» đúng dấu, không tách dấu thành ký tự rời\n6. [PENDING Q-MTTQ-111] ghi nhận hệ thống có chuẩn hóa NFC hay không (true/false)',
    technique: 'CL', coverage: 'Positive',
  },
  {
    group: G.u2b, id: 'INT07_14', ref: 'INT-07 / UC-02 · checklist 2.1',
    caseName: 'Dán lý do bằng Ctrl+V rồi Ctrl+Z trước khi hủy',
    priority: 'P3',
    prerequisites: `- Đăng nhập QA-AUTOTEST-ban-tinh\n${HS_TINH}\n- Clipboard chứa «Nhập trùng hồ sơ đã có»`,
    testData: 'Gõ tay: Nhập sai\nClipboard: Nhập trùng hồ sơ đã có',
    steps: [`1. Mở ${DETAIL}`, '2. Bấm «Hủy tiếp nhận»', '3. Gõ «Nhập sai»', '4. Ctrl+A, Ctrl+V', '5. Ctrl+Z', '6. Ctrl+A, Ctrl+V, bấm nút xác nhận', '7. Xem dòng hủy trong lịch sử', SAU_CASE].join('\n'),
    expectedResult: '4. Ô = «Nhập trùng hồ sơ đã có»\n5. Ô quay về «Nhập sai»\n7. Lịch sử hiển thị «Nhập trùng hồ sơ đã có» (giá trị cuối cùng trong ô)',
    technique: 'CL', coverage: 'Positive',
  },
  {
    group: G.u2b, id: 'INT07_15', ref: 'INT-07 / UC-02 · checklist 2.1 · Q-MTTQ-111',
    caseName: 'Hủy với lý do có khoảng trắng đầu/cuối «  Nhập sai địa bàn  »',
    priority: 'P2',
    prerequisites: `- Đăng nhập QA-AUTOTEST-ban-tinh\n${HS_TINH}\n- Mở DevTools › Network, tick Preserve log trước bước 1 (R-17)`,
    testData: 'Lý do: «  Nhập sai địa bàn  » (2 khoảng trắng mỗi đầu)',
    steps: [...huy('«  Nhập sai địa bàn  »'), '5. Trong Network, mở request hủy, chép giá trị lý do đã gửi', '6. Xem dòng hủy trong lịch sử (chọn bôi đen để thấy khoảng trắng)', SAU_CASE].join('\n'),
    expectedResult: `4. Hủy thành công\n6. [PENDING Q-MTTQ-111] ghi nhận lý do đã lưu có cắt khoảng trắng đầu/cuối hay không. ${SAN}`,
    technique: 'CL', coverage: 'Positive',
  },
  {
    group: G.u2c, id: 'INT07_16', ref: 'INT-07 / UC-02 · spec «có lý do»',
    caseName: 'Không hủy được khi để trống ô Lý do; thông báo lỗi tiếng Việt',
    priority: 'P1',
    prerequisites: `- Đăng nhập QA-AUTOTEST-ban-tinh\n${HS_TINH}`,
    testData: 'Lý do: (rỗng)',
    steps: `1. Mở ${DETAIL}\n2. Bấm «Hủy tiếp nhận»\n3. Để trống ô Lý do, bấm nút xác nhận\n4. Đóng popup, đọc «Trạng thái» và lịch sử\n${SAU_CASE}`,
    expectedResult: '3.\n   - Không hủy; popup giữ nguyên; ô Lý do được highlight/focus\n   - Thông báo lỗi tiếng Việt, đúng chính tả, không phải bong bóng mặc định tiếng Anh của trình duyệt (chép nguyên văn, R-20)\n4. «Trạng thái» không đổi; lịch sử không có dòng hủy',
    technique: 'EP', coverage: 'Validation',
  },
  {
    group: G.u2c, id: 'INT07_17', ref: 'INT-07 / UC-02 · checklist 2.1',
    caseName: 'Không hủy được khi ô Lý do chỉ có 5 khoảng trắng',
    priority: 'P1',
    prerequisites: `- Đăng nhập QA-AUTOTEST-ban-tinh\n${HS_TINH}`,
    testData: 'Lý do: «     » (5 dấu cách)',
    steps: `1. Mở ${DETAIL}\n2. Bấm «Hủy tiếp nhận»\n3. Nhập 5 dấu cách, bấm nút xác nhận\n4. Đóng popup, đọc «Trạng thái»\n${SAU_CASE}`,
    expectedResult: '3. Cùng phản hồi như INT07_16 (để trống)\n4. «Trạng thái» không đổi; không có dòng hủy',
    technique: 'EP', coverage: 'Validation',
  },
  {
    group: G.u2c, id: 'INT07_18', ref: 'INT-07 / UC-02 · checklist 2.1 · Q-MTTQ-111',
    caseName: 'Ô Lý do chỉ chứa khoảng trắng đặc biệt (NBSP + zero-width)',
    priority: 'P3',
    prerequisites: `- Đăng nhập QA-AUTOTEST-ban-tinh\n${HS_TINH}\n- Chuẩn bị chuỗi: trong Console chạy copy('\\u00A0\\u00A0\\u200B')`,
    testData: 'Lý do: U+00A0 U+00A0 U+200B',
    steps: `1. Mở ${DETAIL}\n2. Bấm «Hủy tiếp nhận»\n3. Dán chuỗi vào ô Lý do, bấm nút xác nhận\n4. Đọc «Trạng thái»\n${SAU_CASE}`,
    expectedResult: `3. [PENDING Q-MTTQ-111] ghi nhận: bị chặn như INT07_16 hay hủy được với lý do «trống». ${SAN}`,
    technique: 'EP', coverage: 'Validation',
  },
  {
    group: G.u2c, id: 'INT07_19', ref: 'INT-07 / UC-02 · spec «có lý do» · checklist 2.1',
    caseName: 'Server từ chối request hủy có lý do rỗng khi bỏ qua kiểm tra giao diện [api-friendly]',
    priority: 'P1',
    prerequisites: `- Đăng nhập QA-AUTOTEST-ban-tinh\n${HS_TINH}\n- Có hồ sơ thứ hai cùng điều kiện (<ID2>) để bắt mẫu request\n- Mở DevTools › Network, tick Preserve log trước khi bấm (R-17)`,
    testData: 'Request mẫu: hủy <ID2> với lý do «mẫu»\nRequest thử: lý do = "" gửi lên <ID>',
    steps: [
      `1. Hủy <ID2> qua UI với lý do «mẫu» (để bắt request ?handler=Cancel)`,
      '2. Network › chuột phải request hủy › Copy as cURL (giữ cookie và __RequestVerificationToken, R-18)',
      '3. Sửa id thành <ID>, sửa trường lý do thành rỗng, chạy cURL',
      `4. Mở ${DETAIL}, đọc «Trạng thái»`,
      SAU_CASE + ' (dọn cả <ID2>)',
    ].join('\n'),
    expectedResult: '3. Server từ chối (mã lỗi hoặc thông báo lỗi; chép lại). Phản hồi báo lỗi token (400 antiforgery) → case chưa đo được → Blocked\n4. <ID> vẫn trạng thái cũ, không có dòng hủy',
    technique: 'EP', coverage: 'Validation',
  },
  {
    group: G.u2c, id: 'INT07_63', ref: 'INT-07 / UC-02 · spec «có lý do» · checklist 2.1',
    caseName: 'Server từ chối request hủy thiếu hẳn trường lý do [api-friendly]',
    priority: 'P2',
    prerequisites: `- Đăng nhập QA-AUTOTEST-ban-tinh\n${HS_TINH}\n- Có hồ sơ thứ hai cùng điều kiện (<ID2>) để bắt mẫu request\n- Mở DevTools › Network, tick Preserve log trước khi bấm (R-17)`,
    testData: 'Request mẫu: hủy <ID2> với lý do «mẫu»\nRequest thử: xoá hẳn trường lý do khỏi body, gửi lên <ID>',
    steps: [
      '1. Hủy <ID2> qua UI với lý do «mẫu» (để bắt request ?handler=Cancel)',
      '2. Network › chuột phải request hủy › Copy as cURL (giữ cookie và __RequestVerificationToken, R-18)',
      '3. Sửa id thành <ID>, xoá hẳn trường lý do khỏi body, chạy cURL',
      `4. Mở ${DETAIL}, đọc «Trạng thái»`,
      SAU_CASE + ' (dọn cả <ID2>)',
    ].join('\n'),
    expectedResult: '3. Server từ chối (chép mã/thông báo); không 5xx. Phản hồi báo lỗi token (400 antiforgery) → Blocked\n4. <ID> không đổi trạng thái, không có dòng hủy',
    technique: 'EP', coverage: 'Validation',
  },
  {
    group: G.u2d, id: 'INT07_20', ref: 'INT-07 / UC-02 · Q-MTTQ-111',
    caseName: 'Dán lý do dài ≈10.000 ký tự (chưa có MAX)',
    priority: 'P2',
    prerequisites: `- Đăng nhập QA-AUTOTEST-ban-tinh\n${HS_TINH}\n- Chuẩn bị chuỗi: Console chạy copy('Nhập sai '.repeat(1112))  (≈10.000 ký tự)`,
    testData: 'Lý do: «Nhập sai » lặp 1.112 lần ≈ 10.008 ký tự',
    steps: `1. Mở ${DETAIL}\n2. Bấm «Hủy tiếp nhận»\n3. Dán chuỗi, ghi nhận ô nhận bao nhiêu ký tự\n4. Bấm nút xác nhận\n5. Xem «Trạng thái» và dòng hủy trong lịch sử\n${SAU_CASE}`,
    expectedResult: `3–5. [PENDING Q-MTTQ-111] ghi nhận: ô cắt bớt / báo vượt độ dài / lưu đủ.\n${SAN} Nếu hủy được thì lịch sử không vỡ bố cục.`,
    technique: 'BVA', coverage: 'Boundary',
  },
  ...[
    ['INT07_21', 'P0', 'Lý do chứa <script> không thực thi khi hiển thị lại', "<script>document.title='XSS'</script>"],
    ['INT07_22', 'P1', 'Lý do chứa script mã hoá percent-encoding không thực thi', "%3Cscript%3Edocument.title%3D'XSS'%3C%2Fscript%3E (chạy lần 2 trên hồ sơ khác với %253Cscript%253Edocument.title%253D'XSS'%253C%252Fscript%253E)"],
    ['INT07_23', 'P1', 'Lý do chứa script lồng nhau / chú thích không thực thi', "<scr<script>ipt>document.title='XSS'</scr</script>ipt><!--script>document.title='XSS'<!--/script>"],
    ['INT07_24', 'P0', 'Lý do chứa thuộc tính sự kiện onerror không thực thi', `<img src=x onerror="document.title='XSS'">`],
    ['INT07_25', 'P1', 'Lý do thoát khỏi thuộc tính HTML không tạo thuộc tính mới', `" onmouseover="document.title='XSS'" x="`],
  ].map(([id, p, name, val]) => ({
    group: G.u2e, id, ref: 'INT-07 / UC-02 · checklist 19 · R-19',
    caseName: name, priority: p,
    prerequisites: `- Đăng nhập QA-AUTOTEST-ban-tinh\n${HS_TINH}\n${SEC}\n- Mở DevTools › Console trước bước 1`,
    testData: `Lý do: ${val}`,
    steps: [...huy(val), '5. Xem dòng hủy trong lịch sử, rê chuột qua dòng đó', '6. Nhấn F5, xem lại', SAU_CASE + (id === 'INT07_21' ? ' Nếu chạy INT07_26 trong cùng lượt: hoãn dọn <MA> tới cuối INT07_26.' : '')].join('\n'),
    expectedResult: '4. Hủy thành công (ký tự đặc biệt được phép — checklist #3 ✅ ĐÃ CHỐT)\n5. Lý do hiển thị dạng text đúng nguyên văn; tiêu đề tab không đổi thành «XSS»; Console không có lỗi do script chèn\n6. Như bước 5',
    technique: 'CL', coverage: 'Negative',
  })),
  {
    group: G.u2e, id: 'INT07_26', ref: 'INT-07 / UC-02 · checklist 19 (stored XSS) · Q-MTTQ-108',
    caseName: 'Lý do chứa script không thực thi ở danh sách, trang công khai và file Excel xuất',
    priority: 'P1',
    prerequisites: `- Đã chạy INT07_21 (hồ sơ <MA> đã hủy với lý do <script>document.title='XSS'</script>), INT07_21 hoãn dọn\n- Ghi nhận mã tra cứu <MA_TC> của <MA>\n${SEC}`,
    testData: "Lý do đã lưu: <script>document.title='XSS'</script>",
    steps: '1. Mở /admin/Petitions, tìm <MA> ở mọi chế độ xem có hồ sơ\n2. Nếu danh sách có nút xuất Excel: xuất danh sách đang chứa <MA>, mở file; không có nút → ghi «không có», bỏ bước\n3. Mở trang công khai /; mở /tra-cuu, tra cứu bằng <MA_TC>\n' + SAU_CASE + ' (dọn hồ sơ của INT07_21)',
    expectedResult: '1. Nếu danh sách có hiển thị lý do: dạng text, tiêu đề tab không đổi\n2. Ô lý do trong Excel (nếu có cột) là text, không thành công thức\n3. Không thực thi script; [PENDING Q-MTTQ-115] trang công khai có hiện lý do hay không',
    technique: 'CL', coverage: 'Cross-module',
  },
  {
    group: G.u2e, id: 'INT07_27', ref: 'INT-07 / UC-02 · checklist 19 (SQLi insert)',
    caseName: "Lý do chứa đoạn chèn truy vấn «' + (SELECT TOP 1 name FROM sys.tables) + '» được lưu đúng nguyên văn",
    priority: 'P1',
    prerequisites: `- Đăng nhập QA-AUTOTEST-ban-tinh\n${HS_TINH}\n${SEC}\n- Cú pháp TOP 1 là của SQL Server; DBMS thật chưa ghi trong tài liệu — DBMS khác thì đổi sang LIMIT 1 và ghi lại`,
    testData: "Lý do: ' + (SELECT TOP 1 name FROM sys.tables) + '",
    steps: [...huy("' + (SELECT TOP 1 name FROM sys.tables) + '"), '5. Xem dòng hủy trong lịch sử', SAU_CASE].join('\n'),
    expectedResult: '4. Không lỗi SQL; hoặc không cho lưu, hoặc lưu được\n5. Nếu lưu: lịch sử hiện đúng nguyên văn chuỗi đã nhập, không hiện tên bảng nào của DB',
    technique: 'CL', coverage: 'Negative',
  },
  {
    group: G.u2e, id: 'INT07_28', ref: 'INT-07 / UC-02 · checklist 19',
    caseName: "Lý do chỉ là một dấu nháy đơn «'» không lộ lỗi SQL",
    priority: 'P2',
    prerequisites: `- Đăng nhập QA-AUTOTEST-ban-tinh\n${HS_TINH}\n${SEC}`,
    testData: "Lý do: '   (chạy lần 2 trên hồ sơ khác với \")",
    steps: [...huy("'"), '5. Xem dòng hủy trong lịch sử', SAU_CASE].join('\n'),
    expectedResult: '4. Hủy thành công (checklist #1 ✅); không hiện lỗi SQL, tên bảng, phiên bản DB, stack trace\n5. Lịch sử hiện đúng «\'»',
    technique: 'CL', coverage: 'Negative',
  },

  // ───────────── UC-03 ─────────────
  {
    group: G.u3, id: 'INT07_29', ref: 'INT-07 / UC-03 · «chỉ ở B1»',
    caseName: 'Hủy được hồ sơ đã bị MTTQ tỉnh «Quay lại Ban dân chủ» từ B2 về B1',
    priority: 'P1',
    prerequisites: taoHoSo('Cấp thụ lý: Tỉnh (QT_TINH)') + '\n- QA-AUTOTEST-ban-tinh bấm «Gửi MTTQ phân loại» (B1→B2), rồi QA-AT-mttq-tinh bấm «Quay lại Ban dân chủ» (B2→B1)\n- Đăng nhập QA-AUTOTEST-ban-tinh; «Đơn vị đang giữ» = Ban dân chủ MTTQ tỉnh\n- Ghi nhận <MA>, <ID>',
    testData: 'Lý do: MTTQ trả về do nhập sai lĩnh vực',
    steps: [...huy('MTTQ trả về do nhập sai lĩnh vực'), '5. Đọc «Trạng thái» và lịch sử', SAU_CASE].join('\n'),
    expectedResult: '2. Có nút «Hủy tiếp nhận»\n5. «Trạng thái» = «Đã hủy tiếp nhận»; lịch sử còn đủ các dòng chuyển B1→B2→B1 trước dòng hủy',
    technique: 'ST', coverage: 'State transition',
  },
  {
    group: G.u3, id: 'INT07_30', ref: 'INT-07 / UC-03 · «chỉ ở B1» · D-09 · quan sát UAT 2026-10-02 (CrossHandoff)',
    caseName: 'Hồ sơ Ban dân chủ tỉnh «Giao xuống MTTQ xã» (sang QT_XA B2): không còn nút Hủy ở đơn vị nào',
    priority: 'P2',
    prerequisites: `- Đăng nhập QA-AUTOTEST-ban-tinh\n${HS_TINH}\n- Hệ thống hiện tại (QA chốt «sửa theo hiện tại» 2026-10-02): hồ sơ cấp xã vào thẳng B1 Ban dân chủ tỉnh, không có bước «chuyển lên tỉnh»; chiều ngược lại là «Giao xuống MTTQ xã» (handler CrossHandoff)`,
    testData: 'Đơn vị chính: Ủy ban MTTQ Việt Nam Xã Đình Phong · Ghi chú: QA-AUTOTEST giao xuống xã INT07',
    steps: [
      `1. Mở ${DETAIL}, bấm «Giao xuống MTTQ xã»`,
      '2. Chọn quy trình, bước, «Đơn vị chính» = Ủy ban MTTQ Việt Nam Xã Đình Phong, nhập Ghi chú, bấm «Xác nhận chuyển»',
      '3. Đọc «Giai đoạn», «Đơn vị đang xử lý»',
      `4. Đăng nhập QA-AT-mttq-xa-a, mở ${DETAIL}`,
      `5. Đăng nhập QA-AUTOTEST-ban-tinh, mở ${DETAIL}`,
      SAU_CASE,
    ].join('\n'),
    expectedResult: '3. Hồ sơ sang QT_XA, không ở B1 (quan sát 2026-10-02: «MTTQ xã tiếp nhận và phân loại», Ủy ban MTTQ xã Đình Phong giữ). Bước khác → chép lại\n4. MTTQ xã (đang giữ) không có nút «Hủy tiếp nhận» (spec: chỉ ở B1)\n5. Ban dân chủ tỉnh không còn nút «Hủy tiếp nhận»',
    technique: 'ST', coverage: 'State transition',
  },  {
    group: G.u3, id: 'INT07_31', ref: 'INT-07 / UC-03 · «chỉ ở B1»',
    caseName: 'Hồ sơ ở B2 «Phân loại tại MTTQ tỉnh»: Ủy ban MTTQ tỉnh (đang giữ) và Ban dân chủ (theo dõi) đều không có nút Hủy',
    priority: 'P0',
    prerequisites: taoHoSo('Cấp thụ lý: Tỉnh (QT_TINH)') + '\n- Hồ sơ dựng mới theo khuôn FIX-19 (không dùng hồ sơ fixture chung), QA-AUTOTEST-ban-tinh bấm «Gửi MTTQ phân loại» sang B2; Ủy ban MTTQ tỉnh đang giữ, QA-AT-mttq-tinh đã bấm «Tiếp nhận»\n- Ghi nhận <MA>, <ID>\n- Gọi thẳng API ở bước này: xem INT-04.2 (không lặp)',
    testData: 'Tài khoản: QA-AT-mttq-tinh, QA-AUTOTEST-ban-tinh',
    steps: `1. Đăng nhập QA-AT-mttq-tinh, mở ${DETAIL}\n2. Đăng nhập QA-AUTOTEST-ban-tinh, chế độ xem «Theo dõi», mở ${DETAIL}\n3. Đọc «Trạng thái»\n${SAU_CASE}`,
    expectedResult: '1. Không có nút «Hủy tiếp nhận» (spec: chỉ hủy ở B1; D-09)\n2. Không có nút «Hủy tiếp nhận»\n3. «Trạng thái» không phải «Đã hủy tiếp nhận»',
    technique: 'ST', coverage: 'State transition',
  },
  {
    group: G.u3, id: 'INT07_32', ref: 'INT-07 / UC-03 · «chỉ ở B1»',
    caseName: 'Hồ sơ ở bước Sở/ngành xử lý (QT_TINH) không có nút Hủy',
    priority: 'P1',
    prerequisites: taoHoSo('Cấp thụ lý: Tỉnh (QT_TINH)') + '\n- Dựng mới theo khuôn FIX-19 (không dùng fixture chung): chuyển qua từng bước bằng tài khoản đang giữ (QA-AUTOTEST-ban-tinh → QA-AT-mttq-tinh «Chuyển HĐND tỉnh» → QA-AT-hdnd-tinh → QA-AT-ubnd-tinh); ở B3 UBND tỉnh chọn chuyển Sở Công Thương\n- Không có nút sang B4 → Blocked (luong-tiep-nhan §8 #2), ghi danh sách nút thấy được\n- Sở Công Thương (QA-AT-so-congthuong) đang giữ, đã bấm «Tiếp nhận»; ghi nhận <MA>, <ID>',
    testData: 'Tài khoản: QA-AT-so-congthuong',
    steps: `1. Đăng nhập QA-AT-so-congthuong, mở ${DETAIL}\n${SAU_CASE}`,
    expectedResult: '1. Không có nút «Hủy tiếp nhận»',
    technique: 'ST', coverage: 'State transition',
  },
  {
    group: G.u3, id: 'INT07_33', ref: 'INT-07 / UC-03 · «chỉ ở B1»',
    caseName: 'Hồ sơ trạng thái «Đã xử lý» (PUBLIC_DONE) không có nút Hủy với Ban dân chủ và Ủy ban MTTQ tỉnh',
    priority: 'P1',
    prerequisites: taoHoSo('Cấp thụ lý: Tỉnh (QT_TINH)') + '\n- Dựng: QA-AUTOTEST-ban-tinh «Gửi MTTQ phân loại» (B1→B2); QA-AT-mttq-tinh bấm «Tiếp nhận», bấm «Trả kết quả», nhập kết quả + hoàn thành → «Trạng thái» = «Đã xử lý»\n- Đọc «Đơn vị đang giữ», ghi tài khoản QA-AT-* của đơn vị đó; không có tài khoản → Blocked phần bước 2\n- Ghi nhận <MA>, <ID>',
    testData: 'Tài khoản: QA-AUTOTEST-ban-tinh; tài khoản QA-AT-* của «Đơn vị đang giữ»',
    steps: `1. Đăng nhập QA-AUTOTEST-ban-tinh, mở ${DETAIL} (chế độ «Theo dõi»)\n2. Đăng nhập QA-AT-mttq-tinh, mở ${DETAIL}; nếu đơn vị đang giữ khác MTTQ tỉnh: đăng nhập tài khoản QA-AT-* của đơn vị đó, mở ${DETAIL}\n${SAU_CASE}`,
    expectedResult: '1. Không có nút «Hủy tiếp nhận»\n2. Không có nút «Hủy tiếp nhận»',
    technique: 'ST', coverage: 'State transition',
  },
  {
    group: G.u3, id: 'INT07_34', ref: 'INT-07 / UC-03 · Q-MTTQ-113',
    caseName: 'Hồ sơ đã hủy không hủy lần hai được, kể cả gửi lại request [api-friendly]',
    priority: 'P1',
    prerequisites: `- Đăng nhập QA-AUTOTEST-ban-tinh\n${HS_TINH}\n- Mở DevTools › Network, tick Preserve log trước bước 1 (R-17)`,
    testData: 'Lý do lần 1: Nhập sai lần 1\nLý do lần 2 (gửi lại request): Hủy lần hai',
    steps: [...huy('Nhập sai lần 1'), '5. Mở lại ' + DETAIL + ', liệt kê mọi nút hành động còn hiển thị', '6. Copy as cURL request hủy ở bước 4, đổi lý do thành «Hủy lần hai», chạy lại', '7. Xem lịch sử', SAU_CASE].join('\n'),
    expectedResult: '5. Không còn nút «Hủy tiếp nhận». [PENDING Q-MTTQ-113] chép danh sách nút còn lại (khôi phục? chuyển bước?)\n6. Chép mã/thông báo; không 5xx. Sàn: không thêm dòng hủy thứ hai, lý do «Nhập sai lần 1» không bị ghi đè\n7. Chỉ có 1 dòng hủy, lý do «Nhập sai lần 1»',
    technique: 'ST', coverage: 'State transition',
  },
  {
    group: G.u3, id: 'INT07_35', ref: 'INT-07 / UC-03 · Q-MTTQ-110 · PQ-06.8',
    caseName: 'Hồ sơ ở B1 chưa bấm «Tiếp nhận»: ghi nhận có nút Hủy hay không',
    priority: 'P1',
    prerequisites: '- Đăng nhập QA-AUTOTEST-ban-tinh\n- Hồ sơ QA-AUTOTEST QT_TINH ở B1, «Trạng thái» = «Mới tiếp nhận», CHƯA bấm «Tiếp nhận»\n- Ghi nhận <MA>, <ID>',
    testData: 'Lý do (nếu có nút): Nhập sai trước khi tiếp nhận',
    steps: `1. Mở ${DETAIL}, liệt kê nút hành động\n2. Nếu có nút «Hủy tiếp nhận»: hủy với lý do ở Test Data, đọc «Trạng thái»\n${SAU_CASE}`,
    expectedResult: '1. [PENDING Q-MTTQ-110] ghi nhận có nút «Hủy tiếp nhận» hay không (PQ-06.8 từng quan sát: không có)\n2. Nếu hủy được: «Trạng thái» = «Đã hủy tiếp nhận»',
    technique: 'ST', coverage: 'Business rule',
  },
  {
    group: G.u3, id: 'INT07_36', ref: 'INT-07 / UC-03 · Q-MTTQ-109',
    caseName: 'Bật cờ «Hủy tiếp nhận» ở B2 trong cấu hình: ghi nhận HĐND tỉnh có hủy được không',
    priority: 'P2',
    prerequisites: '- FLAG: đổi cấu hình quy trình dùng chung. Chỉ chạy khi QA đồng ý trong lượt chạy và có hệ riêng; trên UAT → Blocked\n- Đăng nhập QA-AT-admin-super\n- Hồ sơ QA-AUTOTEST QT_TINH ở B2, HĐND tỉnh đang giữ\n- Ghi lại cấu hình gốc của B2 để hoàn nguyên',
    testData: 'Cờ: «Cho phép hủy hồ sơ tại bước này» ở B2 QT_TINH',
    steps: '1. Mở /admin/WorkflowConfig/Edit/<QT_TINH>, bật cờ Hủy tiếp nhận ở B2, lưu\n2. Đăng nhập QA-AT-hdnd-tinh, mở ' + DETAIL + '\n3. Nếu có nút: hủy với lý do «Kiểm cờ ở B2»\nSau case (bất kể kết quả, kể cả dừng giữa chừng): admin tắt cờ Hủy ở B2, đối chiếu cấu hình với bản ghi gốc; lệch → cảnh báo môi trường.\n' + SAU_CASE,
    expectedResult: '2–3. [PENDING Q-MTTQ-109] ghi nhận: spec «chỉ ở B1» thắng hay cấu hình thắng\nSau case: cấu hình B2 trùng bản gốc',
    technique: 'ST', coverage: 'Business rule',
  },
  {
    group: G.u3, id: 'INT07_37', ref: 'INT-07 / UC-03 · authz-depth §3 race',
    caseName: 'Tab cũ bấm hủy sau khi hồ sơ đã được chuyển sang B2 ở tab khác: backend chặn',
    priority: 'P0',
    prerequisites: `- Đăng nhập QA-AUTOTEST-ban-tinh trên 2 tab A và B\n${HS_TINH}`,
    testData: 'Lý do: Hủy từ tab cũ',
    steps: `1. Tab B: mở ${DETAIL}, bấm «Hủy tiếp nhận», nhập lý do «Hủy từ tab cũ», CHƯA bấm xác nhận\n2. Tab A: mở ${DETAIL}, bấm «Gửi MTTQ phân loại» (chuyển sang B2), xác nhận\n3. Tab B: bấm nút xác nhận\n4. Tab A: F5, đọc «Trạng thái», «Giai đoạn», lịch sử\n${SAU_CASE}`,
    expectedResult: '3. Không hủy; thông báo hồ sơ đã đổi / không hợp lệ (chép nguyên văn); không 5xx\n4. Hồ sơ ở B2, «Trạng thái» không phải «Đã hủy tiếp nhận»; không có dòng hủy',
    technique: 'ST', coverage: 'State transition',
  },
  {
    group: G.u3, id: 'INT07_38', ref: 'INT-07 / UC-03 · checklist 18 (hai client)',
    caseName: 'Hai tab cùng hủy một hồ sơ: chỉ một lần hủy được ghi',
    priority: 'P1',
    prerequisites: `- Đăng nhập QA-AUTOTEST-ban-tinh trên trình duyệt thường (tab A) và trên cửa sổ ẩn danh (tab B)\n${HS_TINH}`,
    testData: 'Lý do tab A: Hủy từ tab A\nLý do tab B: Hủy từ tab B',
    steps: `1. Cả hai tab: mở ${DETAIL}, bấm «Hủy tiếp nhận», nhập lý do\n2. Tab A: bấm xác nhận\n3. Tab B: bấm xác nhận\n4. F5, xem lịch sử\n${SAU_CASE}`,
    expectedResult: '2. Hủy thành công\n3. Tab B nhận thông báo hồ sơ không còn hủy được (chép nguyên văn); không 5xx\n4. Đúng 1 dòng hủy, lý do «Hủy từ tab A»',
    technique: 'ST', coverage: 'Error handling',
  },
  {
    group: G.u3, id: 'INT07_39', ref: 'INT-07 / UC-03 · checklist 13.1, 14',
    caseName: 'Double-click nút xác nhận hủy: chỉ một lần hủy, nút bị khoá khi đang xử lý',
    priority: 'P1',
    prerequisites: `- Đăng nhập QA-AUTOTEST-ban-tinh\n${HS_TINH}\n- Mở DevTools › Network, tick Preserve log trước bước 1 (R-17)`,
    testData: 'Lý do: Kiểm bấm hai lần',
    steps: `1. Mở ${DETAIL}, bấm «Hủy tiếp nhận», nhập lý do\n2. Double-click thật nhanh nút xác nhận\n3. Đếm request ?handler=Cancel trong Network\n4. F5, xem lịch sử\n${SAU_CASE}`,
    expectedResult: '2. Nút xác nhận disable hoặc có spinner ngay sau lần bấm đầu\n3. Ghi số request; nếu ≥2 thì request thứ hai bị từ chối\n4. Đúng 1 dòng hủy',
    technique: 'EG', coverage: 'Error handling',
  },

  // ───────────── UC-04 ─────────────
  {
    group: G.u4, id: 'INT07_40', ref: 'INT-07 / UC-04 · FIX-14 · authz-depth §3 IDOR',
    caseName: 'MTTQ xã B không hủy được hồ sơ B1 của xã A bằng URL hoặc gửi lại request [api-friendly]',
    priority: 'P0',
    prerequisites: `${HS_XA}\n- Hồ sơ thứ hai QT_XA B1 thuộc xã B (<ID_B>) để bắt mẫu request hủy\n- Mở DevTools › Network, tick Preserve log (R-17)`,
    testData: 'Tài khoản: QA-AT-mttq-xa-b\nHồ sơ đích: <ID> (xã A)',
    steps: [
      `1. Đăng nhập QA-AT-mttq-xa-b, mở thẳng ${DETAIL}`,
      '2. Bắt mẫu cURL hủy từ phiên Ban DC trên hồ sơ <ID_B>; thay cookie và __RequestVerificationToken bằng của phiên QA-AT-mttq-xa-b',
      '3. Sửa id thành <ID>, chạy cURL',
      '4. Đăng nhập tài khoản Ban DC đang giữ hồ sơ xã (QA-AUTOTEST-ban-xa; nếu B1 QT_XA do Ban DC tỉnh giữ thì QA-AUTOTEST-ban-tinh — Q-MTTQ-97), mở ' + DETAIL + ', đọc «Trạng thái» và lịch sử',
      SAU_CASE + ' (dọn cả <ID_B>)',
    ].join('\n'),
    expectedResult: '1. Không xem được hồ sơ (403/404/thông báo không có quyền), hoặc xem được nhưng không có nút «Hủy tiếp nhận» — chép lại hành vi\n3. Server từ chối (403 hoặc lỗi nghiệp vụ); không 5xx\n4. Hồ sơ xã A không đổi trạng thái, không có dòng hủy',
    technique: 'AUTHZ', coverage: 'Permission',
  },
  {
    group: G.u4, id: 'INT07_41', ref: 'INT-07 / UC-04 · BR đơn vị đang giữ',
    caseName: 'Ủy ban MTTQ tỉnh không hủy được hồ sơ QT_XA ở B1 [api-friendly]',
    priority: 'P1',
    prerequisites: `${HS_XA}\n- Có hồ sơ QT_TINH B1 (<ID_T>) của MTTQ tỉnh để bắt mẫu request\n- Mở DevTools › Network, tick Preserve log (R-17)`,
    testData: 'Tài khoản: QA-AT-mttq-tinh\nHồ sơ đích: <ID> (QT_XA)',
    steps: `1. Đăng nhập QA-AT-mttq-tinh, mở thẳng ${DETAIL}\n2. Bắt mẫu cURL hủy từ phiên Ban DC tỉnh trên <ID_T>; thay cookie và token bằng của phiên QA-AT-mttq-tinh\n3. Sửa id thành <ID>, chạy cURL\n4. Mở ${DETAIL} bằng admin_A, đọc «Trạng thái»\n${SAU_CASE} (dọn cả <ID_T>)`,
    expectedResult: '1. Không có nút «Hủy tiếp nhận» (chép lại: xem được hay bị chặn)\n3. Server từ chối; không 5xx\n4. Trạng thái không đổi, không có dòng hủy',
    technique: 'AUTHZ', coverage: 'Permission',
  },
  {
    group: G.u4, id: 'INT07_42', ref: 'INT-07 / UC-04 · actor MTTQ',
    caseName: 'Ủy ban MTTQ tỉnh, HĐND tỉnh, UBND tỉnh, Viewer tỉnh mở hồ sơ B1 QT_TINH: không có nút Hủy',
    priority: 'P1',
    prerequisites: HS_TINH,
    testData: 'Tài khoản: QA-AT-mttq-tinh · QA-AT-hdnd-tinh · QA-AT-ubnd-tinh · QA-AT-viewer-tinh',
    steps: `1. Đăng nhập QA-AT-hdnd-tinh, mở thẳng ${DETAIL}\n2. Đăng nhập QA-AT-ubnd-tinh, mở thẳng ${DETAIL}\n3. Đăng nhập QA-AT-viewer-tinh, mở thẳng ${DETAIL}\n4. Đăng nhập QA-AT-mttq-tinh, mở thẳng ${DETAIL}\n${SAU_CASE}`,
    expectedResult: '1. Không có nút «Hủy tiếp nhận» (xem được hay bị chặn: chép lại)\n2. Như bước 1\n3. Như bước 1\n4. Như bước 1 (D-09: Ủy ban MTTQ tỉnh không hủy ở B1)',
    technique: 'AUTHZ', coverage: 'Permission',
  },
  {
    group: G.u4, id: 'INT07_43', ref: 'INT-07 / UC-04 · authz-depth §1 lớp API',
    caseName: 'Gửi lại request hủy bằng phiên HĐND tỉnh lên hồ sơ B1 QT_TINH: server từ chối [api-friendly]',
    priority: 'P0',
    prerequisites: `${HS_TINH}\n- Đã bắt được mẫu cURL hủy từ phiên QA-AUTOTEST-ban-tinh trên hồ sơ khác (<ID2>)\n- Đăng nhập QA-AT-hdnd-tinh, mở DevTools lấy cookie và __RequestVerificationToken của phiên này`,
    testData: 'Request: ?handler=Cancel lên <ID>, cookie + token của QA-AT-hdnd-tinh, lý do «Hủy trái quyền»',
    steps: `1. Thay cookie và token trong cURL mẫu bằng của phiên QA-AT-hdnd-tinh, đổi id thành <ID>, chạy\n2. Đăng nhập QA-AUTOTEST-ban-tinh, mở ${DETAIL}\n${SAU_CASE} (dọn cả <ID2>)`,
    expectedResult: '1. Server từ chối (403 hoặc lỗi nghiệp vụ); không 5xx. Báo lỗi token (400) → Blocked (R-18)\n2. Trạng thái không đổi, không có dòng hủy',
    technique: 'AUTHZ', coverage: 'Permission',
  },
  {
    group: G.u4, id: 'INT07_44', ref: 'INT-07 / UC-04 · R-02c',
    caseName: 'Đơn vị phối hợp ở B1 không có nút Hủy và không hủy được bằng request [api-friendly]',
    priority: 'P1',
    prerequisites: `${HS_TINH}\n- QA-AUTOTEST-ban-tinh đã «Giao đơn vị phối hợp» cho UBND tỉnh (QA-AT-ubnd-tinh) trên <ID>\n- Có mẫu cURL hủy (bắt từ hồ sơ khác <ID2>)`,
    testData: 'Tài khoản: QA-AT-ubnd-tinh (đơn vị phối hợp)',
    steps: `1. Đăng nhập QA-AT-ubnd-tinh, mở ${DETAIL}\n2. Thay cookie và __RequestVerificationToken trong cURL mẫu bằng của phiên QA-AT-ubnd-tinh (lấy từ trang chi tiết <ID>), đổi id thành <ID>, chạy\n3. Mở ${DETAIL} bằng QA-AUTOTEST-ban-tinh, đọc «Trạng thái»\n${SAU_CASE} (dọn cả <ID2>)`,
    expectedResult: '1. KHÔNG có nút «Hủy tiếp nhận» (R-02c)\n2. Server từ chối; không 5xx\n3. Trạng thái không đổi',
    technique: 'AUTHZ', coverage: 'Permission',
  },
  {
    group: G.u4, id: 'INT07_45', ref: 'INT-07 / UC-04 · authz-depth §3',
    caseName: 'Gửi request hủy khi chưa đăng nhập: bị chặn [api-friendly]',
    priority: 'P1',
    prerequisites: `${HS_TINH}\n- Có mẫu cURL hủy (bắt từ hồ sơ khác <ID2>)`,
    testData: 'cURL bỏ cookie đăng nhập .AspNetCore.Identity.Application, giữ cookie antiforgery và __RequestVerificationToken',
    steps: `1. Trong cURL mẫu chỉ xoá cookie đăng nhập (.AspNetCore.Identity.Application), giữ cookie antiforgery và __RequestVerificationToken; đổi id thành <ID>; chạy\n2. Mở ${DETAIL} bằng QA-AUTOTEST-ban-tinh, đọc «Trạng thái»\n${SAU_CASE} (dọn cả <ID2>)`,
    expectedResult: '1. 401 hoặc 302 về /admin/Account/Login; không 5xx. Trả 400 antiforgery → chưa đo được, Blocked (R-18)\n2. Trạng thái không đổi',
    technique: 'AUTHZ', coverage: 'Permission',
  },
  {
    group: G.u4, id: 'INT07_46', ref: 'INT-07 / UC-04 · checklist 19 phiên',
    caseName: 'Đăng xuất ở tab khác rồi bấm xác nhận hủy',
    priority: 'P2',
    prerequisites: `- Đăng nhập QA-AUTOTEST-ban-tinh trên 2 tab A, B\n${HS_TINH}`,
    testData: 'Lý do: Hủy sau khi đã đăng xuất',
    steps: `1. Tab A: mở ${DETAIL}, bấm «Hủy tiếp nhận», nhập lý do\n2. Tab B: đăng xuất\n3. Tab A: bấm nút xác nhận\n4. Đăng nhập lại, mở ${DETAIL}\n${SAU_CASE}`,
    expectedResult: '3. Chuyển về trang đăng nhập hoặc báo hết phiên bằng tiếng Việt; không hiện thông báo kỹ thuật của server\n4. Trạng thái không đổi',
    technique: 'AUTHZ', coverage: 'Permission',
  },
  {
    group: G.u4, id: 'INT07_47', ref: 'INT-07 / UC-04 · checklist 19 CSRF',
    caseName: 'Request hủy thiếu __RequestVerificationToken bị từ chối [api-friendly]',
    priority: 'P1',
    prerequisites: `- Đăng nhập QA-AUTOTEST-ban-tinh\n${HS_TINH}\n- Có mẫu cURL hủy (bắt từ hồ sơ khác <ID2>)`,
    testData: 'cURL giữ cookie, xoá trường __RequestVerificationToken',
    steps: `1. Xoá __RequestVerificationToken khỏi body cURL, đổi id thành <ID>, chạy\n2. Mở ${DETAIL}, đọc «Trạng thái»\n${SAU_CASE} (dọn cả <ID2>)`,
    expectedResult: '1. Server từ chối (thường 400); không 5xx\n2. Trạng thái không đổi',
    technique: 'AUTHZ', coverage: 'Negative',
  },
  {
    group: G.u4, id: 'INT07_48', ref: 'INT-07 / UC-04 · checklist 19 HTTP method',
    caseName: 'Gọi handler hủy bằng GET thay cho POST bị từ chối [api-friendly]',
    priority: 'P2',
    prerequisites: `- Đăng nhập QA-AUTOTEST-ban-tinh\n${HS_TINH}`,
    testData: 'GET /admin/Petitions/Detail/<ID>?handler=Cancel (kèm cookie)',
    steps: `1. Gửi GET với cookie phiên, tham số lý do đặt trên query string\n2. Mở ${DETAIL}, đọc «Trạng thái»\n${SAU_CASE}`,
    expectedResult: '1. Không hủy (405/400/trả về trang chi tiết bình thường); không 5xx\n2. Trạng thái không đổi',
    technique: 'AUTHZ', coverage: 'Negative',
  },

  // ───────────── UC-05 ─────────────
  {
    group: G.u5, id: 'INT07_49', ref: 'INT-07 / UC-05 · checklist 14 · #11 ✅',
    caseName: 'Popup hủy hiển thị đúng tiêu đề, nội dung nhắc đúng hồ sơ đang thao tác',
    priority: 'P2',
    prerequisites: `- Đăng nhập QA-AUTOTEST-ban-tinh\n${HS_TINH}`,
    testData: 'Hồ sơ <MA>',
    steps: `1. Mở ${DETAIL}\n2. Bấm «Hủy tiếp nhận»\n3. Chụp popup, chép tiêu đề, nội dung, nhãn các nút\n4. Đóng popup\n${SAU_CASE}`,
    expectedResult: '3.\n   - Có tiêu đề, ô Lý do, nút xác nhận, nút Hủy/Đóng hoặc [X]\n   - Nội dung nói về hủy hồ sơ (không dùng nhầm nội dung của chức năng khác); nếu có nêu mã thì đúng <MA>\n   - Tiếng Việt có dấu, đúng chính tả',
    technique: 'CL', coverage: 'Positive',
  },
  {
    group: G.u5, id: 'INT07_50', ref: 'INT-07 / UC-05 · checklist 14',
    caseName: 'Bấm Hủy/Đóng trong popup sau khi đã nhập lý do: hồ sơ không đổi',
    priority: 'P1',
    prerequisites: `- Đăng nhập QA-AUTOTEST-ban-tinh\n${HS_TINH}`,
    testData: 'Lý do: Nhập rồi bỏ',
    steps: `1. Mở ${DETAIL}, bấm «Hủy tiếp nhận»\n2. Nhập lý do «Nhập rồi bỏ»\n3. Bấm nút Hủy/Đóng của popup\n4. F5, đọc «Trạng thái» và lịch sử\n${SAU_CASE}`,
    expectedResult: '3. Popup đóng, không có thông báo thành công\n4. Trạng thái không đổi; không có dòng hủy',
    technique: 'CL', coverage: 'Negative',
  },
  {
    group: G.u5, id: 'INT07_51', ref: 'INT-07 / UC-05 · checklist 14 · Q-MTTQ-117',
    caseName: 'Đóng popup hủy bằng [X], phím Esc và click ra ngoài',
    priority: 'P2',
    prerequisites: `- Đăng nhập QA-AUTOTEST-ban-tinh\n${HS_TINH}`,
    testData: 'Lý do: (trống)',
    steps: `1. Mở ${DETAIL}, bấm «Hủy tiếp nhận», bấm [X]\n2. Bấm lại «Hủy tiếp nhận», nhấn Esc\n3. Bấm lại «Hủy tiếp nhận», click vùng tối ngoài popup\n4. F5, đọc «Trạng thái»\n${SAU_CASE}`,
    expectedResult: '1–3. [PENDING Q-MTTQ-117] ghi nhận popup có đóng hay không với từng cách\n4. Trạng thái không đổi (sàn: đóng popup không bao giờ được hủy hồ sơ)',
    technique: 'CL', coverage: 'Negative',
  },
  {
    group: G.u5, id: 'INT07_52', ref: 'INT-07 / UC-05 · checklist 14 · Q-MTTQ-117',
    caseName: 'Nhấn Esc khi đang nhập dở lý do',
    priority: 'P3',
    prerequisites: `- Đăng nhập QA-AUTOTEST-ban-tinh\n${HS_TINH}`,
    testData: 'Lý do đang gõ: Nhập sai người',
    steps: `1. Mở ${DETAIL}, bấm «Hủy tiếp nhận»\n2. Gõ «Nhập sai người», nhấn Esc\n3. Bấm lại «Hủy tiếp nhận»\n${SAU_CASE}`,
    expectedResult: '2. [PENDING Q-MTTQ-117] ghi nhận: hỏi xác nhận / đóng mất dữ liệu / không đóng\n3. Ghi nhận ô Lý do còn giữ chữ cũ hay trống; trạng thái hồ sơ không đổi',
    technique: 'CL', coverage: 'Negative',
  },
  {
    group: G.u5, id: 'INT07_53', ref: 'INT-07 / UC-05 · checklist 14',
    caseName: 'Thao tác popup hủy bằng bàn phím: Tab giữa các control, Enter xác nhận',
    priority: 'P3',
    prerequisites: `- Đăng nhập QA-AUTOTEST-ban-tinh\n${HS_TINH}`,
    testData: 'Lý do: Hủy bằng bàn phím',
    steps: `1. Mở ${DETAIL}, bấm «Hủy tiếp nhận»\n2. Nhấn Tab liên tục, ghi thứ tự focus\n3. Đưa focus về ô Lý do, gõ «Hủy bằng bàn phím»\n4. Tab tới nút xác nhận, nhấn Enter\n5. Đọc «Trạng thái»\n${SAU_CASE}`,
    expectedResult: '2. Focus chỉ đi qua các control trong popup (ô Lý do, nút xác nhận, nút đóng), có viền focus nhìn thấy\n4. Hủy thực hiện\n5. «Trạng thái» = «Đã hủy tiếp nhận»',
    technique: 'CL', coverage: 'Positive',
  },
  {
    group: G.u5, id: 'INT07_54', ref: 'INT-07 / UC-05 · checklist 14',
    caseName: 'Popup hủy ở zoom 200% và cửa sổ rộng 768px không vỡ giao diện',
    priority: 'P3',
    prerequisites: `- Đăng nhập QA-AUTOTEST-ban-tinh\n${HS_TINH}`,
    testData: 'Zoom 200%; cửa sổ 768×1024',
    steps: `1. Mở ${DETAIL}, zoom 200%, bấm «Hủy tiếp nhận»\n2. Đóng popup, đặt zoom 100%, thu cửa sổ về 768px rộng, bấm «Hủy tiếp nhận»\n3. Đóng popup\n${SAU_CASE}`,
    expectedResult: '1. Thấy đủ tiêu đề, ô Lý do, các nút; không chữ đè nhau; cuộn được tới nút xác nhận\n2. Như bước 1',
    technique: 'CL', coverage: 'Positive',
  },
  {
    group: G.u5, id: 'INT07_55', ref: 'INT-07 / UC-05 · checklist 14',
    caseName: 'Popup hủy chặn thao tác với phần tử phía sau',
    priority: 'P3',
    prerequisites: `- Đăng nhập QA-AUTOTEST-ban-tinh\n${HS_TINH}`,
    testData: '—',
    steps: `1. Mở ${DETAIL}, bấm «Hủy tiếp nhận»\n2. Click vào nút/link nằm phía sau popup (ví dụ menu trái)\n3. Cuộn chuột trên vùng nền\n4. Đóng popup\n${SAU_CASE}`,
    expectedResult: '2. Không điều hướng, không kích hoạt nút phía sau\n3. [ASSUMPTION — error guessing] nền không cuộn; ghi nhận, không chấm Failed riêng phần này',
    technique: 'CL', coverage: 'Negative',
  },

  // ───────────── UC-06 ─────────────
  {
    group: G.u6, id: 'INT07_56', ref: 'INT-07 / UC-06 · spec «có log» · Q-MTTQ-112',
    caseName: 'Log hủy có người thao tác, đơn vị, thời điểm, lý do; lịch sử trước đó còn nguyên',
    priority: 'P1',
    prerequisites: `- Đăng nhập QA-AUTOTEST-ban-tinh\n${HS_TINH}\n- Trước khi hủy: chụp và ghi số dòng của từng khối lịch sử`,
    testData: 'Lý do: Kiểm log hủy <RUN_ID>\nGhi giờ máy lúc bấm xác nhận',
    steps: [...huy('Kiểm log hủy <RUN_ID>'), '5. So từng khối lịch sử với ảnh chụp trước khi hủy', '6. Nếu có màn nhật ký hệ thống (SYS-02), tìm <MA> bằng QA-AT-admin-super', SAU_CASE].join('\n'),
    expectedResult: '5.\n   - Các dòng cũ còn nguyên, đúng thứ tự\n   - Có thêm dòng hủy, lý do đúng nguyên văn\n   - [PENDING Q-MTTQ-112] ghi nhận dòng hủy có tài khoản/đơn vị/thời điểm không; ghi giờ trên dòng hủy và giờ máy lúc bấm xác nhận, báo số phút chênh — không chấm đạt/không đạt theo chênh lệch\n6. [PENDING Q-MTTQ-112] ghi nhận có bản ghi audit hay không',
    technique: 'CROSS', coverage: 'Cross-module',
  },
  {
    group: G.u6, id: 'INT07_57', ref: 'INT-07 / UC-06 · docs/00_PHAN_TICH_VA_CAU_HOI_LAM_RO.md («ẩn hoàn toàn nếu đã hủy tiếp nhận») · popup «Hủy mềm — … không công khai»',
    caseName: 'Hồ sơ đã hủy không xuất hiện trên danh sách công khai',
    priority: 'P0',
    prerequisites: `- Đăng nhập QA-AUTOTEST-ban-tinh\n${HS_TINH}\n- Hệ thống hiện tại (QA chốt «sửa theo hiện tại» 2026-10-02): B1 Ban dân chủ không có toggle «Công khai hồ sơ», nên không dựng được hồ sơ «đang công khai» rồi hủy. Case kiểm chiều còn kiểm được: đã hủy thì không lên danh sách công khai\n- Ghi nhận mã hồ sơ <MA>`,
    testData: 'Lý do: Hủy rồi kiểm trang công khai · API: GET /api/public/dashboard/petitions',
    steps: [...huy('Hủy rồi kiểm trang công khai'), '5. Trình duyệt ẩn danh: gọi /api/public/dashboard/petitions (nguồn dữ liệu trang /), tìm <MA> qua các trang kết quả', '6. Mở trang /, tìm <MA>', SAU_CASE].join('\n'),
    expectedResult: '4. Hủy thành công\n5. Không có <MA> trong danh sách công khai\n6. Không thấy <MA> trên trang /',
    technique: 'CROSS', coverage: 'Cross-module',
  },  {
    group: G.u6, id: 'INT07_58', ref: 'INT-07 / UC-06 · Q-MTTQ-115 · luong-tiep-nhan §6',
    caseName: 'Tra cứu bằng mã hồ sơ đã hủy [api-friendly]',
    priority: 'P1',
    prerequisites: `- Đã chạy INT07_01 (INT07_01 hoãn dọn); <MA> là hồ sơ của INT07_01\n- Ghi nhận mã tra cứu <MA_TC>\n- Mốc: trước bước hủy của INT07_01, gọi GET /api/public/petitions/<MA_TC> và lưu response`,
    testData: 'GET /api/public/petitions/<MA_TC> · trang /tra-cuu',
    steps: `1. Ẩn danh: gọi GET /api/public/petitions/<MA_TC>\n2. Mở /tra-cuu, nhập <MA_TC>\n${SAU_CASE}`,
    expectedResult: '1–2. [PENDING Q-MTTQ-115] ghi nhận: còn trả hồ sơ không, trạng thái hiển thị là gì, có lộ lý do hủy không. Sàn: sau hủy không có trường cá nhân nào (họ tên/SĐT/email/địa chỉ) mà response mốc không có; không 5xx',
    technique: 'CROSS', coverage: 'Cross-module',
  },
  {
    group: G.u6, id: 'INT07_59', ref: 'INT-07 / UC-06 · hủy mềm · Q-MTTQ-108 · README §4.3',
    caseName: 'Hồ sơ đã hủy ở danh sách nội bộ: duyệt đủ hai chế độ xem, «Xem hồ sơ đã xóa» và lọc trạng thái',
    priority: 'P1',
    prerequisites: `- Đăng nhập QA-AUTOTEST-ban-tinh\n- Đã chạy INT07_01 (INT07_01 hoãn dọn); <MA> là hồ sơ của INT07_01`,
    testData: 'Tìm theo <MA>',
    steps: '1. /admin/Petitions, chế độ xem «Đang xử lý», tìm <MA>\n2. Chế độ xem «Theo dõi», tìm <MA>\n3. Lọc Trạng thái = «Đã hủy tiếp nhận» (nếu bộ lọc có), tìm <MA>\n4. Tick «Xem hồ sơ đã xóa» + Lọc, tìm <MA>\n' + SAU_CASE + ' (dọn hồ sơ của INT07_01 — case cuối dùng hồ sơ này)',
    expectedResult: '1–4. [PENDING Q-MTTQ-108] ghi nhận <MA> có ở từng chế độ hay không.\nSàn: ít nhất một nơi trong danh sách nội bộ tìm ra <MA> (hủy mềm, không mất khỏi hệ thống); nếu có hiện thì cột trạng thái là «Đã hủy tiếp nhận»',
    technique: 'CROSS', coverage: 'Cross-module',
  },
  {
    group: G.u6, id: 'INT07_60', ref: 'INT-07 / UC-06 · Q-MTTQ-108 · TQ',
    caseName: 'Màn Tổng quan /admin/Home sau khi hủy một hồ sơ',
    priority: 'P2',
    prerequisites: `- Đăng nhập QA-AUTOTEST-ban-tinh\n${HS_TINH}\n- Ghi baseline: tổng hồ sơ và số theo trạng thái «Mới tiếp nhận», «Đã hủy tiếp nhận» trên /admin/Home`,
    testData: 'Lý do: Kiểm số liệu tổng quan',
    steps: [...huy('Kiểm số liệu tổng quan'), '5. Mở /admin/Home, đọc lại các số đã ghi baseline', SAU_CASE].join('\n'),
    expectedResult: '5. [PENDING Q-MTTQ-108] ghi nhận chênh lệch từng số so với baseline. Nếu chênh khác ±1 thì kiểm có ai khác tạo/hủy hồ sơ trong lúc chạy trước khi kết luận (E-04). Sàn: không 5xx; «Tổng hồ sơ» không tăng do hủy',
    technique: 'CROSS', coverage: 'Cross-module',
  },
  {
    group: G.u6, id: 'INT07_61', ref: 'INT-07 / UC-06 · INT-06 · D-08 · Q-MTTQ-116 · Q-MTTQ-102',
    caseName: 'Nhập sai → hủy → nhập lại đúng: cảnh báo nghi trùng với hồ sơ đã hủy',
    priority: 'P1',
    prerequisites: `- Đăng nhập QA-AUTOTEST-ban-tinh\n${HS_TINH}\n- <MA> đã hủy với lý do «Nhập sai Cấp thụ lý»`,
    testData: `${NOI_DUNG}\n(nhập lại cùng nội dung, người gửi, ngày tiếp nhận)`,
    steps: `1. Mở /admin/Petitions/CreateManual\n2. Nhập lại đúng bộ trường như <MA>, Cấp thụ lý «Xã/phường»\n3. Bấm lưu\n4. Nếu có popup «Phát hiện hồ sơ có thông tin gần giống…»: chép danh sách hồ sơ được nêu, bấm «Vẫn tạo hồ sơ này»\n5. Ghi nhận mã hồ sơ mới <MA2>\n${SAU_CASE} (dọn cả <MA2>)`,
    expectedResult: '3–4. [PENDING Q-MTTQ-116] ghi nhận popup nghi trùng có nêu <MA> (đã hủy) hay không\n5. [PENDING Q-MTTQ-102] ghi nhận có tạo được <MA2> không. Sàn: <MA> vẫn «Đã hủy tiếp nhận», không 5xx',
    technique: 'CROSS', coverage: 'Cross-module',
  },
];

// ───────────── Sửa theo review Jordan 2026-10-02 (QA chọn «tất cả») ─────────────

// #41 — lớp dữ liệu: hồ sơ B1 đang có đơn vị phối hợp
testcases.push({
  group: G.u1b, id: 'INT07_62', ref: 'INT-07 / UC-01 · R-02c · Q-MTTQ-113',
  caseName: 'MTTQ tỉnh hủy hồ sơ B1 đã giao phối hợp cho UBND tỉnh',
  priority: 'P2',
  prerequisites: `- Đăng nhập QA-AUTOTEST-ban-tinh\n${HS_TINH}\n- QA-AUTOTEST-ban-tinh đã «Giao đơn vị phối hợp» cho UBND tỉnh trên <ID>`,
  testData: 'Lý do: Nhập sai, hủy hồ sơ đã giao phối hợp',
  steps: [...huy('Nhập sai, hủy hồ sơ đã giao phối hợp'), '5. Đọc «Trạng thái»', `6. Đăng nhập QA-AT-ubnd-tinh, mở ${DETAIL}, liệt kê thao tác còn hiển thị`, SAU_CASE].join('\n'),
  expectedResult: '4. Hủy thành công\n5. «Trạng thái» = «Đã hủy tiếp nhận»\n6. [PENDING Q-MTTQ-113] ghi nhận UBND tỉnh còn thao tác phối hợp (cập nhật tiến độ / thêm file) hay không',
  technique: 'EP', coverage: 'Positive',
});

const theoId = (ids, fn) => testcases.filter((t) => ids.includes(t.id)).forEach(fn);
const ds = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => `INT07_${String(a + i).padStart(2, '0')}`);

// #4 — trạng thái sau hủy chưa chốt: lệch thì Blocked như INT07_01 bước 5
theoId(['INT07_02', 'INT07_03', 'INT07_06', ...ds(8, 15), ...ds(21, 25), 'INT07_29', 'INT07_30', 'INT07_53', 'INT07_57', 'INT07_62', 'INT07_64'], (t) => {
  t.prerequisites += '\n- Kiểm «Trạng thái» sau hủy như INT07_01 bước 5: khác «Đã hủy tiếp nhận» → chép nguyên văn, Blocked, Q-MTTQ-108, không chấm Failed';
});
// #6 — chưa biết lý do hiện ở đâu
theoId([...ds(8, 15), 'INT07_64', ...ds(21, 28)], (t) => { t.prerequisites += `\n${LY_DO_O_DAU}`; });
// #15 — chốt an toàn trước khi gửi request sửa tay
theoId(['INT07_19', 'INT07_34', 'INT07_40', 'INT07_41', 'INT07_43', 'INT07_44', 'INT07_45', 'INT07_47', 'INT07_48', 'INT07_63'], (t) => {
  t.prerequisites += `\n${AN_TOAN_CURL}`;
});

// Đánh lại ID theo thứ tự nhóm của blueprint (ba case mới 62–64 nằm đúng nhóm, ID tăng liên tục).
// Bảng đổi ID ghi ở blueprint_huy-ho-so_20261002.md.
const thuTuNhom = Object.values(G);
testcases.sort((a, b) => thuTuNhom.indexOf(a.group) - thuTuNhom.indexOf(b.group) || a.id.localeCompare(b.id));
export const doiId = Object.fromEntries(testcases.map((t, i) => [t.id, `INT07_${String(i + 1).padStart(2, '0')}`]));
for (const t of testcases) {
  for (const k of Object.keys(t)) {
    if (typeof t[k] !== 'string') continue;
    t[k] = t[k].replace(/INT07_\d{2}/g, (m) => doiId[m] || m).replaceAll('<TC_ID>', doiId[t.id]);
  }
}

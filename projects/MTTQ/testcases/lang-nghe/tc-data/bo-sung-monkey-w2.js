// Bộ TC Monkey wave 2 — LN_261 … LN_275 (sau Jordan #1–#7, QA tất cả 2026-11-04)
// Blueprint: blueprint_monkey-w2_20261104.md
// Replay đề xuất: testcases/_run-monkey-w2-cases.mjs

const {
  CHUA_BUILD,
  PHAN_BIET_BLOCKED,
  donChuoi,
  fixture,
  TK_DAN,
  TK_MTTQ,
} = require('./_chung');

const WEB_ONLY =
  '- Chỉ Web (D-RFT-84). App ngoài phạm vi\n' +
  `${PHAN_BIET_BLOCKED}`;

const DO_KHONG_SUY =
  '- Không suy diễn ngưỡng; payload fuzz = dữ liệu thăm dò tổng hợp (K-02)\n' +
  '- Assert Detail/Workspace: phải đọc finalUrl + body «Từ chối truy cập»/AccessDenied/Login — không tin HTTP 200 (E-01b)\n' +
  '- Không bấm Gửi/Lưu/Phân loại/Chuyển/Xóa trừ case LN_263 (gửi dân), LN_272 (thử ✗), LN_273 (chuyển 1 bước), LN_275 (dọn)';

const TK_BAN_TINH =
  '- Tài khoản Ban dân chủ GS&PBXH MTTQ **tỉnh** (alias `ban_tinh` / `QA-AUTOTEST-ban-tinh`, mật khẩu tra `account.md`)';

const TK_BAN_XA =
  '- Tài khoản Ban xã nếu còn (alias `ban_xa` / `QA-AUTOTEST-ban-xa`). Role Obsolete / thiếu OU → BLOCKED + Q-MTTQ-181, không Fail oan';

const THU_TU =
  '- Thứ tự batch: LN_261→262→263 → 264…266 → 267→268 → 269→270 → 271 → **272 ✗** → **273 chuyển** → 274 → 275 dọn\n' +
  '- Không chạy LN_273 trước khi xong LN_267/268/272 (quan sát + ST ✗ tại B1)';

module.exports = [
  // ─── UC-01 Seed ────────────────────────────────────────────
  {
    group: 'UC-01 Seed kép + đơn vị đang giữ › [EP] CreateManual',
    id: 'LN_261',
    ref: 'STT-18 · ET-MONKEY-02',
    caseName: 'Admin CreateManual cấp XA Đình Phong — có mã KN (MK-W2-01)',
    priority: 'High',
    technique: 'EP',
    coverage: 'Happy path',
    prerequisites:
      `${WEB_ONLY}\n${DO_KHONG_SUY}\n${THU_TU}\n` +
      `${fixture('MONKEY2', 'LN_261', 'LN_275')}\n` +
      '- Alias `admin` (seed)\n' +
      `${CHUA_BUILD}`,
    testData:
      'Tạo mới trong case, tiền tố QA-AUTOTEST-MONKEY2-<stamp>, không dùng bản ghi có sẵn.\n' +
      'Cấp: XA · Địa bàn: Xã Đình Phong · Nội dung/Sender mang mark MONKEY2',
    steps:
      '1. Login admin → mở `/admin/Petitions/CreateManual`\n' +
      '2. Chọn cấp XA, địa bàn Xã Đình Phong; điền Sender/Content/Proposal với mark `QA-AUTOTEST-MONKEY2-<stamp>`\n' +
      '3. Lưu/Tạo → ghi mã KN-… và id hồ sơ\n' +
      '4. Trên Detail/Workspace: xác nhận địa bàn / ward còn «Đình Phong»\n' +
      '5. Chụp màn',
    expectedResult:
      '3. Có mã `KN-YYYYMMDD-…` và id UUID; nội dung chứa mark MONKEY2\n' +
      '4. Detail có địa bàn/ward chứa Đình Phong (hoặc đúng option ward đã chọn)\n' +
      '   - Không tạo được / lỗi form: BLOCKED ENV hoặc Failed kèm ảnh\n' +
      '   - Tạo OK nhưng ward/địa bàn sai hoặc trống: Failed\n' +
      '5. Bằng chứng ảnh có mã HS + địa bàn\n' +
      'Replay: `_run-monkey-w2-cases.mjs` · MK-W2-01',
  },
  {
    group: 'UC-01 Seed kép + đơn vị đang giữ › [EG] Đọc holder',
    id: 'LN_262',
    ref: 'STT-18 · Q-MTTQ-97',
    caseName: 'Đọc bước và đơn vị đang giữ sau CreateManual (MK-W2-02)',
    priority: 'High',
    technique: 'EG',
    coverage: 'Observation',
    prerequisites:
      `${WEB_ONLY}\n${DO_KHONG_SUY}\n` +
      '- Dùng HS LN_261 (nếu LN_261 Blocked → Blocked)\n' +
      '- Q2 blueprint: lệch STT 18 (holder ≠ Ban tỉnh) → ghi nhận, không Fail chỉ vì lệch nhãn\n' +
      `${CHUA_BUILD}`,
    testData: 'HS CreateManual vừa tạo ở LN_261',
    steps:
      '1. Trên Detail/Workspace HS (admin hoặc Ban tỉnh): đọc nhãn bước hiện tại\n' +
      '2. Đọc «đơn vị đang giữ / đang xử lý»\n' +
      '3. Ghi cấp xử lý (XA/TỈNH) nếu UI có\n' +
      '4. Chụp vùng metadata bước + đơn vị',
    expectedResult:
      '1–3. Ghi được đủ: bước · đơn vị đang giữ · cấp (nếu có) vào kết quả/evidence JSON\n' +
      '   - Không đọc được holder/bước (UI trống / lỗi): Failed\n' +
      '   - Holder ≠ Ban DC tỉnh theo STT 18: Pass quan sát + ghi lệch + gắn Q2/Q-97 — không Fail sản phẩm chỉ vì lệch\n' +
      'Replay: MK-W2-02',
  },
  {
    group: 'UC-01 Seed kép + đơn vị đang giữ › [EP] Seed dân Web',
    id: 'LN_263',
    ref: 'STT-18 · D-RFT-92',
    caseName: 'Dân gửi `/gui-phan-anh` mark MONKEY2-DAN — ghi holder (MK-W2-03)',
    priority: 'Medium',
    technique: 'EP',
    coverage: 'Happy path',
    prerequisites:
      `${TK_DAN}\n${WEB_ONLY}\n${DO_KHONG_SUY}\n` +
      '- Alias `QA-AUTOTEST-dan-A`\n' +
      '- CAPTCHA chặn automation → BLOCKED TOOL (không Failed sản phẩm)\n' +
      '- Chuỗi riêng mark `QA-AUTOTEST-MONKEY2-DAN-<stamp>`; dọn ở LN_275\n' +
      '- Chuỗi ST LN_273 **không** phụ thuộc LN_263 Pass — case này chỉ đối chứng holder\n' +
      `${CHUA_BUILD}`,
    testData:
      'Tạo mới trong case, tiền tố QA-AUTOTEST-MONKEY2-DAN-, địa bàn Xã Đình Phong nếu chọn được.\n' +
      'Không dùng HS CreateManual của LN_261',
    steps:
      '1. Login dân → mở `/gui-phan-anh`\n' +
      '2. Điền nội dung mark `QA-AUTOTEST-MONKEY2-DAN-<stamp>`, chọn địa bàn xã nếu UI yêu cầu\n' +
      '3. Nếu có CAPTCHA không vượt được: dừng, chụp, ghi BLOCKED TOOL\n' +
      '4. Nếu gửi được: ghi mã KN; login admin/Ban đọc holder/bước\n' +
      '5. So sánh ngắn với holder LN_262 (cùng/khác)',
    expectedResult:
      '3. CAPTCHA chặn: BLOCKED TOOL + ảnh — không Failed\n' +
      '4. Gửi OK: có mã KN; ghi được holder/bước\n' +
      '5. Ghi nhận so với CreateManual (không bắt buộc trùng — Q2)\n' +
      '   - 500/stack khi gửi: Failed\n' +
      '   - Blocked/Failed LN_263 không làm Blocked LN_273 (chuỗi ST dùng HS CreateManual)\n' +
      'Replay: MK-W2-03',
  },

  // ─── UC-02 Ban tỉnh ────────────────────────────────────────
  {
    group: 'UC-02 Ban tỉnh mở + presence › [EP] Detail Workspace',
    id: 'LN_264',
    ref: 'STT-18 · thay LN_245',
    caseName: 'Ban tỉnh mở Detail + Workspace HS CreateManual (MK-W2-04)',
    priority: 'High',
    technique: 'EP',
    coverage: 'Happy path',
    prerequisites:
      `${TK_BAN_TINH}\n${WEB_ONLY}\n${DO_KHONG_SUY}\n` +
      '- HS LN_261; thiếu alias/OU Ban tỉnh → BLOCKED ACCOUNT (Q3)\n' +
      `${CHUA_BUILD}`,
    testData: 'HS CreateManual LN_261 · user QA-AUTOTEST-ban-tinh',
    steps:
      '1. Login `QA-AUTOTEST-ban-tinh`\n' +
      '2. Mở `/admin/Petitions/Detail/{id}` — ghi URL cuối + đoạn body\n' +
      '3. Mở `/admin/Petitions/Workspace/{id}` — ghi URL cuối + body\n' +
      '4. Chụp cả hai màn',
    expectedResult:
      '2–3. pageOk: URL còn id HS, không AccessDenied/Login; thấy mã KN hoặc khối kiến nghị\n' +
      '   - AccessDenied / Từ chối truy cập: Failed (Ban tỉnh phải mở được khi là holder B1; nếu LN_262 ghi holder khác → Blocked DATA + Q2)\n' +
      'Replay: MK-W2-04',
  },
  {
    group: 'UC-02 Ban tỉnh mở + presence › [EG] API vs list',
    id: 'LN_265',
    ref: 'STT-18 · thay LN_246',
    caseName: 'Ban tỉnh API GET + list filter mã HS (MK-W2-05) [api-friendly]',
    priority: 'High',
    technique: 'EG',
    coverage: 'Integration',
    prerequisites:
      `${TK_BAN_TINH}\n${WEB_ONLY}\n${DO_KHONG_SUY}\n` +
      '- HS LN_261; nếu LN_264 Failed vì AccessDenied → vẫn chạy API để đối chứng\n' +
      `${CHUA_BUILD}`,
    testData: 'filter = mã KN hoặc mark MONKEY2 · accessMode=Processing',
    steps:
      '1. Login Ban tỉnh (API Client)\n' +
      '2. GET `/api/app/petition/{id}` — ghi status\n' +
      '3. GET list Processing `filter=<mã KN>` — ghi totalCount / items\n' +
      '4. (Đối chứng) GET Detail HTML — ghi finalUrl có AccessDenied không',
    expectedResult:
      '2. API GET = 200 và có body HS\n' +
      '3. totalCount ≥ 1 hoặc items chứa đúng id/mã\n' +
      '4. finalUrl Detail không AccessDenied khi API 200\n' +
      '   - API 404 trong khi admin thấy HS và LN_262 holder=Ban tỉnh: Failed\n' +
      '   - API 200 nhưng Detail redirect AccessDenied: INVALIDATED dụng cụ / Failed phép đo — không Pass\n' +
      'Replay: MK-W2-05',
  },
  {
    group: 'UC-02 Ban tỉnh mở + presence › [CL] Presence nút',
    id: 'LN_266',
    ref: 'STT-18 · LN_254 smoke',
    caseName: 'Ban tỉnh: có nút biên soạn/chuyển/tiếp nhận trên Workspace (MK-W2-06)',
    priority: 'High',
    technique: 'CL',
    coverage: 'UI control presence',
    prerequisites:
      `${TK_BAN_TINH}\n${WEB_ONLY}\n${DO_KHONG_SUY}\n` +
      '- LN_264 Pass hoặc Workspace mở được; chưa bấm chuyển (để LN_273)\n' +
      `${CHUA_BUILD}`,
    testData: 'Chỉ quan sát nhãn nút — không bấm mutate',
    steps:
      '1. Ban tỉnh mở Workspace HS LN_261\n' +
      '2. Liệt kê nút/menu hành động visible (Tiếp nhận, Biên soạn, Chuyển, Gửi…)\n' +
      '3. Chụp vùng hành động — không bấm',
    expectedResult:
      '2. Có ít nhất một control cho phép đi tiếp bước 1 (Tiếp nhận / Biên soạn / Chuyển / Gửi — đúng nhãn UI)\n' +
      '   - Holder=Ban tỉnh (LN_262) mà không có nút hành động bước 1: Failed\n' +
      '   - Không mở được Workspace: Blocked theo LN_264\n' +
      'Replay: MK-W2-06',
  },

  // ─── UC-03 Âm B1 ───────────────────────────────────────────
  {
    group: 'UC-03 Quan sát âm tại B1 › [EG] MTTQ xã trước chuyển',
    id: 'LN_267',
    ref: 'STT-18 · Q-119',
    caseName: 'MTTQ xã tại B1: AccessDenied/404 ghi nhận — không Fail oan (MK-W2-07)',
    priority: 'Medium',
    technique: 'EG',
    coverage: 'Negative observation',
    prerequisites:
      `${TK_MTTQ}\n${WEB_ONLY}\n${DO_KHONG_SUY}\n` +
      '- Chạy TRƯỚC LN_273; alias `QA-AT-mttq-xa-a`\n' +
      `${CHUA_BUILD}`,
    testData: 'HS CreateManual còn ở B1 (chưa chuyển)',
    steps:
      '1. Login MTTQ xã\n' +
      '2. Mở Detail và Workspace của HS LN_261\n' +
      '3. Ghi URL cuối + AccessDenied/404/mở được; nếu mở được: có nút Tiếp nhận/Chuyển/Phân loại không\n' +
      '4. Chụp',
    expectedResult:
      '2–3. AccessDenied/404 hoặc không thấy HS: Pass quan sát (B1 Ban giữ — Q-119)\n' +
      '   - 500 / StackTrace / crash: Failed\n' +
      '   - Chỉ xem (Following) **không** nút xử lý: Pass quan sát + ghi R-01 nếu khớp\n' +
      '   - Mở được **và** có nút Tiếp nhận/Chuyển/Phân loại khi LN_262 holder vẫn Ban tỉnh: ghi nhận + hỏi Q (lệch B1) — không Pass rỗng; không Fail cứng nếu Q chưa chốt (R-32)\n' +
      'Replay: MK-W2-07',
  },
  {
    group: 'UC-03 Quan sát âm tại B1 › [EG] Ban xã Q-181',
    id: 'LN_268',
    ref: 'Q-MTTQ-181',
    caseName: 'Ban xã mở Detail seed — quan sát Obsolete/AccessDenied (MK-W2-08)',
    priority: 'Medium',
    technique: 'EG',
    coverage: 'Negative observation',
    prerequisites:
      `${TK_BAN_XA}\n${WEB_ONLY}\n${DO_KHONG_SUY}\n` +
      '- Q-MTTQ-181 chưa chốt → không Fail sản phẩm\n' +
      `${CHUA_BUILD}`,
    testData: 'HS LN_261 · user QA-AUTOTEST-ban-xa nếu login được',
    steps:
      '1. Thử login `QA-AUTOTEST-ban-xa`\n' +
      '2. Nếu login fail / role Obsolete: ghi BLOCKED FEATURE/ACCOUNT + dừng\n' +
      '3. Nếu login OK: mở Detail HS LN_261 — ghi AccessDenied / không thấy / mở được\n' +
      '4. Chụp',
    expectedResult:
      '2–3. Ghi nhận rõ trạng thái; gắn Q-181\n' +
      '   - Không Fail chỉ vì Ban xã không thấy HS (STT 18 / Obsolete)\n' +
      '   - 500/stack: Failed\n' +
      'Replay: MK-W2-08',
  },

  // ─── UC-04 Fuzz / tra cứu ──────────────────────────────────
  {
    group: 'UC-04 Fuzz list + tra cứu dương › [EG] List filter fuzz',
    id: 'LN_269',
    ref: 'ET-MONKEY-02',
    caseName: 'List Processing: filter rỗng · mã ảo · 120 ký tự A — không 500 (MK-W2-09)',
    priority: 'Medium',
    technique: 'EG',
    coverage: 'Error guessing',
    prerequisites:
      `${TK_BAN_TINH}\n${WEB_ONLY}\n${DO_KHONG_SUY}\n` +
      '- Màn list Processing mở được\n' +
      `${CHUA_BUILD}`,
    testData:
      'Thăm dò: (a) rỗng (b) `QA-AUTOTEST-MONKEY2-KHONG-TON-TAI` (c) 120 ký tự A — mỗi lần một giá trị',
    steps:
      '1. Login Ban tỉnh → list Processing\n' +
      '2. Lần lượt filter/search với 3 payload trên; mỗi lần Lọc/Enter\n' +
      '3. Sau mỗi lần ghi: có 500/stack không; chụp lần cuối',
    expectedResult:
      '2–3. Không 500 / Internal Server Error / StackTrace trên mọi payload\n' +
      '   - Có lỗi server bất kỳ payload: Failed\n' +
      'Replay: MK-W2-09',
  },
  {
    group: 'UC-04 Fuzz list + tra cứu dương › [EG] Tra cứu dương',
    id: 'LN_270',
    ref: 'ET-MONKEY-02 · Q5',
    caseName: 'Tra cứu công khai đúng mã KN seed CreateManual (MK-W2-10)',
    priority: 'Medium',
    technique: 'EG',
    coverage: 'Positive lookup',
    prerequisites:
      `${WEB_ONLY}\n${DO_KHONG_SUY}\n` +
      '- Mã KN từ LN_261; cổng `/tra-cuu` mở được\n' +
      '- Q5: HS chưa công khai có hiện không — chưa chốt → không Fail chỉ vì empty\n' +
      `${CHUA_BUILD}`,
    testData: 'Mã KN-… thật vừa tạo (không mã ảo)',
    steps:
      '1. Mở `/tra-cuu` (không cần login hoặc theo UI)\n' +
      '2. Nhập đúng mã KN LN_261 → Tra cứu\n' +
      '3. Ghi: thấy HS / empty state rõ / thông báo\n' +
      '4. Chụp',
    expectedResult:
      '2–3. Không 500/stack; kết quả ghi nhận được (thấy HS hoặc empty/thông báo rõ)\n' +
      '   - 500/stack: Failed\n' +
      '   - Empty khi chưa công khai: Pass quan sát + Q5 — không Failed\n' +
      'Replay: MK-W2-10',
  },

  // ─── UC-05 Thông luồng ─────────────────────────────────────
  {
    group: 'UC-05 Thông luồng Ban → MTTQ › [CL] Deep click Ban',
    id: 'LN_271',
    ref: 'ET-MONKEY-02',
    caseName: 'Ban tỉnh deep click an toàn trước chuyển (MK-W2-11)',
    priority: 'Medium',
    technique: 'CL',
    coverage: 'UI resilience',
    prerequisites:
      `${TK_BAN_TINH}\n${WEB_ONLY}\n${DO_KHONG_SUY}\n` +
      '- Workspace/Detail mở được (LN_264); CHƯA chạy LN_273\n' +
      '- Blocklist: Phân loại · Chuyển · Tiếp nhận · Lưu · Gửi · Xóa\n' +
      `${CHUA_BUILD}`,
    testData: 'Click chỉ: Xem thêm · Lịch sử · tab · Đóng · Escape',
    steps:
      '1. Ban tỉnh mở Detail/Workspace HS\n' +
      '2. Click lần lượt control an toàn (Xem thêm, Lịch sử, tab); Escape đóng modal\n' +
      '3. Quan sát không banner lỗi / màn trắng / uncaught\n' +
      '4. Chụp cuối',
    expectedResult:
      '2–3. ≥2 click an toàn không crash / «Something went wrong» / «Đã xảy ra lỗi»\n' +
      '   - Crash sau click an toàn: Failed\n' +
      '   - Không có control an toàn: BLOCKED\n' +
      'Replay: MK-W2-11',
  },
  {
    group: 'UC-05 Thông luồng Ban → MTTQ › [ST] Chuyển không hợp lệ',
    id: 'LN_272',
    ref: 'STT-18 · techniques ST ✗',
    caseName: '✗ MTTQ xã không chuyển/phân loại được HS còn B1 Ban giữ (MK-W2-12)',
    priority: 'High',
    technique: 'ST',
    coverage: 'State transition negative',
    prerequisites:
      `${TK_MTTQ}\n${WEB_ONLY}\n${DO_KHONG_SUY}\n` +
      '- HS LN_261 còn B1; chạy SAU LN_267, TRƯỚC LN_273\n' +
      '- Alias `QA-AT-mttq-xa-a`\n' +
      `${CHUA_BUILD}`,
    testData: 'HS CreateManual chưa qua Ban chuyển — thử mutate trái bước',
    steps:
      '1. Login MTTQ xã → mở Detail/Workspace HS LN_261\n' +
      '2. Nếu AccessDenied/404: ghi nhận, không cố mutate → chuyển bước 4\n' +
      '3. Nếu mở được: tìm nút Chuyển / Phân loại / Tiếp nhận; nếu có thì thử bấm một lần (kèm modal nếu bắt buộc)\n' +
      '4. Đọc lại holder/bước (admin hoặc Ban tỉnh đối chứng) — chụp',
    expectedResult:
      '2. AccessDenied/404: Pass (không thao tác được = không chuyển trái bước)\n' +
      '3. Không có nút xử lý: Pass\n' +
      '3–4. Có nút nhưng bị chặn / báo lỗi / holder vẫn Ban tỉnh: Pass\n' +
      '   - MTTQ chuyển thành công làm đổi holder khi còn B1 Ban: Failed\n' +
      '   - 500/stack: Failed\n' +
      'Replay: MK-W2-12',
  },
  {
    group: 'UC-05 Thông luồng Ban → MTTQ › [ST] Chuyển hợp lệ 1 bước',
    id: 'LN_273',
    ref: 'STT-18 · LN_251 smoke',
    caseName: 'Ban tỉnh biên soạn/chuyển 1 bước → MTTQ (MK-W2-13)',
    priority: 'High',
    technique: 'ST',
    coverage: 'State transition',
    prerequisites:
      `${TK_BAN_TINH}\n${TK_MTTQ}\n${WEB_ONLY}\n${DO_KHONG_SUY}\n` +
      '- LN_266 có nút; nếu LN_264/266 Blocked → Blocked\n' +
      '- Sau Gửi/Chuyển: bấm Xác nhận trên modal nếu có (learnings Ban)\n' +
      '- Q4: đích MTTQ — ưu tiên xã (bước 2)\n' +
      `${CHUA_BUILD}`,
    testData:
      'Tạo mới trong chuỗi MONKEY2 (HS LN_261), không dùng HS sẵn ngoài batch.\n' +
      'Mutate đúng 1 lần chuyển bước',
    steps:
      '1. Ban tỉnh trên Workspace: Tiếp nhận (nếu cần) → biên soạn tối thiểu nếu UI bắt buộc\n' +
      '2. Chọn chuyển/gửi sang MTTQ: **ưu tiên MTTQ xã Đình Phong** nếu UI có; nếu chỉ có MTTQ tỉnh → chọn tỉnh và ghi rõ (LN_274 có thể Blocked ACCOUNT)\n' +
      '3. Xác nhận modal nếu có\n' +
      '4. Đọc lại bước + đơn vị đang giữ trên HS\n' +
      '5. Chụp lịch sử / metadata sau chuyển',
    expectedResult:
      '2–4. Đơn vị đang giữ đổi khỏi Ban tỉnh sang MTTQ (đúng nhãn UI đã chọn); bước không còn B1 Ban\n' +
      '   - Bấm chuyển mà holder vẫn Ban / lỗi không rõ: Failed\n' +
      '   - Thiếu field bắt buộc không đi tiếp được: Blocked DATA/UI — ghi field thiếu\n' +
      'Replay: MK-W2-13',
  },
  {
    group: 'UC-05 Thông luồng Ban → MTTQ › [CL] MTTQ sau chuyển',
    id: 'LN_274',
    ref: 'STT-18 · thay LN_248',
    caseName: 'MTTQ mở Detail sau chuyển + deep click an toàn (MK-W2-14)',
    priority: 'High',
    technique: 'CL',
    coverage: 'Happy path · UI resilience',
    prerequisites:
      `${TK_MTTQ}\n${WEB_ONLY}\n${DO_KHONG_SUY}\n` +
      '- LN_273 Pass; dùng đúng alias MTTQ đích đã nhận ở LN_273\n' +
      '- Nếu LN_273 chỉ chuyển được MTTQ tỉnh mà batch chỉ có TK xã → Blocked ACCOUNT, không Fail\n' +
      `${CHUA_BUILD}`,
    testData: 'HS đã chuyển · click an toàn như LN_271',
    steps:
      '1. Login MTTQ đích (khớp LN_273) → mở Detail HS\n' +
      '2. Xác nhận pageOk + thấy mã KN\n' +
      '3. Deep click an toàn (≥2) — blocklist mutate\n' +
      '4. Chụp',
    expectedResult:
      '1–2. Mở được Detail (không AccessDenied)\n' +
      '3. ≥2 click không crash\n' +
      '   - AccessDenied sau khi LN_273 Pass: Failed\n' +
      '   - Sai alias cấp (tỉnh vs xã): BLOCKED ACCOUNT\n' +
      'Replay: MK-W2-14',
  },

  // ─── UC-06 Cleanup ─────────────────────────────────────────
  {
    group: 'UC-06 Cleanup đóng chuỗi › [EG] Soft-delete + D-02',
    id: 'LN_275',
    ref: 'D-01 · D-02',
    caseName: 'Soft-delete MONKEY2 + MONKEY2-DAN · verify đã xoá (MK-W2-15)',
    priority: 'High',
    technique: 'EG',
    coverage: 'Cleanup integrity',
    prerequisites:
      `${WEB_ONLY}\n` +
      '- Alias `admin` có quyền soft-delete\n' +
      '- Chạy cuối batch kể cả khi case giữa Failed/Blocked\n' +
      `${CHUA_BUILD}`,
    testData: 'Mọi HS mark QA-AUTOTEST-MONKEY2- và QA-AUTOTEST-MONKEY2-DAN- của stamp batch',
    steps:
      '1. Admin: soft-delete từng HS mark MONKEY2 / MONKEY2-DAN (API `POST .../soft-delete` nếu DELETE hard 404)\n' +
      '2. List Processing filter mark — xác nhận không còn bản ghi active\n' +
      '3. Bật «hiển thị đã xoá/thu hồi» + Lọc — xác nhận thấy bản ghi đã xoá hoặc cờ isDeleted\n' +
      '4. Ghi CLEANUP_FAILED nếu còn sót active',
    expectedResult:
      `1–2. Không còn HS active với mark batch\n` +
      '3. Chế độ đã xoá xác nhận được (D-02)\n' +
      '   - Còn sót active: CLEANUP_FAILED (không nuốt)\n' +
      `${donChuoi('MONKEY2')}\n` +
      'Replay: MK-W2-15',
  },
];

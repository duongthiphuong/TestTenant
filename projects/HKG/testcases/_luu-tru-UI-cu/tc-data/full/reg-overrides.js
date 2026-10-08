'use strict';
/** Bước + kỳ vọng viết tay — Jordan review #1/#2/#8/#14/#17/#26/#28 */

function deltaPre(sm, delta) {
  return (
    '- Quan hệ: **mở rộng `HKG_' +
    sm +
    '`** — case này chỉ đo phần delta (' +
    delta +
    '), không chạy lại phần smoke đã PASS'
  );
}

module.exports = {
  10: {
    targetStates: ['Bản nháp'],
    objectLabel: 'phiên',
    phi: 'QA-AUTOTEST-REG-copy-*',
    actor: 'admin_A',
    steps:
      '1. Đăng nhập `admin_A` → `/admin/meetings`\n' +
      '2. Chọn phiên nguồn đã có (vd `QA-AUTOTEST-REG-F01-life-20260828`) → **Sao chép**\n' +
      '3. Quan sát form: **Tiêu đề trống**; không mang phiếu biểu quyết (UC Sao chép · D-20)\n' +
      '4. Để trống tiêu đề → **Lưu** — hệ chặn\n' +
      '5. Nhập tiêu đề `QA-AUTOTEST-REG-copy-YYYYMMDD-HHmm` (được phép trùng tiêu đề nguồn) → **Lưu**\n' +
      '6. Tìm bản mới trên list · đọc badge · mở chi tiết\n' +
      '7. Chụp evidence',
    expectedResult:
      '3. Tiêu đề trống — đúng UC «Sao chép tất cả trừ: Tiêu đề và phiếu biểu quyết» (không Failed oan).\n' +
      '4. Không lưu khi thiếu tiêu đề.\n' +
      '5–6. Bản mới trên list, badge **Bản nháp** (D-08) — không mang trạng thái nguồn.\n' +
      '7. Evidence có tiêu đề bản mới.\n' +
      '★ Sau case: xoá bản sao `QA-AUTOTEST-REG-copy-*` — **không** xoá phiên nguồn',
  },

  1: {
    targetStates: ['Bản nháp', 'Chờ duyệt', 'Công bố'],
    objectLabel: 'phiên',
    phi: 'QA-AUTOTEST-REG-F01-life-20260828',
    actor: 'admin_A',
    steps:
      '1. Đăng nhập `admin_A` (người tạo phiên)\n' +
      '2. Tạo phiên nháp tiêu đề `QA-AUTOTEST-REG-F01-life-20260828`, điền đủ field bắt buộc (tham chiếu `HKG_SM_53`)\n' +
      '3. Đọc badge trạng thái trên danh sách phiên\n' +
      '4. Mở phiên → nhấn **Gửi duyệt**\n' +
      '5. Đọc lại badge trạng thái trên danh sách\n' +
      '6. Đăng nhập `quan_ly` (có quyền QL lịch đơn vị) → mở lịch đơn vị → nhấn **Duyệt**\n' +
      '7. Đọc badge trạng thái trên danh sách và trong chi tiết phiên\n' +
      '8. Chụp evidence',
    expectedResult:
      '3. Badge = **Bản nháp** (D-08).\n' +
      '5. Badge = **Chờ duyệt** (D-08); phiên xuất hiện trong hàng chờ duyệt lịch đơn vị.\n' +
      '7. Badge = **Công bố** (D-08) — giống nhau trên **cả** danh sách và chi tiết. Lệch giữa hai màn = Failed.\n' +
      '- Thiếu alias `quan_ly` có quyền QL lịch đơn vị (Q-HKG-01/Q-HKG-17) → **Blocked** từ bước 6, giữ kết quả bước 3–5.\n' +
      '★ Sau case: xoá phiên `QA-AUTOTEST-REG-F01-life-20260828` (tick «hiển thị đã xoá» + Lọc) — D-01/D-02',
  },

  70: {
    extraPre: deltaPre('SM_40', 'xác nhận tham dự rồi mở lại màn chờ từ tab/thiết bị khác — trạng thái đồng bộ'),
    steps:
      '1. Đăng nhập `thanh_vien` trên Web — xác nhận tham dự phiên `QA-AUTOTEST-REG-F03` (theo `HKG_SM_40` bước 1–2)\n' +
      '2. Ghi badge/trạng thái tham dự trên màn chờ\n' +
      '3. Mở **tab mới** (hoặc trình duyệt/thiết bị khác cùng alias) → vào lại màn chờ cùng phiên\n' +
      '4. Đọc lại trạng thái tham dự\n' +
      '5. Chụp evidence cả hai phiên làm việc',
    expectedResult:
      '2. Trạng thái = đã xác nhận (theo UI).\n' +
      '4. Trạng thái **giống** bước 2 — không quay về «chưa xác nhận». Lệch = Failed.\n' +
      '5. Evidence có URL/tab và trạng thái đọc được.',
  },

  71: {
    extraPre: deltaPre('SM_41', 'báo vắng rồi reload trang — trạng thái giữ'),
    steps:
      '1. Đăng nhập user được mời — báo vắng trên màn chờ phiên `QA-AUTOTEST-REG-F03` (tham chiếu `HKG_SM_41`)\n' +
      '2. Ghi trạng thái sau báo vắng\n' +
      '3. F5 reload trang màn chờ\n' +
      '4. Đọc lại trạng thái\n' +
      '5. Chụp evidence',
    expectedResult:
      '2. Trạng thái = báo vắng/vắng mặt (theo UI).\n' +
      '4. Trạng thái **giữ nguyên** sau reload — không đổi về chưa xác nhận.\n' +
      '5. Evidence có trạng thái trước và sau reload.',
  },

  79: {
    observe: true,
    qCode: 'Q-HKG-29',
    steps:
      '1. Đăng nhập user được mời phiên `QA-AUTOTEST-REG-F03`\n' +
      '2. Mở màn chờ → nhấn **Xác nhận tham gia**\n' +
      '3. Ghi trạng thái trên màn chờ và danh sách TP (nếu có)\n' +
      '4. Thử nhấn **Báo vắng** (hoặc đổi sang vắng)\n' +
      '5. Ghi nhận nhánh UI + chụp evidence',
    expectedResult:
      '3. Ghi nhận nhánh thực tế: (a) nút «Báo vắng» bị ẩn/disable sau khi đã xác nhận · (b) bấm được và trạng thái đổi sang Vắng · (c) bấm được nhưng báo lỗi.\n' +
      '4. Bất biến chấm ngay, bất kể nhánh nào:\n' +
      '   - Trạng thái tham dự cuối cùng chỉ có **một** giá trị, giống nhau trên màn chờ và danh sách TP\n' +
      '   - Không 5xx, không trang trắng\n' +
      '5. **Q-HKG-29 chưa chốt chính sách** → nhánh (b) ghi **Blocked** + mã `Q-HKG-29` + ảnh, **không** chấm Failed (K-01). Ghi rõ nhánh gặp được.',
  },

  83: {
    extraPre: deltaPre('SM_59', 'sau tạo ủy quyền — kiểm 3 thành phần trên danh sách TP hiển thị đúng vai'),
    steps:
      '1. Đăng nhập người dự `thanh_vien_A` trên màn chờ phiên `QA-AUTOTEST-REG-F03`\n' +
      '2. Mở menu **Ủy quyền** → chọn người nhận `thanh_vien_B` (đã được mời)\n' +
      '3. Gửi yêu cầu ủy quyền\n' +
      '4. Mở tab/danh sách thành phần (nếu UI có trên màn chờ)\n' +
      '5. Chụp evidence: người gửi · người nhận · trạng thái chờ đồng ý',
    expectedResult:
      '3. Yêu cầu gửi thành công; trạng thái «chờ đồng ý» (hoặc tương đương UI).\n' +
      '4. Danh sách TP hiển thị đủ **người gửi · người nhận · trạng thái ủy quyền** — thiếu một trong ba = Failed.\n' +
      '5. Evidence có tên alias (không ghi email thật).',
  },

  87: {
    extraPre: deltaPre('SM_42', 'nêu rõ cả chiều A (đã ủy quyền) và B (chưa đồng ý)'),
    actor: 'thanh_vien_B',
    steps:
      '1. Chuẩn bị: A đã ủy quyền cho B; B **chưa** đồng ý; có phiếu Đang biểu quyết\n' +
      '2. Đăng nhập **B** → thử biểu quyết\n' +
      '3. Đăng nhập **A** (đã ủy quyền, B chưa đồng ý) → thử biểu quyết\n' +
      '4. Chụp evidence cả hai lượt',
    expectedResult:
      '2. B **không** biểu quyết thành công / không có quyền như người dự.\n' +
      '3. A **không** biểu quyết được sau khi đã ủy quyền mà B chưa đồng ý.\n' +
      '4. Evidence ghi rõ alias từng lượt.',
  },

  93: {
    invalid: false,
    observe: true,
    extraPre: deltaPre('SM_07', 'không dùng deep link/ID trừ khi PO cấp'),
    steps:
      '1. Đăng nhập user **không** thuộc thành phần phiên đối chứng\n' +
      '2. Mở Trang chủ / Lịch / danh sách phiên\n' +
      '3. Tìm theo tiêu đề hoặc khung giờ phiên đối chứng\n' +
      '4. Thử mở màn chờ (chỉ qua lịch/danh sách — không deep link)\n' +
      '5. Chụp evidence',
    expectedResult:
      '3. Phiên đối chứng **không xuất hiện** trong lịch/danh sách.\n' +
      '4. **Không** vào được màn chờ qua UI thông thường. Nếu vẫn vào được bằng URL → **Failed** (IDOR).\n' +
      '5. Evidence ghi tiêu đề phiên đối chứng và màn thấy được.',
  },

  101: {
    extraPre:
      deltaPre('SM_89', 'SM_89 đã đo đồng ý một nguồn hủy nguồn còn lại') +
      '\n- Cần alias Q-HKG-01: 3 user (`A`, `B`, `C`) cùng được mời một phiên — thiếu → **Blocked**\n' +
      '- Bước 0: dựng 2 ủy quyền A→C và B→C trên phiên `QA-AUTOTEST-REG-F04-combo7` (theo SM_89 bước 1–2)',
    steps:
      '0. (Tiên quyết) A ủy quyền C và B ủy quyền C — chưa đồng ý\n' +
      '1. Đăng nhập **C** → đồng ý ủy quyền từ **A**\n' +
      '2. Kiểm lịch cá nhân của **A** và **B** — ghi có/không còn phiên/ủy quyền\n' +
      '3. Kiểm thông báo gửi tới **B** (nếu UI có)\n' +
      '4. Chụp evidence lịch + thông báo',
    expectedResult:
      '1. C đồng ý nguồn A thành công.\n' +
      '2. Ủy quyền từ **B→C** bị hủy hoặc không còn hiệu lực (theo UI); lịch **B** không còn phiên thay thế.\n' +
      '3. Nếu có thông báo cho B — ghi đúng text UI.\n' +
      '4. Evidence đủ 3 vai.',
  },

  142: {
    actor: 'thanh_vien',
    extraPre:
      '- Bước 0: mở `README.md` §2 — xác minh alias `thanh_vien` không thuộc nhóm quản trị phiên; thiếu → **Blocked** (Q-HKG-01)',
    steps:
      '0. Đối chiếu README §2 — `thanh_vien` không có quyền quản trị phiên\n' +
      '1. Đăng nhập `thanh_vien` (KHÔNG có quyền quản trị phiên)\n' +
      '2. Mở `/admin/meetings` — nếu AccessDenied toàn trang → **Blocked** Environment (Q-HKG-18), không Failed\n' +
      '3. Tìm nút **Quản trị** trên dòng phiên `QA-AUTOTEST-REG-F06`\n' +
      '4. Nếu thấy nút — bấm và thử sửa một thành phần\n' +
      '5. Chụp evidence',
    expectedResult:
      '3. Nút **Quản trị** **không** hiện HOẶC bấm vào bị chặn/AccessDenied.\n' +
      '4. Nếu bấm được và sửa TP thành công = **Failed** (lỗ hổng phân quyền).\n' +
      '5. Evidence ghi alias và màn thấy được.',
  },

  184: {
    steps:
      '1. Chuẩn bị phiếu đã kết thúc/công bố — ghi nhật ký: tổng TP được gán · số Đồng ý · Không đồng ý · chưa BQ\n' +
      '2. Mở **Xem kết quả** phiếu\n' +
      '3. Đọc 4 số trên UI: tổng phiếu · Đồng ý · Không đồng ý (và phương án khác nếu có) · chưa biểu quyết\n' +
      '4. Đọc % từng phương án\n' +
      '5. Chụp evidence số liệu',
    expectedResult:
      '3. Màn kết quả hiển thị đủ 4 số: tổng số phiếu gửi · số Đồng ý · số Không đồng ý (và phương án khác nếu phiếu có) · số chưa biểu quyết.\n' +
      '4. Bốn số khớp **bộ đếm lượt chạy** ở tiên quyết (lệch 1 = Failed). Tổng Đồng ý + Không + khác + chưa BQ = tổng TP được gán phiếu.\n' +
      '5. Tỉ lệ % khớp phép chia của 4 số trên (làm tròn theo UI). **Không** tự đặt ngưỡng đạt/không đạt (K-01).\n' +
      '- Thiếu control thống kê → **Blocked** + ảnh, ghi control tìm thấy.',
  },

  186: {
    objectLabel: 'phiếu',
    phi: 'QA-AUTOTEST-REG-phieu-empty',
    actor: 'admin_A',
    steps:
      '1. Đăng nhập `admin_A`\n' +
      '2. Mở **Quản lý phiếu biểu quyết** → tạo/chọn phiếu `QA-AUTOTEST-REG-phieu-empty` **không** có câu hỏi\n' +
      '3. Nhấn **Khởi chạy**\n' +
      '4. Quan sát thông báo / trạng thái phiếu\n' +
      '5. Chụp evidence',
    expectedResult:
      '3. Ghi nhận nhánh: (a) control ẩn/disable · (b) bấm được nhưng chặn kèm thông báo · (c) khởi chạy được (= lỗ hổng).\n' +
      '4. Bất biến: phiếu **không** ở trạng thái Đang biểu quyết nếu nhánh (a)/(b); không 5xx.\n' +
      '5. Nhánh (c) = **Failed**. Nhánh (a)/(b) ghi text thông báo thật.',
  },

  187: {
    plat: 'Both',
    objectLabel: 'phiếu',
    steps:
      '1. Chuẩn bị phiếu Đang biểu quyết có ≥1 câu bắt buộc\n' +
      '2. **Web:** mở form vote → bỏ trống câu bắt buộc → Gửi\n' +
      '3. **Mobile:** mở wizard từng bước → bỏ trống câu bắt buộc ở ít nhất một bước → thử Gửi/Hoàn tất\n' +
      '4. Chụp evidence từng nền tảng',
    expectedResult:
      '2–3. **Không** ghi nhận vote hợp lệ; có validation trên đúng câu hoặc nút Gửi bị chặn.\n' +
      '4. Mobile phải test **từng bước wizard** — bỏ qua bước = Failed test.\n' +
      '5. Nếu lưu vote thành công khi bỏ trống = **Failed**.',
  },

  188: {
    invalid: false,
    blocked: 'd04',
    plat: 'Both',
    steps:
      '1. Chuẩn bị phiếu gắn phiên trạng thái cho phép khởi chạy\n' +
      '2. Vào phiên đang diễn ra → mở Phiếu biểu quyết\n' +
      '3. Thử **Khởi chạy** phiếu gắn phiên\n' +
      '4. Ghi có/không có chức năng + kết quả\n' +
      '5. Chụp evidence',
    expectedResult:
      'Nếu chưa tích hợp Meeting (D-04): ghi **Blocked** — chưa có chức năng; kèm ảnh. **Không** ghi Failed.\n' +
      'Nếu đã tích hợp: trạng thái chuyển **Đang biểu quyết**; thành phần được gán có thể vote.',
  },

  281: {
    invalid: false,
    tag: 'EG',
    observe: true,
    phi: 'QA-AUTOTEST-xss-phien',
    steps:
      '1. Đăng nhập `admin_A`\n' +
      '2. Tạo phiên nháp, đặt Tên phiên = `QA-AUTOTEST-<script>alert(1)</script>`\n' +
      '3. Nhấn Lưu\n' +
      '4. Mở danh sách phiên, rồi mở chi tiết phiên vừa lưu\n' +
      '5. Mở DevTools › Console, nhấn F5 tải lại trang chi tiết\n' +
      '6. Chụp evidence',
    expectedResult:
      '3. Ghi nhận nhánh: lưu được HOẶC chặn kèm validation — **không Failed** vì nhánh nào (K-01).\n' +
      '4. Nếu đã lưu: chuỗi `<script>alert(1)</script>` hiển thị **nguyên văn dạng text** trên list + chi tiết.\n' +
      '5. **KHÔNG** hộp alert; Console **không** lỗi do script thực thi. Có alert/render thẻ = **Failed** (stored XSS).\n' +
      '★ Sau case: xoá phiên QA-AUTOTEST (tick «hiển thị đã xoá» + Lọc) — D-01/D-02',
  },

  282: {
    invalid: false,
    tag: 'EG',
    observe: true,
    steps:
      '1. Chuẩn bị phiên có luồng từ chối duyệt TL\n' +
      '2. Nhập Lý do từ chối = `<img src=x onerror=alert(1)>`\n' +
      '3. Lưu từ chối\n' +
      '4. Mở lại màn hiển thị lý do\n' +
      '5. DevTools Console — F5 reload\n' +
      '6. Chụp evidence',
    expectedResult:
      '3–4. Chuỗi hiển thị **nguyên văn text**, không render thành ảnh/script.\n' +
      '5. Không alert; không lỗi execute. Có alert = **Failed**.\n' +
      '★ Dọn dữ liệu test nếu đã tạo — D-01',
  },

  283: {
    name: 'Ghi chú cá nhân chứa emoji unicode — lưu và đọc lại không mất ký tự',
    steps:
      '1. Vào phiên đang họp → mở **Ghi chú cá nhân**\n' +
      '2. Nhập `QA-AUTOTEST ghi chú 😀🇻🇳 ắ ệ ỡ`\n' +
      '3. Lưu\n' +
      '4. F5 reload → mở lại ghi chú\n' +
      '5. Chụp evidence',
    expectedResult:
      '3. Lưu thành công.\n' +
      '4. Chuỗi **giống hệt từng ký tự** bước 2 — không thành `?`, không `\\ud83d`, không mất cờ. Lệch một ký tự = Failed.\n' +
      '★ Xoá ghi chú QA-AUTOTEST sau case — D-01',
  },

  285: {
    invalid: false,
    observe: true,
    qCode: 'Q-HKG-26',
    steps:
      '1. Chuẩn bị file `.exe` đổi đuôi thành `.pdf` (shared fixture hoặc sinh lúc chạy)\n' +
      '2. Upload vào thư viện hoặc TL phiên (theo ngữ cảnh case)\n' +
      '3. Ghi nhận nhánh UI\n' +
      '4. Nếu nhận file — tải xuống lại và kiểm\n' +
      '5. Chụp evidence',
    expectedResult:
      '3. Ghi nhận nhánh: (a) chặn theo đuôi · (b) chặn theo magic bytes · (c) nhận file.\n' +
      '4. Nhánh (c): file tải về **không** được là tệp thực thi chạy được; không 5xx.\n' +
      '5. Spec chưa khai danh sách định dạng (Q-HKG-26) → nhánh (c) ghi **Blocked** + mã Q, không tự Failed (K-01).\n' +
      '★ Xoá tệp QA-AUTOTEST (tick «hiển thị đã xoá» + Lọc) — D-01/D-02',
  },

  264: {
    readOnly: true,
    cleanup: false,
    extraPre: deltaPre('SM_104', 'tải file APK và đối chiếu phiên bản hiển thị'),
    steps:
      '1. Đăng nhập `admin_A`\n' +
      '2. Mở **Cập nhật APK**\n' +
      '3. Nếu có link/nút tải — tải file APK\n' +
      '4. Đọc phiên bản/build hiển thị trên UI\n' +
      '5. Đối chiếu tên file/phiên bản tải về với UI\n' +
      '6. Chụp evidence',
    expectedResult:
      '2. Màn mở được; không 404/5xx.\n' +
      '5. Phiên bản hiển thị **khớp** metadata file tải về (hoặc ghi rõ lệch nếu Failed).\n' +
      '6. Không ghi credential vào evidence.',
  },

  270: {
    readOnly: true,
    cleanup: false,
    extraPre: deltaPre('SM_80', 'sau đăng xuất thử Back trình duyệt vào trang nhạy cảm'),
    steps:
      '1. Đăng nhập → mở trang nhạy cảm (phiên/lịch)\n' +
      '2. **Đăng xuất**\n' +
      '3. Nhấn **Back** trình duyệt\n' +
      '4. Thử mở lại URL phiên/lịch\n' +
      '5. Chụp evidence',
    expectedResult:
      '3–4. **Không** xem được dữ liệu phiên sau đăng xuất — redirect login hoặc AccessDenied.\n' +
      '5. Back-cache lộ dữ liệu = **Failed**.',
  },

  271: {
    readOnly: true,
    cleanup: false,
    extraPre: deltaPre('SM_86', '404 và nút về trang chủ'),
    steps:
      '1. Mở URL không tồn tại trên hệ (vd path `/qa-autotest-404-probe`)\n' +
      '2. Quan sát trang 404\n' +
      '3. Nhấn **Đi đến trang chủ** (hoặc tương đương)\n' +
      '4. Chụp evidence',
    expectedResult:
      '2. Hiển thị trang 404 rõ ràng; không 5xx trắng.\n' +
      '3. Chuyển về trang chủ/dashboard thành công.',
  },

  /** #12 — APK đã có MuMu 2026-09-04; không Blocked «chưa có APK» */
  48: {
    extraPre:
      '- APK Android đã có (MuMu 2026-09-04 · `results/apk-mumu-2026-09-04/`) — **không** Blocked vì «chưa có APK»\n' +
      '- Thiếu emulator/thiết bị → **Blocked** Environment\n' +
      '- Delta smoke tài liệu mobile (`HKG_SM_21` nếu có)',
  },
  76: {
    name: 'Mobile màn chờ — thao tác trên APK (đã có build; D-07 không còn «thiếu APK»)',
    extraPre:
      '- APK đã cài — màn chờ / chi tiết phiên trên mobile **được test** (quan sát MuMu 2026-09-04: xác nhận tham dự, ủy quyền, báo vắng)\n' +
      '- Không Fail chỉ vì D-07 từng ghi ngoài phạm vi checklist presence; case này đo thao tác màn chờ trên APK thật\n' +
      '- Thiếu máy → Blocked Environment',
  },
  128: {
    extraPre:
      '- APK đã có (2026-09-04) — không Blocked «chưa có APK»\n' +
      '- Cần phiên **Đang diễn ra** để wizard phát biểu; L-02 chặn bắt đầu phiên → Blocked theo L-02, không Failed wizard',
  },
  180: {
    extraPre:
      '- APK đã có (2026-09-04) — không Blocked «chưa có APK»\n' +
      '- Phiếu nhiều câu trên mobile wizard; thiếu phiếu fixture → Blocked Data',
  },
};

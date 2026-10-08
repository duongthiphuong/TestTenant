'use strict';
/**
 * Gap ưu tiên QA 2026-09-07 — #2 kết luận · #3 sơ đồ · #4 ST ngược · #9 trùng · #12 APK
 * Hậu tố / ID tiếp sau 290 — không đánh số lại REG_001…290 (K-06).
 */
const { buildAll } = require('./_reg-builder');

const F01 = 'MOD-F01';
const F01T = 'Cấu hình phiên họp';
const F02 = 'MOD-F02';
const F02T = 'Vòng đời tài liệu phiên họp';
const F05 = 'MOD-F05';
const F05T = 'Tham gia phiên — điều hành & phát biểu';
const F07 = 'MOD-F07';
const F07T = 'Phiếu biểu quyết — admin & vòng đời';
const F09 = 'MOD-F09';
const F09T = 'Sơ đồ chỗ ngồi';
const F03 = 'MOD-F03';
const F03T = 'Màn hình chờ';

const PRIORITY_META = [
  // ── #2 Ghi kết luận cơ bản (không phải D-17 CV/VB) ──
  {
    id: '291_1',
    mod: F05,
    modTitle: F05T,
    tag: 'EP',
    branch: 'Kết luận phiên (cơ bản)',
    groupTag: 'EP',
    name: 'Chủ trì / thư ký ghi kết luận dạng văn bản trên phiên Đang diễn ra',
    pri: 'High',
    plat: 'Web',
    meeting: true,
    actor: 'chu_tri',
    phi: 'QA-AUTOTEST-REG-F05-ketluan',
    needsRole: 'chu_tri hoặc thu_ky',
    steps:
      '1. Chuẩn bị phiên `QA-AUTOTEST-REG-F05-ketluan` ở trạng thái **Đang diễn ra** (badge D-08)\n' +
      '2. Đăng nhập `chu_tri` (hoặc `thu_ky`) → vào phiên\n' +
      '3. Mở khu vực / tab **Kết luận** (không phải tạo công văn/văn bản đến-đi — D-17)\n' +
      '4. Nhập nội dung kết luận = `QA-AUTOTEST kết luận phiên 20260907` → **Lưu**\n' +
      '5. Reload trang phiên → mở lại Kết luận\n' +
      '6. Đăng nhập `thanh_vien` (được mời) → vào phiên → mở Kết luận (chỉ xem nếu UI cho)\n' +
      '7. Chụp evidence',
    expectedResult:
      '3. Có control ghi kết luận text trên build — **không** bắt buộc màn tạo CV/VB.\n' +
      '   Không thấy control kết luận text → **Blocked** + ảnh (chưa build / khác label), không Failed.\n' +
      '4. Lưu thành công; toast/text thật ghi vào evidence.\n' +
      '5. Nội dung `QA-AUTOTEST kết luận phiên 20260907` còn đúng sau reload.\n' +
      '6. `thanh_vien` thấy được nội dung đã lưu **hoặc** UI chỉ cho chủ trì/thư ký xem — ghi đúng nhánh; lộ sửa cho thành viên thường = Failed.\n' +
      '★ Sau case: xoá/gỡ nội dung kết luận QA-AUTOTEST hoặc xoá phiên nếu được — D-01/D-02',
  },
  {
    id: '291_2',
    mod: F05,
    modTitle: F05T,
    tag: 'EG',
    branch: 'Kết luận phiên (cơ bản)',
    groupTag: 'EG',
    name: '✗ Thành viên thường không sửa được kết luận phiên',
    pri: 'High',
    plat: 'Web',
    meeting: true,
    invalid: true,
    actor: 'thanh_vien',
    phi: 'QA-AUTOTEST-REG-F05-ketluan',
    depends: { id: 'HKG_REG_291_1', note: 'đã có kết luận text trên phiên' },
    steps:
      '1. Phiên `QA-AUTOTEST-REG-F05-ketluan` đang diễn ra, đã có kết luận từ `HKG_REG_291_1`\n' +
      '2. Đăng nhập `thanh_vien` → vào phiên → mở Kết luận\n' +
      '3. Thử sửa / xoá / ghi đè nội dung kết luận\n' +
      '4. Chụp evidence',
    expectedResult:
      '3. Không có nút sửa/xoá **hoặc** thao tác bị chặn + thông báo.\n' +
      '   Sửa được như chủ trì = **Failed**.\n' +
      '4. Evidence có alias `thanh_vien` + UI kết luận.',
  },

  // ── #3 Chuỗi sơ đồ phòng → chỗ ngồi (probe 2026-09-03) ──
  {
    id: '220_1',
    mod: F09,
    modTitle: F09T,
    tag: 'ST',
    branch: 'Cấu hình sơ đồ trên phiên',
    groupTag: 'ST/EP',
    name: 'Chọn sơ đồ phòng họp → Xác nhận — sơ đồ được gắn và persist sau reload',
    pri: 'High',
    plat: 'Web',
    actor: 'admin_A',
    phi: 'QA-AUTOTEST-REG-F09-sodo',
    extraPre:
      '- Fixture: phòng họp đã có **ít nhất 1 sơ đồ** upload sẵn (probe 2026-09-03: chưa chọn sơ đồ thì «Chọn tất cả» disabled — đúng tiên quyết)\n' +
      '- Phiên `QA-AUTOTEST-REG-F09-sodo` trạng thái cho phép cấu hình chỗ ngồi (Nháp hoặc Công bố — ghi trạng thái thật)\n' +
      '- Tham chiếu probe: `results/recheck-sodo-import-*` · `probe-sodo-confirm-*`',
    steps:
      '1. Đăng nhập `admin_A` → mở phiên `QA-AUTOTEST-REG-F09-sodo` → **Sắp xếp chỗ ngồi** / sơ đồ nhóm\n' +
      '2. Đọc trạng thái: nếu hiện «Chưa có sơ đồ nào được chọn» → ghi nhận; kiểm nút **Chọn tất cả** (expect disabled)\n' +
      '3. Nhấn **Chọn sơ đồ phòng họp** → tick một sơ đồ có preview/tên rõ → **Xác nhận**\n' +
      '4. Đọc lại màn chỗ ngồi (không còn «Chưa có sơ đồ…» nếu gắn thành công)\n' +
      '5. F5 reload → mở lại Sắp xếp chỗ ngồi\n' +
      '6. Chụp evidence trước/sau Xác nhận + sau reload',
    expectedResult:
      '2. Chưa chọn sơ đồ → «Chọn tất cả» / «Bỏ chọn tất cả» **disabled** (không Failed — tiên quyết dữ liệu).\n' +
      '3–4. Sau Xác nhận: sơ đồ **được gắn** (tên/preview hiện; hết câu «Chưa có sơ đồ nào được chọn»).\n' +
      '   Vẫn «Chưa có sơ đồ…» sau Xác nhận = **Failed** (tái hiện probe 2026-09-03).\n' +
      '5. Sau reload vẫn còn sơ đồ đã chọn — mất = Failed.\n' +
      '6. Evidence đủ 3 mốc.\n' +
      '★ Không xoá sơ đồ phòng dùng chung trừ khi tạo QA-AUTOTEST riêng trong case',
  },
  {
    id: '220_2',
    mod: F09,
    modTitle: F09T,
    tag: 'EP',
    branch: 'Cấu hình sơ đồ trên phiên',
    name: 'Sau khi gắn sơ đồ — Chọn tất cả enable và gán ghế cho thành phần',
    pri: 'High',
    plat: 'Web',
    actor: 'admin_A',
    phi: 'QA-AUTOTEST-REG-F09-sodo',
    depends: { id: 'HKG_REG_220_1', note: 'phiên đã gắn sơ đồ persist' },
    steps:
      '1. Mở phiên đã PASS `HKG_REG_220_1` (có sơ đồ gắn)\n' +
      '2. Kiểm **Chọn tất cả** / **Bỏ chọn tất cả** — không còn disabled vì thiếu sơ đồ\n' +
      '3. Gán ít nhất 1 ghế cho 1 thành phần (kéo/thả hoặc chọn theo UI)\n' +
      '4. **Lưu** (nếu có) → mở màn chờ / chi tiết chỗ ngồi với `thanh_vien`\n' +
      '5. Chụp evidence',
    expectedResult:
      '2. Nút chọn hàng loạt **enable** (hoặc không cần nếu UI không có — ghi Not test phần nút).\n' +
      '3–4. Ghế gắn đúng người; thành viên thấy vị trí của mình trên màn chờ/phiên nếu UI có.\n' +
      '5. Evidence.\n' +
      '★ Gỡ gán ghế QA-AUTOTEST sau case nếu UI cho',
  },

  // ── #4 ST chiều ngược / lòng vòng ──
  {
    id: '009_1',
    mod: F01,
    modTitle: F01T,
    tag: 'ST',
    branch: 'Vòng đời phiên',
    name: 'Công bố → sửa cấu hình → phải Chờ duyệt → duyệt lại → Công bố',
    pri: 'High',
    plat: 'Web',
    actor: 'admin_A',
    phi: 'QA-AUTOTEST-REG-F01-repub',
    targetStates: ['Công bố', 'Chờ duyệt', 'Công bố'],
    extraPre:
      '- Delta `HKG_REG_009` / `HKG_SM_87`: đo **chuỗi đầy đủ** quay lại Công bố sau sửa, không chỉ «phải duyệt lại»\n' +
      '- Cần `quan_ly` có quyền QL lịch đơn vị (Q-HKG-17)',
    steps:
      '1. Chuẩn bị phiên `QA-AUTOTEST-REG-F01-repub` badge **Công bố**\n' +
      '2. Đăng nhập người được phép sửa → đổi một field cấu hình (vd giờ kết thúc +5 phút hoặc mô tả `QA-AUTOTEST-sua-sau-congbo`) → **Lưu**\n' +
      '3. Đọc badge trên list + chi tiết\n' +
      '4. Đăng nhập `quan_ly` → **Duyệt** lại phiên\n' +
      '5. Đọc badge list + chi tiết\n' +
      '6. Chụp evidence từng mốc',
    expectedResult:
      '3. Sau sửa: badge = **Chờ duyệt** (hoặc trạng thái «cần duyệt lại» đúng UI) trên **cả** list và chi tiết — lệch = Failed.\n' +
      '   Vẫn **Công bố** sau sửa material = Failed (trừ field spec nói không cần duyệt — ghi Blocked + Q-HKG-23 nếu chỉ đổi giờ và chưa chốt).\n' +
      '5. Sau duyệt: badge = **Công bố** (D-08) lại.\n' +
      '6. Evidence 3 mốc.\n' +
      '★ Xoá phiên QA-AUTOTEST nếu được — D-01',
  },
  {
    id: '171_1',
    mod: F07,
    modTitle: F07T,
    tag: 'ST',
    branch: 'Phiếu — tạo → chạy → kết thúc',
    name: 'Phiếu Đang biểu quyết → dừng/kết thúc → khởi chạy lại (lòng vòng)',
    pri: 'High',
    plat: 'Web',
    actor: 'admin_A',
    phi: 'QA-AUTOTEST-REG-F07-phieu-loop',
    objectLabel: 'phiếu',
    steps:
      '1. Tạo phiếu `QA-AUTOTEST-REG-F07-phieu-loop` từ mẫu → **Khởi chạy** → trạng thái **Đang biểu quyết** (D-10)\n' +
      '2. **Kết thúc** / dừng phiếu (không công bố nếu UI tách bước)\n' +
      '3. Đọc trạng thái phiếu\n' +
      '4. Thử **Khởi chạy** lại cùng phiếu (hoặc tạo lần chạy mới nếu UI bắt buộc — ghi nhánh)\n' +
      '5. Đọc trạng thái sau bước 4\n' +
      '6. Chụp evidence',
    expectedResult:
      '3. Trạng thái = **Kết thúc** / **Đã kết thúc** (D-10) — ghi đúng chữ UI.\n' +
      '4–5. Chạy lại được → trạng thái **Đang biểu quyết** lại; **hoặc** UI chặn có thông báo rõ (ghi nhánh).\n' +
      '   Lỗi 5xx / phiếu kẹt trạng thái lẫn = Failed.\n' +
      '6. Evidence.\n' +
      '★ Xoá phiếu QA-AUTOTEST — D-01',
  },
  {
    id: '086_1',
    mod: F03,
    modTitle: F03T,
    tag: 'ST',
    branch: 'Ủy quyền từ màn chờ',
    groupTag: 'ST/EP',
    name: 'Ủy quyền gửi → hủy → gửi lại cho người khác',
    pri: 'High',
    plat: 'Web',
    actor: 'thanh_vien',
    phi: 'QA-AUTOTEST-REG-F03-uy-loop',
    needsRole: 'thanh_vien A + người nhận B + người nhận C (cùng được mời hoặc C chưa mời theo UI)',
    extraPre: '- Delta `HKG_SM_90` / `HKG_REG_086`: thêm nhánh **gửi lại cho người khác** sau khi đã hủy',
    steps:
      '1. `thanh_vien` A trên phiên Công bố `QA-AUTOTEST-REG-F03-uy-loop` → ủy quyền cho B → gửi\n' +
      '2. A **Hủy** ủy quyền đang chờ / đã gửi (trước khi B đồng ý nếu UI cho)\n' +
      '3. Xác nhận B không còn yêu cầu / mất phiên ủy quyền trên lịch B\n' +
      '4. A ủy quyền lại cho **C** (khác B) → gửi\n' +
      '5. Kiểm lịch/thông báo của C có yêu cầu mới\n' +
      '6. Chụp evidence A/B/C',
    expectedResult:
      '2–3. Hủy thành công; B không còn ủy quyền pending.\n' +
      '4–5. C nhận yêu cầu mới; không còn sót yêu cầu tới B.\n' +
      '   Không gửi lại được sau hủy mà không lý do = Failed.\n' +
      '6. Evidence.\n' +
      '★ Hủy hết ủy quyền QA-AUTOTEST — D-01',
  },

  // ── #9 Trùng dữ liệu trung tâm ──
  {
    id: '293_1',
    mod: F01,
    modTitle: F01T,
    tag: 'EG',
    branch: 'Lên lịch / thời gian',
    groupTag: 'EG',
    name: '✗ Tạo phiên mới với tiêu đề trùng phiên đang có trên hệ',
    pri: 'Medium',
    plat: 'Web',
    invalid: true,
    actor: 'admin_A',
    phi: 'QA-AUTOTEST-REG-F01-trung-tieu-de',
    observe: true,
    extraPre:
      '- Đã có phiên nguồn tiêu đề cố định `QA-AUTOTEST-REG-F01-trung-tieu-de` (tạo trước hoặc dùng fixture batch)\n' +
      '- Sao chép (`HKG_REG_010` / D-20) **cho phép** trùng tiêu đề nguồn — case này đo **Tạo mới**, không phải Sao chép',
    steps:
      '1. Đăng nhập `admin_A` → **Thêm phiên họp** (không phải Sao chép)\n' +
      '2. Nhập tiêu đề **trùng nguyên văn** phiên đã có: `QA-AUTOTEST-REG-F01-trung-tieu-de`\n' +
      '3. Điền đủ field bắt buộc khác → **Lưu** / **Gửi duyệt**\n' +
      '4. Quan sát: chặn hay cho lưu\n' +
      '5. Chụp evidence + ghi nhánh',
    expectedResult:
      '4. Ghi nhận nhánh thật trên build:\n' +
      '   (a) Chặn + thông báo trùng → Pass nhánh chặn.\n' +
      '   (b) Cho lưu hai phiên cùng tiêu đề → **không Failed oan** nếu spec chưa cấm — ghi quan sát + đề xuất hỏi BA (không tự bịa luật).\n' +
      '   (c) Lỗi 5xx / dữ liệu hỏng = Failed.\n' +
      '5. Evidence.\n' +
      '★ Xoá bản tạo thêm nếu có — giữ tối đa một fixture nguồn có chủ đích',
  },
  {
    id: '063_1',
    mod: F02,
    modTitle: F02T,
    tag: 'EG',
    branch: 'Biên & lỗi upload',
    name: '✗ Tiêu đề / tên hiển thị tài liệu trùng trong cùng chủ đề trên một phiên',
    pri: 'Medium',
    plat: 'Web',
    invalid: true,
    actor: 'chu_tri',
    phi: 'QA-AUTOTEST-REG-F02-tl-trung',
    meeting: true,
    observe: true,
    extraPre:
      '- Delta `HKG_REG_063` (tên **file** trùng): case này đo trùng **tiêu đề hiển thị / metadata** cùng chủ đề duyệt',
    steps:
      '1. Phiên `QA-AUTOTEST-REG-F02-tl-trung` — thêm tài liệu 1 với tiêu đề hiển thị `QA-AUTOTEST-TL-TRUNG` + chủ đề X\n' +
      '2. Thêm tài liệu 2 cùng tiêu đề `QA-AUTOTEST-TL-TRUNG` + **cùng chủ đề X** (file khác hash nếu cần)\n' +
      '3. Lưu / gửi duyệt\n' +
      '4. Ghi nhận UI\n' +
      '5. Chụp evidence',
    expectedResult:
      '3–4. Ghi nhánh: chặn trùng · cho phép · hoặc đổi tên tự động — không tự Failed nếu spec chưa cấm.\n' +
      '   5xx / mất tài liệu 1 = Failed.\n' +
      '5. Evidence.\n' +
      '★ Thu hồi/xoá TL QA-AUTOTEST — D-01',
  },

  // ── #12 APK mobile (MuMu 2026-09-04) ──
  {
    id: '135_1',
    mod: F05,
    modTitle: F05T,
    tag: 'EG',
    branch: 'Biên tham dự',
    groupTag: 'EG/CL',
    name: 'Tham gia phiên họp trên APK khi badge phiên = Công bố (chưa Đang diễn ra)',
    pri: 'High',
    plat: 'Mobile',
    actor: 'thanh_vien',
    phi: 'QA-AUTOTEST-FIX-QC2 hoặc QA-AUTOTEST Công bố',
    extraPre:
      '- APK đã cài (MuMu / thiết bị) — package `com.qc.vpso.ecabinet` hoặc bản QA cấp\n' +
      '- Phiên badge **Công bố** (D-08), chưa **Đang diễn ra**\n' +
      '- Tham chiếu: `results/apk-mumu-2026-09-04/RESULT.md` — nút Tham gia không vào room\n' +
      '- L-02 / ADO #7982 nếu web cũng không bắt đầu được → ghi liên hệ, không đổ hết cho mobile',
    steps:
      '1. Đăng nhập APK alias được mời → Trang chủ thấy phiên badge **Công bố**\n' +
      '2. Mở chi tiết phiên → nhấn **Tham gia phiên họp**\n' +
      '3. Quan sát: vào được phòng họp / màn trong phiên hay ở lại chi tiết / lỗi\n' +
      '4. Đối chiếu counter home «Đang diễn ra» với badge card (nếu lệch — ghi)\n' +
      '5. Chụp evidence (XML/ảnh)',
    expectedResult:
      '3. Ghi nhánh thật:\n' +
      '   (a) Vào được màn chờ/trong phiên phù hợp trạng thái Công bố → Pass.\n' +
      '   (b) Không vào được + thông báo rõ «chưa bắt đầu» → Pass nhánh chặn.\n' +
      '   (c) Nút không phản hồi / crash / trắng = Failed.\n' +
      '4. Counter «Đang diễn ra: N» trong khi mọi card vẫn Công bố = lệch hiển thị — ghi Failed UI **hoặc** Blocked nếu cùng gốc L-02 chưa phân loại.\n' +
      '5. Evidence.',
  },
  {
    id: '014_1',
    mod: F01,
    modTitle: F01T,
    tag: 'CL',
    branch: 'Trạng thái badge',
    name: 'Counter «Đang diễn ra» trên home khớp badge phiên trên card',
    pri: 'Medium',
    plat: 'Mobile',
    actor: 'admin_A',
    readOnly: true,
    extraPre:
      '- APK đã login\n' +
      '- Tham chiếu lệch quan sát 2026-09-04: counter Đang diễn ra: 1 trong khi card QA_QC2 = Công bố',
    steps:
      '1. Mở Trang chủ APK\n' +
      '2. Đọc số **Đang diễn ra** (hoặc tương đương) trên header/counter\n' +
      '3. Đếm số card phiên có badge **Đang diễn ra** (D-08) trên list hiện tại\n' +
      '4. Mở 1 card badge **Công bố** — xác nhận không bị đếm nhầm vào Đang diễn ra\n' +
      '5. Chụp evidence',
    expectedResult:
      '2–3. Số counter = số card badge **Đang diễn ra** (cùng bộ lọc đang chọn).\n' +
      '   Lệch = Failed.\n' +
      '4. Card Công bố không làm tăng counter Đang diễn ra.\n' +
      '5. Evidence.',
  },
];

function priorityGapCatalog() {
  return PRIORITY_META;
}

function buildPriorityGapCases() {
  return buildAll(PRIORITY_META);
}

module.exports = { priorityGapCatalog, buildPriorityGapCases, PRIORITY_META };

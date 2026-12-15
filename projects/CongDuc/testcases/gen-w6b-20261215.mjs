/**
 * Gen W6-B — OpenId Applications/Scopes + Users/Roles gap + PQ (Tester B).
 * Cổng: user «gen» sau plan W6-B.
 * Sheet: CTT-HeThong-CaiDat (HTCD_23+) · Phan-quyen-Va-Audit (PQA_39+).
 */
import ExcelJS from "exceljs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.dirname(fileURLToPath(import.meta.url));
const XLSX = path.join(root, "testcase_CongDuc.xlsx");
const UAT = "https://congduclangson.ddns.net/denkycung";
const PRE = "QA-AUTOTEST-B";

function C(o) {
  return { ...o, resultDev: "", actualResult: "" };
}
function G(label) {
  return { group: label };
}

const htcdRows = [
  G("CTT-Applications › [EP][EG][CL] Chi tiết lần đầu W6-B 2026-12-15"),
  C({
    id: "HTCD_23",
    ref: "/Admin/OpenId/Application",
    caseName:
      "[Applications] Mở list — HTTP 200; Client Secret không lộ plain text trên danh sách",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/OpenId/Application`,
    testData: "Chỉ quan sát list hiện có; không sửa app ngoài tiền tố B",
    steps:
      "1. Mở Applications\n2. Ghi nhận cột/control (ClientId, Type, Enable…)\n3. Quét list: không có secret dạng plain dài lộ rõ\n4. Chụp bằng chứng",
    expectedResult:
      "1. HTTP 200 (hoặc redirect đúng màn)\n2–3. List/empty an toàn; secret không hiện plain trên list\n4. Có bằng chứng",
    technique: "CL",
    coverage: "Happy path",
  }),
  C({
    id: "HTCD_24",
    ref: "/Admin/OpenId/Application",
    caseName:
      `[Applications] Tạo app ${PRE}-OIDC-* (R-38) — lưu thành công, xuất hiện trên list`,
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Mở Applications · có nút tạo mới`,
    testData: `ClientId/Name: ${PRE}-OIDC-<timestamp>; Redirect URI test hợp lệ theo form (vd https://example.invalid/cb); Type theo mặc định UI`,
    steps:
      "1. Bấm tạo Application\n2. Điền ClientId/Name tiền tố B + các trường bắt buộc tối thiểu\n3. Lưu\n4. Tìm lại trên list theo ClientId B",
    expectedResult:
      "3–4. Tạo OK; dòng B có trên list. Thiếu nút tạo → Blocked «UI không cho tạo»",
    technique: "EP",
    coverage: "Positive",
  }),
  C({
    id: "HTCD_25",
    ref: "/Admin/OpenId/Application",
    caseName:
      `[Applications] Sửa app B — đổi DisplayName/Redirect (không đụng app ngoài B)`,
    priority: "P1",
    prerequisites: `- Đăng nhập host_admin\n- Có app ${PRE}-OIDC-* từ HTCD_24`,
    testData: "Chỉ mở Edit đúng app B; DisplayName mới vẫn tiền tố B",
    steps:
      "1. Mở Edit app B\n2. Đổi DisplayName (hoặc Redirect URI test)\n3. Lưu\n4. Mở lại xác nhận",
    expectedResult:
      "3–4. Thay đổi được lưu trên app B. Không có app B → Blocked phụ thuộc HTCD_24",
    technique: "EP",
    coverage: "Business rule",
  }),
  C({
    id: "HTCD_26",
    ref: "/Admin/OpenId/Application",
    caseName:
      "[Applications] Validate — ClientId trống / trùng → không lưu thành công",
    priority: "P1",
    prerequisites: `- Đăng nhập host_admin\n- Mở form tạo Application`,
    testData: `Trống ClientId; ClientId trùng app B đã tạo (nếu có)`,
    steps:
      "1. Tạo với ClientId trống → Lưu\n2. (Nếu có app B) tạo với cùng ClientId → Lưu\n3. Ghi nhận thông báo/validation",
    expectedResult:
      "1–2. Không tạo bản ghi lỗi; có validation hoặc thông báo. Trùng không báo → ghi nhận [PENDING] không Fail theo giả định bịa",
    technique: "EG",
    coverage: "Validation",
  }),
  C({
    id: "HTCD_27",
    ref: "/Admin/OpenId/Application",
    caseName:
      "[Applications] Disable/Enable app B (nếu UI có) — trạng thái đổi, không 500",
    priority: "P2",
    prerequisites: `- Đăng nhập host_admin\n- Có app B`,
    testData: "Toggle Enable/Disable trên app B",
    steps:
      "1. Đổi trạng thái Enable trên app B\n2. Lưu/áp dụng\n3. Mở lại xác nhận\n4. Trả về trạng thái an toàn nếu cần trước khi xóa",
    expectedResult:
      "2–3. Trạng thái đổi đúng; không 500. Không có control → Blocked «UI không có Enable»",
    technique: "ST",
    coverage: "State transition",
  }),
  C({
    id: "HTCD_28",
    ref: "/Admin/OpenId/Application",
    caseName:
      `[Applications] Xóa app B — có confirm; không xóa app ngoài ${PRE}`,
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Có app B để xóa`,
    testData: "Chỉ xóa đúng ClientId tiền tố B",
    steps:
      "1. Chọn xóa app B\n2. Quan sát confirm\n3. Xác nhận xóa\n4. Tìm lại ClientId B trên list",
    expectedResult:
      "2. Phải có confirm; không confirm mà xóa ngay → Fail AUDIT\n3–4. App B biến mất. Tuyệt đối không xóa app không tiền tố B",
    technique: "EG",
    coverage: "AUDIT-BU-PHU",
  }),
  C({
    id: "HTCD_29",
    ref: "AUDIT-BU-PHU · /Admin/OpenId/Application",
    caseName:
      "[Applications] Viewport 390 — tạo/list bấm được",
    priority: "P2",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/OpenId/Application`,
    testData: "Viewport 390×844",
    steps:
      "1. Đặt viewport 390\n2. Cuộn list / mở form tạo nếu có\n3. Quan sát nút chính",
    expectedResult:
      "2–3. Control bấm được; không che hoàn toàn",
    technique: "CL",
    coverage: "AUDIT-BU-PHU",
  }),

  G("CTT-Scopes › [EP][EG][CL] Chi tiết lần đầu W6-B 2026-12-15"),
  C({
    id: "HTCD_30",
    ref: "/Admin/OpenId/Scope",
    caseName:
      "[Scopes] Mở list — HTTP 200, empty/list an toàn",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/OpenId/Scope`,
    testData: "Chỉ quan sát",
    steps:
      "1. Mở Scopes\n2. Ghi nhận cột Name/Description và nút tạo\n3. Chụp bằng chứng",
    expectedResult:
      "1. HTTP 200\n2–3. List hoặc empty an toàn; không 500",
    technique: "CL",
    coverage: "Happy path",
  }),
  C({
    id: "HTCD_31",
    ref: "/Admin/OpenId/Scope",
    caseName:
      `[Scopes] Tạo scope ${PRE}-scope-* (R-38) — xuất hiện trên list`,
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Mở Scopes · có tạo mới`,
    testData: `Name: ${PRE}-scope-<timestamp>; Description ngắn`,
    steps:
      "1. Tạo Scope\n2. Điền Name tiền tố B + bắt buộc\n3. Lưu\n4. Tìm trên list",
    expectedResult:
      "3–4. Scope B có trên list. Không nút tạo → Blocked «UI không cho tạo»",
    technique: "EP",
    coverage: "Positive",
  }),
  C({
    id: "HTCD_32",
    ref: "/Admin/OpenId/Scope",
    caseName:
      "[Scopes] Sửa mô tả scope B — lưu được",
    priority: "P1",
    prerequisites: `- Đăng nhập host_admin\n- Có scope B từ HTCD_31`,
    testData: "Description mới vẫn gắn nhận diện B",
    steps:
      "1. Edit scope B\n2. Đổi Description\n3. Lưu và mở lại",
    expectedResult:
      "3. Mô tả mới được lưu. Không có scope B → Blocked phụ thuộc HTCD_31",
    technique: "EP",
    coverage: "Business rule",
  }),
  C({
    id: "HTCD_33",
    ref: "/Admin/OpenId/Scope",
    caseName:
      "[Scopes] Validate — Name trống / trùng → không lưu thành công",
    priority: "P1",
    prerequisites: `- Đăng nhập host_admin\n- Form tạo Scope`,
    testData: "Name trống; Name trùng scope B (nếu có)",
    steps:
      "1. Lưu với Name trống\n2. (Nếu có) lưu trùng Name B\n3. Ghi nhận validation",
    expectedResult:
      "1–2. Không tạo bản ghi lỗi. Trùng im lặng → [PENDING] ghi nhận, không bịa rule",
    technique: "EG",
    coverage: "Validation",
  }),
  C({
    id: "HTCD_34",
    ref: "/Admin/OpenId/Scope",
    caseName:
      `[Scopes] Xóa scope B — confirm; không xóa scope hệ thống ngoài ${PRE}`,
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Có scope B`,
    testData: "Chỉ xóa Name tiền tố B",
    steps:
      "1. Xóa scope B\n2. Quan sát confirm\n3. Xác nhận\n4. Tìm lại Name B",
    expectedResult:
      "2. Có confirm; thiếu confirm mà xóa ngay → Fail AUDIT\n3–4. Scope B hết trên list. Không xóa scope không tiền tố B",
    technique: "EG",
    coverage: "AUDIT-BU-PHU",
  }),
  C({
    id: "HTCD_35",
    ref: "AUDIT-BU-PHU · /Admin/OpenId/Scope",
    caseName:
      "[Scopes] Viewport 390 — list/tạo bấm được",
    priority: "P2",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/OpenId/Scope`,
    testData: "Viewport 390×844",
    steps:
      "1. Viewport 390\n2. Thao tác list/form\n3. Quan sát nút",
    expectedResult:
      "2–3. Control bấm được; không che hoàn toàn",
    technique: "CL",
    coverage: "AUDIT-BU-PHU",
  }),
];

const pqaRows = [
  G("CTT-Nguoi-dung › [EP][EG][CL] Gap W6-B 2026-12-15 (bổ sung PQA_01–02)"),
  C({
    id: "PQA_39",
    ref: "/Admin/Users/Create · R-38",
    caseName:
      `[Người dùng] Tạo user ${PRE}-user-* + gán 1 role — tìm thấy trên list`,
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Users/Index`,
    testData: `Username ${PRE}-user-<timestamp>; email ${PRE}-user@example.invalid; password theo form; role CongTacVien (hoặc role quan sát được)`,
    steps:
      "1. Thêm người dùng\n2. Điền thông tin tiền tố B + gán 1 role\n3. Lưu\n4. Tìm theo username B",
    expectedResult:
      "3–4. User B tạo OK và có trên list. Form thiếu field bắt buộc → Fail kèm field",
    technique: "EP",
    coverage: "Positive",
  }),
  C({
    id: "PQA_40",
    ref: "/Admin/Users/Index",
    caseName:
      "[Người dùng] Sửa user B — đổi role (hoặc email hiển thị) rồi lưu",
    priority: "P1",
    prerequisites: `- Đăng nhập host_admin\n- Có user B từ PQA_39`,
    testData: "Chỉ Edit user tiền tố B",
    steps:
      "1. Mở Edit user B\n2. Đổi role hoặc field cho phép\n3. Lưu\n4. Mở lại xác nhận",
    expectedResult:
      "3–4. Thay đổi lưu trên user B. Không có user B → Blocked phụ thuộc PQA_39",
    technique: "EP",
    coverage: "Business rule",
  }),
  C({
    id: "PQA_41",
    ref: "/Admin/Users/Create",
    caseName:
      "[Người dùng] Validate — username trống / trùng B → không tạo thành công",
    priority: "P1",
    prerequisites: `- Đăng nhập host_admin\n- Form tạo user`,
    testData: "Username trống; username trùng user B (nếu có)",
    steps:
      "1. Lưu form username trống\n2. (Nếu có) tạo trùng username B\n3. Ghi nhận validation",
    expectedResult:
      "1–2. Không tạo user lỗi. Trùng không báo → [PENDING] ghi nhận",
    technique: "EG",
    coverage: "Validation",
  }),
  C({
    id: "PQA_42",
    ref: "/Admin/Users/Create",
    caseName:
      `[Người dùng] XSS/html trong tên hiển thị — không thực thi script (tiền tố ${PRE})`,
    priority: "P1",
    prerequisites: `- Đăng nhập host_admin\n- Form tạo/sửa user`,
    testData: `DisplayName chứa <script>alert(1)</script> kèm nhận diện ${PRE}`,
    steps:
      "1. Tạo hoặc sửa user B với DisplayName XSS\n2. Lưu\n3. Xem list/detail",
    expectedResult:
      "3. Không popup/script chạy; chuỗi escape hoặc bị từ chối. Tạo được thì xóa ở PQA_44",
    technique: "EG",
    coverage: "AUDIT-BU-PHU",
  }),
  C({
    id: "PQA_43",
    ref: "/Admin/Users/Index",
    caseName:
      "[Người dùng] Disable/Enable user B (nếu UI có) — trạng thái đổi",
    priority: "P2",
    prerequisites: `- Đăng nhập host_admin\n- Có user B active`,
    testData: "Toggle trạng thái trên user B",
    steps:
      "1. Đổi trạng thái user B\n2. Lưu\n3. Xác nhận trên list/filter",
    expectedResult:
      "2–3. Trạng thái đổi. Không có control → Blocked «UI không có Disable»",
    technique: "ST",
    coverage: "State transition",
  }),
  C({
    id: "PQA_44",
    ref: "/Admin/Users/Index · R-38",
    caseName:
      `[Người dùng] Xóa user B — confirm; không xóa user ngoài ${PRE}`,
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Có ≥1 user B (PQA_39/42)`,
    testData: "Chỉ xóa username tiền tố B",
    steps:
      "1. Xóa user B\n2. Quan sát confirm\n3. Xác nhận\n4. Tìm lại username B",
    expectedResult:
      "2. Có confirm; thiếu → Fail AUDIT\n3–4. User B không còn. Không xóa host_admin / user ngoài B",
    technique: "EG",
    coverage: "AUDIT-BU-PHU",
  }),
  C({
    id: "PQA_45",
    ref: "AUDIT-BU-PHU · /Admin/Users/Index",
    caseName:
      "[Người dùng] Viewport 390 — tìm/tạo bấm được",
    priority: "P2",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Users/Index`,
    testData: "Viewport 390×844",
    steps:
      "1. Viewport 390\n2. Dùng ô tìm / mở tạo\n3. Quan sát nút",
    expectedResult:
      "2–3. Control bấm được; không che hoàn toàn",
    technique: "CL",
    coverage: "AUDIT-BU-PHU",
  }),

  G("CTT-Vai-tro › [EP][EG][CL] Gap W6-B 2026-12-15 (bổ sung PQA_03–04)"),
  C({
    id: "PQA_46",
    ref: "/Admin/Roles/Index · R-38",
    caseName:
      `[Vai trò] Clone role → ${PRE}-Role-* — xuất hiện; không ảnh hưởng role gốc`,
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Roles/Index`,
    testData: `Clone từ CongTacVien (hoặc role quan sát được) → tên ${PRE}-Role-<timestamp>`,
    steps:
      "1. Clone role nguồn\n2. Đặt tên tiền tố B → Lưu\n3. Kiểm tra list có role B\n4. Mở role gốc — quyền không đổi ngoài quan sát",
    expectedResult:
      "2–3. Role B tạo OK\n4. Role gốc còn và không bị đổi tên. Không nút Clone → Blocked «UI không có Clone»",
    technique: "EP",
    coverage: "Positive",
  }),
  C({
    id: "PQA_47",
    ref: "/Admin/Roles/Edit",
    caseName:
      "[Vai trò] Trên role clone B — bật/tắt 1 permission rồi hoàn nguyên",
    priority: "P1",
    prerequisites: `- Đăng nhập host_admin\n- Có role ${PRE}-Role-* từ PQA_46`,
    testData: "Chỉ sửa permission trên role B; ghi nhận 1 quyền quan sát được",
    steps:
      "1. Edit role B\n2. Đổi 1 checkbox permission\n3. Lưu và mở lại xác nhận\n4. Đổi lại trạng thái ban đầu → Lưu",
    expectedResult:
      "3. Permission đổi trên role B\n4. Hoàn nguyên OK. Không có role B → Blocked phụ thuộc PQA_46",
    technique: "ST",
    coverage: "Permission",
  }),
  C({
    id: "PQA_48",
    ref: "/Admin/Roles/Index",
    caseName:
      `[Vai trò] XSS trong tên role clone — không thực thi (${PRE})`,
    priority: "P1",
    prerequisites: `- Đăng nhập host_admin\n- Có Clone`,
    testData: `Tên clone chứa <img src=x onerror=alert(1)> và ${PRE}`,
    steps:
      "1. Clone với tên XSS+B\n2. Lưu\n3. Xem list",
    expectedResult:
      "3. Không script chạy; escape hoặc từ chối. Nếu tạo được → xóa ở PQA_49",
    technique: "EG",
    coverage: "AUDIT-BU-PHU",
  }),
  C({
    id: "PQA_49",
    ref: "/Admin/Roles/Index · R-38",
    caseName:
      `[Vai trò] Xóa role clone B — confirm; không xóa Administrator / QuanLyCongDuc / role ngoài ${PRE}`,
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Có role B`,
    testData: "Chỉ xóa tên tiền tố B",
    steps:
      "1. Xóa role B\n2. Quan sát confirm\n3. Xác nhận\n4. Tìm lại role B",
    expectedResult:
      "2. Có confirm; thiếu → Fail AUDIT\n3–4. Role B hết. Tuyệt đối không xóa role hệ thống",
    technique: "EG",
    coverage: "AUDIT-BU-PHU",
  }),
  C({
    id: "PQA_50",
    ref: "AUDIT-BU-PHU · /Admin/Roles/Index",
    caseName:
      "[Vai trò] Viewport 390 — list/clone bấm được",
    priority: "P2",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Roles/Index`,
    testData: "Viewport 390×844",
    steps:
      "1. Viewport 390\n2. Mở list / Clone nếu có\n3. Quan sát nút",
    expectedResult:
      "2–3. Control bấm được; không che hoàn toàn",
    technique: "CL",
    coverage: "AUDIT-BU-PHU",
  }),

  G("Phan-quyen-Va-Audit › [AUTHZ][CROSS] Bổ sung W6-B 2026-12-15 (Q-04 / multi-tenant)"),
  C({
    id: "PQA_51",
    ref: "[PENDING Q-04] role-matrix · PQA_15–31",
    caseName:
      "[PQ] Chốt expected AuthZ theo Q-04 — nếu chưa có ma trận thì Blocked rõ",
    priority: "P0",
    prerequisites: `- Có hoặc không có câu trả lời Q-04 / Q-CONGDUC-04\n- Đăng nhập host_admin để đối chiếu list role trên UI`,
    testData: "Đối chiếu PQA_15–31 với ma trận chính thức khi có",
    steps:
      "1. Kiểm tra Cau-hoi-can-chot / chat QA lead về Q-04\n2. Nếu chưa chốt: đánh Blocked các assert chi tiết quyền ngoài quan sát UI\n3. Nếu đã chốt: cập nhật expected PQA_15–31 khớp ma trận (H-01 riêng)",
    expectedResult:
      "2. Chưa Q-04 → Blocked «Chờ Q-04 ma trận role» (không Fail đoán quyền)\n3. Có Q-04 → expected khớp; lệch UI → Fail kèm role/permission",
    technique: "AUTHZ",
    coverage: "Permission/Role",
  }),
  C({
    id: "PQA_52",
    ref: "Q-RV-30 · multi-tenant",
    caseName:
      "[PQ] Multi-tenant PQA_37/38 — Blocked đến khi có tài khoản tenant đối chiếu",
    priority: "P0",
    prerequisites: `- Đọc Q-RV-30\n- Xác định có/không admin tenant A và tenant B (vd denmaudongdang)`,
    testData: "Tài khoản tenant theo Q-RV-30 khi có",
    steps:
      "1. Kiểm tra account.md / QA lead: admin tenant riêng + tenant đối chiếu\n2. Thiếu → ghi Blocked trên PQA_37/38 kèm lý do\n3. Đủ → chạy lại PQA_37/38 theo steps sẵn có",
    expectedResult:
      "2. Thiếu account → Blocked «Q-RV-30 thiếu tài khoản tenant»\n3. Đủ → kết luận Pass/Fail theo expected PQA_37/38",
    technique: "AUTHZ",
    coverage: "AUDIT-BU-PHU",
  }),
  C({
    id: "PQA_53",
    ref: "CROSS · /Admin/Users · /Admin/Roles · sidebar",
    caseName:
      `[PQ] CROSS — user ${PRE} gán role clone B: menu Admin chỉ hiện mục role cho phép (quan sát UI)`,
    priority: "P1",
    prerequisites: `- Đăng nhập host_admin\n- Trong batch: tạo role clone B (PQA_46) với ít permission quan sát được\n- Tạo user B (PQA_39) gán đúng role clone B`,
    testData: `User ${PRE}-user-* + role ${PRE}-Role-*; đăng nhập bằng user B (không dùng host_admin cho bước assert menu)`,
    steps:
      "1. Đảm bảo user B + role B còn trên hệ\n2. Đăng xuất host_admin; đăng nhập user B\n3. Mở /Admin (hoặc URL Admin)\n4. Ghi nhận mục sidebar thấy được vs bị ẩn/403\n5. Đăng xuất; đăng nhập lại host_admin; dọn user/role B nếu chưa xóa",
    expectedResult:
      "3–4. User B vào được đúng phạm vi quan sát: mục không thuộc permission đã tắt → không vào được (ẩn hoặc 403/redirect). Không bịa tên permission ngoài UI. Thiếu user/role B → Blocked phụ thuộc PQA_39/46",
    technique: "CROSS-A",
    coverage: "Cross-module",
  }),
  C({
    id: "PQA_54",
    ref: "AUDIT-BU-PHU · /Admin/Users/Index · /Admin/Roles/Index",
    caseName:
      "[PQ] Cleanup cuối wave — không còn user/role/app/scope tiền tố B sót",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Đã chạy các case tạo B trong W6-B`,
    testData: `Tìm ${PRE} trên Users, Roles, OpenId Application, OpenId Scope`,
    steps:
      "1. Users: tìm/xóa còn sót username B\n2. Roles: xóa còn sót role B\n3. Applications/Scopes: xóa còn sót B\n4. Ghi nhận list sau dọn",
    expectedResult:
      "1–3. Không còn bản ghi tiền tố B (hoặc ghi rõ Blocked nếu UI không cho xóa)\n4. Có bằng chứng list sạch phần B",
    technique: "EG",
    coverage: "AUDIT-BU-PHU",
  }),
];

function appendRows(ws, items) {
  let r = ws.rowCount + 1;
  let added = 0;
  for (const item of items) {
    const row = ws.getRow(r);
    if (item.group) {
      row.getCell(1).value = item.group;
      row.commit();
      r += 1;
      continue;
    }
    [
      item.id,
      item.ref,
      item.caseName,
      item.priority,
      item.prerequisites,
      item.testData,
      item.steps,
      item.expectedResult,
      item.technique,
      item.coverage,
      "",
      "",
    ].forEach((v, i) => {
      row.getCell(i + 1).value = v;
    });
    row.commit();
    added += 1;
    r += 1;
  }
  return added;
}

const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(XLSX);

const wsHt = wb.getWorksheet("CTT-HeThong-CaiDat");
const wsPq = wb.getWorksheet("Phan-quyen-Va-Audit");
if (!wsHt || !wsPq) throw new Error("Thiếu sheet đích");

let hasHt = false;
let hasPq = false;
wsHt.eachRow((row) => {
  if (String(row.getCell(1).value || "") === "HTCD_23") hasHt = true;
});
wsPq.eachRow((row) => {
  if (String(row.getCell(1).value || "") === "PQA_39") hasPq = true;
});
if (hasHt || hasPq) {
  console.log(
    JSON.stringify({ skipped: true, hasHt, hasPq, reason: "Đã gen W6-B" })
  );
  process.exit(0);
}

const addedHt = appendRows(wsHt, htcdRows);
const addedPq = appendRows(wsPq, pqaRows);
await wb.xlsx.writeFile(XLSX);
console.log(
  JSON.stringify(
    {
      sheets: {
        "CTT-HeThong-CaiDat": { added: addedHt, from: "HTCD_23", to: "HTCD_35" },
        "Phan-quyen-Va-Audit": { added: addedPq, from: "PQA_39", to: "PQA_54" },
      },
      total: addedHt + addedPq,
    },
    null,
    2
  )
);

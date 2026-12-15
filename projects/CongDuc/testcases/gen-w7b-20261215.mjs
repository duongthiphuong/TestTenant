/**
 * Gen W7-B — Settings tenant (B) + cổng scope Host (Tester B).
 * Cổng: user «gen» sau plan W7-B.
 * Sheet: CTT-HeThong-CaiDat (HTCD_36+) · Host-* (HL_09 / HT_15 / HIOT_13).
 * Settings: chỉ đọc / Cancel — không Save phá login, reCaptcha, OIDC.
 */
import ExcelJS from "exceljs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.dirname(fileURLToPath(import.meta.url));
const XLSX = path.join(root, "testcase_CongDuc.xlsx");
const UAT = "https://congduclangson.ddns.net/denkycung";
const HOST = "https://congduclangson.ddns.net";
const PRE = "QA-AUTOTEST-B";

function C(o) {
  return { ...o };
}
function G(label) {
  return { group: label };
}

const htcdRows = [
  G("CTT-Nguoi-dung-dang-nhap › [EP][CL] Gap W7-B 2026-12-15 (bổ sung HTCD_16)"),
  C({
    id: "HTCD_36",
    ref: "/Admin/Settings/userLogin",
    caseName:
      "[Người dùng đăng nhập] Mở màn — HTTP 200; liệt kê control bảo mật (không đoán ngưỡng)",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Settings/userLogin`,
    testData: "Chỉ đọc; không Save thay đổi policy",
    steps:
      "1. Mở Người dùng đăng nhập\n2. Ghi nhận từng control/nhãn UI (đăng ký, đổi MK, khóa sau sai…)\n3. Chụp bằng chứng",
    expectedResult:
      "1. HTTP 200\n2–3. Liệt kê được control hiện có; không bịa số lần khóa / ngưỡng nếu UI không hiện số",
    technique: "CL",
    coverage: "Happy path",
  }),
  C({
    id: "HTCD_37",
    ref: "/Admin/Settings/userLogin",
    caseName:
      "[Người dùng đăng nhập] Đổi 1 toggle quan sát → Cancel/không Save — cấu hình giữ nguyên",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Settings/userLogin\n- Ghi nhận trạng thái ban đầu 1 control`,
    testData: "Chỉ thao tác Cancel / đóng không Lưu; tuyệt đối không Save policy khóa host_admin",
    steps:
      "1. Ghi trạng thái control C0\n2. Đổi C0 trên UI\n3. Cancel hoặc thoát không Lưu\n4. Mở lại màn — đối chiếu C0",
    expectedResult:
      "4. C0 khớp bước 1. Nếu UI bắt buộc Save mới đổi — không bấm Save; ghi nhận. Lỡ Save → hoàn nguyên ngay rồi Fail quy trình",
    technique: "EG",
    coverage: "AUDIT-BU-PHU",
  }),
  C({
    id: "HTCD_38",
    ref: "/Admin/Settings/userLogin",
    caseName:
      "[Người dùng đăng nhập] Field số/ngưỡng (nếu có) — để trống hoặc chữ → validation; không Save giá trị phá UAT",
    priority: "P1",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Settings/userLogin\n- UI có field số (vd lần sai tối đa)`,
    testData: "Input trống hoặc 'abc'; không Commit giá trị mới lên UAT",
    steps:
      "1. Tìm field số trên UI\n2. Nhập trống hoặc chữ → thử Lưu\n3. Quan sát validation\n4. Cancel / hoàn nguyên; không để giá trị lạ được lưu",
    expectedResult:
      "2–3. Có validation hoặc không lưu thành công. Không có field số → Blocked «UI không có field số». Không được để policy UAT bị đổi sau case",
    technique: "EG",
    coverage: "Validation",
  }),
  C({
    id: "HTCD_39",
    ref: "[PENDING Q&A] /Admin/Settings/userLogin",
    caseName:
      "[Người dùng đăng nhập] Ngưỡng khóa tài khoản — chỉ ghi nhận UI; không Pass/Fail đoán số",
    priority: "P2",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Settings/userLogin`,
    testData: "Chưa có Q&A ngưỡng chính thức (K-01)",
    steps:
      "1. Đọc nhãn/giá trị liên quan khóa tài khoản trên UI\n2. Ghi nhận đúng text/số UI hiện\n3. Không bịa expected số",
    expectedResult:
      "[PENDING Q&A] 2–3. Chỉ ghi nhận; không Fail vì lệch ngưỡng chưa chốt PO",
    technique: "EP",
    coverage: "Business rule",
  }),
  C({
    id: "HTCD_40",
    ref: "AUDIT-BU-PHU · /Admin/Settings/userLogin",
    caseName:
      "[Người dùng đăng nhập] Viewport 390 — control đọc được, không Save",
    priority: "P2",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Settings/userLogin`,
    testData: "Viewport 390×844",
    steps:
      "1. Viewport 390\n2. Cuộn form\n3. Quan sát nút Lưu/Cancel",
    expectedResult:
      "2–3. Control bấm được; không che hoàn toàn",
    technique: "CL",
    coverage: "AUDIT-BU-PHU",
  }),

  G("CTT-reCaptcha › [EP][EG][CL] Gap W7-B 2026-12-15 (bổ sung HTCD_17)"),
  C({
    id: "HTCD_41",
    ref: "/Admin/Settings/recaptcha",
    caseName:
      "[reCaptcha] Mở màn — HTTP 200; Secret Key masked/ẩn",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Settings/recaptcha`,
    testData: "Chỉ đọc; không đổi Site/Secret key",
    steps:
      "1. Mở reCaptcha\n2. Quan sát Site Key / Secret Key\n3. Chụp bằng chứng (che secret nếu lộ)",
    expectedResult:
      "1. HTTP 200\n2. Secret không hiện plain đầy đủ (masked/ẩn). Site Key có thể hiện — ghi nhận",
    technique: "EG",
    coverage: "AUDIT-BU-PHU",
  }),
  C({
    id: "HTCD_42",
    ref: "/Admin/Settings/recaptcha",
    caseName:
      "[reCaptcha] Thao tác form → Cancel — không lưu thay đổi key UAT",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Settings/recaptcha\n- Ghi nhận Site Key đang hiện (masked OK)`,
    testData: `Không nhập key thật; nếu thử gõ thì dùng ${PRE}-FAKE-KEY rồi Cancel`,
    steps:
      "1. Ghi nhận giá trị/mask hiện tại\n2. (Tuỳ chọn) gõ chuỗi fake vào 1 ô\n3. Cancel / không Lưu\n4. Mở lại đối chiếu",
    expectedResult:
      "4. Cấu hình key UAT không đổi so với bước 1. Đã Lưu nhầm → hoàn nguyên ngay + Fail quy trình",
    technique: "EG",
    coverage: "AUDIT-BU-PHU",
  }),
  C({
    id: "HTCD_43",
    ref: "CROSS · /Admin/Settings/recaptcha · /cong-duc",
    caseName:
      "[reCaptcha] CROSS — đối chiếu public /cong-duc có/không widget (chỉ ghi nhận)",
    priority: "P2",
    prerequisites: `- Đăng nhập host_admin xem Settings recaptcha (bật/tắt quan sát được)\n- Tab ẩn danh mở ${UAT}/cong-duc`,
    testData: "Không Fail nếu public không hiện captcha — chỉ ghi nhận",
    steps:
      "1. Ghi nhận Settings: enable/keys có hay không (không sửa)\n2. Mở public /cong-duc\n3. Quan sát có widget captcha trên form công đức không",
    expectedResult:
      "[PENDING Q&A / ghi nhận] 3. Có hoặc không widget — ghi nhận khớp/không khớp Settings; không Pass/Fail bắt buộc phải có captcha",
    technique: "CROSS-B",
    coverage: "Cross-module",
  }),
  C({
    id: "HTCD_44",
    ref: "AUDIT-BU-PHU · /Admin/Settings/recaptcha",
    caseName:
      "[reCaptcha] Viewport 390 — form đọc được",
    priority: "P2",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Settings/recaptcha`,
    testData: "Viewport 390×844",
    steps:
      "1. Viewport 390\n2. Cuộn form\n3. Quan sát control",
    expectedResult:
      "2–3. Control bấm/đọc được; không che hoàn toàn",
    technique: "CL",
    coverage: "AUDIT-BU-PHU",
  }),

  G("CTT-Quan-tri › [EP][CL] Tách lần đầu W7-B 2026-12-15 (tách khỏi HTCD_20)"),
  C({
    id: "HTCD_45",
    ref: "/Admin/Settings/admin",
    caseName:
      "[Quản trị] Mở /Admin/Settings/admin — HTTP 200; checklist control",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Settings/admin`,
    testData: "Chỉ đọc; không Save đổi skin/theme production nếu không hoàn nguyên trong case",
    steps:
      "1. Mở Cài đặt Quản trị\n2. Liệt kê control/nhãn UI\n3. Chụp bằng chứng",
    expectedResult:
      "1. HTTP 200\n2–3. Có checklist control; empty/ít option vẫn Pass nếu trang ổn",
    technique: "CL",
    coverage: "Happy path",
  }),
  C({
    id: "HTCD_46",
    ref: "/Admin/Settings/admin",
    caseName:
      "[Quản trị] Đổi 1 option quan sát → Cancel — không lưu",
    priority: "P1",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Settings/admin`,
    testData: "Cancel bắt buộc; không để UAT lệch cấu hình Admin",
    steps:
      "1. Ghi trạng thái option O0\n2. Đổi O0\n3. Cancel / không Lưu\n4. Mở lại đối chiếu",
    expectedResult:
      "4. O0 khớp bước 1. Không có option đổi được → Blocked «UI read-only»",
    technique: "EG",
    coverage: "AUDIT-BU-PHU",
  }),
  C({
    id: "HTCD_47",
    ref: "/Admin/Settings/admin · authz",
    caseName:
      "[Quản trị] Chưa đăng nhập mở URL — redirect Login / 401/403",
    priority: "P0",
    prerequisites: `- Trình duyệt ẩn danh (không cookie)\n- URL ${UAT}/Admin/Settings/admin`,
    testData: "Không đăng nhập",
    steps:
      "1. Mở URL trực tiếp khi chưa login\n2. Ghi nhận HTTP/redirect",
    expectedResult:
      "2. Redirect /Login hoặc 401/403; không HTTP 200 nội dung Admin",
    technique: "EG",
    coverage: "AUDIT-BU-PHU",
  }),
  C({
    id: "HTCD_48",
    ref: "AUDIT-BU-PHU · /Admin/Settings/admin",
    caseName:
      "[Quản trị] Viewport 390 — đọc được",
    priority: "P2",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Settings/admin`,
    testData: "Viewport 390×844",
    steps:
      "1. Viewport 390\n2. Cuộn trang\n3. Quan sát nút",
    expectedResult:
      "2–3. Control bấm được; không che hoàn toàn",
    technique: "CL",
    coverage: "AUDIT-BU-PHU",
  }),

  G("CTT-Authorization-Server › [EG][CL] Tách lần đầu W7-B 2026-12-15 (tách khỏi HTCD_21)"),
  C({
    id: "HTCD_49",
    ref: "/Admin/OpenId/ServerConfiguration",
    caseName:
      "[Authorization Server] Mở màn — HTTP 200; chỉ đọc",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/OpenId/ServerConfiguration`,
    testData: "Tuyệt đối không bấm Save",
    steps:
      "1. Mở Authorization Server\n2. Ghi nhận control/endpoint/PKCE nếu UI hiện\n3. Chụp bằng chứng",
    expectedResult:
      "1. HTTP 200\n2–3. Trang ổn; liệt kê control quan sát được; không Save",
    technique: "CL",
    coverage: "Happy path",
  }),
  C({
    id: "HTCD_50",
    ref: "/Admin/OpenId/ServerConfiguration",
    caseName:
      "[Authorization Server] Thử đổi 1 field → Cancel — cấu hình UAT không đổi",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/OpenId/ServerConfiguration\n- Ghi nhận 1 giá trị hiển thị trước khi đụng`,
    testData: "Cancel only",
    steps:
      "1. Ghi giá trị V0\n2. Sửa nhẹ trên UI (không Save)\n3. Cancel / thoát\n4. Mở lại đối chiếu V0",
    expectedResult:
      "4. V0 không đổi. Lỡ Save → hoàn nguyên + Fail quy trình (nguy hiểm OIDC)",
    technique: "EG",
    coverage: "AUDIT-BU-PHU",
  }),
  C({
    id: "HTCD_51",
    ref: "/Admin/OpenId/ServerConfiguration · authz",
    caseName:
      "[Authorization Server] Chưa login mở URL — bị chặn",
    priority: "P0",
    prerequisites: `- Ẩn danh\n- ${UAT}/Admin/OpenId/ServerConfiguration`,
    testData: "Không cookie",
    steps:
      "1. Mở URL trực tiếp\n2. Ghi nhận phản hồi",
    expectedResult:
      "2. Login redirect hoặc 401/403; không 200 cấu hình OIDC",
    technique: "EG",
    coverage: "AUDIT-BU-PHU",
  }),
  C({
    id: "HTCD_52",
    ref: "AUDIT-BU-PHU · /Admin/OpenId/ServerConfiguration",
    caseName:
      "[Authorization Server] Viewport 390 — đọc được",
    priority: "P2",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/OpenId/ServerConfiguration`,
    testData: "Viewport 390×844",
    steps:
      "1. Viewport 390\n2. Cuộn form\n3. Quan sát",
    expectedResult:
      "2–3. Đọc được; không che hoàn toàn",
    technique: "CL",
    coverage: "AUDIT-BU-PHU",
  }),

  G("CTT-Token-Validation › [EG][CL] Tách lần đầu W7-B 2026-12-15 (tách khỏi HTCD_21)"),
  C({
    id: "HTCD_53",
    ref: "/Admin/OpenId/ValidationConfiguration",
    caseName:
      "[Token Validation] Mở màn — HTTP 200; chỉ đọc",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/OpenId/ValidationConfiguration`,
    testData: "Không Save",
    steps:
      "1. Mở Token Validation\n2. Ghi nhận control (authority/audience… nếu UI hiện)\n3. Chụp bằng chứng",
    expectedResult:
      "1. HTTP 200\n2–3. Trang ổn; secret/authority không lộ plain nếu UI có secret",
    technique: "CL",
    coverage: "Happy path",
  }),
  C({
    id: "HTCD_54",
    ref: "/Admin/OpenId/ValidationConfiguration",
    caseName:
      "[Token Validation] Đổi field thử → Cancel — UAT không đổi",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/OpenId/ValidationConfiguration`,
    testData: "Cancel only",
    steps:
      "1. Ghi V0\n2. Sửa nhẹ UI\n3. Cancel\n4. Mở lại đối chiếu",
    expectedResult:
      "4. V0 không đổi. Lỡ Save → hoàn nguyên + Fail quy trình",
    technique: "EG",
    coverage: "AUDIT-BU-PHU",
  }),
  C({
    id: "HTCD_55",
    ref: "/Admin/OpenId/ValidationConfiguration · authz",
    caseName:
      "[Token Validation] Chưa login mở URL — bị chặn",
    priority: "P0",
    prerequisites: `- Ẩn danh\n- ${UAT}/Admin/OpenId/ValidationConfiguration`,
    testData: "Không cookie",
    steps:
      "1. Mở URL\n2. Ghi nhận",
    expectedResult:
      "2. Login redirect hoặc 401/403; không 200",
    technique: "EG",
    coverage: "AUDIT-BU-PHU",
  }),
  C({
    id: "HTCD_56",
    ref: "AUDIT-BU-PHU · /Admin/OpenId/ValidationConfiguration",
    caseName:
      "[Token Validation] Viewport 390 — đọc được",
    priority: "P2",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/OpenId/ValidationConfiguration`,
    testData: "Viewport 390×844",
    steps:
      "1. Viewport 390\n2. Cuộn\n3. Quan sát",
    expectedResult:
      "2–3. Đọc được; không che hoàn toàn",
    technique: "CL",
    coverage: "AUDIT-BU-PHU",
  }),

  G("CTT-Audit-Settings › [EP][CL] Tách lần đầu W7-B 2026-12-15 (Settings ≠ Tools AuditTrail)"),
  C({
    id: "HTCD_57",
    ref: "/Admin/Settings/AuditTrail",
    caseName:
      "[Audit Settings] Mở /Admin/Settings/AuditTrail — HTTP 200; phân biệt Tools /Admin/AuditTrail",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Settings/AuditTrail\n- Không đụng /Admin/AuditTrail (Tools — ngoài scope gen B W7 trừ quan sát)`,
    testData: "Chỉ đọc Settings",
    steps:
      "1. Mở Settings → Lịch sử hoạt động (AuditTrail settings)\n2. Liệt kê control/tùy chọn ghi audit\n3. Xác nhận URL là Settings (không nhầm Tools)",
    expectedResult:
      "1. HTTP 200\n2–3. Đúng màn Settings; checklist control; không Save phá cấu hình",
    technique: "CL",
    coverage: "Happy path",
  }),
  C({
    id: "HTCD_58",
    ref: "/Admin/Settings/AuditTrail",
    caseName:
      "[Audit Settings] Đổi option → Cancel — không lưu",
    priority: "P1",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Settings/AuditTrail`,
    testData: "Cancel only",
    steps:
      "1. Ghi O0\n2. Đổi O0\n3. Cancel\n4. Mở lại",
    expectedResult:
      "4. O0 khớp bước 1. Không có option → Blocked «UI read-only/empty»",
    technique: "EG",
    coverage: "AUDIT-BU-PHU",
  }),
  C({
    id: "HTCD_59",
    ref: "/Admin/Settings/AuditTrail · authz",
    caseName:
      "[Audit Settings] Chưa login mở URL — bị chặn",
    priority: "P0",
    prerequisites: `- Ẩn danh\n- ${UAT}/Admin/Settings/AuditTrail`,
    testData: "Không cookie",
    steps:
      "1. Mở URL\n2. Ghi nhận",
    expectedResult:
      "2. Login redirect hoặc 401/403; không 200",
    technique: "EG",
    coverage: "AUDIT-BU-PHU",
  }),
  C({
    id: "HTCD_60",
    ref: "AUDIT-BU-PHU · /Admin/Settings/AuditTrail",
    caseName:
      "[Audit Settings] Viewport 390 — đọc được",
    priority: "P2",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Settings/AuditTrail`,
    testData: "Viewport 390×844",
    steps:
      "1. Viewport 390\n2. Cuộn\n3. Quan sát",
    expectedResult:
      "2–3. Đọc được; không che hoàn toàn",
    technique: "CL",
    coverage: "AUDIT-BU-PHU",
  }),
];

/** Host sheets: cột khác standard 12-col */
function hostCase(o) {
  return {
    host: true,
    id: o.id,
    name: o.name,
    priority: o.priority,
    technique: o.technique,
    scope: o.scope,
    ref: o.ref,
    prerequisites: o.prerequisites,
    testData: o.testData,
    steps: o.steps,
    expectedResult: o.expectedResult,
  };
}

const hostLanding = [
  hostCase({
    id: "HL_09",
    name: "[Host · Scope W7-B] Cổng — chỉ chạy Landing khi QA lead mở scope Host",
    priority: "P0",
    technique: "EG",
    scope: "Scope gate / D-04",
    ref: `${HOST}/`,
    prerequisites:
      "- Xác nhận với QA lead: W7-B có mở scope Host hay không\n- Không cần đăng nhập nếu chỉ kiểm tra cổng",
    testData: "Quyết định mở scope: Có / Không",
    steps:
      "1. Hỏi/đọc quyết định mở scope Host cho W7-B\n2. Nếu Không: đánh Blocked toàn bộ HL_01–08 (và HL_10 nếu có) kèm lý do scope\n3. Nếu Có: chạy tiếp HL_01–08 theo sheet; ghi Pass cổng này",
    expectedResult:
      "2. Chưa mở scope → Blocked «Host ngoài D-04 — chờ mở scope» (không Fail)\n3. Đã mở scope → Pass cổng; batch Landing được phép chạy",
  }),
  hostCase({
    id: "HL_10",
    name: "[Host · Landing] Viewport 390 — hero/CTA đọc được (chỉ khi đã mở scope)",
    priority: "P2",
    technique: "CL",
    scope: "AUDIT-BU-PHU",
    ref: `${HOST}/`,
    prerequisites: `- HL_09 Pass (đã mở scope)\n- Mở ${HOST}/`,
    testData: "Viewport 390×844",
    steps:
      "1. Nếu HL_09 Blocked → bỏ qua, Blocked theo scope\n2. Viewport 390\n3. Cuộn hero/CTA\n4. Quan sát",
    expectedResult:
      "1. Scope chưa mở → Blocked\n3–4. CTA/hero đọc/bấm được; không che hoàn toàn",
  }),
];

const hostTenant = [
  hostCase({
    id: "HT_15",
    name: "[Host · Scope W7-B] Cổng — chỉ chạy QuanTri-Tenant khi QA lead mở scope Host",
    priority: "P0",
    technique: "EG",
    scope: "Scope gate / D-04",
    ref: `${HOST}/admin`,
    prerequisites:
      "- Quyết định mở scope Host từ QA lead\n- Tài khoản host_admin (khi được phép chạy)",
    testData: "Mở scope: Có / Không",
    steps:
      "1. Xác nhận scope Host\n2. Không mở → Blocked HT_01–14 kèm lý do\n3. Có mở → cho phép chạy batch HT; Pass cổng",
    expectedResult:
      "2. Blocked «Host ngoài D-04 — chờ mở scope»\n3. Pass cổng khi đã mở scope",
  }),
];

const hostIot = [
  hostCase({
    id: "HIOT_13",
    name: "[Host · Scope W7-B] Cổng — chỉ chạy ThietBi-IoT khi QA lead mở scope Host (+ thiết bị)",
    priority: "P0",
    technique: "EG",
    scope: "Scope gate / D-04",
    ref: `${HOST}/Admin/Devices`,
    prerequisites:
      "- Quyết định mở scope Host\n- E2E IoT cần thiết bị/seed — thiếu → Blocked từng case E2E (không Fail đoán)",
    testData: "Scope Host + tình trạng thiết bị UAT",
    steps:
      "1. Xác nhận scope Host\n2. Không mở → Blocked HIOT_01–12\n3. Có mở nhưng thiếu thiết bị: case E2E (HIOT_03/04/07/10/12) Blocked «thiếu thiết bị/seed»; smoke màn vẫn chạy được thì chạy\n4. Đủ điều kiện → Pass cổng",
    expectedResult:
      "2. Blocked chờ scope\n3–4. Không Fail vì thiếu thiết bị khi chưa seed; có scope + seed → Pass cổng",
  }),
];

function appendHtcd(ws, items) {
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

function appendHost(ws, items) {
  let r = ws.rowCount + 1;
  let added = 0;
  for (const item of items) {
    const row = ws.getRow(r);
    // Host: ID|Name|Pri|Tech|Scope|Ref|PRE|Data|Steps|Expected|Actual|Status
    [
      item.id,
      item.name,
      item.priority,
      item.technique,
      item.scope,
      item.ref,
      item.prerequisites,
      item.testData,
      item.steps,
      item.expectedResult,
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
const wsHl = wb.getWorksheet("Host-Landing-Public");
const wsHtTenant = wb.getWorksheet("Host-QuanTri-Tenant");
const wsIot = wb.getWorksheet("Host-ThietBi-IoT");
if (!wsHt || !wsHl || !wsHtTenant || !wsIot) throw new Error("Thiếu sheet");

let has = false;
wsHt.eachRow((row) => {
  if (String(row.getCell(1).value || "") === "HTCD_36") has = true;
});
wsHl.eachRow((row) => {
  if (String(row.getCell(1).value || "") === "HL_09") has = true;
});
if (has) {
  console.log(JSON.stringify({ skipped: true, reason: "Đã gen W7-B" }));
  process.exit(0);
}

const addedHt = appendHtcd(wsHt, htcdRows);
const addedHl = appendHost(wsHl, hostLanding);
const addedHtT = appendHost(wsHtTenant, hostTenant);
const addedIot = appendHost(wsIot, hostIot);

await wb.xlsx.writeFile(XLSX);
console.log(
  JSON.stringify(
    {
      sheets: {
        "CTT-HeThong-CaiDat": {
          added: addedHt,
          from: "HTCD_36",
          to: "HTCD_60",
        },
        "Host-Landing-Public": { added: addedHl, ids: ["HL_09", "HL_10"] },
        "Host-QuanTri-Tenant": { added: addedHtT, ids: ["HT_15"] },
        "Host-ThietBi-IoT": { added: addedIot, ids: ["HIOT_13"] },
      },
      total: addedHt + addedHl + addedHtT + addedIot,
    },
    null,
    2
  )
);

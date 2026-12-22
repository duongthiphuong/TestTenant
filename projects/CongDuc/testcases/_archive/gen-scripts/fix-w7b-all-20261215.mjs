/**
 * H-01 W7-B: sửa TẤT CẢ (user «tất cả»).
 *
 * #1  Authz: không Fail vì trang /Login HTTP 200 — chặn nội dung Admin/OIDC
 * #2  HTCD_38 PRE «có field số» mâu thuẫn Blocked — tìm trước, thiếu → Blocked
 * #3  Cancel/OIDC/reCaptcha: không editable → Blocked; lỡ Save → hoàn nguyên + Fail quy trình
 * #4  Steps thiếu URL đầy đủ (smoke/CROSS/authz)
 * #5  HTCD_42 XSS/fake key ghi rõ trong steps; HTCD_43 URL Settings + public
 * #6  HTCD_57 phân biệt Settings vs Tools AuditTrail bằng URL
 * #7  Host cổng scope: thống nhất Blocked text + cùng quyết định HL/HT/HIOT; HL_10 phụ thuộc
 * #8  Expected/steps khớp; C0/O0/V0 = control quan sát được trên UI
 */
import ExcelJS from "exceljs";
import path from "path";
import { fileURLToPath } from "url";

const XLSX = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "testcase_CongDuc.xlsx"
);
const UAT = "https://congduclangson.ddns.net/denkycung";
const HOST = "https://congduclangson.ddns.net";
const PRE = "QA-AUTOTEST-B";

const htcdPatches = {
  HTCD_36: {
    steps: `1. Mở ${UAT}/Admin/Settings/userLogin\n2. Ghi nhận từng control/nhãn UI (đăng ký, đổi MK, khóa sau sai… — chỉ những gì hiện)\n3. Chụp bằng chứng`,
    expectedResult:
      "1. HTTP 200 (hoặc redirect đúng màn)\n2–3. Liệt kê được control hiện có; không bịa số lần khóa / ngưỡng nếu UI không hiện số",
  },
  HTCD_37: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Settings/userLogin\n- Có ≥1 control đổi được trên UI (toggle/checkbox/select)`,
    testData:
      "Chỉ Cancel / thoát không Lưu; tuyệt đối không Save policy có thể khóa host_admin",
    steps: `1. Mở ${UAT}/Admin/Settings/userLogin — chọn 1 control C0 quan sát được; ghi trạng thái\n2. Đổi C0 trên UI\n3. Bấm Cancel hoặc đóng form không Lưu\n4. Mở lại ${UAT}/Admin/Settings/userLogin — đối chiếu C0`,
    expectedResult:
      "4. C0 khớp bước 1. Không có control đổi được → Blocked «UI read-only». UI bắt buộc Save mới đổi → không bấm Save; ghi nhận. Lỡ Save → hoàn nguyên ngay + Fail quy trình",
  },
  HTCD_38: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Settings/userLogin`,
    testData:
      "Input trống hoặc 'abc' trên field số nếu có; sau case cấu hình UAT phải như ban đầu",
    steps: `1. Mở ${UAT}/Admin/Settings/userLogin — tìm field số (vd lần sai tối đa)\n2. Không thấy field số → dừng, Blocked\n3. Có field: ghi giá trị gốc G0; nhập trống hoặc 'abc' → bấm Lưu\n4. Quan sát validation\n5. Cancel / sửa lại G0 và Lưu nếu đã lệch — UAT phải về G0`,
    expectedResult:
      "2. Không có field số → Blocked «UI không có field số»\n3–4. Trống/chữ → validation hoặc không lưu thành công\n5. UAT không còn giá trị lạ. Hệ chấp nhận 'abc' và lưu → Fail validation + hoàn nguyên",
  },
  HTCD_39: {
    steps: `1. Mở ${UAT}/Admin/Settings/userLogin\n2. Đọc nhãn/giá trị liên quan khóa tài khoản trên UI\n3. Ghi nhận đúng text/số UI hiện — không bịa expected số`,
    expectedResult:
      "[PENDING Q&A] 2–3. Chỉ ghi nhận theo UI; không Fail vì lệch ngưỡng chưa chốt PO (K-01)",
  },
  HTCD_40: {
    steps: `1. Mở ${UAT}/Admin/Settings/userLogin\n2. Đặt viewport 390×844\n3. Cuộn form\n4. Quan sát nút Lưu/Cancel — không bấm Save`,
    expectedResult:
      "3–4. Control đọc/bấm được; không che hoàn toàn",
  },
  HTCD_41: {
    steps: `1. Mở ${UAT}/Admin/Settings/recaptcha\n2. Quan sát Site Key / Secret Key trên UI\n3. Chụp bằng chứng (che secret nếu lộ plain)`,
    expectedResult:
      "1. HTTP 200\n2. Secret không hiện plain đầy đủ (masked/ẩn). Site Key có thể hiện — ghi nhận. Không sửa/lưu key",
  },
  HTCD_42: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Settings/recaptcha\n- Ghi nhận mask/giá trị Site Key (và Secret nếu UI hiện mask) trước khi đụng`,
    testData: `Chuỗi fake ${PRE}-FAKE-KEY — chỉ gõ rồi Cancel; không Save key UAT`,
    steps: `1. Mở ${UAT}/Admin/Settings/recaptcha — ghi nhận trạng thái key hiện tại (K0)\n2. Gõ ${PRE}-FAKE-KEY vào 1 ô key (Site hoặc Secret) nếu cho sửa\n3. Cancel / không Lưu\n4. Mở lại — đối chiếu K0`,
    expectedResult:
      "4. Key UAT khớp K0. Không sửa được ô → Blocked «UI không cho sửa key» (vẫn Pass phần không đổi). Lỡ Save → hoàn nguyên key thật + Fail quy trình",
  },
  HTCD_43: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Settings/recaptcha (chỉ đọc enable/keys)\n- Tab ẩn danh: ${UAT}/cong-duc`,
    testData:
      "Chỉ ghi nhận; không Fail bắt buộc phải có captcha trên public",
    steps: `1. Trên ${UAT}/Admin/Settings/recaptcha: ghi nhận enable/keys có hay không (không sửa)\n2. Tab ẩn danh mở ${UAT}/cong-duc\n3. Quan sát form công đức: có/không widget reCAPTCHA\n4. Ghi nhận khớp/không khớp với Settings`,
    expectedResult:
      "[PENDING Q&A / ghi nhận] 3–4. Có hoặc không widget — chỉ ghi nhận; không Pass/Fail bắt buộc phải có captcha",
  },
  HTCD_44: {
    steps: `1. Mở ${UAT}/Admin/Settings/recaptcha\n2. Viewport 390×844\n3. Cuộn form\n4. Quan sát control — không Save`,
    expectedResult:
      "3–4. Control bấm/đọc được; không che hoàn toàn",
  },
  HTCD_45: {
    steps: `1. Mở ${UAT}/Admin/Settings/admin\n2. Liệt kê control/nhãn UI\n3. Chụp bằng chứng`,
    expectedResult:
      "1. HTTP 200\n2–3. Có checklist control; empty/ít option vẫn Pass nếu trang ổn; không Save",
  },
  HTCD_46: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Settings/admin`,
    testData:
      "Cancel bắt buộc; không để UAT lệch cấu hình Admin shell",
    steps: `1. Mở ${UAT}/Admin/Settings/admin — chọn option O0 quan sát được; ghi trạng thái\n2. Đổi O0\n3. Cancel / không Lưu\n4. Mở lại đối chiếu O0`,
    expectedResult:
      "4. O0 khớp bước 1. Không có option đổi được → Blocked «UI read-only». Lỡ Save → hoàn nguyên + Fail quy trình",
  },
  HTCD_47: {
    prerequisites: `- Trình duyệt ẩn danh (không cookie session Admin)\n- URL ${UAT}/Admin/Settings/admin`,
    steps: `1. Ẩn danh mở ${UAT}/Admin/Settings/admin\n2. Ghi nhận URL cuối + HTTP + có/không form Login hay nội dung Settings admin`,
    expectedResult:
      "2. Redirect /Login (hoặc 401/403) — trang Login HTTP 200 vẫn Pass nếu không lộ nội dung Cài đặt Quản trị. Không được thấy form/control Settings admin khi chưa login → Fail",
  },
  HTCD_48: {
    steps: `1. Đăng nhập host_admin; mở ${UAT}/Admin/Settings/admin\n2. Viewport 390×844\n3. Cuộn trang\n4. Quan sát nút — không Save`,
    expectedResult:
      "3–4. Control bấm được; không che hoàn toàn",
  },
  HTCD_49: {
    steps: `1. Mở ${UAT}/Admin/OpenId/ServerConfiguration\n2. Ghi nhận control/endpoint/PKCE nếu UI hiện\n3. Chụp bằng chứng — không bấm Save`,
    expectedResult:
      "1. HTTP 200\n2–3. Trang ổn; liệt kê control quan sát được; tuyệt đối không Save",
  },
  HTCD_50: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/OpenId/ServerConfiguration\n- Ghi nhận 1 giá trị V0 hiển thị trước khi đụng`,
    testData: "Cancel only — không Save OIDC Server",
    steps: `1. Mở ${UAT}/Admin/OpenId/ServerConfiguration — ghi V0 (1 field quan sát được)\n2. Không có field sửa được → Blocked\n3. Có: sửa nhẹ trên UI (không Save)\n4. Cancel / thoát\n5. Mở lại đối chiếu V0`,
    expectedResult:
      "2. Không field sửa được → Blocked «UI read-only»\n5. V0 không đổi. Lỡ Save → hoàn nguyên ngay + Fail quy trình (nguy hiểm OIDC)",
  },
  HTCD_51: {
    prerequisites: `- Trình duyệt ẩn danh\n- ${UAT}/Admin/OpenId/ServerConfiguration`,
    steps: `1. Ẩn danh mở ${UAT}/Admin/OpenId/ServerConfiguration\n2. Ghi nhận URL cuối + có/không nội dung cấu hình OIDC Server`,
    expectedResult:
      "2. Redirect /Login hoặc 401/403; Login HTTP 200 OK nếu không lộ cấu hình Server. Thấy form/endpoint OIDC khi chưa login → Fail",
  },
  HTCD_52: {
    steps: `1. Đăng nhập host_admin; mở ${UAT}/Admin/OpenId/ServerConfiguration\n2. Viewport 390×844\n3. Cuộn form\n4. Quan sát — không Save`,
    expectedResult:
      "3–4. Đọc được; không che hoàn toàn",
  },
  HTCD_53: {
    steps: `1. Mở ${UAT}/Admin/OpenId/ValidationConfiguration\n2. Ghi nhận control (authority/audience… nếu UI hiện)\n3. Chụp bằng chứng — không Save`,
    expectedResult:
      "1. HTTP 200\n2–3. Trang ổn; secret không lộ plain nếu UI có secret; không Save",
  },
  HTCD_54: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/OpenId/ValidationConfiguration`,
    testData: "Cancel only — không Save Token Validation",
    steps: `1. Mở ${UAT}/Admin/OpenId/ValidationConfiguration — ghi V0\n2. Không field sửa được → Blocked\n3. Có: sửa nhẹ UI\n4. Cancel\n5. Mở lại đối chiếu V0`,
    expectedResult:
      "2. Blocked «UI read-only» nếu không sửa được\n5. V0 không đổi. Lỡ Save → hoàn nguyên + Fail quy trình",
  },
  HTCD_55: {
    prerequisites: `- Trình duyệt ẩn danh\n- ${UAT}/Admin/OpenId/ValidationConfiguration`,
    steps: `1. Ẩn danh mở ${UAT}/Admin/OpenId/ValidationConfiguration\n2. Ghi nhận URL cuối + có/không nội dung Token Validation`,
    expectedResult:
      "2. Redirect /Login hoặc 401/403; Login HTTP 200 OK nếu không lộ cấu hình Validation. Thấy form cấu hình khi chưa login → Fail",
  },
  HTCD_56: {
    steps: `1. Đăng nhập host_admin; mở ${UAT}/Admin/OpenId/ValidationConfiguration\n2. Viewport 390×844\n3. Cuộn\n4. Quan sát — không Save`,
    expectedResult:
      "3–4. Đọc được; không che hoàn toàn",
  },
  HTCD_57: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Settings/AuditTrail\n- Không mở nhầm ${UAT}/Admin/AuditTrail (Tools)`,
    testData: "Chỉ đọc Settings; không Save",
    steps: `1. Mở ${UAT}/Admin/Settings/AuditTrail\n2. Xác nhận URL chứa Settings/AuditTrail (không phải /Admin/AuditTrail thuần Tools)\n3. Liệt kê control/tùy chọn ghi audit\n4. Chụp bằng chứng — không Save`,
    expectedResult:
      "1. HTTP 200\n2. Đúng màn Settings (path có Settings)\n3–4. Checklist control; không Save phá cấu hình",
  },
  HTCD_58: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Settings/AuditTrail`,
    steps: `1. Mở ${UAT}/Admin/Settings/AuditTrail — ghi O0\n2. Không option đổi được → Blocked\n3. Có: đổi O0 → Cancel\n4. Mở lại đối chiếu O0`,
    expectedResult:
      "2. Blocked «UI read-only/empty» nếu không đổi được\n4. O0 khớp bước 1. Lỡ Save → hoàn nguyên + Fail quy trình",
  },
  HTCD_59: {
    prerequisites: `- Trình duyệt ẩn danh\n- ${UAT}/Admin/Settings/AuditTrail`,
    steps: `1. Ẩn danh mở ${UAT}/Admin/Settings/AuditTrail\n2. Ghi nhận URL cuối + có/không nội dung Audit Settings`,
    expectedResult:
      "2. Redirect /Login hoặc 401/403; Login HTTP 200 OK nếu không lộ Settings Audit. Thấy control Audit Settings khi chưa login → Fail",
  },
  HTCD_60: {
    steps: `1. Đăng nhập host_admin; mở ${UAT}/Admin/Settings/AuditTrail\n2. Viewport 390×844\n3. Cuộn\n4. Quan sát — không Save`,
    expectedResult:
      "3–4. Đọc được; không che hoàn toàn",
  },
};

/** Host sheet col map: 7=PRE 8=data 9=steps 10=expected */
const hostPatches = {
  HL_09: {
    prerequisites: `- Xác nhận với QA lead: W7-B có mở scope Host hay không (cùng quyết định với HT_15, HIOT_13)\n- Không cần đăng nhập nếu chỉ kiểm tra cổng`,
    testData: "Quyết định mở scope Host: Có / Không — ghi nguồn (chat/QA lead)",
    steps: `1. Đọc quyết định mở scope Host cho W7-B (khớp HT_15 / HIOT_13)\n2. Nếu Không: đánh Blocked HL_01–08 và HL_10 kèm «Host ngoài D-04 — chờ mở scope»\n3. Nếu Có: Pass cổng này; được phép chạy HL_01–08 và HL_10`,
    expectedResult:
      "2. Chưa mở scope → Blocked «Host ngoài D-04 — chờ mở scope» (không Fail Landing)\n3. Đã mở scope → Pass cổng; batch Landing được chạy",
  },
  HL_10: {
    prerequisites: `- HL_09 đã chạy\n- Chỉ khi HL_09 Pass (đã mở scope)\n- Mở ${HOST}/`,
    steps: `1. Nếu HL_09 Blocked → Blocked theo scope (không Fail viewport)\n2. Mở ${HOST}/\n3. Viewport 390×844\n4. Cuộn hero/CTA — quan sát`,
    expectedResult:
      "1. Scope chưa mở → Blocked «Host ngoài D-04 — chờ mở scope»\n4. CTA/hero đọc/bấm được; không che hoàn toàn",
  },
  HT_15: {
    prerequisites: `- Cùng quyết định scope Host với HL_09 / HIOT_13\n- Tài khoản host_admin chỉ dùng khi đã mở scope`,
    testData: "Mở scope: Có / Không — ghi nguồn",
    steps: `1. Xác nhận scope Host (khớp HL_09)\n2. Không mở → Blocked HT_01–14 kèm «Host ngoài D-04 — chờ mở scope»\n3. Có mở → Pass cổng; cho phép chạy batch HT trên ${HOST}/admin`,
    expectedResult:
      "2. Blocked «Host ngoài D-04 — chờ mở scope» (không Fail)\n3. Pass cổng khi đã mở scope",
  },
  HIOT_13: {
    prerequisites: `- Cùng quyết định scope Host với HL_09 / HT_15\n- E2E IoT cần thiết bị/seed — thiếu thì Blocked từng case E2E (không Fail đoán)`,
    testData: "Scope Host + tình trạng thiết bị/seed UAT",
    ref: `${HOST}/Admin/Devices`,
    steps: `1. Xác nhận scope Host (khớp HL_09)\n2. Không mở → Blocked HIOT_01–12 kèm «Host ngoài D-04 — chờ mở scope»\n3. Có mở nhưng thiếu thiết bị/seed: E2E HIOT_03/04/07/10/12 → Blocked «thiếu thiết bị/seed»; smoke màn (nếu vào được) vẫn chạy\n4. Đủ scope + điều kiện → Pass cổng`,
    expectedResult:
      "2. Blocked «Host ngoài D-04 — chờ mở scope»\n3. Không Fail vì thiếu thiết bị khi chưa seed\n4. Có scope (+ seed nếu E2E) → Pass cổng",
  },
};

const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(XLSX);
const wsHt = wb.getWorksheet("CTT-HeThong-CaiDat");
const updated = [];

const htMap = {
  ref: 2,
  caseName: 3,
  priority: 4,
  prerequisites: 5,
  testData: 6,
  steps: 7,
  expectedResult: 8,
  technique: 9,
  coverage: 10,
};

for (const [id, patch] of Object.entries(htcdPatches)) {
  let found = false;
  wsHt.eachRow((row) => {
    if (String(row.getCell(1).value || "") !== id) return;
    found = true;
    for (const [k, v] of Object.entries(patch)) {
      if (!(k in htMap)) throw new Error(`${id} bad key ${k}`);
      row.getCell(htMap[k]).value = v;
    }
    row.commit();
    updated.push(id);
  });
  if (!found) throw new Error(`Missing ${id}`);
}

const hostMap = {
  name: 2,
  priority: 3,
  technique: 4,
  scope: 5,
  ref: 6,
  prerequisites: 7,
  testData: 8,
  steps: 9,
  expectedResult: 10,
};

const hostSheets = {
  HL_09: "Host-Landing-Public",
  HL_10: "Host-Landing-Public",
  HT_15: "Host-QuanTri-Tenant",
  HIOT_13: "Host-ThietBi-IoT",
};

for (const [id, patch] of Object.entries(hostPatches)) {
  const ws = wb.getWorksheet(hostSheets[id]);
  let found = false;
  ws.eachRow((row) => {
    if (String(row.getCell(1).value || "") !== id) return;
    found = true;
    for (const [k, v] of Object.entries(patch)) {
      if (!(k in hostMap)) throw new Error(`${id} bad key ${k}`);
      row.getCell(hostMap[k]).value = v;
    }
    row.commit();
    updated.push(id);
  });
  if (!found) throw new Error(`Missing ${id}`);
}

await wb.xlsx.writeFile(XLSX);
console.log(JSON.stringify({ updated: updated.length, ids: updated }, null, 2));

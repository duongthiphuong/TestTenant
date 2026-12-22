/**
 * H-01 W6-B: sửa TẤT CẢ (user «tất cả»).
 *
 * #1  Thứ tự phụ thuộc: PQA_53 tự tạo user+role (sau PQA_44/49 đã xóa);
 *     HTCD_27/28 · PQA_43/44 · PQA_47/49 siết «chạy trước xóa» / tạo trong case
 * #2  PRE thiếu URL đầy đủ (24–28, 31–34, 40–44, 47–49, 51–54…)
 * #3  XSS steps/data thiếu chuỗi đầy đủ (PQA_42, PQA_48)
 * #4  R-38: «app/user/role B» mơ hồ → ClientId/username/tên tiền tố rõ; không đụng ngoài B
 * #5  Confirm xóa: Fail AUDIT thống nhất (28,34,44,49,54)
 * #6  Validate trống vs trùng: trống bắt validation; trùng [PENDING]
 * #7  Expected/steps khớp số bước
 * #8  PQA_54 cleanup URL đủ 4 màn + confirm khi xóa sót
 */
import ExcelJS from "exceljs";
import path from "path";
import { fileURLToPath } from "url";

const XLSX = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "testcase_CongDuc.xlsx"
);
const UAT = "https://congduclangson.ddns.net/denkycung";
const PRE = "QA-AUTOTEST-B";

const patches = {
  HTCD_23: {
    testData: `Chỉ quan sát list; tuyệt đối không Edit/Xóa app ngoài tiền tố ${PRE}`,
    expectedResult:
      "1. HTTP 200 (hoặc redirect đúng màn)\n2–3. List hoặc empty an toàn; Client Secret không hiện plain trên list (masked/ẩn OK)\n4. Có bằng chứng",
  },
  HTCD_24: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/OpenId/Application\n- Có nút tạo Application`,
    testData: `ClientId/Name: ${PRE}-OIDC-<timestamp>; Redirect URI test (vd https://example.invalid/cb); Type mặc định UI; không sửa app ngoài B`,
    steps: `1. Mở ${UAT}/Admin/OpenId/Application\n2. Bấm tạo Application\n3. Điền ClientId/Name ${PRE}-OIDC-<timestamp> + trường bắt buộc tối thiểu\n4. Lưu\n5. Tìm lại trên list theo ClientId vừa tạo`,
    expectedResult:
      "1. HTTP 200\n4–5. Tạo OK; đúng 1 dòng ClientId tiền tố QA-AUTOTEST-B-OIDC. Thiếu nút tạo → Blocked «UI không cho tạo»",
  },
  HTCD_25: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/OpenId/Application\n- Chạy sau HTCD_24: đã có app ClientId ${PRE}-OIDC-* (tạo trong case nếu thiếu; không dùng app ngoài B)`,
    testData: `Chỉ Edit đúng ClientId ${PRE}-OIDC-*; DisplayName mới = ${PRE}-OIDC-EDIT-<timestamp>`,
    steps: `1. Tìm app ClientId ${PRE}-OIDC-* (tạo mới như HTCD_24 nếu thiếu)\n2. Mở Edit\n3. Đổi DisplayName thành ${PRE}-OIDC-EDIT-<timestamp> (hoặc Redirect URI test)\n4. Lưu\n5. Mở lại Edit/list xác nhận`,
    expectedResult:
      "4–5. Thay đổi lưu đúng trên app B. Không tìm/tạo được app B → Blocked phụ thuộc HTCD_24",
  },
  HTCD_26: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/OpenId/Application → form tạo\n- Nên có app B từ HTCD_24 để thử trùng (nếu chưa có: bỏ bước trùng, ghi nhận)`,
    testData: `ClientId trống; ClientId trùng đúng ClientId ${PRE}-OIDC-* đã tạo (nếu có)`,
    steps: `1. Mở form tạo Application\n2. Để trống ClientId (và field bắt buộc khác nếu UI yêu cầu) → Lưu\n3. Nếu đã có app B: tạo mới với cùng ClientId B → Lưu\n4. Ghi nhận thông báo/validation từng bước`,
    expectedResult:
      "2. ClientId trống → không tạo thành công; có validation/thông báo (không 500)\n3. Trùng ClientId → [PENDING Q&A] ghi nhận chặn hay cho tạo; không Fail theo giả định bịa\n4. Có bằng chứng",
  },
  HTCD_27: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/OpenId/Application\n- Chạy sau HTCD_24 và trước HTCD_28: còn app ClientId ${PRE}-OIDC-*`,
    testData: `Toggle Enable/Disable chỉ trên app ${PRE}-OIDC-*`,
    steps: `1. Tìm app ${PRE}-OIDC-*\n2. Đổi trạng thái Enable/Disable trên đúng app B\n3. Lưu/áp dụng\n4. Mở lại xác nhận\n5. Trả về trạng thái an toàn trước khi sang HTCD_28`,
    expectedResult:
      "3–4. Trạng thái đổi đúng trên app B; không 500. Không có control Enable → Blocked «UI không có Enable». Không còn app B → Blocked phụ thuộc HTCD_24 (chạy trước HTCD_28)",
  },
  HTCD_28: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/OpenId/Application\n- Có app ${PRE}-OIDC-* (từ HTCD_24 hoặc tạo ${PRE}-OIDC-DEL-<timestamp> trong case)`,
    testData: `Chỉ xóa ClientId tiền tố ${PRE}-OIDC; tuyệt đối không xóa app khác`,
    steps: `1. Đảm bảo có app B: dùng ClientId từ HTCD_24 hoặc tạo ${PRE}-OIDC-DEL-<timestamp>\n2. Chọn Xóa đúng app B\n3. Quan sát hộp thoại xác nhận — chọn Đồng ý\n4. Tìm lại ClientId B trên list\n5. Xác nhận không đụng app ngoài B`,
    expectedResult:
      "3. Phải có confirm trước khi xóa; không confirm mà xóa ngay → Fail AUDIT\n4. App B không còn trên list\n5. Không xóa app ngoài tiền tố QA-AUTOTEST-B",
  },
  HTCD_30: {
    testData: `Chỉ quan sát; không sửa/xóa scope ngoài ${PRE}`,
  },
  HTCD_31: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/OpenId/Scope\n- Có nút tạo Scope`,
    testData: `Name: ${PRE}-scope-<timestamp>; Description ngắn; không sửa scope hệ thống`,
    steps: `1. Mở ${UAT}/Admin/OpenId/Scope\n2. Bấm tạo Scope\n3. Điền Name ${PRE}-scope-<timestamp> + bắt buộc\n4. Lưu\n5. Tìm Name vừa tạo trên list`,
    expectedResult:
      "1. HTTP 200\n4–5. Scope B có trên list (Name tiền tố QA-AUTOTEST-B-scope). Không nút tạo → Blocked «UI không cho tạo»",
  },
  HTCD_32: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/OpenId/Scope\n- Chạy sau HTCD_31: có scope Name ${PRE}-scope-* (tạo nếu thiếu; không dùng scope ngoài B)`,
    testData: `Description mới = ${PRE}-scope-EDIT-<timestamp>`,
    steps: `1. Tìm scope ${PRE}-scope-*\n2. Edit\n3. Đổi Description thành ${PRE}-scope-EDIT-<timestamp>\n4. Lưu và mở lại`,
    expectedResult:
      "4. Mô tả mới được lưu trên scope B. Không có scope B → Blocked phụ thuộc HTCD_31",
  },
  HTCD_33: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/OpenId/Scope → form tạo\n- Nên có scope B từ HTCD_31 để thử trùng`,
    testData: `Name trống; Name trùng ${PRE}-scope-* (nếu có)`,
    steps: `1. Mở form tạo Scope\n2. Để trống Name → Lưu\n3. Nếu có scope B: tạo với cùng Name B → Lưu\n4. Ghi nhận validation`,
    expectedResult:
      "2. Name trống → không tạo thành công; có validation/thông báo\n3. Trùng Name → [PENDING Q&A] ghi nhận; không Fail đoán rule\n4. Có bằng chứng",
  },
  HTCD_34: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/OpenId/Scope\n- Có scope ${PRE}-scope-* (từ HTCD_31 hoặc tạo ${PRE}-scope-DEL-<timestamp>)`,
    testData: `Chỉ xóa Name tiền tố ${PRE}-scope; không xóa scope hệ thống`,
    steps: `1. Đảm bảo có scope B (tạo DEL nếu thiếu)\n2. Bấm Xóa đúng scope B\n3. Quan sát confirm — Đồng ý\n4. Tìm lại Name B\n5. Xác nhận không xóa scope ngoài B`,
    expectedResult:
      "3. Phải có confirm trước khi xóa; không confirm mà xóa ngay → Fail AUDIT\n4. Scope B hết trên list\n5. Không xóa scope ngoài tiền tố QA-AUTOTEST-B",
  },
  PQA_39: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Users/Index\n- Có nút Thêm người dùng`,
    testData: `Username ${PRE}-user-<timestamp>; email ${PRE}-user-<timestamp>@example.invalid; password theo rule form UI; gán role CongTacVien (hoặc 1 role quan sát được trên UI)`,
    steps: `1. Mở ${UAT}/Admin/Users/Index → Thêm người dùng\n2. Điền Username/email tiền tố B + password + gán 1 role\n3. Lưu\n4. Tìm theo username vừa tạo`,
    expectedResult:
      "3–4. User B tạo OK; list có đúng username tiền tố QA-AUTOTEST-B-user. Thiếu field bắt buộc → Fail kèm tên field UI",
  },
  PQA_40: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Users/Index\n- Chạy sau PQA_39 và trước PQA_44: còn user ${PRE}-user-*`,
    testData: `Chỉ Edit username ${PRE}-user-*; đổi role quan sát được hoặc field cho phép trên UI`,
    steps: `1. Tìm user ${PRE}-user-*\n2. Mở Edit\n3. Đổi 1 role hoặc field cho phép\n4. Lưu\n5. Mở lại xác nhận`,
    expectedResult:
      "4–5. Thay đổi lưu trên user B. Không còn user B → Blocked phụ thuộc PQA_39 (chạy trước PQA_44)",
  },
  PQA_41: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Users/Create (hoặc Thêm từ Index)\n- Nên còn user B từ PQA_39 để thử trùng`,
    testData: `Username trống; username trùng đúng ${PRE}-user-* (nếu còn)`,
    steps: `1. Mở form tạo user\n2. Để trống username → Lưu\n3. Nếu còn user B: tạo với cùng username B → Lưu\n4. Ghi nhận validation`,
    expectedResult:
      "2. Username trống → không tạo thành công; có validation/thông báo\n3. Trùng username → [PENDING Q&A] ghi nhận; không Fail đoán\n4. Có bằng chứng",
  },
  PQA_42: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Users/Create hoặc Edit user B\n- Chạy trước PQA_44`,
    testData: `Username ${PRE}-user-XSS-<timestamp> (nếu tạo mới) hoặc Edit user B; DisplayName = ${PRE}-XSS<script>alert(1)</script>`,
    steps: `1. Tạo user mới Username ${PRE}-user-XSS-<timestamp> (hoặc Edit user B còn sống)\n2. Đặt DisplayName = ${PRE}-XSS<script>alert(1)</script>\n3. Điền field bắt buộc khác nếu cần → Lưu\n4. Xem list/detail DisplayName`,
    expectedResult:
      "4. Không popup/alert; text escape hoặc bị từ chối; không HTTP 500. Bản ghi XSS (nếu tạo được) xóa ở PQA_44",
  },
  PQA_43: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Users/Index\n- Chạy sau PQA_39 và trước PQA_44: còn ≥1 user ${PRE}-user-* active`,
    testData: `Toggle trạng thái chỉ trên username ${PRE}-user-*`,
    steps: `1. Tìm user ${PRE}-user-*\n2. Đổi trạng thái Disable/Enable trên đúng user B\n3. Lưu\n4. Xác nhận trên list/filter\n5. Bật lại Active nếu cần trước PQA_44/53`,
    expectedResult:
      "3–4. Trạng thái đổi trên user B. Không có control → Blocked «UI không có Disable». Không còn user B → Blocked (trước PQA_44)",
  },
  PQA_44: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Users/Index\n- Có user tiền tố ${PRE}-user (từ PQA_39/42 hoặc tạo ${PRE}-user-DEL-<timestamp> trong case)`,
    testData: `Chỉ xóa username tiền tố ${PRE}-user; không xóa host_admin / user ngoài B`,
    steps: `1. Đảm bảo có user B để xóa (dùng user từ PQA_39/42 hoặc tạo ${PRE}-user-DEL-<timestamp>)\n2. Bấm Xóa đúng user B\n3. Quan sát confirm — Đồng ý\n4. Tìm lại username B\n5. Xác nhận không xóa user ngoài B\n6. Ghi chú: PQA_53 sẽ tự tạo lại user+role nếu cần CROSS`,
    expectedResult:
      "3. Phải có confirm trước khi xóa; không confirm mà xóa ngay → Fail AUDIT\n4. User B không còn\n5. Không xóa host_admin / user ngoài QA-AUTOTEST-B",
  },
  PQA_46: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Roles/Index`,
    testData: `Clone từ CongTacVien (hoặc role quan sát được trên UI) → tên ${PRE}-Role-<timestamp>; không đổi tên/xóa role hệ thống`,
    steps: `1. Mở ${UAT}/Admin/Roles/Index\n2. Clone role nguồn quan sát được\n3. Đặt tên ${PRE}-Role-<timestamp> → Lưu\n4. Kiểm tra list có role B\n5. Mở role gốc — tên/quyền gốc không bị đổi ngoài quan sát`,
    expectedResult:
      "3–4. Role B tạo OK (tên tiền tố QA-AUTOTEST-B-Role)\n5. Role gốc còn, không bị đổi tên. Không nút Clone → Blocked «UI không có Clone»",
  },
  PQA_47: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Roles/Index\n- Chạy sau PQA_46 và trước PQA_49: còn role ${PRE}-Role-*`,
    testData: `Chỉ sửa permission trên role ${PRE}-Role-*; ghi nhận đúng 1 quyền có nhãn trên UI`,
    steps: `1. Tìm role ${PRE}-Role-*\n2. Edit — ghi nhận trạng thái 1 checkbox permission\n3. Đổi trạng thái checkbox đó → Lưu\n4. Mở lại xác nhận đã đổi\n5. Đổi lại trạng thái ban đầu → Lưu`,
    expectedResult:
      "4. Permission đổi đúng trên role B (theo nhãn UI đã ghi)\n5. Hoàn nguyên OK. Không còn role B → Blocked phụ thuộc PQA_46 (trước PQA_49)",
  },
  PQA_48: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Roles/Index\n- UI có Clone; chạy trước PQA_49`,
    testData: `Tên clone = ${PRE}-Role-XSS<img src=x onerror=alert(1)>`,
    steps: `1. Clone một role nguồn\n2. Đặt tên = ${PRE}-Role-XSS<img src=x onerror=alert(1)>\n3. Lưu\n4. Xem list tên role`,
    expectedResult:
      "4. Không alert/script; text escape hoặc bị từ chối. Nếu tạo được → xóa ở PQA_49",
  },
  PQA_49: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Roles/Index\n- Có role ${PRE}-Role-* (từ PQA_46/48 hoặc tạo clone ${PRE}-Role-DEL-<timestamp>)`,
    testData: `Chỉ xóa tên tiền tố ${PRE}-Role; không xóa Administrator / QuanLyCongDuc / role ngoài B`,
    steps: `1. Đảm bảo có role B (clone DEL nếu thiếu)\n2. Bấm Xóa đúng role B\n3. Quan sát confirm — Đồng ý\n4. Tìm lại tên role B\n5. Xác nhận role hệ thống vẫn còn\n6. Ghi chú: PQA_53 tự tạo lại role+user nếu cần`,
    expectedResult:
      "3. Phải có confirm trước khi xóa; không confirm mà xóa ngay → Fail AUDIT\n4. Role B hết\n5. Không xóa Administrator / QuanLyCongDuc / role ngoài QA-AUTOTEST-B",
  },
  PQA_51: {
    prerequisites: `- Đăng nhập host_admin\n- Mở sheet Cau-hoi-can-chot (Q-04 / Q-CONGDUC-04) và ${UAT}/Admin/Roles/Index để đối chiếu list role UI`,
    testData: "Trạng thái Q-04: chưa chốt hoặc đã chốt (ghi rõ nguồn). Đối chiếu PQA_15–31 chỉ khi đã có ma trận",
    steps: `1. Kiểm tra Cau-hoi-can-chot / chat QA lead về Q-04\n2. Mở ${UAT}/Admin/Roles/Index ghi nhận role đang có trên UI\n3. Chưa chốt Q-04: đánh Blocked cho assert chi tiết quyền ngoài quan sát UI (PQA_15–31)\n4. Đã chốt: đối chiếu expected PQA_15–31 với ma trận; lệch → Fail kèm role/permission (H-01 riêng nếu cần sửa hàng cũ)`,
    expectedResult:
      "3. Chưa Q-04 → Blocked «Chờ Q-04 ma trận role» (không Fail đoán quyền)\n4. Có Q-04 → expected khớp ma trận + UI; lệch → Fail kèm role/permission",
  },
  PQA_52: {
    prerequisites: `- Đọc Q-RV-30 trên sheet Cau-hoi-can-chot\n- Đăng nhập host_admin trên ${UAT}\n- Xác định có/không admin tenant riêng + tenant đối chiếu (vd denmaudongdang)`,
    testData: "Tài khoản tenant theo Q-RV-30 khi QA lead cung cấp; không bịa account",
    steps: `1. Kiểm tra account.md / QA lead: admin tenant A + tenant B đối chiếu\n2. Thiếu → ghi Blocked trên PQA_37 và PQA_38 kèm «Q-RV-30 thiếu tài khoản tenant»\n3. Đủ → chạy lại đúng steps PQA_37 (cách ly dữ liệu) và PQA_38 (URL tenant khác)\n4. Chụp bằng chứng Pass/Fail/Blocked`,
    expectedResult:
      "2. Thiếu account → Blocked «Q-RV-30 thiếu tài khoản tenant» (không Fail)\n3–4. Đủ account → Pass/Fail theo expected PQA_37/38",
  },
  PQA_53: {
    prerequisites: `- Đăng nhập host_admin trên ${UAT}\n- Chạy sau khi hiểu PQA_44/49 có thể đã xóa user/role B → trong case này TỰ tạo lại\n- Chạy trước PQA_54 cleanup`,
    testData: `Trong case: clone role ${PRE}-Role-CROSS-<timestamp> (bớt 1 permission quan sát được nếu UI cho); tạo user ${PRE}-user-CROSS-<timestamp> gán đúng role CROSS; password theo form`,
    steps: `1. Mở ${UAT}/Admin/Roles/Index — clone role → tên ${PRE}-Role-CROSS-<timestamp>; (tuỳ chọn) tắt 1 permission thấy trên UI → Lưu\n2. Mở ${UAT}/Admin/Users/Index — tạo ${PRE}-user-CROSS-<timestamp> gán đúng role CROSS → Lưu\n3. Đăng xuất host_admin; đăng nhập bằng user CROSS vừa tạo\n4. Mở ${UAT}/Admin — ghi nhận sidebar/menu thấy vs ẩn/403 khi mở URL mục không phép\n5. Đăng xuất; đăng nhập lại host_admin\n6. Không bắt buộc xóa ở đây (PQA_54 dọn); nếu xóa sớm thì vẫn Pass phần quan sát bước 4`,
    expectedResult:
      "2. User+role CROSS tạo OK\n4. Phạm vi menu/URL khớp quan sát UI (mục đã tắt permission → ẩn hoặc 403/redirect); không bịa tên permission ngoài UI. Không tạo được user/role → Blocked «UI không cho tạo». Không đăng nhập được user CROSS → Fail kèm lý do",
  },
  PQA_54: {
    prerequisites: `- Đăng nhập host_admin\n- Đã chạy các case tạo B trong W6-B (Applications/Scopes/Users/Roles/CROSS)`,
    testData: `Tìm chuỗi ${PRE} trên 4 màn; chỉ xóa bản ghi tiền tố B`,
    steps: `1. Mở ${UAT}/Admin/Users/Index — tìm/xóa còn sót username ${PRE}-* (có confirm)\n2. Mở ${UAT}/Admin/Roles/Index — xóa còn sót ${PRE}-Role-* (có confirm; không đụng role hệ thống)\n3. Mở ${UAT}/Admin/OpenId/Application — xóa còn sót ${PRE}-OIDC-*\n4. Mở ${UAT}/Admin/OpenId/Scope — xóa còn sót ${PRE}-scope-*\n5. Chụp list sau dọn (không còn dòng B)`,
    expectedResult:
      "1–4. Mỗi lần xóa phải có confirm; thiếu confirm mà xóa ngay → Fail AUDIT. Không còn bản ghi tiền tố QA-AUTOTEST-B (hoặc Blocked «UI không cho xóa» kèm ID)\n5. Có bằng chứng list sạch phần B",
  },
};

const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(XLSX);

const sheets = {
  HTCD: wb.getWorksheet("CTT-HeThong-CaiDat"),
  PQA: wb.getWorksheet("Phan-quyen-Va-Audit"),
};

const updated = [];
for (const [id, patch] of Object.entries(patches)) {
  const ws = id.startsWith("HTCD") ? sheets.HTCD : sheets.PQA;
  let found = false;
  ws.eachRow((row) => {
    if (String(row.getCell(1).value || "") !== id) return;
    found = true;
    const map = {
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
    for (const [k, v] of Object.entries(patch)) {
      if (!(k in map)) throw new Error(`${id} bad key ${k}`);
      row.getCell(map[k]).value = v;
    }
    row.commit();
    updated.push(id);
  });
  if (!found) throw new Error(`Missing ${id}`);
}

await wb.xlsx.writeFile(XLSX);
console.log(JSON.stringify({ updated: updated.length, ids: updated }, null, 2));

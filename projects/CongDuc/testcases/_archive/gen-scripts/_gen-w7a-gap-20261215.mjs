/**
 * W7-A gap sâu — user «gen» (= Duyệt W7-A, gen) — wave A cuối
 */
import ExcelJS from "exceljs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const XLSX = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "testcase_CongDuc.xlsx"
);

const ADMIN =
  "UAT https://congduclangson.ddns.net/denkycung; đăng nhập alias host_admin";
const SNAP =
  "⚠ Snapshot trước mọi đổi; ★ hoàn tác + F5 khớp snapshot trước khi Pass. Lệch = CLEANUP_FAILED. Không đụng URL/host production. Báo B nếu đụng cấu hình dùng chung.";
const PRE = `${ADMIN}; ${SNAP}`;
const PRE_RO = `${ADMIN}; ưu tiên chỉ đọc`;

function findRow(ws, id) {
  let found = null;
  ws.eachRow((r, i) => {
    if (i === 1) return;
    if (String(r.getCell(1).value || "").trim() === id) found = { r, i };
  });
  return found;
}

function writeGroup(ws, rowNum, title) {
  const row = ws.getRow(rowNum);
  row.getCell(1).value = title;
  try {
    ws.mergeCells(rowNum, 1, rowNum, 12);
  } catch {
    /* ignore */
  }
  row.font = { bold: true };
  row.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FFC6EFCE" },
  };
  row.commit();
}

function set(r, c, v) {
  r.getCell(c).value = v;
  r.getCell(c).alignment = { wrapText: true, vertical: "top" };
}

function writeTc(ws, rowNum, t) {
  const row = ws.getRow(rowNum);
  [
    t.id,
    t.ref,
    t.caseName,
    t.priority,
    t.prerequisites,
    t.testData,
    t.steps,
    t.expectedResult,
    t.technique,
    t.coverage,
    "",
    "",
  ].forEach((v, i) => set(row, i + 1, v));
  row.commit();
}

async function appendBlock(ws, groupTitle, cases, log) {
  let rowNum = (ws.lastRow?.number || 1) + 1;
  writeGroup(ws, rowNum, groupTitle);
  rowNum++;
  let n = 0;
  for (const t of cases) {
    if (findRow(ws, t.id)) {
      log.push(`SKIP ${t.id}`);
      continue;
    }
    writeTc(ws, rowNum, t);
    rowNum++;
    n++;
    log.push(`ADD ${t.id}`);
  }
  return n;
}

const GEN = [
  {
    id: "GEN_04",
    ref: "/Admin/Settings/general · site name",
    caseName:
      "[Tổng quát] Đổi Site name / Tên site (đúng nhãn UI) — Lưu — F5; ★ hoàn tác snapshot — không đụng Base URL",
    priority: "P0",
    prerequisites: PRE,
    testData: "Giá trị thử QA-AUTOTEST-A-GEN-04; không sửa URL/host",
    steps: `0. Snapshot toàn bộ field sẽ đụng (đặc biệt URL/host — không đụng)
1. Đổi đúng 1 field tên site
2. Lưu — F5
3. ★ Hoàn tác snapshot — F5
4. Xác nhận URL/host không đổi suốt case`,
    expectedResult:
      "Tên thử giữ sau F5; cuối = snapshot. URL/host không đổi. Lệch → CLEANUP_FAILED.",
    technique: "ST",
    coverage: "Happy path",
  },
  {
    id: "GEN_05",
    ref: "page title",
    caseName:
      "[Tổng quát] Đổi Page title / Tiêu đề trang (nếu có) — Lưu — F5; ★ hoàn tác",
    priority: "P1",
    prerequisites: PRE,
    testData: "QA-AUTOTEST-A-GEN-05",
    steps: `0. Snapshot
1. Đổi title — Lưu — F5
2. ★ Hoàn tác`,
    expectedResult:
      "Cuối = snapshot. Không có field → Not test.",
    technique: "ST",
    coverage: "Positive",
  },
  {
    id: "GEN_06",
    ref: "EG",
    caseName:
      "[Tổng quát] Lưu khi xóa trắng field bắt buộc tên site — lỗi hoặc khôi phục",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Tên site trống; ★ hoàn tác nếu lỡ lưu",
    steps: `0. Snapshot
1. Xóa trắng tên — Lưu
2. ★ Hoàn tác nếu cần`,
    expectedResult:
      "Không lưu trống / lỗi tiếng Việt. Hoàn tác nếu lỡ.",
    technique: "EG",
    coverage: "Validation",
  },
  {
    id: "GEN_07",
    ref: "cấm URL",
    caseName:
      "[Tổng quát] CẤM đổi Base URL / domain trong case — chỉ xác nhận field tồn tại (đọc)",
    priority: "P0",
    prerequisites: PRE_RO,
    testData: "Field URL nếu có — chỉ đọc",
    steps: `1. Tìm field URL/Base address
2. Ghi nhận có/không — không sửa
3. Chụp`,
    expectedResult:
      "Chỉ đọc. Có sửa URL trong case → Fail quy trình.",
    technique: "EG",
    coverage: "Security",
  },
];

const DBG = [
  {
    id: "DBG_04",
    ref: "/Admin/Settings/debugging",
    caseName:
      "[Gỡ lỗi] Bật một cờ debug tạm (nếu có) — F5 giữ; ★ TẮT về snapshot trước khi kết thúc",
    priority: "P0",
    prerequisites: PRE,
    testData: "1 checkbox debug không phá production",
    steps: `0. Snapshot mọi cờ debug
1. Bật 1 cờ — Lưu — F5
2. ★ Tắt về snapshot — F5 xác nhận OFF
3. Không để debug bật sau case`,
    expectedResult:
      "Cuối case = snapshot (debug tắt như ban đầu). Còn bật → CLEANUP_FAILED.",
    technique: "ST",
    coverage: "Cleanup",
  },
  {
    id: "DBG_05",
    ref: "EG",
    caseName:
      "[Gỡ lỗi] Trang mở được — liệt kê control; không bật mọi cờ cùng lúc",
    priority: "P2",
    prerequisites: PRE_RO,
    testData: "Trang debugging",
    steps: `1. Mở trang
2. Liệt kê control
3. Không Save hàng loạt`,
    expectedResult: "HTTP 200; danh sách control ghi nhận.",
    technique: "EP",
    coverage: "Observation",
  },
];

const LOC = [
  {
    id: "LOC_05",
    ref: "/Admin/Settings/localization",
    caseName:
      "[Ngôn ngữ] Đặt mặc định ngôn ngữ khác rồi ★ trả lại snapshot (nếu UI cho đổi mặc định)",
    priority: "P1",
    prerequisites: PRE,
    testData: "Ngôn ngữ có trên list; snapshot mặc định",
    steps: `0. Snapshot ngôn ngữ mặc định
1. Đổi mặc định — Lưu — F5
2. ★ Trả snapshot — F5`,
    expectedResult:
      "Cuối = snapshot. Không đổi được mặc định → Not test.",
    technique: "ST",
    coverage: "State transition",
  },
  {
    id: "LOC_06",
    ref: "thêm ngôn ngữ",
    caseName:
      "[Ngôn ngữ] Thêm/cài ngôn ngữ phụ (nếu có) QA-AUTOTEST — rồi gỡ/hoàn tác",
    priority: "P2",
    prerequisites: PRE,
    testData: "Ngôn ngữ chưa bật trên UAT",
    steps: `1. Thêm/bật ngôn ngữ
2. F5 thấy list
3. ★ Gỡ/tắt — remain như snapshot`,
    expectedResult:
      "Thêm+gỡ OK. Không cho thêm → Not test.",
    technique: "ST",
    coverage: "Happy path",
  },
  {
    id: "LOC_07",
    ref: "EG",
    caseName:
      "[Ngôn ngữ] Lưu khi không chọn ngôn ngữ mặc định (nếu bắt buộc) — lỗi",
    priority: "P2",
    prerequisites: PRE_RO,
    testData: "Clear mặc định nếu UI cho",
    steps: `0. Snapshot
1. Thử bỏ mặc định — Lưu
2. ★ Hoàn tác`,
    expectedResult:
      "Lỗi hoặc không cho clear. Hoàn tác.",
    technique: "EG",
    coverage: "Validation",
  },
];

const ZONE = [
  {
    id: "ZONE_04",
    ref: "/Admin/Settings/zones",
    caseName:
      "[Khu vực] Xem danh sách zones — có dữ liệu hoặc empty rõ",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Trang zones",
    steps: `1. Mở Zones
2. Đọc list
3. Chụp`,
    expectedResult: "HTTP 200; list/empty rõ.",
    technique: "EP",
    coverage: "Smoke",
  },
  {
    id: "ZONE_05",
    ref: "an toàn",
    caseName:
      "[Khu vực] CẤM xóa zone hệ thống — thử xóa phải bị chặn",
    priority: "P0",
    prerequisites: PRE_RO,
    testData: "Zone hệ thống (không QA)",
    steps: `1. Thử Xóa zone hệ thống
2. Không xác nhận phá`,
    expectedResult: "Bị chặn. Xóa được → Fail.",
    technique: "EG",
    coverage: "Security",
  },
];

const HOME = [
  {
    id: "HOME_04",
    ref: "/Admin/Settings/HomepageContent",
    caseName:
      "[Nội dung trang chủ] Đổi 1 block text QA-AUTOTEST-A — Lưu — đối chiếu Public; ★ hoàn tác",
    priority: "P0",
    prerequisites: PRE,
    testData: "1 block; chuỗi nhận diện QA-AUTOTEST-A-HOME-04",
    steps: `0. Snapshot nội dung block + ảnh Public
1. Đổi block — Lưu
2. F5 Public — thấy chuỗi test (hoặc ghi vị trí)
3. ★ Hoàn tác snapshot — Public hết chuỗi test`,
    expectedResult:
      "Public phản ánh khi đang test; cuối remain=0 chuỗi QA trên Public. Lệch → CLEANUP_FAILED.",
    technique: "ST",
    coverage: "Cross-module",
  },
  {
    id: "HOME_05",
    ref: "EG",
    caseName:
      "[Nội dung trang chủ] XSS trong block — không execute trên Public",
    priority: "P1",
    prerequisites: PRE,
    testData: "Payload script + QA-AUTOTEST-A-; ★ hoàn tác",
    steps: `0. Snapshot
1. Dán payload vào block — Lưu
2. Xem Public — không XSS
3. ★ Hoàn tác`,
    expectedResult: "Không alert; escape. Hoàn tác sạch.",
    technique: "EG",
    coverage: "Security",
  },
  {
    id: "HOME_06",
    ref: "AUTHZ",
    caseName:
      "[Nội dung trang chủ] Chưa đăng nhập → redirect Login",
    priority: "P2",
    prerequisites: "Đã đăng xuất",
    testData: "/Admin/Settings/HomepageContent",
    steps: `1. Mở URL chưa login`,
    expectedResult: "Redirect Login.",
    technique: "AUTHZ",
    coverage: "Authorization",
  },
];

const SSEARCH = [
  {
    id: "SSEARCH_04",
    ref: "/Admin/Settings/search",
    caseName:
      "[Site Search] Đổi 1 cấu hình search — Lưu — F5; ★ hoàn tác; thử /tim-kiem Public",
    priority: "P1",
    prerequisites: PRE,
    testData: "1 option an toàn; snapshot",
    steps: `0. Snapshot
1. Đổi 1 cấu hình — Lưu — F5
2. Mở /tim-kiem — tìm từ khóa đơn giản — không 5xx
3. ★ Hoàn tác`,
    expectedResult:
      "Search Public vẫn chạy; cuối = snapshot.",
    technique: "ST",
    coverage: "Cross-module",
  },
  {
    id: "SSEARCH_05",
    ref: "EG",
    caseName:
      "[Site Search] Lưu giá trị không hợp lệ (nếu có field số) — lỗi; ★ hoàn tác",
    priority: "P2",
    prerequisites: PRE_RO,
    testData: "Invalid theo UI",
    steps: `0. Snapshot
1. Invalid — Lưu
2. ★ Hoàn tác`,
    expectedResult:
      "Validate hoặc Not test nếu không có field số.",
    technique: "EG",
    coverage: "Validation",
  },
];

const RECIPE = [
  {
    id: "RECIPE_04",
    ref: "/Admin/Recipes",
    caseName:
      "[Công thức] Liệt kê recipe — chỉ chạy recipe tên chứa QA / đánh dấu an toàn; không thì Not test",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Danh sách Recipes",
    steps: `1. Mở Recipes
2. Tìm recipe QA/safe
3. Không có → Not test + ảnh — KHÔNG chạy recipe hệ thống
4. Có → Run 1 lần — quan sát log thành công/lỗi rõ`,
    expectedResult:
      "Not test nếu không có recipe QA. Có: chạy không 5xx; không phá dữ liệu hàng loạt.",
    technique: "EP",
    coverage: "Positive",
  },
  {
    id: "RECIPE_05",
    ref: "an toàn",
    caseName:
      "[Công thức] CẤM chạy recipe «setup/seed/wipe» hệ thống trong case thường",
    priority: "P0",
    prerequisites: PRE_RO,
    testData: "Recipe tên nguy hiểm nếu thấy",
    steps: `1. Liệt kê recipe
2. Ghi nhận tên nguy hiểm
3. Không bấm Run`,
    expectedResult:
      "Chỉ quan sát. Có Run recipe wipe trong case → Fail quy trình.",
    technique: "EG",
    coverage: "Security",
  },
];

const AUDIT = [
  {
    id: "AUDIT_04",
    ref: "/Admin/AuditTrail",
    caseName:
      "[Lịch sử hoạt động] Lọc theo khoảng ngày (nếu có) — danh sách đổi / empty rõ",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Khoảng ngày hẹp và rộng",
    steps: `1. Mở Audit
2. Lọc ngày
3. Đọc kết quả`,
    expectedResult:
      "Lọc hoạt động. Không có lọc ngày → Not test.",
    technique: "EP",
    coverage: "Positive",
  },
  {
    id: "AUDIT_05",
    ref: "lọc user",
    caseName:
      "[Lịch sử hoạt động] Lọc theo user/alias (nếu có) — ra đúng tập",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "User host_admin hoặc alias có trên list",
    steps: `1. Lọc theo user
2. Đọc dòng`,
    expectedResult:
      "Chỉ hoạt động user đó (hoặc empty). Không lọc user → Not test.",
    technique: "EP",
    coverage: "Positive",
  },
  {
    id: "AUDIT_06",
    ref: "xuất",
    caseName:
      "[Lịch sử hoạt động] Xuất Excel/CSV (nếu có) — file tải được",
    priority: "P2",
    prerequisites: PRE_RO,
    testData: "Nút Export",
    steps: `1. Bấm Xuất
2. Mở file — có dòng
3. Không có nút → Not test`,
    expectedResult: "File hợp lệ hoặc Not test.",
    technique: "EP",
    coverage: "Export",
  },
];

const BG = [
  {
    id: "BG_04",
    ref: "/Admin/BackgroundTasks",
    caseName:
      "[Tác vụ chạy nền] Xem danh sách + trạng thái task — chỉ đọc",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Trang BackgroundTasks",
    steps: `1. Mở trang
2. Đọc tên + status
3. Chụp — không Start/Stop`,
    expectedResult: "HTTP 200; đọc được status.",
    technique: "EP",
    coverage: "Smoke",
  },
  {
    id: "BG_05",
    ref: "cấm",
    caseName:
      "[Tác vụ chạy nền] CẤM Start/Stop/Trigger lung tung — chỉ ghi nhận control có/không",
    priority: "P0",
    prerequisites: PRE_RO,
    testData: "Nút Start/Stop nếu có",
    steps: `1. Liệt kê nút điều khiển
2. Không bấm
3. Chụp`,
    expectedResult:
      "Quan sát only. Có Start/Stop trong case thường → Fail quy trình.",
    technique: "EG",
    coverage: "Security",
  },
];

const FEAT = [
  {
    id: "FEAT_04",
    ref: "D-04 · chỉ đọc",
    caseName:
      "[Tính năng] Ghi nhận feature Portal.Payment / Merit.CongDuc (hoặc nhãn UI tương đương) đang ON — CHỈ ĐỌC",
    priority: "P0",
    prerequisites: `${PRE_RO}; CẤM Enable/Disable`,
    testData: "Trang Features; tìm Payment / CongDuc / Penny",
    steps: `1. Mở Features
2. Tìm feature liên quan thanh toán/công đức
3. Ghi tên + trạng thái ON/OFF
4. Không bấm Enable/Disable
5. Không thấy tên → ghi OBS danh sách gần đúng`,
    expectedResult:
      "Ghi nhận được trạng thái (ưu tiên ON theo D-04). Mọi Enable/Disable = Fail quy trình.",
    technique: "EP",
    coverage: "Observation",
  },
];

async function main() {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  const log = [];
  const counts = {};

  const blocks = [
    ["CTT-Tong-quat", "CTT-Tong-quat › [ST][EG] Gap sâu W7-A 2026-12-15", GEN],
    ["CTT-Go-loi", "CTT-Go-loi › [ST] Gap sâu W7-A 2026-12-15", DBG],
    ["CTT-Ngon-ngu", "CTT-Ngon-ngu › [ST][EG] Gap sâu W7-A 2026-12-15", LOC],
    ["CTT-Khu-vuc", "CTT-Khu-vuc › [EP][EG] Gap sâu W7-A 2026-12-15", ZONE],
    ["CTT-Noi-dung-trang-chu", "CTT-Noi-dung-trang-chu › [ST][EG] Gap sâu W7-A 2026-12-15", HOME],
    ["CTT-Site-Search", "CTT-Site-Search › [ST][EG] Gap sâu W7-A 2026-12-15", SSEARCH],
    ["CTT-Cong-thuc", "CTT-Cong-thuc › [EP][EG] Gap sâu W7-A 2026-12-15", RECIPE],
    ["CTT-LS-hoat-dong", "CTT-LS-hoat-dong › [EP] Gap sâu W7-A 2026-12-15", AUDIT],
    ["CTT-Tac-vu-Chay-nen", "CTT-Tac-vu-Chay-nen › [EP][EG] Gap sâu W7-A 2026-12-15", BG],
    ["CTT-Tinh-nang", "CTT-Tinh-nang › [EP] Gap sâu W7-A 2026-12-15", FEAT],
  ];

  for (const [sheet, group, cases] of blocks) {
    counts[sheet] = await appendBlock(
      wb.getWorksheet(sheet),
      group,
      cases,
      log
    );
  }

  await wb.xlsx.writeFile(XLSX);
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  console.log(JSON.stringify({ total, counts, log }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

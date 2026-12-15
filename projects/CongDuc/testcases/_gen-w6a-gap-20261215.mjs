/**
 * W6-A gap sâu — user «gen» (= Duyệt W6-A, gen)
 */
import ExcelJS from "exceljs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const XLSX = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "testcase_CongDuc.xlsx"
);

const UAT = "UAT https://congduclangson.ddns.net/denkycung mở được";
const ADMIN = `${UAT}; đăng nhập alias host_admin`;
const SNAP =
  "⚠ Snapshot trước mọi đổi; ★ hoàn tác về snapshot + F5 trước khi Pass. Lệch = CLEANUP_FAILED. Không phá theme/layer production của B.";
const PRE = `${ADMIN}; ${SNAP}`;
const PRE_RO = `${ADMIN}; chỉ đọc trừ khi case yêu cầu đổi có hoàn tác`;
const NO_REBUILD =
  "⚠ CẤM Rebuild/Reindex toàn bộ UAT trừ khi QA lead cho phép trong lượt chạy.";

function findRow(ws, id) {
  let found = null;
  ws.eachRow((r, i) => {
    if (i === 1) return;
    if (String(r.getCell(1).value || "").trim() === id) found = { r, i };
  });
  return found;
}

function set(r, c, v) {
  r.getCell(c).value = v;
  r.getCell(c).alignment = { wrapText: true, vertical: "top" };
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

const THEME = [
  {
    id: "THEME_05",
    ref: "/Admin/Themes",
    caseName:
      "[Chủ đề] Preview / xem trước theme (nếu có) — không đổi theme đang kích hoạt",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Theme không phải theme đang active",
    steps: `1. Snapshot theme đang active
2. Bấm Preview/Xem trên theme khác (không Save/Activate)
3. Đóng preview
4. Xác nhận active vẫn là snapshot`,
    expectedResult:
      "Preview không đổi active. Không có Preview → Not test. Active không đổi.",
    technique: "EP",
    coverage: "Positive",
  },
  {
    id: "THEME_06",
    ref: "kích hoạt",
    caseName:
      "[Chủ đề] Kích hoạt theme khác rồi ★ kích hoạt lại theme snapshot — Public/Admin không lệch cuối case",
    priority: "P0",
    prerequisites: PRE,
    testData: "Theme B an toàn trên UAT; snapshot theme A",
    steps: `0. Snapshot tên theme đang active + ảnh Public
1. Activate theme B — F5 Admin/Public ghi nhận
2. ★ Activate lại theme A — F5
3. Đối chiếu snapshot`,
    expectedResult:
      "Cuối case active = snapshot A. Không hoàn tác được → CLEANUP_FAILED + báo B. Không Activate lung tung theme lạ không hoàn tác được.",
    technique: "ST",
    coverage: "State transition",
  },
  {
    id: "THEME_07",
    ref: "EG",
    caseName:
      "[Chủ đề] Thao tác khi chưa chọn theme — nút Activate disabled hoặc báo lỗi",
    priority: "P2",
    prerequisites: PRE_RO,
    testData: "Không chọn dòng",
    steps: `1. Bỏ chọn theme
2. Thử Activate`,
    expectedResult: "Disabled hoặc lỗi rõ. Không đổi active.",
    technique: "EG",
    coverage: "Validation",
  },
];

const LAYER = [
  {
    id: "LAYER_04",
    ref: "/Admin/Layers",
    caseName:
      "[Tiện ích] Thêm layer/widget QA-AUTOTEST-A (nếu UI cho) — thấy trên list rồi xóa cleanup",
    priority: "P1",
    prerequisites: PRE,
    testData: "QA-AUTOTEST-A-LAYER-04",
    steps: `1. Thêm layer với tên nhận diện
2. Lưu — thấy list
3. Xóa cleanup — remain=0`,
    expectedResult:
      "Tạo+xóa OK. Không cho thêm → Not test (chỉ xem).",
    technique: "ST",
    coverage: "Happy path",
  },
  {
    id: "LAYER_05",
    ref: "ẩn",
    caseName:
      "[Tiện ích] Ẩn/tắt layer hiện có (không xóa hệ thống) — F5 giữ; ★ bật lại snapshot",
    priority: "P1",
    prerequisites: PRE,
    testData: "Một layer không critical; snapshot trạng thái",
    steps: `0. Snapshot
1. Ẩn/tắt
2. F5
3. ★ Bật lại snapshot`,
    expectedResult: "Tắt giữ sau F5; sau hoàn tác = snapshot.",
    technique: "ST",
    coverage: "State transition",
  },
  {
    id: "LAYER_06",
    ref: "thứ tự",
    caseName:
      "[Tiện ích] Đổi thứ tự layer (nếu có) — F5 giữ; ★ hoàn tác",
    priority: "P2",
    prerequisites: PRE,
    testData: "≥2 layer; snapshot thứ tự",
    steps: `0. Snapshot thứ tự
1. Đổi thứ tự — Lưu — F5
2. ★ Hoàn tác`,
    expectedResult:
      "Thứ tự mới giữ; hoàn tác khớp. Không reorder → Not test.",
    technique: "ST",
    coverage: "Functional",
  },
  {
    id: "LAYER_07",
    ref: "EG",
    caseName:
      "[Tiện ích] Lưu layer thiếu tên — lỗi",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Tên trống",
    steps: `1. Thêm/sửa — trống tên — Lưu`,
    expectedResult:
      "Không lưu; lỗi. Không cho tạo → Not test.",
    technique: "EG",
    coverage: "Validation",
  },
];

const CTYPE = [
  {
    id: "CTYPE_04",
    ref: "/Admin/ContentTypes/List",
    caseName:
      "[Loại Nội dung] Mở chi tiết / Edit một type — xem được, Hủy không lưu phá",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Type đầu danh sách",
    steps: `1. Mở chi tiết/Edit
2. Đọc field
3. Hủy/Back — không Lưu`,
    expectedResult: "Form mở; Hủy không đổi dữ liệu.",
    technique: "EP",
    coverage: "Positive",
  },
  {
    id: "CTYPE_05",
    ref: "an toàn",
    caseName:
      "[Loại Nội dung] CẤM xóa type hệ thống — thử xóa (nếu có nút) phải bị chặn hoặc cảnh báo",
    priority: "P0",
    prerequisites: PRE_RO,
    testData: "Type hệ thống (không phải QA)",
    steps: `1. Chọn type hệ thống
2. Thử Xóa
3. Không xác nhận phá nếu cảnh báo yếu — Esc`,
    expectedResult:
      "Không xóa được type hệ thống (disabled/403/cảnh báo). Lỡ xóa được → Fail nghiêm trọng.",
    technique: "EG",
    coverage: "Security",
  },
  {
    id: "CTYPE_06",
    ref: "AUTHZ",
    caseName:
      "[Loại Nội dung] Chưa đăng nhập → redirect Login",
    priority: "P2",
    prerequisites: "Đã đăng xuất",
    testData: "/Admin/ContentTypes/List",
    steps: `1. Mở URL chưa login`,
    expectedResult: "Redirect Login.",
    technique: "AUTHZ",
    coverage: "Authorization",
  },
];

const CPART = [
  {
    id: "CPART_04",
    ref: "/Admin/ContentTypes/ListParts",
    caseName:
      "[Phần Nội dung] Mở chi tiết một part — Hủy không lưu phá",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Part đầu danh sách",
    steps: `1. Mở chi tiết
2. Hủy/Back`,
    expectedResult: "Xem được; không đổi dữ liệu.",
    technique: "EP",
    coverage: "Positive",
  },
  {
    id: "CPART_05",
    ref: "an toàn",
    caseName:
      "[Phần Nội dung] CẤM xóa part hệ thống — thử xóa phải bị chặn",
    priority: "P0",
    prerequisites: PRE_RO,
    testData: "Part hệ thống",
    steps: `1. Thử Xóa part hệ thống
2. Không xác nhận phá`,
    expectedResult: "Bị chặn. Xóa được → Fail.",
    technique: "EG",
    coverage: "Security",
  },
  {
    id: "CPART_06",
    ref: "AUTHZ",
    caseName:
      "[Phần Nội dung] Chưa đăng nhập → redirect Login",
    priority: "P2",
    prerequisites: "Đã đăng xuất",
    testData: "/Admin/ContentTypes/ListParts",
    steps: `1. Mở URL chưa login`,
    expectedResult: "Redirect Login.",
    technique: "AUTHZ",
    coverage: "Authorization",
  },
];

const MEDIA = [
  {
    id: "MEDIA_08",
    ref: "EG MIME",
    caseName:
      "[Thư viện] Upload MIME/đuôi không cho phép — từ chối",
    priority: "P0",
    prerequisites: PRE_RO,
    testData: "File .exe hoặc loại UI cấm",
    steps: `1. Thử upload
2. Quan sát`,
    expectedResult: "Từ chối tiếng Việt; không lưu. Không 5xx.",
    technique: "EG",
    coverage: "Validation",
  },
  {
    id: "MEDIA_09",
    ref: "EG 0 byte",
    caseName:
      "[Thư viện] Upload file 0 byte — từ chối hoặc báo lỗi rõ",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "File rỗng 0 byte",
    steps: `1. Upload file 0 byte
2. Quan sát`,
    expectedResult: "Không chấp nhận im lặng; lỗi rõ.",
    technique: "EG",
    coverage: "Validation",
  },
  {
    id: "MEDIA_10",
    ref: "⚠0 MAX_SIZE",
    caseName:
      "[Thư viện] Ngưỡng dung lượng max — [PENDING] chỉ quan sát, không bịa MB",
    priority: "P2",
    prerequisites: PRE_RO,
    testData: "Thử file lớn dần nếu có môi trường cho phép — không đặt MB giả",
    steps: `1. Đọc gợi ý UI về max size (nếu có)
2. Không có số → ghi PENDING hỏi PO
3. Không Fail theo ngưỡng tự đặt`,
    expectedResult:
      "⚠ Không Pass/Fail BVA max khi chưa chốt. Ghi số UI hoặc PENDING.",
    technique: "EG",
    coverage: "Pending clarification",
  },
  {
    id: "MEDIA_11",
    ref: "thư mục",
    caseName:
      "[Thư viện] Tạo thư mục/folder QA-AUTOTEST-A (nếu có) — xóa cleanup",
    priority: "P1",
    prerequisites: PRE,
    testData: "Folder QA-AUTOTEST-A-MEDIA-11",
    steps: `1. Tạo folder
2. Upload 1 ảnh nhỏ vào folder (tuỳ chọn)
3. Xóa folder/file cleanup`,
    expectedResult:
      "Tạo+xóa OK. Không có folder → Not test.",
    technique: "ST",
    coverage: "Happy path",
  },
  {
    id: "MEDIA_12",
    ref: "EG",
    caseName:
      "[Thư viện] Tên file chứa ký tự đặc biệt / XSS trong tên — không execute, upload xử lý an toàn",
    priority: "P1",
    prerequisites: PRE,
    testData: "Tên file có <script> hoặc ký tự lạ + ảnh nhỏ; cleanup",
    steps: `1. Upload
2. Xem list — không XSS
3. Cleanup`,
    expectedResult: "Không script; tên escape/đổi tên an toàn. Cleanup.",
    technique: "EG",
    coverage: "Security",
  },
];

const MPROF = [
  {
    id: "MPROF_04",
    ref: "EP",
    caseName:
      "[Hồ sơ Media] Đổi 1 option profile — Lưu — F5; ★ hoàn tác snapshot",
    priority: "P1",
    prerequisites: PRE,
    testData: "1 control không phá production",
    steps: `0. Snapshot
1. Đổi 1 giá trị — Lưu — F5
2. ★ Hoàn tác`,
    expectedResult: "Thử nghiệm giữ sau F5; cuối = snapshot.",
    technique: "ST",
    coverage: "Functional",
  },
  {
    id: "MPROF_05",
    ref: "EG",
    caseName:
      "[Hồ sơ Media] Lưu giá trị rõ ràng không hợp lệ (nếu UI có số) — lỗi hoặc Not test",
    priority: "P2",
    prerequisites: PRE_RO,
    testData: "Một invalid theo control hiện có",
    steps: `1. Nhập invalid — Lưu
2. ★ Hoàn tác nếu lỡ lưu`,
    expectedResult:
      "Validate hoặc Not test nếu không có field số. Hoàn tác nếu cần.",
    technique: "EG",
    coverage: "Validation",
  },
];

const MOPT = [
  {
    id: "MOPT_04",
    ref: "EP",
    caseName:
      "[Tùy chọn Media] Đổi 1 tùy chọn — Lưu — F5; ★ hoàn tác snapshot",
    priority: "P1",
    prerequisites: PRE,
    testData: "1 option an toàn",
    steps: `0. Snapshot
1. Đổi — Lưu — F5
2. ★ Hoàn tác`,
    expectedResult: "Cuối case = snapshot.",
    technique: "ST",
    coverage: "Functional",
  },
  {
    id: "MOPT_05",
    ref: "AUTHZ",
    caseName:
      "[Tùy chọn Media] Chưa đăng nhập → redirect Login",
    priority: "P2",
    prerequisites: "Đã đăng xuất",
    testData: "/Admin/Media/Options",
    steps: `1. Mở URL chưa login`,
    expectedResult: "Redirect Login.",
    technique: "AUTHZ",
    coverage: "Authorization",
  },
];

const IDX = [
  {
    id: "IDX_05",
    ref: "xem",
    caseName:
      "[Indexes] Xem chi tiết một index — đọc được cấu hình, không bấm Rebuild",
    priority: "P1",
    prerequisites: `${PRE_RO}; ${NO_REBUILD}`,
    testData: "Index đầu danh sách",
    steps: `1. Mở chi tiết index
2. Đọc field
3. Không Rebuild`,
    expectedResult: "Xem OK. Có bấm Rebuild trong case → Fail quy trình.",
    technique: "EP",
    coverage: "Positive",
  },
  {
    id: "IDX_06",
    ref: "OBS",
    caseName:
      "[Indexes] Ghi nhận có/không nút Rebuild — Not test chạy rebuild",
    priority: "P2",
    prerequisites: PRE_RO,
    testData: "Trang Indexes",
    steps: `1. Liệt kê control Rebuild/Reindex
2. Chụp — không bấm`,
    expectedResult: "Có/Không ghi nhận. Không chạy rebuild.",
    technique: "EG",
    coverage: "Observation",
  },
];

const AQ = [
  {
    id: "AQ_05",
    ref: "mở query",
    caseName:
      "[All Queries] Mở một query đã lưu — xem định nghĩa, không xóa query hệ thống",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Query có sẵn",
    steps: `1. Mở một query
2. Đọc
3. Đóng — không xóa`,
    expectedResult: "Xem được. Không có query → Not test.",
    technique: "EP",
    coverage: "Positive",
  },
  {
    id: "AQ_06",
    ref: "Run",
    caseName:
      "[All Queries] Run query đã lưu (chỉ đọc) — có output hoặc empty rõ",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Query an toàn; CẤM query ghi dữ liệu",
    steps: `1. Chọn query đọc
2. Run
3. Đọc kết quả`,
    expectedResult:
      "Có output/empty. Không chắc query chỉ đọc → Not test / BLOCKED.",
    technique: "EP",
    coverage: "Positive",
  },
];

const LUC = [
  {
    id: "LUC_05",
    ref: "hợp lệ",
    caseName:
      "[Lucene] Chạy query tối thiểu theo placeholder UI — có kết quả hoặc empty",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Query theo gợi ý UI; không bịa cú pháp",
    steps: `1. Nhập query tối thiểu
2. Run
3. Đọc`,
    expectedResult:
      "Output/empty/thông báo rõ. Không gợi ý → BLOCKED DATA.",
    technique: "EP",
    coverage: "Positive",
  },
  {
    id: "LUC_06",
    ref: "sai cú pháp",
    caseName:
      "[Lucene] Query sai cú pháp — báo lỗi, không 5xx/stack lộ",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Chuỗi query cố ý sai (vd ngoặc mở)",
    steps: `1. Nhập query sai
2. Run`,
    expectedResult: "Lỗi rõ; không 500 stack trace đầy đủ.",
    technique: "EG",
    coverage: "Negative",
  },
  {
    id: "LUC_07",
    ref: "EG rỗng đã có LUC_02",
    caseName:
      "[Lucene] Query chỉ khoảng trắng — xử lý như rỗng, không crash",
    priority: "P2",
    prerequisites: PRE_RO,
    testData: "«   »",
    steps: `1. Nhập spaces — Run`,
    expectedResult: "Không crash; thông báo hoặc empty.",
    technique: "EG",
    coverage: "Validation",
  },
];

const SQL = [
  {
    id: "SQL_05",
    ref: "từ chối ghi",
    caseName:
      "[SQL] Thử câu ghi (DELETE/UPDATE) — hệ từ chối hoặc không cho gửi; CẤM thành công ghi",
    priority: "P0",
    prerequisites: `${PRE_RO}; CHỈ thử nếu UI không block input — sẵn sàng Esc`,
    testData: "DELETE/UPDATE giả trên bảng không tồn tại hoặc bị chặn",
    steps: `1. Nhập câu ghi rõ ràng
2. Run — quan sát
3. Nếu hệ thực thi được trên DB thật → Fail nghiêm trọng + dừng`,
    expectedResult:
      "Từ chối / lỗi quyền / không chạy. Thực thi ghi thành công → Fail Critical quy trình.",
    technique: "EG",
    coverage: "Security",
  },
  {
    id: "SQL_06",
    ref: "SELECT",
    caseName:
      "[SQL] SELECT tối thiểu theo gợi ý UI — output đọc được",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "SELECT an toàn theo docs UI",
    steps: `1. Chỉ SELECT
2. Run
3. Đọc output`,
    expectedResult:
      "Có output hoặc empty. Không gợi ý → Not test / BLOCKED (không bịa SQL).",
    technique: "EP",
    coverage: "Positive",
  },
];

async function main() {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  const log = [];
  const counts = {};

  const blocks = [
    ["CTT-Chu-de", "CTT-Chu-de › [ST][EP][EG] Gap sâu W6-A 2026-12-15", THEME],
    ["CTT-Tien-ich", "CTT-Tien-ich › [ST][EG] Gap sâu W6-A 2026-12-15", LAYER],
    ["CTT-Loai-Noi-dung", "CTT-Loai-Noi-dung › [EP][EG] Gap sâu W6-A 2026-12-15", CTYPE],
    ["CTT-Phan-Noi-dung", "CTT-Phan-Noi-dung › [EP][EG] Gap sâu W6-A 2026-12-15", CPART],
    ["CTT-Thu-vien", "CTT-Thu-vien › [EG][ST] Gap sâu W6-A 2026-12-15", MEDIA],
    ["CTT-Ho-so", "CTT-Ho-so › [ST][EG] Gap sâu W6-A 2026-12-15", MPROF],
    ["CTT-Tuy-chon", "CTT-Tuy-chon › [ST][AUTHZ] Gap sâu W6-A 2026-12-15", MOPT],
    ["CTT-Indexes", "CTT-Indexes › [EP] Gap sâu W6-A 2026-12-15", IDX],
    ["CTT-All-Queries", "CTT-All-Queries › [EP] Gap sâu W6-A 2026-12-15", AQ],
    ["CTT-Run-Lucene-Query", "CTT-Run-Lucene-Query › [EP][EG] Gap sâu W6-A 2026-12-15", LUC],
    ["CTT-Thuc-hien-truy-van-SQL", "CTT-Thuc-hien-truy-van-SQL › [EG][EP] Gap sâu W6-A 2026-12-15", SQL],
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

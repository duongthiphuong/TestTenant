/**
 * W5-A gap sâu — user «gen» (= Duyệt W5-A, gen; bỏ qua Jordan W4)
 */
import ExcelJS from "exceljs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const XLSX = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "testcase_CongDuc.xlsx"
);

const UAT = "UAT https://congduclangson.ddns.net/denkycung mở được";
const ADMIN = `${UAT}; đăng nhập alias host_admin; domain Cổng thông tin nếu cần`;
const CLEAN =
  "Tạo mới tiền tố QA-AUTOTEST-A-; cleanup + verify đã mất (D-01/D-02). Không để sót trên Public.";
const PRE = `${ADMIN}; ${CLEAN}`;
const PRE_RO = `${ADMIN}; snapshot/hoàn tác nếu đụng cấu hình nav/QC thật`;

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

const ND = [
  {
    id: "CTT_08",
    ref: "CTT_01 · DT lọc",
    caseName:
      "[Nội dung] Lọc kết hợp loại nội dung × trạng thái — danh sách khớp (hoặc empty rõ)",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Chọn 1 loại × 1 trạng thái có trên UI",
    steps: `1. Mở ContentItems
2. Chọn loại A + trạng thái B
3. Đọc danh sách
4. Đổi tổ hợp — so sánh`,
    expectedResult:
      "Danh sách đổi theo lọc; empty state tiếng Việt khi không khớp. Thiếu một trong hai bộ lọc → Not test phần thiếu.",
    technique: "DT",
    coverage: "Decision table",
  },
  {
    id: "CTT_09",
    ref: "ST nháp/XB",
    caseName:
      "[Nội dung] Tạo mục QA-AUTOTEST-A ở Nháp rồi Phát hành — trạng thái đổi",
    priority: "P0",
    prerequisites: PRE,
    testData: "QA-AUTOTEST-A-ND-09",
    steps: `1. Tạo mới — lưu Nháp
2. Phát hành / Publish
3. Xác nhận trạng thái
4. Cleanup xóa`,
    expectedResult: "Nháp → Đã phát hành (nhãn UI). Cleanup mất.",
    technique: "ST",
    coverage: "Happy path",
  },
  {
    id: "CTT_10",
    ref: "XSS title",
    caseName:
      "[Nội dung] Tiêu đề chứa `<script>alert(1)</script>` — không XSS",
    priority: "P1",
    prerequisites: PRE,
    testData: "Title XSS + prefix QA-AUTOTEST-A-",
    steps: `1. Tạo với title payload
2. Xem list/chi tiết/Public nếu XB
3. Cleanup`,
    expectedResult: "Không execute script. Cleanup bắt buộc.",
    technique: "EG",
    coverage: "Security",
  },
  {
    id: "CTT_11",
    ref: "H4 prep",
    caseName:
      "[Nội dung · H4] Chuẩn bị 1 nội dung đã duyệt/XB QA-AUTOTEST-A — bàn giao B nhuận bút (A không Pass nhuận bút)",
    priority: "P1",
    prerequisites: PRE,
    testData: "Mã/tiêu đề QA-AUTOTEST-A-H4; gửi B",
    steps: `1. Tạo + XB/duyệt theo UI
2. Ghi tiêu đề + URL + thời điểm bàn giao H4
3. Không tự assert nhuận bút`,
    expectedResult:
      "A Pass phần đã XB + bàn giao. Kết luận nhuận bút thuộc B (H4).",
    technique: "ST",
    coverage: "Cross-module",
  },
];

const MENU = [
  {
    id: "MENU_07",
    ref: "CTT_03 · Public",
    caseName:
      "[Menu] Sau tạo menu QA-AUTOTEST-A (MENU_03) — đối chiếu hiện/không hiện trên Public nav",
    priority: "P0",
    prerequisites: PRE,
    testData: "Menu test; ghi nhận có/không gắn vào menu chính",
    steps: `1. Tạo menu item QA-AUTOTEST-A- (hoặc dùng sau MENU_03)
2. Nếu UI có «hiện nav» / publish menu — bật
3. F5 Public — tìm mục
4. Cleanup — Public hết mục test`,
    expectedResult:
      "Nếu gắn nav: Public thấy. Nếu chỉ bản ghi Admin: Public không thấy + ghi nhận. Cleanup sạch nav.",
    technique: "ST",
    coverage: "Cross-module",
  },
  {
    id: "MENU_08",
    ref: "menu con",
    caseName:
      "[Menu] Tạo menu con / cấp 2 (nếu UI cho) dưới mục cha QA-AUTOTEST-A",
    priority: "P1",
    prerequisites: PRE,
    testData: "Cha + con QA-AUTOTEST-A-",
    steps: `1. Tạo cha
2. Tạo con gắn cha
3. Xem cây menu
4. Cleanup cả hai`,
    expectedResult:
      "Cây hiện đúng quan hệ. Không hỗ trợ cấp 2 → Not test.",
    technique: "EP",
    coverage: "Positive",
  },
  {
    id: "MENU_09",
    ref: "thứ tự",
    caseName:
      "[Menu] Đổi thứ tự / kéo thả (nếu có) — thứ tự giữ sau F5",
    priority: "P2",
    prerequisites: PRE_RO,
    testData: "≥2 mục QA-AUTOTEST-A-; snapshot thứ tự",
    steps: `1. Đổi thứ tự
2. Lưu nếu cần — F5
3. ★ Trả thứ tự / xóa mục test`,
    expectedResult:
      "Thứ tự mới giữ sau F5. Không có reorder → Not test. Cleanup/hoàn tác.",
    technique: "ST",
    coverage: "Functional",
  },
  {
    id: "MENU_10",
    ref: "3A.5",
    caseName:
      "[Menu] Cấm để mục QA-AUTOTEST-A sót trên nav Public sau case — verify cleanup",
    priority: "P0",
    prerequisites: PRE,
    testData: "Sau mọi case MENU tạo mới",
    steps: `1. Tạo 1 mục test
2. Xóa/cleanup
3. Public + Admin tìm QA-AUTOTEST-A- menu — remain=0`,
    expectedResult: "remain=0. Còn sót → CLEANUP_FAILED.",
    technique: "ST",
    coverage: "Cleanup",
  },
];

const ADV = [
  {
    id: "ADV_07",
    ref: "hiệu lực",
    caseName:
      "[Quảng cáo] Đặt thời gian hiệu lực từ–đến (nếu có) — lưu được",
    priority: "P1",
    prerequisites: PRE,
    testData: "QA-AUTOTEST-A-ADV-07; khoảng ngày hợp lệ",
    steps: `1. Tạo/sửa QC — điền từ–đến
2. Lưu
3. Cleanup`,
    expectedResult:
      "Lưu OK. Không có field hiệu lực → Not test.",
    technique: "EP",
    coverage: "Positive",
  },
  {
    id: "ADV_08",
    ref: "tắt/bật",
    caseName:
      "[Quảng cáo] Tắt/bật hiển thị — trạng thái đổi sau F5",
    priority: "P0",
    prerequisites: PRE,
    testData: "QC QA-AUTOTEST-A-; đảo active",
    steps: `1. Tạo QC active
2. Tắt — F5
3. Bật lại hoặc cleanup xóa`,
    expectedResult: "Trạng thái khớp. Cleanup xong.",
    technique: "ST",
    coverage: "State transition",
  },
  {
    id: "ADV_09",
    ref: "Public",
    caseName:
      "[Quảng cáo] QC đang bật QA-AUTOTEST-A — quan sát có/không hiện Public (ghi vị trí)",
    priority: "P1",
    prerequisites: PRE,
    testData: "QC bật; zone/vị trí theo UI",
    steps: `1. Tạo QC bật với nội dung nhận diện QA-AUTOTEST-A-
2. Lướt Public (trang chủ / vị trí quảng cáo)
3. Ghi thấy/không thấy + vị trí
4. Cleanup — không còn trên Public`,
    expectedResult:
      "Ghi nhận hiện hoặc không (phụ thuộc zone). Cleanup bắt buộc sạch Public.",
    technique: "ST",
    coverage: "Cross-module",
  },
  {
    id: "ADV_10",
    ref: "EG ngày",
    caseName:
      "[Quảng cáo] Ngày hiệu lực «đến» < «từ» → lỗi validate",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "đến < từ; một invalid",
    steps: `1. Có field từ–đến
2. Nhập đến < từ — Lưu`,
    expectedResult:
      "Không lưu; lỗi tiếng Việt. Không có field → Not test.",
    technique: "EG",
    coverage: "Validation",
  },
];

const CAMP = [
  {
    id: "CAMP_07",
    ref: "gắn QC",
    caseName:
      "[Chiến dịch] Gắn quảng cáo QA-AUTOTEST-A vào chiến dịch (nếu UI cho)",
    priority: "P1",
    prerequisites: PRE,
    testData: "Chiến dịch + QC cùng tiền tố QA-AUTOTEST-A-",
    steps: `1. Tạo chiến dịch + QC (hoặc dùng có sẵn test)
2. Gắn QC vào chiến dịch
3. Lưu — xác nhận liên kết
4. Cleanup cả hai`,
    expectedResult:
      "Liên kết lưu được. Không có gắn QC → Not test.",
    technique: "ST",
    coverage: "Cross-module",
  },
  {
    id: "CAMP_08",
    ref: "trạng thái",
    caseName:
      "[Chiến dịch] Đổi trạng thái (Nháp/Chạy/Dừng — đúng nhãn UI) — F5 giữ",
    priority: "P1",
    prerequisites: PRE,
    testData: "QA-AUTOTEST-A-CAMP-08",
    steps: `1. Tạo chiến dịch
2. Đổi trạng thái theo UI
3. F5
4. Cleanup`,
    expectedResult:
      "Trạng thái giữ sau F5. Nhãn lấy từ UI — không bịa workflow.",
    technique: "ST",
    coverage: "State transition",
  },
  {
    id: "CAMP_09",
    ref: "EG",
    caseName:
      "[Chiến dịch] Lưu khi thiếu tên — lỗi (một invalid)",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Tên trống",
    steps: `1. Tạo mới — để trống tên
2. Lưu`,
    expectedResult: "Không lưu; lỗi tiếng Việt.",
    technique: "EG",
    coverage: "Validation",
  },
];

const QTBT = [
  {
    id: "QTBT_05",
    ref: "ST bước",
    caseName:
      "[Quy trình biên tập] Chuyển bài/mục sang bước tiếp theo hợp lệ (đúng nhãn UI)",
    priority: "P0",
    prerequisites: PRE,
    testData: "Đối tượng trong quy trình QA-AUTOTEST-A-; [PENDING Q-05 tên bước]",
    steps: `1. Mở quy trình / danh sách liên quan
2. Chọn item test — chuyển bước tiếp theo UI cho phép
3. Ghi tên bước trước/sau
4. Cleanup / trả trạng thái`,
    expectedResult:
      "Chuyển thành công theo UI. ⚠ Tên bước: ghi nguyên văn [PENDING Q-05].",
    technique: "ST",
    coverage: "Happy path",
  },
  {
    id: "QTBT_06",
    ref: "ST ✗",
    caseName:
      "[Quy trình biên tập · ST ✗] Nhảy bước không hợp lệ (nếu UI chặn) — không chuyển",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Thử chọn bước bỏ qua / hành động disabled",
    steps: `1. Ở bước đầu
2. Thử nhảy tới bước cuối hoặc action không được phép
3. Ghi nhận`,
    expectedResult:
      "UI chặn hoặc báo lỗi. Không chặn được nhảy tự do → Fail hoặc PENDING PO.",
    technique: "ST",
    coverage: "Invalid transition",
  },
  {
    id: "QTBT_07",
    ref: "EG",
    caseName:
      "[Quy trình biên tập] Lưu cấu hình quy trình thiếu tên — lỗi",
    priority: "P2",
    prerequisites: PRE_RO,
    testData: "Tên trống khi tạo/sửa quy trình",
    steps: `1. Tạo/sửa quy trình — trống tên
2. Lưu`,
    expectedResult:
      "Không lưu; lỗi. Không cho tạo quy trình mới → Not test (chỉ xem).",
    technique: "EG",
    coverage: "Validation",
  },
  {
    id: "QTBT_08",
    ref: "Q-04",
    caseName:
      "[Quy trình biên tập] Role biên tập viên thao tác bước [PENDING Q-04 ACCOUNT]",
    priority: "P2",
    prerequisites:
      "Alias biên tập trong account.md. Thiếu → BLOCKED ACCOUNT.",
    testData: "alias biên tập nếu có",
    steps: `1. Login role biên tập
2. Thử chuyển bước
3. So host_admin`,
    expectedResult:
      "⚠ Không Pass phần quyền đến Q-04. Có account: ghi nhận. Không: BLOCKED ACCOUNT.",
    technique: "AUTHZ",
    coverage: "Authorization",
  },
];

const DSBT = [
  {
    id: "DSBT_05",
    ref: "nhận việc",
    caseName:
      "[Danh sách biên tập] Nhận việc / Assign (nếu có) — người xử lý cập nhật",
    priority: "P1",
    prerequisites: PRE,
    testData: "Item QA-AUTOTEST-A-; gán cho user có trên UAT (alias)",
    steps: `1. Mở danh sách
2. Nhận việc / gán người
3. Lọc theo người — thấy item
4. Cleanup / trả về`,
    expectedResult:
      "Người xử lý cập nhật. Không có control → Not test.",
    technique: "ST",
    coverage: "Happy path",
  },
  {
    id: "DSBT_06",
    ref: "trả bài",
    caseName:
      "[Danh sách biên tập] Trả bài / Reject về bước trước (nếu có) — trạng thái đổi",
    priority: "P1",
    prerequisites: PRE,
    testData: "Item đang ở bước giữa",
    steps: `1. Trả bài / từ chối theo UI
2. Ghi trạng thái mới
3. Cleanup`,
    expectedResult:
      "Trạng thái/bước đổi đúng UI. Không có → Not test.",
    technique: "ST",
    coverage: "State transition",
  },
  {
    id: "DSBT_07",
    ref: "lọc người",
    caseName:
      "[Danh sách biên tập] Lọc theo người xử lý — đúng tập / empty",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Bộ lọc người xử lý",
    steps: `1. Chọn một người
2. Đọc list
3. Chọn người không có việc → empty`,
    expectedResult:
      "Lọc đúng. Không có lọc người → Not test.",
    technique: "EP",
    coverage: "Positive",
  },
];

const HD = [
  {
    id: "HD_05",
    ref: "thứ tự",
    caseName:
      "[Hỏi đáp] Đổi thứ tự FAQ (nếu có) — Public phản ánh sau cleanup/hoàn tác",
    priority: "P1",
    prerequisites: PRE,
    testData: "≥2 mục QA-AUTOTEST-A- hoặc dùng tạm + hoàn tác",
    steps: `1. Đổi thứ tự
2. F5 Admin + Public FAQ nếu có
3. ★ Hoàn tác / xóa mục test`,
    expectedResult:
      "Thứ tự mới thấy (Admin/Public). Không reorder → Not test. Cleanup sạch.",
    technique: "ST",
    coverage: "Functional",
  },
  {
    id: "HD_06",
    ref: "ẩn hiện",
    caseName:
      "[Hỏi đáp] Ẩn mục QA-AUTOTEST-A — không hiện Public; bật lại/xóa cleanup",
    priority: "P0",
    prerequisites: PRE,
    testData: "FAQ QA-AUTOTEST-A-HD-06",
    steps: `1. Tạo FAQ — hiện Public
2. Ẩn — Public hết
3. Cleanup xóa`,
    expectedResult:
      "Ẩn → Public không còn. Không có cờ ẩn → dùng xóa + Not test phần ẩn.",
    technique: "ST",
    coverage: "State transition",
  },
  {
    id: "HD_07",
    ref: "EG",
    caseName:
      "[Hỏi đáp] Tạo khi trống câu hỏi — lỗi",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Câu hỏi trống",
    steps: `1. Tạo mới — trống câu hỏi
2. Lưu`,
    expectedResult: "Không lưu; lỗi tiếng Việt.",
    technique: "EG",
    coverage: "Validation",
  },
];

async function main() {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  const log = [];
  const counts = {};

  // CTT_08 may conflict - sheet already has CTT_07 AUTHZ and old CTT_07/08 on Quy trinh. 
  // On Cac-muc last is CTT_07. Using CTT_08-11 for Noi dung - but CTT_08 exists on Quy-trinh sheet as different sheet - OK IDs only unique per sheet.

  counts.ND = await appendBlock(
    wb.getWorksheet("CTT-Cac-muc-Noi-dung"),
    "CTT-Cac-muc-Noi-dung › [DT][ST][EG] Gap sâu W5-A 2026-12-15",
    ND,
    log
  );
  counts.MENU = await appendBlock(
    wb.getWorksheet("CTT-Menu"),
    "CTT-Menu › [ST][EP] Gap sâu W5-A 2026-12-15",
    MENU,
    log
  );
  counts.ADV = await appendBlock(
    wb.getWorksheet("CTT-Quang-cao"),
    "CTT-Quang-cao › [ST][EP][EG] Gap sâu W5-A 2026-12-15",
    ADV,
    log
  );
  counts.CAMP = await appendBlock(
    wb.getWorksheet("CTT-Chien-dich"),
    "CTT-Chien-dich › [ST][EG] Gap sâu W5-A 2026-12-15",
    CAMP,
    log
  );
  counts.QTBT = await appendBlock(
    wb.getWorksheet("CTT-Quy-trinh-bien-tap"),
    "CTT-Quy-trinh-bien-tap › [ST][EG][AUTHZ] Gap sâu W5-A 2026-12-15",
    QTBT,
    log
  );
  counts.DSBT = await appendBlock(
    wb.getWorksheet("CTT-Danh-sach-bien-tap"),
    "CTT-Danh-sach-bien-tap › [ST][EP] Gap sâu W5-A 2026-12-15",
    DSBT,
    log
  );
  counts.HD = await appendBlock(
    wb.getWorksheet("CTT-Hoi-dap"),
    "CTT-Hoi-dap › [ST][EG] Gap sâu W5-A 2026-12-15",
    HD,
    log
  );

  await wb.xlsx.writeFile(XLSX);
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  console.log(JSON.stringify({ total, counts, log }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

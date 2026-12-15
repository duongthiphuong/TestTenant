/**
 * W4-A gap sâu — user «gen» (= Duyệt W4-A, gen; bỏ qua sửa Jordan W3)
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
const CLEAN =
  "Tạo mới tiền tố QA-AUTOTEST-A-; cleanup + verify đã mất sau case (D-01/D-02)";
const PRE = `${ADMIN}; ${CLEAN}`;
const PRE_RO = `${ADMIN}; ưu tiên không phá nội dung production — dùng QA-AUTOTEST-A-`;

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

const UI = [
  {
    id: "UI_61",
    ref: "/lien-he",
    caseName:
      "[Liên hệ] Gửi form liên hệ hợp lệ (nếu có form) — thông báo thành công tiếng Việt",
    priority: "P1",
    prerequisites: UAT,
    testData:
      "QA-AUTOTEST-A-LH-61; họ tên/email/nội dung hợp lệ. Không có form → Not test + ảnh trang",
    steps: `1. Mở /lien-he
2. Nếu không có form gửi → Not test
3. Điền hợp lệ — Gửi
4. Quan sát thông báo (không cần chờ email thật nếu không kiểm được)`,
    expectedResult:
      "Có thông báo gửi thành công / chờ xử lý tiếng Việt. Không 5xx. Không form → Not test.",
    technique: "EP",
    coverage: "Happy path",
  },
  {
    id: "UI_62",
    ref: "/lien-he",
    caseName:
      "[Liên hệ] Gửi form — một field bắt buộc trống → lỗi, không gửi",
    priority: "P1",
    prerequisites: UAT,
    testData: "Để trống đúng 1 field bắt buộc (vd Nội dung hoặc Email)",
    steps: `1. Có form liên hệ
2. Để trống 1 field bắt buộc
3. Gửi`,
    expectedResult:
      "Không gửi thành công; lỗi tiếng Việt. Không form → Not test.",
    technique: "EG",
    coverage: "Validation",
  },
  {
    id: "UI_63",
    ref: "/ban-do",
    caseName:
      "[Bản đồ] Click marker / điểm di tích (nếu có) — hiện popup hoặc chi tiết",
    priority: "P1",
    prerequisites: UAT,
    testData: "Trang /ban-do có ≥1 marker",
    steps: `1. Mở /ban-do
2. Click một marker/điểm
3. Quan sát popup/side panel
4. Không có marker tương tác → Not test + ảnh`,
    expectedResult:
      "Popup/chi tiết hiện tên/điểm; không lỗi JS. Không tương tác được → Not test.",
    technique: "EP",
    coverage: "Positive",
  },
  {
    id: "UI_64",
    ref: "/tim-kiem · XSS",
    caseName:
      "[Tìm kiếm] Query `<script>alert(1)</script>` — không XSS, không 500",
    priority: "P1",
    prerequisites: UAT,
    testData: "q=<script>alert(1)</script>",
    steps: `1. Mở /tim-kiem với query XSS (ô tìm hoặc URL)
2. Kiểm DOM/console
3. Quan sát kết quả/empty`,
    expectedResult: "Không execute script; không 5xx; payload escape hoặc empty an toàn.",
    technique: "EG",
    coverage: "Security",
  },
  {
    id: "UI_65",
    ref: "CL nav 800",
    caseName:
      "[Public] Viewport 800×1280 — menu/nav không wrap che nội dung (hồi quy)",
    priority: "P2",
    prerequisites: UAT,
    testData: "800×1280 hasTouch",
    steps: `1. Mở trang chủ ở 800×1280
2. Quan sát header/nav
3. Mở hamburger nếu có — đóng được`,
    expectedResult:
      "Nav dùng được; không che mất CTA chính; hamburger mở/đóng OK nếu có.",
    technique: "CL",
    coverage: "Responsive",
  },
];

const TN = [
  {
    id: "TN_18",
    ref: "/tin-tuc",
    caseName:
      "[Tin tức Public] Lọc / chuyên mục (nếu có) — danh sách đổi theo mục",
    priority: "P1",
    prerequisites: UAT,
    testData: "≥2 chuyên mục hoặc tab lọc trên UI",
    steps: `1. Mở /tin-tuc
2. Chọn lọc/chuyên mục A rồi B
3. So danh sách`,
    expectedResult:
      "Danh sách đổi hoặc empty rõ. Không có lọc → Not test.",
    technique: "EP",
    coverage: "Positive",
  },
  {
    id: "TN_19",
    ref: "share",
    caseName:
      "[Tin tức Public] Chi tiết bài — chia sẻ / sao chép liên kết (nếu có) hoạt động",
    priority: "P2",
    prerequisites: UAT,
    testData: "Một bài đang mở",
    steps: `1. Mở chi tiết bài
2. Bấm Sao chép liên kết / Share nếu có
3. Dán kiểm tra URL`,
    expectedResult:
      "Copy đúng URL bài hoặc share mở được. Không có nút → Not test (UI_20 có In/Copy — bổ sung nếu khác control).",
    technique: "EP",
    coverage: "Positive",
  },
  {
    id: "TN_20",
    ref: "ẩn/hết hạn",
    caseName:
      "[Tin tức Public] Bài nháp/ẩn/hết hạn không lộ trên Public [PENDING nếu không có fixture]",
    priority: "P0",
    prerequisites: `${PRE_RO}; cần 1 bài không xuất bản hoặc đã ẩn do A tạo QA-AUTOTEST-A- — thiếu → BLOCKED DATA`,
    testData: "Slug/URL bài nháp QA-AUTOTEST-A-",
    steps: `1. Tạo/giữ bài nháp hoặc bỏ xuất bản (Admin)
2. Mở URL public trực tiếp + tìm trên /tin-tuc
3. Cleanup`,
    expectedResult:
      "Không hiện trong danh sách; URL trực tiếp 404 hoặc không lộ nội dung đầy đủ. Thiếu fixture → BLOCKED DATA.",
    technique: "ST",
    coverage: "Security",
  },
  {
    id: "TN_21",
    ref: "CL 390",
    caseName:
      "[Tin tức Public] Chi tiết bài viewport 390 — không tràn ngang, chữ đọc được",
    priority: "P2",
    prerequisites: UAT,
    testData: "390×844; một bài chi tiết",
    steps: `1. Mở chi tiết ở 390
2. Đo tràn ngang
3. Đọc tiêu đề/đoạn`,
    expectedResult: "Không tràn; nội dung đọc được (≥12px khuyến nghị).",
    technique: "CL",
    coverage: "Responsive",
  },
];

const CMS_TT = [
  {
    id: "CMS_23",
    ref: "/Admin/TinTuc · H4 prep",
    caseName:
      "[Tin tức Admin] Xuất bản bài QA-AUTOTEST-A — hiện trên Public /tin-tuc",
    priority: "P0",
    prerequisites: PRE,
    testData: "Tiêu đề QA-AUTOTEST-A-TT-23; xuất bản",
    steps: `1. Tạo bài — tiêu đề QA-AUTOTEST-A-TT-23
2. Xuất bản / Đăng
3. Mở Public tìm bài
4. Cleanup (gỡ XB / xóa)`,
    expectedResult: "Public thấy bài. Cleanup verify không còn (hoặc đúng trạng thái ẩn).",
    technique: "ST",
    coverage: "Happy path",
  },
  {
    id: "CMS_24",
    ref: "ST gỡ XB",
    caseName:
      "[Tin tức Admin] Gỡ xuất bản / Hủy đăng — bài biến mất Public",
    priority: "P0",
    prerequisites: PRE,
    testData: "Bài QA-AUTOTEST-A-TT-24 đã XB",
    steps: `1. Xuất bản bài test
2. Gỡ XB / chuyển nháp
3. F5 Public — không còn
4. Cleanup`,
    expectedResult: "Public không còn bài. Admin vẫn thấy bản nháp/đúng trạng thái.",
    technique: "ST",
    coverage: "State transition",
  },
  {
    id: "CMS_25",
    ref: "lịch/hẹn giờ",
    caseName:
      "[Tin tức Admin] Hẹn giờ xuất bản (nếu có) — [PENDING/Not test nếu không có control]",
    priority: "P2",
    prerequisites: PRE_RO,
    testData: "Control lịch/hẹn giờ trên form tin",
    steps: `1. Tìm control hẹn giờ
2. Không có → Not test + ảnh
3. Có → đặt giờ gần + ghi nhận hành vi (không chờ giờ thật nếu quá lâu → OBS)`,
    expectedResult:
      "Not test nếu không có. Có control: lưu được lịch; không 5xx. ⚠ Không Pass SLA thời điểm nếu chưa đo đủ.",
    technique: "EP",
    coverage: "Pending clarification",
  },
  {
    id: "CMS_26",
    ref: "upload ảnh",
    caseName:
      "[Tin tức Admin] Gắn ảnh đại diện nhỏ (png/jpg) — lưu được; cleanup",
    priority: "P1",
    prerequisites: PRE,
    testData: "Ảnh <1MB; bài QA-AUTOTEST-A-TT-26",
    steps: `1. Tạo/sửa bài — upload ảnh đại diện
2. Lưu — xem preview
3. Cleanup bài + media nếu tách`,
    expectedResult:
      "Ảnh hiện trên form/public card. MAX_SIZE chưa chốt — không BVA max. Cleanup xong.",
    technique: "ST",
    coverage: "Happy path",
  },
  {
    id: "CMS_27",
    ref: "EG body",
    caseName:
      "[Tin tức Admin] Xuất bản khi để trống nội dung/body (nếu bắt buộc) → lỗi",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Có tiêu đề; body trống — một invalid",
    steps: `1. Tạo bài có tiêu đề, body trống
2. Xuất bản/Lưu`,
    expectedResult:
      "Không XB nếu body bắt buộc; lỗi tiếng Việt. Body không bắt buộc → OBS + PENDING.",
    technique: "EG",
    coverage: "Validation",
  },
  {
    id: "CMS_28",
    ref: "EG double-submit",
    caseName:
      "[Tin tức Admin] Double-submit Lưu/Xuất bản → một bài (không nhân đôi)",
    priority: "P1",
    prerequisites: PRE,
    testData: "QA-AUTOTEST-A-TT-28; double-click Lưu/XB",
    steps: `1. Điền form hợp lệ
2. Double-click Lưu/Xuất bản
3. Đếm bài trùng tiêu đề
4. Cleanup`,
    expectedResult: "Chỉ một bản ghi. Cleanup hết.",
    technique: "EG",
    coverage: "Error guessing",
  },
];

const VB = [
  {
    id: "VB_08",
    ref: "upload đúng đuôi",
    caseName:
      "[Văn bản] Upload file đúng loại UI cho phép (pdf/doc…) — thành công",
    priority: "P0",
    prerequisites: PRE,
    testData: "File nhỏ đúng đuôi theo gợi ý UI; QA-AUTOTEST-A-VB-08",
    steps: `1. Tạo/sửa văn bản — upload
2. Lưu
3. Tải lại/xem được
4. Cleanup`,
    expectedResult: "Upload+lưu OK. Không có gợi ý đuôi → dùng đuôi phổ biến trên UI hoặc BLOCKED.",
    technique: "EP",
    coverage: "Happy path",
  },
  {
    id: "VB_09",
    ref: "EG sai đuôi",
    caseName:
      "[Văn bản] Upload sai đuôi (vd .exe hoặc loại UI cấm) → từ chối",
    priority: "P0",
    prerequisites: PRE_RO,
    testData: "File đuôi không được phép; một invalid",
    steps: `1. Thử upload sai đuôi
2. Quan sát`,
    expectedResult: "Từ chối tiếng Việt; không lưu file độc hại. Không 5xx.",
    technique: "EG",
    coverage: "Validation",
  },
  {
    id: "VB_10",
    ref: "xem trước",
    caseName:
      "[Văn bản] Xem trước / mở file đã upload (nếu có) — không 404",
    priority: "P1",
    prerequisites: PRE,
    testData: "Bản ghi QA-AUTOTEST-A có file",
    steps: `1. Có văn bản+file
2. Bấm Xem/Tải
3. Cleanup`,
    expectedResult: "Mở/tải được nội dung. Không có nút → Not test.",
    technique: "EP",
    coverage: "Positive",
  },
  {
    id: "VB_11",
    ref: "phân loại",
    caseName:
      "[Văn bản] Chọn phân loại/danh mục (nếu có) — lọc danh sách theo loại",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "≥1 danh mục trên UI",
    steps: `1. Gán loại khi tạo (hoặc lọc)
2. Lọc theo loại
3. Cleanup nếu tạo mới`,
    expectedResult:
      "Lọc đúng. Không có phân loại → Not test.",
    technique: "EP",
    coverage: "Positive",
  },
];

const BL = [
  {
    id: "BL_07",
    ref: "duyệt hàng loạt",
    caseName:
      "[Bình luận Admin] Duyệt / từ chối hàng loạt (nếu có checkbox) — trạng thái đổi",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "≥2 bình luận chờ; hoặc tạo qua Public QA-AUTOTEST-A-",
    steps: `1. Chọn nhiều dòng chờ
2. Duyệt hàng loạt
3. Không có control → Not test`,
    expectedResult: "Trạng thái đổi đồng loạt. Không có → Not test.",
    technique: "ST",
    coverage: "Functional",
  },
  {
    id: "BL_08",
    ref: "trả lời",
    caseName:
      "[Bình luận Admin] Trả lời bình luận (nếu có) — hiện trên Public sau duyệt",
    priority: "P1",
    prerequisites: PRE,
    testData: "Bình luận gốc; trả lời QA-AUTOTEST-A-",
    steps: `1. Mở bình luận — Trả lời
2. Duyệt nếu cần
3. Xem Public
4. Cleanup`,
    expectedResult:
      "Trả lời hiện đúng luồng. Không có Trả lời → Not test.",
    technique: "ST",
    coverage: "Happy path",
  },
  {
    id: "BL_09",
    ref: "sort",
    caseName:
      "[Bình luận Admin] Sắp xếp theo cột ngày/trạng thái (nếu có) — thứ tự đổi",
    priority: "P2",
    prerequisites: PRE_RO,
    testData: "Lưới có sort",
    steps: `1. Click header sort
2. Quan sát thứ tự`,
    expectedResult: "Thứ tự đổi. Không sort → Not test.",
    technique: "EP",
    coverage: "Grid",
  },
  {
    id: "BL_10",
    ref: "XSS duyệt",
    caseName:
      "[Bình luận Admin] Nội dung bình luận có `<script>` — khi duyệt/xem không execute XSS",
    priority: "P1",
    prerequisites: PRE,
    testData: "Bình luận payload XSS (Public hoặc Admin seed) QA-AUTOTEST-A-",
    steps: `1. Có bình luận chứa script (tạo mới nếu được)
2. Duyệt / xem chi tiết Admin + Public
3. Cleanup`,
    expectedResult: "Không alert; nội dung escape. Cleanup xong.",
    technique: "EG",
    coverage: "Security",
  },
];

const EMAIL = [
  {
    id: "EMAIL_04",
    ref: "CMS_09 happy",
    caseName:
      "[Email bị chặn] Thêm email hợp lệ QA-AUTOTEST-A — có trong danh sách",
    priority: "P0",
    prerequisites: PRE,
    testData: "qa-autotest-a-email04@example.com (domain giả — không PII thật)",
    steps: `1. Thêm email
2. Tìm thấy trên list
3. Cleanup gỡ email`,
    expectedResult: "Thêm thành công; sau gỡ không còn.",
    technique: "ST",
    coverage: "Happy path",
  },
  {
    id: "EMAIL_05",
    ref: "EG trùng",
    caseName:
      "[Email bị chặn] Thêm trùng email đã có → không tạo bản ghi đôi",
    priority: "P1",
    prerequisites: PRE,
    testData: "Thêm cùng email hai lần",
    steps: `1. Thêm email QA-AUTOTEST-A-
2. Thêm lại cùng địa chỉ
3. Cleanup`,
    expectedResult: "Báo trùng hoặc không nhân đôi dòng. Cleanup một bản.",
    technique: "EG",
    coverage: "Validation",
  },
  {
    id: "EMAIL_06",
    ref: "tìm kiếm",
    caseName:
      "[Email bị chặn] Tìm kiếm theo đoạn email — ra đúng / empty",
    priority: "P1",
    prerequisites: PRE,
    testData: "Email đã thêm; từ khóa khớp và không khớp",
    steps: `1. Thêm email test
2. Tìm khớp → thấy
3. Tìm Nomatch → empty
4. Cleanup`,
    expectedResult: "Khớp đúng; không khớp empty tiếng Việt. Không ô tìm → Not test.",
    technique: "EP",
    coverage: "Positive",
  },
  {
    id: "EMAIL_07",
    ref: "UI_26 liên quan",
    caseName:
      "[Email bị chặn] Email trong danh sách chặn — gửi bình luận Public bị từ chối",
    priority: "P0",
    prerequisites: PRE,
    testData: "Email vừa chặn; gửi BL trên một bài Public",
    steps: `1. Chặn email QA-AUTOTEST-A-
2. Public gửi bình luận bằng email đó
3. Quan sát từ chối
4. Cleanup chặn + BL nếu có`,
    expectedResult:
      "Từ chối gửi / không vào chờ duyệt công khai. Khớp hướng UI_26.",
    technique: "ST",
    coverage: "Cross-module",
  },
];

async function main() {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  const log = [];
  const counts = {};

  counts.UI = await appendBlock(
    wb.getWorksheet("Cong-khai-va-UI"),
    "Cong-khai-va-UI › [EP][EG][CL] Gap sâu W4-A (phần còn lại) 2026-12-15",
    UI,
    log
  );
  counts.TN = await appendBlock(
    wb.getWorksheet("Tin-tuc"),
    "Tin-tuc › [EP][ST][CL] Gap sâu W4-A 2026-12-15",
    TN,
    log
  );
  counts.CMS = await appendBlock(
    wb.getWorksheet("CTT-Tin-tuc"),
    "CTT-Tin-tuc › [ST][EG] Gap sâu W4-A 2026-12-15",
    CMS_TT,
    log
  );
  counts.VB = await appendBlock(
    wb.getWorksheet("CTT-Van-ban-Tu-lieu"),
    "CTT-Van-ban-Tu-lieu › [EP][EG] Gap sâu W4-A 2026-12-15",
    VB,
    log
  );
  counts.BL = await appendBlock(
    wb.getWorksheet("CTT-Binh-luan"),
    "CTT-Binh-luan › [ST][EG] Gap sâu W4-A 2026-12-15",
    BL,
    log
  );
  counts.EMAIL = await appendBlock(
    wb.getWorksheet("CTT-Email-bi-chan"),
    "CTT-Email-bi-chan › [ST][EG] Gap sâu W4-A 2026-12-15",
    EMAIL,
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

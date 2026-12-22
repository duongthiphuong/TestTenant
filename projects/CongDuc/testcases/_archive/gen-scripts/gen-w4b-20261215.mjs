/**
 * Gen W4-B — Public Cong-thong-tin + Giới thiệu + Thông tin cổng (Tester B).
 * Cổng: user «gen» sau plan W4-B.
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

const congThongTin = [
  G("Cong-thong-tin › [CROSS][EP] Gap W4-B 2026-12-15 — sync Admin→Public / nav"),
  C({
    id: "CT_76",
    ref: "/Admin/TrangChu/GioiThieu · /denkycung/#dt-mo-ta",
    caseName:
      "[Public][W4-B] Sau Admin cập nhật Giới thiệu tiền tố B — khối #dt-mo-ta hiện đúng nội dung",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Trong case: sửa Giới thiệu trang chủ với đoạn text ${PRE}-GT-{timestamp}\n- Có thể mở public chưa đăng nhập Admin`,
    testData: `Đoạn giới thiệu ${PRE}-GT-{timestamp} (plain text ngắn)`,
    steps: `1. Mở ${UAT}/Admin/TrangChu/GioiThieu\n2. Cập nhật nội dung giới thiệu chứa ${PRE}-GT-…, Lưu\n3. Mở public ${UAT}/ (cửa sổ ẩn danh hoặc đăng xuất)\n4. Bấm/cuộn tới khối Giới thiệu (#dt-mo-ta nếu có)\n5. Đọc nội dung khối`,
    expectedResult:
      "5. Public hiện đúng đoạn QA-AUTOTEST-B-GT-… vừa lưu. Không thấy → Fail. Publish cần duyệt → Blocked ghi rõ",
    technique: "CROSS-C",
    coverage: "Cross-module",
  }),
  C({
    id: "CT_77",
    ref: "/Admin/ThongTinCong · /lien-he",
    caseName:
      "[Public][W4-B] Sau Admin cập nhật SĐT/Email/Địa chỉ tiền tố B — /lien-he và header khớp",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Trong case: cập nhật Thông tin cổng với giá trị ${PRE}\n- Không đổi QrConfig (A)`,
    testData: `Địa chỉ hoặc ghi chú chứa ${PRE}-TT-{timestamp}; SĐT/Email hợp lệ theo UI (không bịa format ngoài validate đã có)`,
    steps: `1. Mở ${UAT}/Admin/ThongTinCong\n2. Cập nhật Địa chỉ (và SĐT/Email nếu UI cho) gắn nhận diện B, Lưu\n3. Mở ${UAT}/lien-he trên phiên public\n4. Đọc SĐT, Email, Địa chỉ trên trang và header (nếu hiện)`,
    expectedResult:
      "4. Public/liên hệ hiện đúng giá trị vừa lưu (địa chỉ có tiền tố B). Header tel:/mailto: khớp nếu UI có link. Không đồng bộ → Fail",
    technique: "CROSS-C",
    coverage: "Cross-module",
  }),
  C({
    id: "CT_78",
    ref: "Nav public · mục 8 bối cảnh",
    caseName:
      "[Public][W4-B] Các link nav chính mở đúng path — HTTP không 404/500",
    priority: "P1",
    prerequisites: `- Mở ${UAT}/ chưa cần Admin\n- Không trùng chạy lại toàn bộ UI_17 nếu đã Pass gần đây — chỉ ghi nhận path lỗi`,
    testData:
      "Các mục nav hiện trên header/footer: Trang chủ, Công đức, Tin tức, Bảng vàng, Công khai thu chi, Liên hệ, Admin… (đúng nhãn UI)",
    steps:
      "1. Liệt kê link nav đang hiện\n2. Bấm lần lượt từng link\n3. Ghi path cuối và HTTP/status trang",
    expectedResult:
      "3. Mỗi link về đúng path tương ứng nhãn; không 404/500. Link ngoài scope bán vé 404 theo D-11 → Blocked/OBS không Fail nghiệp vụ CD",
    technique: "EP",
    coverage: "Positive",
  }),
  C({
    id: "CT_79",
    ref: "AUDIT-BU-PHU · /denkycung/",
    caseName:
      "[Public][W4-B] Trang chủ viewport 390 — nav và CTA Công đức không che hoàn toàn",
    priority: "P2",
    prerequisites: `Mở ${UAT}/`,
    testData: "Viewport 390×844",
    steps:
      "1. Đặt viewport 390\n2. Quan sát header/nav và CTA Công đức ngay\n3. Bấm mở nav nếu dạng menu thu gọn",
    expectedResult:
      "2–3. Nav/CTA thao tác được; không tràn ngang che hoàn toàn. Không assert form công đức chi tiết (tránh trùng A)",
    technique: "CL",
    coverage: "AUDIT-BU-PHU",
  }),
  C({
    id: "CT_80",
    ref: "/denkycung/#dt-mo-ta",
    caseName:
      "[Public][W4-B] Bấm Giới thiệu trên nav/anchor — cuộn đúng khối, không 404",
    priority: "P1",
    prerequisites: `Mở ${UAT}/`,
    testData: "Link/nhãn Giới thiệu trên UI",
    steps:
      "1. Bấm Giới thiệu (header hoặc anchor)\n2. Quan sát URL hash/vị trí cuộn\n3. Xác nhận khối giới thiệu trong viewport",
    expectedResult:
      "2–3. Khối giới thiệu hiện trong viewport; không 404. Không có mục Giới thiệu → Blocked «UI không có»",
    technique: "EP",
    coverage: "Positive",
  }),
  C({
    id: "CT_81",
    ref: "CT_76 · /denkycung/#dt-mo-ta",
    caseName:
      "[Public][W4-B] F5 sau sync Giới thiệu — nội dung B vẫn giữ",
    priority: "P1",
    prerequisites: "CT_76 Pass trong cùng batch",
    testData: `Đoạn ${PRE}-GT-… đã thấy trên public`,
    steps:
      "1. Đang ở public có nội dung B\n2. F5\n3. Đọc lại khối giới thiệu",
    expectedResult:
      "3. Vẫn thấy đúng đoạn QA-AUTOTEST-B-GT-…",
    technique: "ST",
    coverage: "State transition",
  }),
  C({
    id: "CT_82",
    ref: "CT_77 · /lien-he",
    caseName:
      "[Public][W4-B] F5 /lien-he sau sync Thông tin cổng — địa chỉ B vẫn giữ",
    priority: "P1",
    prerequisites: "CT_77 Pass trong cùng batch",
    testData: `Địa chỉ ${PRE}-TT-…`,
    steps: `1. Mở ${UAT}/lien-he\n2. F5\n3. Đọc lại địa chỉ/SĐT/Email`,
    expectedResult:
      "3. Giá trị B vẫn khớp sau F5",
    technique: "ST",
    coverage: "State transition",
  }),
  C({
    id: "CT_83",
    ref: "UI_11 · /lien-he",
    caseName:
      "[Public][W4-B] Link tel: / mailto: trên Liên hệ khớp số/email đang hiện",
    priority: "P1",
    prerequisites: `Mở ${UAT}/lien-he; đã có SĐT/Email trên UI (sau CT_77 nếu vừa sửa)`,
    testData: "href của link SĐT/Email",
    steps:
      "1. Đọc text SĐT/Email đang hiện\n2. Kiểm tra thuộc tính href tel: và mailto:\n3. Đối chiếu số/local-part với text",
    expectedResult:
      "3. href khớp giá trị đang hiển thị (không lệch số). Không có link tel/mailto → ghi nhận / Blocked nếu product yêu cầu",
    technique: "CL",
    coverage: "Output conformance",
  }),
];

const cms = [
  G("CTT-Gioi-thieu-trang-chu › [EP][EG] Gap W4-B 2026-12-15"),
  C({
    id: "CMS_21",
    ref: "R-38 · /Admin/TrangChu/GioiThieu",
    caseName:
      "[Giới thiệu trang chủ] Lưu nội dung QA-AUTOTEST-B và giữ nguyên sau F5",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/TrangChu/GioiThieu`,
    testData: `Nội dung plain ${PRE}-GT-ADMIN-{timestamp}`,
    steps: `1. Sửa nội dung giới thiệu thành đoạn B\n2. Lưu\n3. F5\n4. Đọc lại nội dung form`,
    expectedResult:
      "2. Toast/lưu theo UI\n4. Form vẫn chứa đúng đoạn QA-AUTOTEST-B-GT-ADMIN-…",
    technique: "EP",
    coverage: "Happy path",
  }),
  C({
    id: "CMS_22",
    ref: "Mục 19 checklist · /Admin/TrangChu/GioiThieu",
    caseName:
      "[Giới thiệu trang chủ] XSS/HTML thăm dò trong nội dung — không thực thi script trên Admin",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Form Giới thiệu cho nhập nội dung`,
    testData: `${PRE}-GT-XSS<script>alert(1)</script>`,
    steps: `1. Dán payload XSS vào nội dung\n2. Lưu\n3. Xem lại form Admin\n4. (Tuỳ chọn) mở public chỉ để ghi nhận — không Fail nếu editor strip tag`,
    expectedResult:
      "3. Không chạy alert trên Admin; nội dung lưu dạng text/HTML đã mã hóa hoặc bị strip — ghi nhận. Không HTTP 500",
    technique: "EG",
    coverage: "Error handling",
  }),
  C({
    id: "CMS_23",
    ref: "/Admin/TrangChu/GioiThieu",
    caseName:
      "[Giới thiệu trang chủ] Bỏ trống trường bắt buộc (nếu có *) — chặn lưu",
    priority: "P1",
    prerequisites: `- Đăng nhập host_admin\n- Form có trường bắt buộc dấu *`,
    testData: "Để trống ô *",
    steps:
      "1. Xóa nội dung các ô bắt buộc\n2. Bấm Lưu\n3. Quan sát thông báo",
    expectedResult:
      "3. Không lưu thành công; có thông báo tiếng Việt / highlight. Không có trường * → Blocked «UI không bắt buộc»",
    technique: "EG",
    coverage: "Validation",
  }),
  C({
    id: "CMS_24",
    ref: "PENDING Q&A · /Admin/TrangChu/GioiThieu",
    caseName:
      "[Giới thiệu trang chủ] Lưu xong có cần duyệt biên tập mới ra public — ghi nhận (PENDING)",
    priority: "P2",
    prerequisites: `- Đăng nhập host_admin\n- Vừa lưu nội dung B (CMS_21)\n- Workflow duyệt chưa chốt`,
    testData: "Trạng thái bài/nội dung trên UI nếu có",
    steps:
      "1. Sau Lưu, đọc trạng thái trên Admin\n2. Mở public khối giới thiệu\n3. Ghi nhận hiện ngay hay chờ duyệt",
    expectedResult:
      "[PENDING Q&A] 3. Ghi nhận hành vi; không Pass/Fail theo giả định publish tức thì",
    technique: "ST",
    coverage: "Business rule",
  }),
  C({
    id: "CMS_25",
    ref: "AUDIT-BU-PHU · /Admin/TrangChu/GioiThieu",
    caseName:
      "[Giới thiệu trang chủ] Viewport 390 — nút Lưu bấm được",
    priority: "P2",
    prerequisites: `- Đăng nhập host_admin\n- Mở Giới thiệu trang chủ`,
    testData: "Viewport 390×844",
    steps:
      "1. Đặt viewport 390\n2. Quan sát form và nút Lưu\n3. Thử focus nút Lưu",
    expectedResult:
      "2–3. Nút Lưu bấm được; không che hoàn toàn",
    technique: "CL",
    coverage: "AUDIT-BU-PHU",
  }),
  C({
    id: "CMS_26",
    ref: "CT_76 · /Admin/TrangChu/GioiThieu",
    caseName:
      "[Giới thiệu trang chủ][W4-B] Chủ trì dữ liệu cho CT_76 — lưu đoạn B rồi bàn giao path public",
    priority: "P1",
    prerequisites: "CMS_21 hoặc lưu mới đoạn B trong case",
    testData: `Đoạn ${PRE}-GT-… dùng chung CT_76`,
    steps:
      "1. Đảm bảo Admin đã lưu đoạn B\n2. Ghi lại đúng chuỗi vào Report/chat\n3. Đối chiếu nhanh public (hoặc để CT_76 assert chính)",
    expectedResult:
      "2. Có chuỗi bàn giao rõ\n3. Public khớp hoặc chuyển assert sang CT_76 — không mâu thuẫn dữ liệu",
    technique: "CROSS-C",
    coverage: "Cross-module",
  }),

  G("CTT-Thong-tin-cong-thong-tin › [EP][EG][CROSS] Gap W4-B 2026-12-15"),
  C({
    id: "CMS_27",
    ref: "R-38 · /Admin/ThongTinCong",
    caseName:
      "[Thông tin cổng] Cập nhật Địa chỉ QA-AUTOTEST-B và giữ sau F5",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/ThongTinCong`,
    testData: `Địa chỉ ${PRE}-TT-ADDR-{timestamp}`,
    steps: `1. Sửa Địa chỉ thành giá trị B\n2. Lưu\n3. F5\n4. Đọc lại ô Địa chỉ`,
    expectedResult:
      "2. Lưu theo UI\n4. Ô Địa chỉ vẫn là QA-AUTOTEST-B-TT-ADDR-…",
    technique: "EP",
    coverage: "Happy path",
  }),
  C({
    id: "CMS_28",
    ref: "Mục 19 · /Admin/ThongTinCong",
    caseName:
      "[Thông tin cổng] XSS trong Địa chỉ — không thực thi script",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Form cho nhập Địa chỉ`,
    testData: `${PRE}-TT-XSS<script>alert(1)</script>`,
    steps: `1. Nhập địa chỉ chứa XSS\n2. Lưu\n3. Xem lại Admin\n4. (Tuỳ chọn) xem /lien-he — không alert`,
    expectedResult:
      "3–4. Text mã hóa; không alert; không HTTP 500",
    technique: "EG",
    coverage: "Error handling",
  }),
  C({
    id: "CMS_29",
    ref: "/Admin/ThongTinCong",
    caseName:
      "[Thông tin cổng] Email/Hotline khoảng trắng đầu–cuối — ghi nhận trim trước validate",
    priority: "P2",
    prerequisites: `- Đăng nhập host_admin\n- Form có Email và/hoặc Hotline`,
    testData: "Email/hotline hợp lệ bọc space đầu cuối (ví dụ «  a@b.c  » nếu UI từng nhận format đó — dùng giá trị UI đã Pass ở CMS_12)",
    steps:
      "1. Nhập Email/Hotline có space đầu cuối\n2. Lưu\n3. Đọc lại giá trị đã lưu",
    expectedResult:
      "3. Ghi nhận trim hoặc giữ space; nếu validate fail → thông báo tiếng Việt. Không bịa regex",
    technique: "BVA",
    coverage: "Boundary",
  }),
  C({
    id: "CMS_30",
    ref: "CT_77 · /Admin/ThongTinCong · /lien-he",
    caseName:
      "[Thông tin cổng][W4-B] Sau lưu Địa chỉ B — public /lien-he khớp (chủ trì cho CT_77)",
    priority: "P0",
    prerequisites: "CMS_27 Pass hoặc vừa lưu địa chỉ B",
    testData: `Địa chỉ ${PRE}-TT-ADDR-…`,
    steps: `1. Xác nhận Admin đã lưu\n2. Mở ${UAT}/lien-he phiên public\n3. Đối chiếu địa chỉ`,
    expectedResult:
      "3. Public hiện đúng địa chỉ B. Không khớp → Fail",
    technique: "CROSS-C",
    coverage: "Cross-module",
  }),
  C({
    id: "CMS_31",
    ref: "PENDING Q&A · /Admin/ThongTinCong",
    caseName:
      "[Thông tin cổng] Nhiều SĐT/Email — ghi nhận UI cho 1 hay nhiều (PENDING)",
    priority: "P2",
    prerequisites: `- Đăng nhập host_admin\n- Mở Thông tin cổng`,
    testData: "Quan sát control SĐT/Email",
    steps:
      "1. Đếm số ô SĐT/Email trên form\n2. Thử thêm dòng nếu có nút Thêm\n3. Ghi nhận",
    expectedResult:
      "[PENDING Q&A] 3. Ghi nhận 1 hay nhiều; không Fail vì thiếu multi-value khi chưa chốt",
    technique: "CL",
    coverage: "Business rule",
  }),
  C({
    id: "CMS_32",
    ref: "/Admin/ThongTinCong",
    caseName:
      "[Thông tin cổng] Danh sách đối tác empty / thêm đối tác tiền tố B (nếu UI có)",
    priority: "P1",
    prerequisites: `- Đăng nhập host_admin\n- UI có khối đối tác (CMS_13)\n- Không phá đối tác ngoài QA`,
    testData: `Tên đối tác ${PRE}-DTAC-{timestamp}`,
    steps:
      "1. Quan sát danh sách đối tác (empty hay có sẵn)\n2. Nếu có Thêm: tạo đối tác B, Lưu\n3. Tìm lại trên danh sách",
    expectedResult:
      "1. Empty state an toàn nếu không có dữ liệu\n3. Có dòng B nếu Thêm được. Không có Thêm → Blocked «UI chỉ đọc đối tác»",
    technique: "EP",
    coverage: "Happy path",
  }),
  C({
    id: "CMS_33",
    ref: "AUDIT-BU-PHU · /Admin/ThongTinCong",
    caseName:
      "[Thông tin cổng] Viewport 390 — Lưu và Thêm đối tác (nếu có) bấm được",
    priority: "P2",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/ThongTinCong`,
    testData: "Viewport 390×844",
    steps:
      "1. Đặt viewport 390\n2. Kiểm tra nút Lưu\n3. Kiểm tra Thêm đối tác nếu có",
    expectedResult:
      "2–3. Nút chính bấm được; không che hoàn toàn",
    technique: "CL",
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
const wsCT = wb.getWorksheet("Cong-thong-tin");
const wsCMS = wb.getWorksheet("Quan-tri-Noi-Dung-CMS");
if (!wsCT || !wsCMS) throw new Error("Thiếu sheet");

let exists = false;
wsCT.eachRow((row) => {
  if (String(row.getCell(1).value || "") === "CT_76") exists = true;
});
if (exists) {
  console.log(JSON.stringify({ skipped: true, reason: "Đã có CT_76" }));
  process.exit(0);
}

const a1 = appendRows(wsCT, congThongTin);
const a2 = appendRows(wsCMS, cms);
await wb.xlsx.writeFile(XLSX);
console.log(
  JSON.stringify(
    {
      Cong_thong_tin: { added: a1, from: "CT_76", to: "CT_83" },
      Quan_tri_Noi_Dung_CMS: { added: a2, from: "CMS_21", to: "CMS_33" },
      total: a1 + a2,
    },
    null,
    2
  )
);

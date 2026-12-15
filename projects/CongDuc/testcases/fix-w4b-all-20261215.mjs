/**
 * H-01 W4-B: sửa TẤT CẢ (user «tất cả»).
 *
 * #1  CT_76/77 chồng CMS_21/26/27/30 — tách setup Admin vs assert Public
 * #2  CMS_21 tiền tố GT-ADMIN lệch CT_76 (GT-) — thống nhất chuỗi bàn giao
 * #3  CT_78 PRE lẫn ghi chú UI_17 — chuyển vào bước/expected
 * #4  CMS_22/28 bước «tuỳ chọn» / XSS thiếu chuỗi đầy đủ
 * #5  CMS_29 data ví dụ email xấu (a@b.c)
 * #6  CT_81/82/CMS_25 PRE thiếu URL rõ
 * #7  CT_83 Blocked mơ hồ khi thiếu tel/mailto
 * #8  CMS_26 expected meta — siết Pass điều kiện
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
  CT_76: {
    prerequisites: `- Đăng nhập host_admin\n- Ưu tiên dùng đoạn đã lưu ở CMS_21/CMS_26 (cùng batch). Nếu chưa có: sửa Giới thiệu trong case với ${PRE}-GT-{timestamp}\n- Mở được public không phiên Admin`,
    testData: `Chuỗi bàn giao ${PRE}-GT-{timestamp} (khớp CMS_21/26 nếu có)`,
    steps: `1. Nếu chưa có nội dung B trên Admin: mở ${UAT}/Admin/TrangChu/GioiThieu, lưu đoạn ${PRE}-GT-…\n2. Nếu CMS_21/26 đã lưu: chỉ đọc lại Admin xác nhận chuỗi còn\n3. Mở public ${UAT}/ trên cửa sổ ẩn danh / đã đăng xuất\n4. Cuộn/bấm tới khối Giới thiệu (#dt-mo-ta nếu có)\n5. Đọc nội dung khối`,
    expectedResult:
      "2. Admin còn đúng chuỗi bàn giao\n5. Public hiện đúng đoạn QA-AUTOTEST-B-GT-… Không thấy → Fail. Cần duyệt biên tập mới ra public → Blocked (khớp CMS_24)",
  },
  CT_77: {
    prerequisites: `- Đăng nhập host_admin\n- Ưu tiên địa chỉ đã lưu ở CMS_27/CMS_30. Nếu chưa có: cập nhật Thông tin cổng trong case với ${PRE}-TT-\n- Không đổi QrConfig (A)`,
    testData: `Địa chỉ ${PRE}-TT-ADDR-{timestamp} (khớp CMS_27 nếu có); SĐT/Email chỉ đổi nếu cần và hợp lệ theo UI`,
    steps: `1. Nếu chưa có: mở ${UAT}/Admin/ThongTinCong, lưu Địa chỉ B (và SĐT/Email nếu case cần)\n2. Nếu CMS_27 đã lưu: đọc lại Admin xác nhận\n3. Mở ${UAT}/lien-he phiên public\n4. Đọc Địa chỉ (và SĐT/Email/header nếu hiện)`,
    expectedResult:
      "2. Admin còn đúng địa chỉ B\n4. /lien-he hiện đúng địa chỉ B. Header tel:/mailto: nếu có thì khớp text. Không đồng bộ → Fail",
  },
  CT_78: {
    prerequisites: `Mở ${UAT}/ (không cần Admin)`,
    steps:
      "1. Liệt kê mọi link nav header/footer đang hiện (ghi nhãn + URL)\n2. Bấm lần lượt từng link\n3. Ghi path cuối và trạng thái trang (không 404/500)\n4. Nếu UI_17 cùng scope đã Pass gần đây: chỉ ghi path mới lỗi, không Fail trùng",
    expectedResult:
      "3. Mỗi link về đúng path theo nhãn; không 404/500. Bán vé 404 theo D-11 → OBS/Blocked không Fail CD\n4. Không Fail lại các path đã Pass UI_17 trừ khi tái hiện lỗi",
  },
  CT_79: {
    prerequisites: `Mở ${UAT}/`,
    expectedResult:
      "2–3. Nav và CTA «Công đức ngay» thao tác được ở 390×844; không tràn ngang che hoàn toàn. Không assert chi tiết form công đức (phạm vi A)",
  },
  CT_80: {
    prerequisites: `Mở ${UAT}/`,
    expectedResult:
      "2. URL hash hoặc vị trí cuộn tới khối giới thiệu\n3. Khối giới thiệu nằm trong viewport; không 404. Không có mục Giới thiệu → Blocked «UI không có»",
  },
  CT_81: {
    prerequisites: `- CT_76 Pass trong cùng batch\n- Đang mở hoặc mở lại ${UAT}/ khối giới thiệu`,
    steps: `1. Mở ${UAT}/ và tới khối giới thiệu đang hiện nội dung B\n2. F5\n3. Đọc lại khối giới thiệu`,
    expectedResult:
      "3. Vẫn thấy đúng đoạn QA-AUTOTEST-B-GT-… đã Pass ở CT_76",
  },
  CT_82: {
    prerequisites: `- CT_77 Pass trong cùng batch\n- Mở ${UAT}/lien-he`,
    expectedResult:
      "3. Địa chỉ/SĐT/Email (các field đã assert CT_77) vẫn khớp sau F5",
  },
  CT_83: {
    prerequisites: `Mở ${UAT}/lien-he; trang đang hiện SĐT và/hoặc Email (sau CT_77 nếu vừa sửa)`,
    expectedResult:
      "3. Nếu có link tel:/mailto: thì href khớp text đang hiện. Không có link → ghi nhận quan sát (không Blocked trừ khi lead yêu cầu bắt buộc có link)",
  },

  CMS_21: {
    testData: `Nội dung plain ${PRE}-GT-{timestamp} (cùng pattern bàn giao CT_76)`,
    steps: `1. Sửa nội dung giới thiệu thành đoạn ${PRE}-GT-{timestamp}\n2. Lưu\n3. F5\n4. Đọc lại nội dung form`,
    expectedResult:
      "2. Có toast/xác nhận lưu theo UI\n4. Form vẫn chứa đúng đoạn QA-AUTOTEST-B-GT-… vừa lưu",
  },
  CMS_22: {
    steps: `1. Dán ${PRE}-GT-XSS<script>alert(1)</script> vào nội dung\n2. Lưu\n3. Xem lại form Admin (không mở public trong case này)`,
    expectedResult:
      "3. Không chạy alert; nội dung lưu dạng text đã mã hóa hoặc editor strip tag — ghi nhận kiểu nào. Không HTTP 500",
  },
  CMS_24: {
    expectedResult:
      "[PENDING Q&A] 1–3. Ghi nhận trạng thái Admin và public có/không hiện ngay sau Lưu; không Pass/Fail theo giả định publish tức thì",
  },
  CMS_25: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/TrangChu/GioiThieu`,
  },
  CMS_26: {
    caseName:
      "[Giới thiệu trang chủ][W4-B] Setup chuỗi B cho CT_76 — lưu và ghi bàn giao",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/TrangChu/GioiThieu\n- Chạy trước CT_76 trong batch`,
    testData: `Đoạn ${PRE}-GT-{timestamp} (ghi nguyên văn vào Report)`,
    steps: `1. Lưu nội dung giới thiệu = đoạn B (hoặc xác nhận CMS_21 cùng chuỗi)\n2. F5 Admin, đọc lại đúng chuỗi\n3. Ghi nguyên văn chuỗi vào Report/chat bàn giao cho CT_76`,
    expectedResult:
      "2. Admin còn đúng chuỗi\n3. Report/chat có nguyên văn bàn giao. Không yêu cầu Pass public trong case này (CT_76 assert public)",
  },
  CMS_27: {
    expectedResult:
      "2. Có xác nhận lưu theo UI\n4. Ô Địa chỉ vẫn là QA-AUTOTEST-B-TT-ADDR-…",
  },
  CMS_28: {
    steps: `1. Nhập Địa chỉ = ${PRE}-TT-XSS<script>alert(1)</script>\n2. Lưu\n3. Xem lại ô Địa chỉ trên Admin`,
    expectedResult:
      "3. Text mã hóa; không alert; không HTTP 500",
  },
  CMS_29: {
    testData:
      "Lấy một Email và/hoặc Hotline đã Pass validate (CMS_12); bọc thêm 1 space đầu và 1 space cuối — không dùng email giả không hợp lệ",
    expectedResult:
      "3. Ghi nhận giá trị sau Lưu (trim hoặc giữ space). Nếu hệ báo lỗi → thông báo tiếng Việt. Không bịa regex",
  },
  CMS_30: {
    prerequisites: `- Đăng nhập host_admin\n- CMS_27 Pass hoặc vừa lưu địa chỉ B trong case\n- Chạy trước hoặc cùng batch với CT_77`,
    steps: `1. Đọc lại Địa chỉ trên ${UAT}/Admin/ThongTinCong\n2. Mở ${UAT}/lien-he phiên public\n3. Đối chiếu địa chỉ public với Admin`,
    expectedResult:
      "3. Public khớp đúng địa chỉ B trên Admin. Không khớp → Fail",
  },
  CMS_31: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/ThongTinCong`,
  },
  CMS_32: {
    steps: `1. Quan sát danh sách đối tác (empty hay có sẵn)\n2. Nếu có nút Thêm: tạo đối tác tên ${PRE}-DTAC-{timestamp}, Lưu\n3. Tìm lại trên danh sách\n4. Nếu không có Thêm: dừng và ghi Blocked`,
    expectedResult:
      "1. Empty state an toàn nếu không có dữ liệu (không 500)\n3. Có dòng QA-AUTOTEST-B-DTAC-… nếu Thêm được\n4. Không có Thêm → Blocked «UI chỉ đọc đối tác»",
  },
};

const colMap = {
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

const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(XLSX);
const updated = [];
const missing = new Set(Object.keys(patches));

for (const name of ["Cong-thong-tin", "Quan-tri-Noi-Dung-CMS"]) {
  const ws = wb.getWorksheet(name);
  ws.eachRow((row) => {
    const id = String(row.getCell(1).value || "");
    const p = patches[id];
    if (!p) return;
    for (const [k, v] of Object.entries(p)) {
      row.getCell(colMap[k]).value = v;
    }
    row.commit();
    updated.push(id);
    missing.delete(id);
  });
}

if (missing.size) {
  console.error("MISSING", [...missing].join(", "));
  process.exit(1);
}

await wb.xlsx.writeFile(XLSX);
console.log(JSON.stringify({ updated: updated.length, ids: updated }, null, 2));

/**
 * Gen W5-B — Nhuận bút / đồng bộ / đơn vị (Tester B).
 * Cổng: user «gen» sau plan W5-B. Không gen CTT_01…10 (A).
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

const rows = [
  G("CTT-Thong-ke-nhuan-but › [EP][CROSS] Chi tiết lần đầu W5-B 2026-12-15"),
  C({
    id: "CTT_25",
    ref: "/Admin/NhuanBut/ThongKe",
    caseName:
      "[Thống kê nhuận bút] Mở màn — HTTP 200, có khối số liệu hoặc empty an toàn",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/NhuanBut/ThongKe`,
    testData: "Không tạo dữ liệu nếu màn chỉ đọc",
    steps:
      "1. Mở Thống kê nhuận bút\n2. Ghi nhận tiêu đề và các khối bảng/biểu đồ/lọc\n3. Chụp bằng chứng control",
    expectedResult:
      "1. HTTP 200 (hoặc redirect đúng màn)\n2–3. Liệt kê được control; empty state an toàn nếu chưa có dữ liệu; không 500",
    technique: "CL",
    coverage: "Happy path",
  }),
  C({
    id: "CTT_26",
    ref: "/Admin/NhuanBut/ThongKe",
    caseName:
      "[Thống kê nhuận bút] Đổi bộ lọc kỳ/thời gian — số liệu tải lại, không 500",
    priority: "P1",
    prerequisites: `- Đăng nhập host_admin\n- Mở Thống kê; UI có lọc kỳ hoặc khoảng ngày`,
    testData: "Hai kỳ/khoảng khác nhau trên UI",
    steps:
      "1. Ghi nhận số liệu đang hiện\n2. Đổi lọc kỳ/thời gian\n3. Áp dụng và đọc lại",
    expectedResult:
      "3. Số liệu/bảng đổi theo lọc mới; không HTTP 500. Không có lọc → Blocked «UI không có lọc»",
    technique: "EP",
    coverage: "Business rule",
  }),
  C({
    id: "CTT_27",
    ref: "/Admin/NhuanBut/ThongKe · /Admin/NhuanBut/BaiViet",
    caseName:
      "[Thống kê nhuận bút] Đối chiếu tổng với Nhuận bút bài viết cùng kỳ (không bịa công thức)",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Trong batch: có ≥1 dòng nhuận bút bài viết tiền tố ${PRE} (tạo/chấm ở CTT_33 hoặc H4)`,
    testData: "Cùng kỳ trên Thống kê và Nhuận bút bài viết",
    steps:
      "1. Trên Nhuận bút bài viết: lọc kỳ, ghi tổng/số dòng B nhìn thấy trên UI\n2. Mở Thống kê cùng kỳ\n3. Đối chiếu chỉ số cùng nhãn UI",
    expectedResult:
      "3. Chỉ số cùng nhãn khớp hoặc giải thích được bằng danh sách bài viết. Lệch → Fail kèm số đo. Công thức không hiện trên UI → chỉ đối chiếu số UI, không bịa",
    technique: "CROSS-F",
    coverage: "Cross-module",
  }),
  C({
    id: "CTT_28",
    ref: "/Admin/NhuanBut/ThongKe",
    caseName:
      "[Thống kê nhuận bút] Kỳ không có dữ liệu — empty/số 0 an toàn",
    priority: "P2",
    prerequisites: `- Đăng nhập host_admin\n- Mở Thống kê`,
    testData: "Kỳ/khoảng chắc trống (quan sát)",
    steps:
      "1. Chọn kỳ trống\n2. Áp dụng\n3. Quan sát",
    expectedResult:
      "3. Empty hoặc 0; không 500",
    technique: "EP",
    coverage: "Negative",
  }),
  C({
    id: "CTT_29",
    ref: "AUDIT-BU-PHU · /Admin/NhuanBut/ThongKe",
    caseName:
      "[Thống kê nhuận bút] Viewport 390 — bộ lọc thao tác được",
    priority: "P2",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/NhuanBut/ThongKe`,
    testData: "Viewport 390×844",
    steps:
      "1. Đặt viewport 390\n2. Quan sát lọc và bảng\n3. Đổi lọc nếu bấm được",
    expectedResult:
      "2–3. Control lọc thao tác được; không che hoàn toàn",
    technique: "CL",
    coverage: "AUDIT-BU-PHU",
  }),
  C({
    id: "CTT_30",
    ref: "PENDING Q&A · /Admin/NhuanBut/ThongKe",
    caseName:
      "[Thống kê nhuận bút] Xuất Excel/PDF — ghi nhận có/không (PENDING nếu chưa chốt)",
    priority: "P2",
    prerequisites: `- Đăng nhập host_admin\n- Mở Thống kê`,
    testData: "Nút xuất nếu có trên UI",
    steps:
      "1. Tìm nút Xuất/Tải/PDF/Excel\n2. Nếu có: bấm và ghi nhận file\n3. Nếu không: ghi Blocked/quan sát",
    expectedResult:
      "[PENDING Q&A] 2–3. Có nút thì file tải được; không có → ghi nhận, không Fail theo giả định bắt buộc xuất",
    technique: "CL",
    coverage: "Business rule",
  }),

  G("CTT-Nhuan-but-bai-viet › [EP][EG][CROSS] Gap + H4 W5-B 2026-12-15"),
  C({
    id: "CTT_31",
    ref: "R-38 · /Admin/NhuanBut/BaiViet",
    caseName:
      "[Nhuận bút bài viết] Lọc theo từ khóa tiền tố QA-AUTOTEST-B — ra đúng dòng B",
    priority: "P1",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/NhuanBut/BaiViet\n- Trong batch có dòng B (H4 hoặc chấm tay CTT_33)`,
    testData: `Từ khóa ${PRE}`,
    steps: `1. Nhập ${PRE} vào ô tìm/lọc\n2. Áp dụng\n3. Duyệt kết quả`,
    expectedResult:
      "3. Mọi dòng khớp chứa QA-AUTOTEST-B (hoặc bài gắn B). Không có dòng → Fail nếu đã tạo trước đó",
    technique: "EP",
    coverage: "Business rule",
  }),
  C({
    id: "CTT_32",
    ref: "Mục 19 · /Admin/NhuanBut/BaiViet",
    caseName:
      "[Nhuận bút bài viết] XSS trong ghi chú/ô nhập khi chấm — không thực thi",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- UI cho nhập ghi chú khi chấm/cập nhật nhuận bút`,
    testData: `${PRE}-NB-XSS<script>alert(1)</script>`,
    steps: `1. Mở một dòng (hoặc tạo chấm mới) và nhập ghi chú XSS\n2. Lưu\n3. Xem lại`,
    expectedResult:
      "3. Text mã hóa; không alert; không 500. Không có ô ghi chú → Blocked",
    technique: "EG",
    coverage: "Error handling",
  }),
  C({
    id: "CTT_33",
    ref: "R-38 · /Admin/NhuanBut/BaiViet",
    caseName:
      "[Nhuận bút bài viết] Chấm/cập nhật nhuận bút tiền tố B — tổng tiền UI cập nhật",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Có bài/CTV/đơn giá dùng được (tạo CTV/đơn giá B nếu thiếu; hoặc dùng bài A bàn giao H4)`,
    testData: `Dòng gắn ${PRE}; số tiền/đơn giá hợp lệ trên UI (không bịa công thức ngoài số UI hiện)`,
    steps:
      "1. Ghi tổng/số tiền trước trên dòng hoặc footer nếu UI có\n2. Chấm/cập nhật nhuận bút với dữ liệu B\n3. Lưu\n4. Đọc lại số tiền/tổng trên UI",
    expectedResult:
      "3–4. Số tiền dòng khớp giá trị vừa nhập/ chọn trên UI; tổng footer (nếu có) đổi đúng hướng. Không chấm được → Blocked",
    technique: "EP",
    coverage: "Happy path",
  }),
  C({
    id: "CTT_34",
    ref: "/Admin/NhuanBut/BaiViet",
    caseName:
      "[Nhuận bút bài viết] Nhập số tiền ≤ 0 hoặc chữ khi chấm — chặn lưu",
    priority: "P1",
    prerequisites: `- Đăng nhập host_admin\n- Form chấm có ô số tiền`,
    testData: "0 · -1 · abc",
    steps:
      "1. Nhập 0, thử Lưu — ghi nhận\n2. Lặp -1\n3. Lặp abc",
    expectedResult:
      "1–3. Mỗi lần không lưu được giá trị thăm dò; báo lỗi tiếng Việt hoặc chặn nhập",
    technique: "BVA",
    coverage: "Boundary",
  }),
  C({
    id: "CTT_35",
    ref: "H4 · /Admin/NhuanBut/BaiViet",
    caseName:
      "[Nhuận bút bài viết][H4] Sau A duyệt bài — có dòng nhuận bút khớp bài/CTV bàn giao",
    priority: "P0",
    prerequisites:
      "- Tester A đã báo H4: bài đã duyệt (Quy trình/Tin tức), mã/tên bài, CTV, kỳ vọng nhuận bút nếu có\n- B mở Nhuận bút bài viết; không sửa Quy trình biên tập (A)",
    testData: "Thông tin H4 từ A",
    steps:
      "1. Lọc/tìm theo tên bài hoặc CTV A cung cấp\n2. Đọc dòng nhuận bút tương ứng\n3. Đối chiếu bài, CTV, số tiền (nếu A/UI có)",
    expectedResult:
      "2–3. Có dòng khớp bài đã duyệt. Số tiền: khớp UI/đơn giá đang hiện — không bịa công thức. Thiếu bàn giao A → Blocked. Tự tạo thủ công vs tự động → ghi nhận",
    technique: "CROSS-A",
    coverage: "Cross-module",
  }),
  C({
    id: "CTT_36",
    ref: "H4 · /Admin/NhuanBut/BaiViet",
    caseName:
      "[Nhuận bút bài viết][H4] F5 sau H4 — dòng nhuận bút B/A vẫn còn",
    priority: "P1",
    prerequisites: "CTT_35 Pass hoặc cùng bàn giao H4",
    testData: "Dòng đã thấy ở CTT_35",
    steps:
      "1. Đang ở danh sách có dòng H4\n2. F5\n3. Tìm lại dòng",
    expectedResult:
      "3. Dòng vẫn có; số tiền không đổi so với CTT_35",
    technique: "ST",
    coverage: "State transition",
  }),
  C({
    id: "CTT_37",
    ref: "AUDIT-BU-PHU · /Admin/NhuanBut/BaiViet",
    caseName:
      "[Nhuận bút bài viết] Viewport 390 — lọc và chấm mở được",
    priority: "P2",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/NhuanBut/BaiViet`,
    testData: "Viewport 390×844",
    steps:
      "1. Đặt viewport 390\n2. Thao tác lọc\n3. Mở form chấm nếu có",
    expectedResult:
      "2–3. Control chính bấm được; không che hoàn toàn",
    technique: "CL",
    coverage: "AUDIT-BU-PHU",
  }),

  G("CTT-Cong-tac-vien › [EP][EG] Gap W5-B 2026-12-15"),
  C({
    id: "CTT_38",
    ref: "R-38 · /Admin/NhuanBut/CongTacVien",
    caseName:
      "[Cộng tác viên] Thêm CTV QA-AUTOTEST-B — có trên lưới đúng tên",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/NhuanBut/CongTacVien`,
    testData: `Tên ${PRE}-CTV-{timestamp}; Email/SĐT hợp lệ theo UI`,
    steps: `1. Bấm Thêm\n2. Nhập đủ trường bắt buộc tiền tố B\n3. Lưu\n4. Tìm lại`,
    expectedResult:
      "3. Toast/lưu theo UI\n4. Có dòng QA-AUTOTEST-B-CTV-…",
    technique: "EP",
    coverage: "Happy path",
  }),
  C({
    id: "CTT_39",
    ref: "Mục 19 · /Admin/NhuanBut/CongTacVien",
    caseName:
      "[Cộng tác viên] XSS trong tên — không thực thi script",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Form Thêm/Sửa CTV`,
    testData: `${PRE}-CTV-XSS<script>alert(1)</script>`,
    steps: `1. Thêm/Sửa tên = payload XSS\n2. Lưu\n3. Xem lại`,
    expectedResult:
      "3. Text mã hóa; không alert; không 500",
    technique: "EG",
    coverage: "Error handling",
  }),
  C({
    id: "CTT_40",
    ref: "/Admin/NhuanBut/CongTacVien",
    caseName:
      "[Cộng tác viên] Tên có khoảng trắng đầu–cuối — ghi nhận trim",
    priority: "P2",
    prerequisites: `- Đăng nhập host_admin\n- Form Thêm CTV`,
    testData: `«  ${PRE}-CTV-TRIM  »`,
    steps:
      "1. Nhập tên có space đầu cuối\n2. Điền bắt buộc khác\n3. Lưu\n4. Đọc lại tên",
    expectedResult:
      "4. Ghi nhận trim hoặc giữ space; không 500. Rule chưa chốt → không Fail vì khác giả định",
    technique: "BVA",
    coverage: "Boundary",
  }),
  C({
    id: "CTT_41",
    ref: "PENDING Q&A · /Admin/NhuanBut/CongTacVien",
    caseName:
      "[Cộng tác viên] Trùng email — ghi nhận rule (PENDING)",
    priority: "P2",
    prerequisites: `- Đăng nhập host_admin\n- Đã có CTV B với email E (CTT_38)\n- Rule trùng chưa chốt`,
    testData: "Cùng email E, tên khác tiền tố B",
    steps:
      "1. Thêm CTV mới cùng email\n2. Lưu\n3. Ghi nhận chặn hay cho trùng",
    expectedResult:
      "[PENDING Q&A] 3. Ghi nhận hành vi; không Pass/Fail theo giả định",
    technique: "EG",
    coverage: "Business rule",
  }),
  C({
    id: "CTT_42",
    ref: "D-01 · /Admin/NhuanBut/CongTacVien",
    caseName:
      "[Cộng tác viên] Xóa chỉ CTV tiền tố B — không xóa ngoài QA",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Trong case: tạo CTV ${PRE}-CTV-DEL-… rồi xóa`,
    testData: `Tạo ${PRE}-CTV-DEL-{timestamp}`,
    steps: `1. Tạo CTV DEL\n2. Xóa đúng dòng DEL (confirm Đồng ý nếu có)\n3. Xác nhận hết trên lưới\n4. Không xóa CTV ngoài tiền tố QA`,
    expectedResult:
      "2. Có confirm trước khi xóa (không confirm → Fail AUDIT)\n3. DEL không còn\n4. Không xóa bản ghi ngoài QA trong case",
    technique: "ST",
    coverage: "State transition",
  }),
  C({
    id: "CTT_43",
    ref: "AUDIT-BU-PHU · /Admin/NhuanBut/CongTacVien",
    caseName:
      "[Cộng tác viên] Viewport 390 — Thêm/Lưu bấm được",
    priority: "P2",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/NhuanBut/CongTacVien`,
    testData: "Viewport 390×844",
    steps:
      "1. Đặt viewport 390\n2. Mở Thêm\n3. Kiểm tra Lưu/Hủy",
    expectedResult:
      "3. Nút chính bấm được; không che hoàn toàn",
    technique: "CL",
    coverage: "AUDIT-BU-PHU",
  }),

  G("CTT-Don-gia-nhuan-but › [EP][EG] Gap W5-B 2026-12-15"),
  C({
    id: "CTT_44",
    ref: "R-38 · /Admin/NhuanBut/DonGia",
    caseName:
      "[Đơn giá nhuận bút] Thêm đơn giá QA-AUTOTEST-B — có trên lưới",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/NhuanBut/DonGia`,
    testData: `Tên/mã ${PRE}-DG-{timestamp}; mức giá > 0 hợp lệ UI`,
    steps: `1. Thêm đơn giá B\n2. Lưu\n3. Tìm lại`,
    expectedResult:
      "2–3. Có dòng QA-AUTOTEST-B-DG-… đúng mức giá UI",
    technique: "EP",
    coverage: "Happy path",
  }),
  C({
    id: "CTT_45",
    ref: "Mục 19 · /Admin/NhuanBut/DonGia",
    caseName:
      "[Đơn giá nhuận bút] XSS trong tên đơn giá — không thực thi",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Form Thêm đơn giá`,
    testData: `${PRE}-DG-XSS<script>alert(1)</script>`,
    steps: `1. Thêm với tên XSS\n2. Lưu\n3. Xem lại`,
    expectedResult:
      "3. Text mã hóa; không alert; không 500",
    technique: "EG",
    coverage: "Error handling",
  }),
  C({
    id: "CTT_46",
    ref: "H4 · /Admin/NhuanBut/DonGia",
    caseName:
      "[Đơn giá nhuận bút] Đơn giá B chọn được khi chấm nhuận bút bài viết (phục vụ H4)",
    priority: "P1",
    prerequisites: `- CTT_44 Pass\n- Mở chấm nhuận bút bài viết có droplist đơn giá`,
    testData: `Đơn giá ${PRE}-DG-…`,
    steps:
      "1. Mở form chấm nhuận bút\n2. Mở danh sách đơn giá\n3. Chọn đơn giá B nếu có trong list",
    expectedResult:
      "3. Đơn giá B xuất hiện và chọn được. Không có gắn đơn giá trên form → Blocked «UI không map đơn giá»",
    technique: "CROSS-B",
    coverage: "Cross-module",
  }),
  C({
    id: "CTT_47",
    ref: "AUDIT-BU-PHU · /Admin/NhuanBut/DonGia",
    caseName:
      "[Đơn giá nhuận bút] Viewport 390 — Thêm/Lưu bấm được",
    priority: "P2",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/NhuanBut/DonGia`,
    testData: "Viewport 390×844",
    steps:
      "1. Đặt viewport 390\n2. Mở Thêm\n3. Kiểm tra Lưu",
    expectedResult:
      "3. Nút Lưu bấm được; không che hoàn toàn",
    technique: "CL",
    coverage: "AUDIT-BU-PHU",
  }),

  G("CTT-Vai-tro-nhuan-but › [EP][EG] Gap W5-B 2026-12-15"),
  C({
    id: "CTT_48",
    ref: "R-38 · /Admin/NhuanBut/VaiTro",
    caseName:
      "[Vai trò nhuận bút] Thêm vai trò QA-AUTOTEST-B — có trên lưới",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/NhuanBut/VaiTro\n- Không đụng /Admin/Roles (W6)`,
    testData: `Tên ${PRE}-VT-{timestamp}`,
    steps: `1. Thêm vai trò B\n2. Lưu\n3. Tìm lại`,
    expectedResult:
      "3. Có dòng QA-AUTOTEST-B-VT-…",
    technique: "EP",
    coverage: "Happy path",
  }),
  C({
    id: "CTT_49",
    ref: "Mục 19 · /Admin/NhuanBut/VaiTro",
    caseName:
      "[Vai trò nhuận bút] XSS trong tên — không thực thi",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Form Thêm vai trò nhuận bút`,
    testData: `${PRE}-VT-XSS<script>alert(1)</script>`,
    steps: `1. Thêm tên XSS\n2. Lưu\n3. Xem lại`,
    expectedResult:
      "3. Text mã hóa; không alert; không 500",
    technique: "EG",
    coverage: "Error handling",
  }),
  C({
    id: "CTT_50",
    ref: "D-01 · /Admin/NhuanBut/VaiTro",
    caseName:
      "[Vai trò nhuận bút] Xóa vai trò tiền tố B — không xóa ngoài QA",
    priority: "P1",
    prerequisites: `- Đăng nhập host_admin\n- Tạo ${PRE}-VT-DEL-… trong case rồi xóa`,
    testData: `Tạo ${PRE}-VT-DEL-{timestamp}`,
    steps: `1. Tạo vai trò DEL\n2. Xóa (confirm Đồng ý)\n3. Xác nhận hết\n4. Không xóa vai trò ngoài QA`,
    expectedResult:
      "2. Có confirm\n3. DEL không còn\n4. Không đụng bản ghi ngoài QA",
    technique: "ST",
    coverage: "State transition",
  }),
  C({
    id: "CTT_51",
    ref: "AUDIT-BU-PHU · /Admin/NhuanBut/VaiTro",
    caseName:
      "[Vai trò nhuận bút] Viewport 390 — Thêm/Lưu bấm được",
    priority: "P2",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/NhuanBut/VaiTro`,
    testData: "Viewport 390×844",
    steps:
      "1. Đặt viewport 390\n2. Mở Thêm\n3. Kiểm tra Lưu",
    expectedResult:
      "3. Nút Lưu bấm được; không che hoàn toàn",
    technique: "CL",
    coverage: "AUDIT-BU-PHU",
  }),

  G("CTT-Dong-bo-noi-dung › [EP][EG] Gap W5-B 2026-12-15"),
  C({
    id: "CTT_52",
    ref: "/Admin/DongBo/NoiDung",
    caseName:
      "[Đồng bộ nội dung] Lọc không khớp — empty state an toàn",
    priority: "P2",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/DongBo/NoiDung`,
    testData: `Từ khóa thăm dò ${PRE}-NOMATCH-…`,
    steps:
      "1. Nhập từ khóa không khớp\n2. Lọc\n3. Quan sát lưới",
    expectedResult:
      "3. Empty an toàn; không 500. Không có ô tìm → Blocked",
    technique: "EP",
    coverage: "Negative",
  }),
  C({
    id: "CTT_53",
    ref: "Mục 19 · /Admin/DongBo/NoiDung",
    caseName:
      "[Đồng bộ nội dung] XSS ô tìm — không thực thi, không 500",
    priority: "P1",
    prerequisites: `- Đăng nhập host_admin\n- Có ô tìm/lọc`,
    testData: "<script>alert(1)</script>",
    steps:
      "1. Dán XSS vào ô tìm\n2. Lọc\n3. Quan sát",
    expectedResult:
      "3. Không alert; không 500",
    technique: "EG",
    coverage: "Error handling",
  }),
  C({
    id: "CTT_54",
    ref: "D-01 · /Admin/DongBo/NoiDung",
    caseName:
      "[Đồng bộ nội dung] Thao tác đồng bộ — chỉ chọn bản ghi QA nếu UI cho chọn lọc",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Mở Đồng bộ nội dung\n- Có nút đồng bộ (CTT_20)`,
    testData: "Ưu tiên bản ghi/tiêu đề chứa QA-AUTOTEST; không đồng bộ hàng loạt dữ liệu thật nếu không lọc được",
    steps:
      "1. Quan sát có/không chọn từng dòng\n2. Nếu chọn được: chỉ tick dòng QA (hoặc tạo điều kiện lọc QA)\n3. Chạy đồng bộ\n4. Nếu không lọc được → dừng Blocked/hỏi lead",
    expectedResult:
      "3. Đồng bộ chạy trên phạm vi QA; có kết quả/chi tiết theo UI\n4. Không lọc được → Blocked, không bấm đồng bộ toàn bộ dữ liệu thật",
    technique: "ST",
    coverage: "Business rule",
  }),
  C({
    id: "CTT_55",
    ref: "AUDIT-BU-PHU · /Admin/DongBo/NoiDung",
    caseName:
      "[Đồng bộ nội dung] Viewport 390 — lọc/đồng bộ bấm được",
    priority: "P2",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/DongBo/NoiDung`,
    testData: "Viewport 390×844",
    steps:
      "1. Đặt viewport 390\n2. Thao tác lọc\n3. Kiểm tra nút đồng bộ (không bắt buộc chạy)",
    expectedResult:
      "2–3. Control bấm được; không che hoàn toàn",
    technique: "CL",
    coverage: "AUDIT-BU-PHU",
  }),

  G("CTT-Noi-dung-don-vi-cap-duoi › [EP][EG] Gap W5-B 2026-12-15"),
  C({
    id: "CTT_56",
    ref: "/Admin/DonVi/NoiDung",
    caseName:
      "[Nội dung ĐV cấp dưới] Mở màn — có dữ liệu đơn vị hoặc empty/Blocked rõ",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/DonVi/NoiDung`,
    testData: "Quan sát danh sách đơn vị/bài",
    steps:
      "1. Mở màn\n2. Ghi nhận có/không đơn vị cấp dưới\n3. Nếu không có seed: đánh Blocked",
    expectedResult:
      "1. HTTP 200\n2–3. Có dữ liệu thì tiếp case sau; không có đơn vị con trên UAT → Blocked «thiếu seed đơn vị cấp dưới»",
    technique: "CL",
    coverage: "Happy path",
  }),
  C({
    id: "CTT_57",
    ref: "/Admin/DonVi/NoiDung",
    caseName:
      "[Nội dung ĐV cấp dưới] Lọc không khớp — empty an toàn",
    priority: "P2",
    prerequisites: `- Đăng nhập host_admin\n- CTT_56 không Blocked (có UI lọc)`,
    testData: `Từ khóa ${PRE}-NOMATCH`,
    steps:
      "1. Nhập từ khóa không khớp\n2. Lọc\n3. Quan sát",
    expectedResult:
      "3. Empty an toàn; không 500. CTT_56 Blocked → Skip/Blocked theo chuỗi",
    technique: "EP",
    coverage: "Negative",
  }),
  C({
    id: "CTT_58",
    ref: "Mục 19 · /Admin/DonVi/NoiDung",
    caseName:
      "[Nội dung ĐV cấp dưới] XSS ô tìm — không thực thi",
    priority: "P1",
    prerequisites: `- Đăng nhập host_admin\n- Có ô tìm; CTT_56 không Blocked thiếu màn`,
    testData: "<script>alert(1)</script>",
    steps:
      "1. Dán XSS\n2. Lọc\n3. Quan sát",
    expectedResult:
      "3. Không alert; không 500",
    technique: "EG",
    coverage: "Error handling",
  }),
  C({
    id: "CTT_59",
    ref: "PENDING Q&A · /Admin/DonVi/NoiDung",
    caseName:
      "[Nội dung ĐV cấp dưới] Duyệt/Lấy bài — ghi nhận quyền và kết quả (PENDING nếu thiếu rule)",
    priority: "P1",
    prerequisites: `- Đăng nhập host_admin\n- CTT_56 có dữ liệu\n- UI có Duyệt hoặc Lấy bài (CTT_22)`,
    testData: "Một bài đơn vị cấp dưới (không phá bài ngoài QA nếu có thể tạo/chọn QA)",
    steps:
      "1. Chọn một bài\n2. Thử Duyệt hoặc Lấy bài theo nút UI\n3. Ghi nhận kết quả/trạng thái",
    expectedResult:
      "[PENDING Q&A] 3. Ghi nhận hành vi và trạng thái sau thao tác; không bịa ma trận duyệt. Thiếu nút → Blocked",
    technique: "ST",
    coverage: "Business rule",
  }),
  C({
    id: "CTT_60",
    ref: "AUDIT-BU-PHU · /Admin/DonVi/NoiDung",
    caseName:
      "[Nội dung ĐV cấp dưới] Viewport 390 — lọc bấm được",
    priority: "P2",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/DonVi/NoiDung`,
    testData: "Viewport 390×844",
    steps:
      "1. Đặt viewport 390\n2. Thao tác lọc\n3. Quan sát nút chính",
    expectedResult:
      "2–3. Control bấm được; không che hoàn toàn",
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
const ws = wb.getWorksheet("CTT-BienTap-NhuanBut");
if (!ws) throw new Error("Thiếu sheet");

let exists = false;
ws.eachRow((row) => {
  if (String(row.getCell(1).value || "") === "CTT_25") exists = true;
});
if (exists) {
  console.log(JSON.stringify({ skipped: true, reason: "Đã có CTT_25" }));
  process.exit(0);
}

const added = appendRows(ws, rows);
await wb.xlsx.writeFile(XLSX);
console.log(
  JSON.stringify(
    { sheet: "CTT-BienTap-NhuanBut", added, from: "CTT_25", to: "CTT_60" },
    null,
    2
  )
);

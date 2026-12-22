/**
 * Gen W2-B (Tester B) — Thu–chi & báo cáo/kỳ.
 * Cổng: user «gen» sau plan W2-B (hiểu Duyệt W2-B, gen).
 */
import ExcelJS from "exceljs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.dirname(fileURLToPath(import.meta.url));
const XLSX = path.join(root, "testcase_CongDuc.xlsx");
const UAT = "https://congduclangson.ddns.net/denkycung";
const PRE = "QA-AUTOTEST-B";

function C(o) {
  return {
    id: o.id,
    ref: o.ref,
    caseName: o.caseName,
    priority: o.priority,
    prerequisites: o.prerequisites,
    testData: o.testData,
    steps: o.steps,
    expectedResult: o.expectedResult,
    technique: o.technique,
    coverage: o.coverage,
    resultDev: "",
    actualResult: "",
  };
}
function G(label) {
  return { group: label };
}

const rows = [
  G("DT-Tong-quan-thu-chi › [EP][CROSS] Gap W2-B 2026-12-15"),
  C({
    id: "TCQ_29",
    ref: "D-08 · ThuChi",
    caseName:
      "[Tổng quan thu chi] Đổi tháng lọc — 4 khối/biểu đồ tải lại, không HTTP 500",
    priority: "P1",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Merit/CongDuc/ThuChi`,
    testData: "Hai tháng khác nhau có trên UI (không bịa ngưỡng)",
    steps:
      "1. Ghi nhận số liệu các khối đang hiện\n2. Đổi bộ lọc tháng\n3. Áp dụng (nếu có) và đọc lại các khối",
    expectedResult:
      "3. Các khối tải lại theo tháng mới; không HTTP 4xx/5xx; không lộ stack trace",
    technique: "EP",
    coverage: "Business rule",
  }),
  C({
    id: "TCQ_30",
    ref: "CROSS-F",
    caseName:
      "[Tổng quan thu chi] Đối chiếu số liệu tổng với Quản lý thu + Quản lý chi cùng tháng",
    priority: "P0",
    prerequisites:
      `- Đăng nhập host_admin\n- Trong case: tạo phiếu thu và phiếu chi tiền tố ${PRE} trong cùng tháng đang lọc (R-38)`,
    testData: `Phiếu thu ${PRE}-TQ-THU-{timestamp}, phiếu chi ${PRE}-TQ-CHI-{timestamp}; cùng tháng lọc`,
    steps:
      "1. Lập phiếu thu mới tiền tố B, ghi số tiền\n2. Lập phiếu chi mới tiền tố B (chưa cần duyệt nếu UI cho lập), ghi số tiền\n3. Mở Tổng quan thu chi, chọn tháng chứa hai phiếu\n4. Đối chiếu chỉ số UI đang hiện với danh sách Thu/Chi cùng tháng",
    expectedResult:
      "4. Chỉ số Tổng quan cùng tháng phản ánh đúng hướng biến động so với phiếu vừa tạo trên UI (ghi số đo được). Không bịa công thức tổng — lệch rõ trên cùng chỉ số UI → Fail",
    technique: "CROSS-F",
    coverage: "Cross-module",
  }),
  C({
    id: "TCQ_31",
    ref: "ThuChi",
    caseName:
      "[Tổng quan thu chi] Tháng không có giao dịch — empty/số 0 an toàn",
    priority: "P2",
    prerequisites: `- Đăng nhập host_admin\n- Mở Tổng quan thu chi`,
    testData: "Tháng chắc không có phiếu (quan sát trên UI)",
    steps:
      "1. Chọn tháng trống\n2. Áp dụng lọc\n3. Quan sát biểu đồ và số",
    expectedResult:
      "3. Empty state hoặc số 0; không HTTP 500; không hiện số liệu tháng khác",
    technique: "EP",
    coverage: "Negative",
  }),
  C({
    id: "TCQ_32",
    ref: "ThuChi",
    caseName:
      "[Tổng quan thu chi] Nút điều hướng nhanh mở đúng màn Thu / Chi / Quỹ",
    priority: "P1",
    prerequisites: `- Đang ở ${UAT}/Admin/Merit/CongDuc/ThuChi`,
    testData: "Các nút điều hướng nhanh trên màn",
    steps:
      "1. Ghi URL hiện tại\n2. Bấm lần lượt các nút điều hướng nhanh\n3. Đọc path đích",
    expectedResult:
      "2–3. Mỗi nút về đúng màn Admin liên quan thu–chi/quỹ; không 404/500. Không có nút → Blocked «UI không có điều hướng nhanh»",
    technique: "ST",
    coverage: "Positive",
  }),
  C({
    id: "TCQ_33",
    ref: "AUDIT-BU-PHU",
    caseName:
      "[Tổng quan thu chi] Viewport 390 — biểu đồ/KPI không che hết control lọc",
    priority: "P2",
    prerequisites: "Mở Tổng quan thu chi",
    testData: "Viewport 390×844",
    steps:
      "1. Đặt viewport 390\n2. Quan sát bộ lọc và khối số liệu\n3. Đổi tháng nếu control còn bấm được",
    expectedResult:
      "2–3. Control lọc vẫn thao tác được; không tràn ngang che hoàn toàn",
    technique: "CL",
    coverage: "AUDIT-BU-PHU",
  }),

  G("DT-Quan-ly-thu › [EP][BVA][EG][CROSS] Gap + H2 W2-B 2026-12-15"),
  C({
    id: "TCQ_34",
    ref: "D-08 · R-38",
    caseName:
      "[Quản lý thu] Lập phiếu thu tiền mặt QA-AUTOTEST-B — xuất hiện trên lưới đúng số tiền",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Merit/CongDuc/Thu`,
    testData: `Tạo mới ${PRE}-THU-TM-{timestamp}, quỹ tiền mặt, số tiền hợp lệ trên UI; không dùng bản ghi sẵn`,
    steps:
      "1. Bấm lập phiếu thu\n2. Chọn/điền hình thức tiền mặt, quỹ tiền mặt, số tiền, diễn giải tiền tố B\n3. Lưu\n4. Tìm theo diễn giải/tên vừa tạo",
    expectedResult:
      `3. Form đóng hoặc toast lưu theo UI\n4. Lưới có đúng 1 dòng ${PRE}-THU-TM-… với đúng số tiền và quỹ tiền mặt`,
    technique: "EP",
    coverage: "Happy path",
  }),
  C({
    id: "TCQ_35",
    ref: "D-08 · R-38",
    caseName:
      "[Quản lý thu] Lập phiếu thu chuyển khoản QA-AUTOTEST-B vào quỹ tiền gửi",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Mở Quản lý thu`,
    testData: `Tạo mới ${PRE}-THU-CK-{timestamp}, chuyển khoản, quỹ tiền gửi`,
    steps:
      "1. Lập phiếu thu\n2. Chọn chuyển khoản / quỹ tiền gửi, nhập số tiền và diễn giải B\n3. Lưu\n4. Tìm lại trên lưới",
    expectedResult:
      `4. Có dòng ${PRE}-THU-CK-…; quỹ là tiền gửi (đúng nhãn UI). Không có lựa chọn hình thức ngoài mặt+CK trên form → ghi nhận`,
    technique: "EP",
    coverage: "Happy path",
  }),
  C({
    id: "TCQ_36",
    ref: "EG · Validation",
    caseName:
      "[Quản lý thu] Bỏ trống trường bắt buộc khi lập phiếu — chặn lưu, thông báo tiếng Việt",
    priority: "P1",
    prerequisites: "Form lập phiếu thu mở",
    testData: "Để trống các ô có dấu * (số tiền / quỹ / diễn giải tùy UI)",
    steps:
      "1. Mở lập phiếu thu\n2. Để trống từng nhóm trường bắt buộc\n3. Bấm Lưu",
    expectedResult:
      "3. Không tạo phiếu; có highlight hoặc thông báo tiếng Việt",
    technique: "EG",
    coverage: "Validation",
  }),
  C({
    id: "TCQ_37",
    ref: "BVA",
    caseName:
      "[Quản lý thu] Số tiền ≤ 0 hoặc chữ — chặn lưu",
    priority: "P1",
    prerequisites: "Form lập phiếu thu mở",
    testData: "Số tiền thăm dò: 0 · -1 · abc",
    steps:
      "1. Nhập lần lượt 0, -1, abc vào số tiền\n2. Điền các trường khác hợp lệ\n3. Thử Lưu mỗi lần",
    expectedResult:
      "3. Không lưu được phiếu với các giá trị thăm dò; có báo lỗi tiếng Việt hoặc chặn nhập",
    technique: "BVA",
    coverage: "Boundary",
  }),
  C({
    id: "TCQ_38",
    ref: "Mục 19",
    caseName:
      "[Quản lý thu] XSS trong diễn giải phiếu thu — lưu text, không thực thi",
    priority: "P0",
    prerequisites: "Form lập phiếu thu cho nhập diễn giải",
    testData: `${PRE}-THU-XSS<script>alert(1)</script>`,
    steps:
      "1. Lập phiếu thu hợp lệ với diễn giải chứa payload XSS\n2. Lưu\n3. Xem lại trên lưới và chi tiết",
    expectedResult:
      "3. Hiển thị dạng text đã mã hóa; không alert; không HTTP 500",
    technique: "EG",
    coverage: "Error handling",
  }),
  C({
    id: "TCQ_39",
    ref: "H2 · D-08",
    caseName:
      "[Quản lý thu][H2] Sau A báo CTV tiền mặt/CK — có phiếu/dòng thu khớp số tiền bàn giao",
    priority: "P0",
    prerequisites:
      "- Tester A đã báo xong CTV nhận tiền mặt hoặc CK (H2)\n- B mở Quản lý thu; không sửa Quỹ/Đối soát két (của A)",
    testData: "Mã phiếu / tên / số tiền / hình thức do A cung cấp trong chat",
    steps:
      "1. Lọc/tìm theo thông tin A bàn giao\n2. Đọc hình thức, số tiền, quỹ (nếu cột có)\n3. Đối chiếu với bàn giao H2",
    expectedResult:
      "2–3. Có dòng khớp số tiền và hình thức A báo. Không thấy → Fail. Map tự tạo vs thủ công chưa rõ → ghi nhận cách xuất hiện (không bịa)",
    technique: "CROSS-A",
    coverage: "Cross-module",
  }),
  C({
    id: "TCQ_40",
    ref: "D-08",
    caseName:
      "[Quản lý thu] Form lập phiếu chỉ còn tiền mặt và chuyển khoản (D-08) — ghi nhận nếu lộ hình thức khác",
    priority: "P1",
    prerequisites: "Mở form lập phiếu thu",
    testData: "Danh sách lựa chọn hình thức / quỹ trên UI",
    steps:
      "1. Mở form lập phiếu\n2. Liệt kê mọi hình thức thanh toán / loại thu UI cho chọn\n3. So với D-08 (chỉ mặt + CK)",
    expectedResult:
      "2–3. Chỉ thấy mặt và CK → Pass. Có hình thức khác → Fail kèm tên nhãn UI (không tự bỏ qua)",
    technique: "CL",
    coverage: "Business rule",
  }),
  C({
    id: "TCQ_41",
    ref: "AUDIT-BU-PHU",
    caseName:
      "[Quản lý thu] Viewport 390 — nút Lưu/Lọc không bị che",
    priority: "P2",
    prerequisites: "Mở Quản lý thu",
    testData: "Viewport 390×844",
    steps:
      "1. Đặt viewport 390\n2. Mở form lập phiếu\n3. Kiểm tra nút Lưu/Hủy và bộ lọc lưới",
    expectedResult:
      "3. Nút chính bấm được; không tràn ngang che hoàn toàn",
    technique: "CL",
    coverage: "AUDIT-BU-PHU",
  }),
  C({
    id: "TCQ_42",
    ref: "ST",
    caseName:
      "[Quản lý thu] Xóa phiếu thu chưa khóa tiền tố B — có confirm; Hủy thì còn",
    priority: "P1",
    prerequisites:
      `- UI cho Xóa phiếu chưa khóa\n- Trong case: tạo phiếu ${PRE}-THU-DEL-{timestamp} rồi thử xóa`,
    testData: `Tạo mới ${PRE}-THU-DEL-{timestamp}`,
    steps:
      "1. Tạo phiếu thu B-DEL và xác nhận có trên lưới\n2. Bấm Xóa\n3. Chọn Hủy trên confirm\n4. Kiểm tra phiếu còn",
    expectedResult:
      "3. Có hộp thoại xác nhận\n4. Phiếu còn sau Hủy. Không có Xóa → Blocked",
    technique: "ST",
    coverage: "State transition",
  }),

  G("DT-Quan-ly-chi › [EP][BVA][EG] Gap W2-B 2026-12-15"),
  C({
    id: "TCQ_43",
    ref: "D-08 · R-38",
    caseName:
      "[Quản lý chi] Lập phiếu chi QA-AUTOTEST-B — lưu và tìm lại trên lưới",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Merit/CongDuc/Chi`,
    testData: `Tạo mới ${PRE}-CHI-{timestamp}, số tiền hợp lệ, nội dung chi theo danh mục UI (không bịa % TT 04)`,
    steps:
      "1. Lập phiếu chi\n2. Nhập nội dung/diễn giải tiền tố B, số tiền, quỹ\n3. Lưu\n4. Tìm lại trên lưới",
    expectedResult:
      `4. Có dòng ${PRE}-CHI-… đúng số tiền; không HTTP 500`,
    technique: "EP",
    coverage: "Happy path",
  }),
  C({
    id: "TCQ_44",
    ref: "EG",
    caseName:
      "[Quản lý chi] Số tiền ≤ 0 hoặc chữ — chặn lưu",
    priority: "P1",
    prerequisites: "Form lập phiếu chi mở",
    testData: "0 · -1000 · xyz",
    steps:
      "1. Nhập lần lượt các giá trị thăm dò vào số tiền\n2. Điền trường bắt buộc khác\n3. Thử Lưu",
    expectedResult:
      "3. Không lưu phiếu; báo lỗi tiếng Việt hoặc chặn nhập",
    technique: "BVA",
    coverage: "Boundary",
  }),
  C({
    id: "TCQ_45",
    ref: "Mục 19",
    caseName:
      "[Quản lý chi] XSS trong Nội dung chi — không thực thi script",
    priority: "P0",
    prerequisites: "Form lập phiếu chi cho nhập nội dung",
    testData: `${PRE}-CHI-XSS<script>alert(1)</script>`,
    steps:
      "1. Lập phiếu với Nội dung chi chứa XSS\n2. Lưu\n3. Xem lại lưới/chi tiết",
    expectedResult:
      "3. Hiện text đã mã hóa; không alert; không HTTP 500",
    technique: "EG",
    coverage: "Error handling",
  }),
  C({
    id: "TCQ_46",
    ref: "ST · QT_05",
    caseName:
      "[Quản lý chi] Phiếu đã duyệt/đã chốt — chỉ Xem, không mở Sửa/Lưu",
    priority: "P0",
    prerequisites:
      `- Trong case: lập phiếu ${PRE}-CHI-DUYET-… và duyệt theo đúng nút UI (nếu thiếu quyền duyệt → Blocked)\n- Không dùng phiếu sẵn ngoài batch B`,
    testData: `Phiếu ${PRE}-CHI-DUYET-{timestamp} sau khi duyệt`,
    steps:
      "1. Lập và duyệt phiếu chi B-DUYET\n2. Mở lại phiếu\n3. Thử Sửa / Lưu nếu UI còn nút",
    expectedResult:
      "2–3. Chỉ xem được; không lưu thay đổi. Khớp QT_05. Không duyệt được → Blocked ghi rõ",
    technique: "ST",
    coverage: "State transition",
  }),
  C({
    id: "TCQ_47",
    ref: "CROSS-F",
    caseName:
      "[Quản lý chi] Sau duyệt phiếu B — số quỹ/ThuChi đổi đúng hướng (quan sát UI, không bịa công thức)",
    priority: "P0",
    prerequisites:
      "- TCQ_46 hoặc phiếu B vừa duyệt thành công\n- Ghi số dư quỹ liên quan trước duyệt",
    testData: "Số dư quỹ trước/sau (đọc trên UI Quỹ hoặc Tổng quan — chỉ đọc, không sửa cấu hình A)",
    steps:
      "1. Ghi số dư quỹ trước duyệt\n2. Duyệt phiếu chi B\n3. Đọc lại số dư / Tổng quan thu chi cùng kỳ\n4. Đối chiếu hướng giảm chi",
    expectedResult:
      "3–4. Số dư quỹ gắn phiếu giảm đúng số tiền phiếu (hoặc chỉ số ThuChi phản ánh đã chi). Lệch → Fail kèm số đo",
    technique: "CROSS-F",
    coverage: "Cross-module",
  }),
  C({
    id: "TCQ_48",
    ref: "PENDING · TT 04",
    caseName:
      "[Quản lý chi] Danh mục nội dung chi vs TT 04 — chỉ liệt kê gap, không bịa %",
    priority: "P3",
    prerequisites: "Đã đọc legal_refs/TT-04-2023-TT-BTC.md; mở form lập chi",
    testData: "Danh sách nội dung chi trên UI",
    steps:
      "1. Mở droplist/danh mục nội dung chi\n2. Đối chiếu nhãn với phạm vi chi trong legal_refs\n3. Ghi chỗ UI thiếu/thừa so với thông tư",
    expectedResult:
      "[PENDING Q&A · TT 04] 3. Chỉ liệt kê gap; không Fail vì thiếu % phân bổ",
    technique: "CL",
    coverage: "Business rule",
  }),
  C({
    id: "TCQ_49",
    ref: "AUDIT-BU-PHU",
    caseName:
      "[Quản lý chi] Viewport 390 — form lập chi dùng được",
    priority: "P2",
    prerequisites: "Mở Quản lý chi",
    testData: "Viewport 390×844",
    steps:
      "1. Đặt viewport 390\n2. Mở lập phiếu chi\n3. Kiểm tra nút Lưu/Hủy",
    expectedResult:
      "3. Nút chính bấm được; không che hoàn toàn",
    technique: "CL",
    coverage: "AUDIT-BU-PHU",
  }),

  G("DT-Tai-khoan-nhan › [EP][CL] Chi tiết W2-B 2026-12-15"),
  C({
    id: "TCQ_50",
    ref: "TaiKhoan",
    caseName:
      "[Tài khoản nhận] Mở màn và liệt kê control (CRUD hay chỉ đọc)",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Merit/CongDuc/TaiKhoan`,
    testData: "Không sửa QrConfig (A giữ)",
    steps:
      "1. Mở Tài khoản nhận\n2. Ghi nút Thêm/Sửa/Xóa/Đồng bộ/tìm kiếm nếu có\n3. Chụp bằng chứng",
    expectedResult:
      "1. HTTP 200\n2–3. Có danh sách control. Không có Thêm/Sửa → case CRUD sau Blocked «UI chỉ đọc»",
    technique: "CL",
    coverage: "Happy path",
  }),
  C({
    id: "TCQ_51",
    ref: "R-38",
    caseName:
      "[Tài khoản nhận] Thêm tài khoản QA-AUTOTEST-B (nếu UI có Thêm)",
    priority: "P0",
    prerequisites: "TCQ_50 xác nhận có nút Thêm",
    testData: `Tên/ghi chú ${PRE}-TK-{timestamp}; STK thăm dò theo format UI cho phép`,
    steps:
      "1. Bấm Thêm\n2. Nhập đủ trường bắt buộc tiền tố B\n3. Lưu\n4. Tìm lại trên lưới",
    expectedResult:
      "4. Có dòng B trên lưới. Không có Thêm → Blocked theo TCQ_50",
    technique: "EP",
    coverage: "Happy path",
  }),
  C({
    id: "TCQ_52",
    ref: "EG",
    caseName:
      "[Tài khoản nhận] Bỏ trống trường bắt buộc khi Thêm — chặn lưu",
    priority: "P1",
    prerequisites: "UI có form Thêm",
    testData: "Để trống ô có dấu *",
    steps:
      "1. Mở Thêm\n2. Để trống bắt buộc\n3. Lưu",
    expectedResult:
      "3. Không tạo bản ghi; thông báo tiếng Việt / highlight. Không form Thêm → Blocked",
    technique: "EG",
    coverage: "Validation",
  }),
  C({
    id: "TCQ_53",
    ref: "Mục 19",
    caseName:
      "[Tài khoản nhận] XSS trong tên/ghi chú — không thực thi",
    priority: "P0",
    prerequisites: "UI cho nhập tên hoặc ghi chú",
    testData: `${PRE}-TK-XSS<script>alert(1)</script>`,
    steps:
      "1. Thêm hoặc Sửa với payload XSS\n2. Lưu\n3. Xem lại",
    expectedResult:
      "3. Text mã hóa; không alert; không 500. Chỉ đọc → Blocked",
    technique: "EG",
    coverage: "Error handling",
  }),
  C({
    id: "TCQ_54",
    ref: "D-05 · 3A.5",
    caseName:
      "[Tài khoản nhận] B không đổi cấu hình QR/Penny từ màn này — chỉ đọc liên kết nếu có",
    priority: "P1",
    prerequisites: "Mở Tài khoản nhận; biết A giữ QrConfig",
    testData: "Mọi nút Đồng bộ/Lưu QR nếu hiện",
    steps:
      "1. Duyệt UI tìm nút đổi QR/Penny/đồng bộ có ghi cấu hình\n2. Không bấm Lưu cấu hình dùng chung\n3. Ghi nhận nút nào tồn tại",
    expectedResult:
      "2–3. Case Pass khi B chỉ quan sát và không đổi cấu hình dùng chung. Nếu bắt buộc phải Lưu để xem → Blocked và báo A",
    technique: "CL",
    coverage: "Business rule",
  }),
  C({
    id: "TCQ_55",
    ref: "EP",
    caseName:
      "[Tài khoản nhận] Tìm/lọc không khớp — empty state an toàn",
    priority: "P2",
    prerequisites: "Màn có ô tìm hoặc lọc",
    testData: "Từ khóa thăm dò dài tiền tố B chắc không khớp",
    steps:
      "1. Nhập từ khóa không khớp\n2. Áp dụng\n3. Quan sát lưới",
    expectedResult:
      "3. Empty an toàn; không 500. Không có tìm → Blocked «UI không có tìm»",
    technique: "EP",
    coverage: "Negative",
  }),

  G("DT-Ky-tai-chinh › [EP][ST] Gap W2-B 2026-12-15 (chỉ B)"),
  C({
    id: "TCQ_56",
    ref: "3A.5 · KyTaiChinh",
    caseName:
      "[Kỳ tài chính] Trước khi Đóng kỳ — báo A trong chat (điểm đồng bộ)",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Merit/CongDuc/KyTaiChinh\n- Có kỳ đang mở trên UI`,
    testData: "Nội dung chat báo A: sắp đóng kỳ nào, thời điểm",
    steps:
      "1. Xác định kỳ sẽ đóng\n2. Gửi thông báo cho A trước khi bấm Đóng\n3. Sau khi A xác nhận (hoặc timeout theo lead) mới thao tác Đóng trong case TCQ_57",
    expectedResult:
      "2. Có bằng chứng đã báo A (screenshot chat / ghi chú Report). Chưa báo mà đóng → Fail quy trình 3A.5",
    technique: "CL",
    coverage: "Business rule",
  }),
  C({
    id: "TCQ_57",
    ref: "KyTaiChinh",
    caseName:
      "[Kỳ tài chính] Đóng kỳ đang mở — trạng thái đổi; không HTTP 500",
    priority: "P0",
    prerequisites: "TCQ_56 đã báo A; kỳ đang mở còn trên UI",
    testData: "Kỳ đang mở (nhãn UI thực tế)",
    steps:
      "1. Ghi trạng thái kỳ trước\n2. Bấm Đóng kỳ\n3. Xác nhận nếu có confirm\n4. Đọc trạng thái sau",
    expectedResult:
      "4. Trạng thái chuyển sang đã đóng (nhãn UI); không 500. Confirm Hủy thì kỳ vẫn mở",
    technique: "ST",
    coverage: "State transition",
  }),
  C({
    id: "TCQ_58",
    ref: "KyTaiChinh",
    caseName:
      "[Kỳ tài chính] Mở lại kỳ vừa đóng — trạng thái mở lại",
    priority: "P1",
    prerequisites: "TCQ_57 Pass (kỳ B vừa đóng)",
    testData: "Đúng kỳ vừa đóng ở TCQ_57",
    steps:
      "1. Chọn kỳ đã đóng\n2. Bấm Mở lại\n3. Xác nhận nếu có\n4. Đọc trạng thái",
    expectedResult:
      "4. Kỳ về trạng thái mở (nhãn UI). Không có Mở lại → Blocked",
    technique: "ST",
    coverage: "State transition",
  }),
  C({
    id: "TCQ_59",
    ref: "PENDING",
    caseName:
      "[Kỳ tài chính] Đóng kỳ khi còn phiếu nháp/mở — ghi nhận rule chặn (PENDING nếu chưa chốt)",
    priority: "P2",
    prerequisites:
      `- Trong case: tạo phiếu thu hoặc chi ${PRE} chưa khóa/chưa duyệt thuộc kỳ đang mở\n- Chưa chốt rule PO`,
    testData: `Phiếu ${PRE}-KY-NHAP-{timestamp} chưa chốt`,
    steps:
      "1. Tạo phiếu nháp/mở trong kỳ\n2. Thử Đóng kỳ\n3. Ghi nhận hệ cho đóng hay chặn",
    expectedResult:
      "[PENDING Q&A] 3. Ghi nhận hành vi thực tế; không Pass/Fail theo giả định tự đặt",
    technique: "EG",
    coverage: "Business rule",
  }),
  C({
    id: "TCQ_60",
    ref: "R-38",
    caseName:
      "[Kỳ tài chính] Tạo kỳ mới tiền tố B (nếu UI có Thêm kỳ)",
    priority: "P1",
    prerequisites: "UI có Thêm/tạo kỳ",
    testData: `Tên/mã kỳ ${PRE}-KY-{timestamp}; khoảng ngày theo UI`,
    steps:
      "1. Bấm Thêm kỳ\n2. Nhập thông tin tiền tố B\n3. Lưu\n4. Tìm trên danh sách",
    expectedResult:
      "4. Kỳ B có trên danh sách. Không có Thêm → Blocked «UI không tạo kỳ»",
    technique: "EP",
    coverage: "Happy path",
  }),

  G("DT-Bao-cao-tai-chinh › [EP][CROSS] Gap W2-B 2026-12-15"),
  C({
    id: "TCQ_61",
    ref: "BaoCao · CROSS-F",
    caseName:
      "[Báo cáo tài chính] Đối chiếu số dư/biểu đồ với Tổng quan thu chi cùng kỳ",
    priority: "P0",
    prerequisites:
      `- Đăng nhập host_admin\n- Có kỳ đang chọn trên ${UAT}/Admin/Merit/CongDuc/BaoCao\n- Trong batch đã có phiếu B (thu/chi) thuộc kỳ`,
    testData: "Cùng kỳ trên Báo cáo và Tổng quan thu chi",
    steps:
      "1. Trên Báo cáo: chọn kỳ, ghi số dư và 4 biểu đồ/chỉ số đang hiện\n2. Mở Tổng quan thu chi cùng kỳ/tháng tương ứng\n3. Đối chiếu các chỉ số cùng tên/cùng ý nghĩa UI",
    expectedResult:
      "3. Các chỉ số cùng nhãn khớp hoặc giải thích được bằng phiếu trong kỳ. Lệch cùng chỉ số → Fail kèm số đo",
    technique: "CROSS-F",
    coverage: "Cross-module",
  }),
  C({
    id: "TCQ_62",
    ref: "BaoCao",
    caseName:
      "[Báo cáo tài chính] Đổi kỳ lọc — biểu đồ cập nhật, không 500",
    priority: "P1",
    prerequisites: "Mở Báo cáo tài chính; có ≥2 kỳ trên UI",
    testData: "Hai kỳ khác nhau",
    steps:
      "1. Chọn kỳ A, ghi số liệu\n2. Đổi sang kỳ B\n3. Đọc lại biểu đồ",
    expectedResult:
      "3. Số liệu đổi theo kỳ B; không HTTP 500",
    technique: "EP",
    coverage: "Business rule",
  }),
  C({
    id: "TCQ_63",
    ref: "BaoCao",
    caseName:
      "[Báo cáo tài chính] Xuất PDF đúng kỳ đang chọn — file tải được",
    priority: "P0",
    prerequisites: "Mở Báo cáo; đã chọn một kỳ",
    testData: "Kỳ đang chọn (nhãn UI); nút xuất PDF",
    steps:
      "1. Ghi nhãn kỳ đang chọn\n2. Bấm xuất PDF\n3. Mở file tải về và tìm thông tin kỳ",
    expectedResult:
      "2–3. File PDF tải thành công; nội dung thể hiện đúng kỳ đã chọn (nhãn/ngày). Không có xuất PDF → Blocked",
    technique: "EP",
    coverage: "Output conformance",
  }),
  C({
    id: "TCQ_64",
    ref: "BaoCao",
    caseName:
      "[Báo cáo tài chính] Kỳ không có phát sinh — empty/số 0 an toàn",
    priority: "P2",
    prerequisites: "Có kỳ trống trên UI (hoặc kỳ mới tạo TCQ_60 chưa có phiếu)",
    testData: "Kỳ trống",
    steps:
      "1. Chọn kỳ trống\n2. Quan sát biểu đồ và số dư\n3. Thử xuất PDF nếu có",
    expectedResult:
      "2. Empty hoặc 0; không 500\n3. PDF vẫn tạo được hoặc báo rõ không có dữ liệu (ghi nhận)",
    technique: "EP",
    coverage: "Negative",
  }),
  C({
    id: "TCQ_65",
    ref: "PENDING · TT 04",
    caseName:
      "[Báo cáo tài chính] Không assert % phân bổ TT 04 khi spec không ghi — chỉ ghi nhận chỉ tiêu UI",
    priority: "P3",
    prerequisites: "Mở Báo cáo; đã đọc legal_refs TT 04",
    testData: "Danh sách chỉ tiêu trên báo cáo",
    steps:
      "1. Liệt kê chỉ tiêu/biểu đồ UI có\n2. Đối chiếu với TT 04 trong legal_refs\n3. Ghi gap",
    expectedResult:
      "[PENDING Q&A · TT 04] 3. Chỉ liệt kê; không Fail vì thiếu % thông tư",
    technique: "CL",
    coverage: "Business rule",
  }),
  C({
    id: "TCQ_66",
    ref: "AUDIT-BU-PHU",
    caseName:
      "[Báo cáo tài chính] Viewport 390 — lọc kỳ và xuất PDF bấm được",
    priority: "P2",
    prerequisites: "Mở Báo cáo tài chính",
    testData: "Viewport 390×844",
    steps:
      "1. Đặt viewport 390\n2. Đổi kỳ\n3. Kiểm tra nút xuất PDF",
    expectedResult:
      "2–3. Control kỳ và nút xuất thao tác được; không che hoàn toàn",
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
    const vals = [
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
    ];
    vals.forEach((v, i) => {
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
const ws = wb.getWorksheet("Quan-tri-Thu-Chi-Quy");
if (!ws) throw new Error("Thiếu sheet Quan-tri-Thu-Chi-Quy");

let exists = false;
ws.eachRow((row) => {
  if (String(row.getCell(1).value || "") === "TCQ_29") exists = true;
});
if (exists) {
  console.log(JSON.stringify({ skipped: true, reason: "Đã có TCQ_29" }));
  process.exit(0);
}

const added = appendRows(ws, rows);
await wb.xlsx.writeFile(XLSX);
console.log(
  JSON.stringify(
    {
      sheet: "Quan-tri-Thu-Chi-Quy",
      added,
      from: "TCQ_29",
      to: "TCQ_66",
      groups: rows.filter((x) => x.group).length,
    },
    null,
    2
  )
);

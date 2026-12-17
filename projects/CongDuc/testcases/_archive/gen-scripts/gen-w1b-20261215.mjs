/**
 * Gen W1-B (Tester B) vào testcase_CongDuc.xlsx — giữ sheet hiện có, nối ID liên tục.
 * Cổng: duyệt W1-B 2026-12-15.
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

const quanTriCongDuc = [
  G("DT-Tong-quan-cong-duc › [EP] Gap W1-B 2026-12-15 — lọc / drill-down / đối chiếu"),
  C({
    id: "QT_41",
    ref: "D-04 · Dashboard",
    caseName:
      "[Tổng quan công đức] Đổi khoảng thời gian cập nhật lại 4 khối KPI/biểu đồ",
    priority: "P1",
    prerequisites: `Đăng nhập host_admin; mở ${UAT}/Admin/Merit/CongDuc/Dashboard`,
    testData: "Hai khoảng thời gian khác nhau có sẵn trên UI (không tự đặt ngưỡng số)",
    steps:
      "1. Ghi nhận số liệu 4 khối đang hiện\n2. Đổi khoảng thời gian / kỳ lọc\n3. Bấm áp dụng (nếu có) và quan sát lại 4 khối",
    expectedResult:
      "Bốn khối KPI/biểu đồ tải lại theo khoảng mới; không lỗi 4xx/5xx; không lộ stack trace",
    technique: "EP",
    coverage: "Filter",
  }),
  C({
    id: "QT_42",
    ref: "D-04 · Dashboard",
    caseName:
      "[Tổng quan công đức] Nút điều hướng nhanh mở đúng màn và giữ ngữ cảnh lọc nếu UI có",
    priority: "P1",
    prerequisites: "Đang ở Dashboard công đức với bộ lọc đã chọn",
    testData: "Các nút điều hướng nhanh trên Dashboard",
    steps:
      "1. Ghi URL và bộ lọc hiện tại\n2. Bấm lần lượt các nút điều hướng nhanh\n3. Kiểm tra path đích và bộ lọc (nếu được mang theo)",
    expectedResult:
      "Mỗi nút mở đúng màn đích trong Admin; nếu UI mang filter thì filter khớp; nếu không mang filter → ghi nhận quan sát, không FAIL",
    technique: "ST",
    coverage: "Navigation",
  }),
  C({
    id: "QT_43",
    ref: "D-04 · Dashboard",
    caseName:
      "[Tổng quan công đức] Đối chiếu tổng số liệu Dashboard với danh sách Quản lý công đức cùng kỳ",
    priority: "P0",
    prerequisites:
      "Có ít nhất một khoản QA-AUTOTEST-B trên Quản lý công đức trong kỳ đang lọc",
    testData: `Tiền tố ${PRE}; cùng khoảng ngày trên Dashboard và Quản lý công đức`,
    steps:
      "1. Đọc tổng số liệu liên quan công đức trên Dashboard\n2. Mở Quản lý công đức, lọc cùng kỳ, đếm/tổng số tiền các khoản ${PRE}\n3. Đối chiếu",
    expectedResult:
      "Số liệu Dashboard khớp danh sách cùng kỳ theo đúng chỉ số UI đang hiển thị; lệch → Fail kèm số đo được (không bịa công thức)",
    technique: "CROSS",
    coverage: "Cross-module",
  }),
  C({
    id: "QT_44",
    ref: "D-04 · Dashboard",
    caseName:
      "[Tổng quan công đức] Khoảng lọc không có dữ liệu hiển thị empty state an toàn",
    priority: "P2",
    prerequisites: "Đăng nhập Admin; Dashboard mở được",
    testData: "Khoảng ngày chắc chắn không có giao dịch (quan sát trên UI, không bịa)",
    steps:
      "1. Chọn khoảng không có dữ liệu\n2. Áp dụng lọc\n3. Quan sát biểu đồ và số liệu",
    expectedResult:
      "Không lỗi 500; empty state hoặc số 0 rõ ràng; không hiện dữ liệu kỳ khác",
    technique: "EP",
    coverage: "Negative",
  }),

  G("DT-Quan-ly-cong-duc › [EP][BVA][EG] Gap W1-B 2026-12-15 — form / H1 / trạng thái"),
  C({
    id: "QT_45",
    ref: "D-08 · R-38",
    caseName:
      "[Quản lý công đức] Ghi nhận tiền mặt mới với tiền tố QA-AUTOTEST-B và tìm lại trên lưới",
    priority: "P0",
    prerequisites: `Đăng nhập host_admin; mở ${UAT}/Admin/Merit/CongDuc/CongDuc`,
    testData: `Tạo mới trong case: họ tên ${PRE}-TM-{timestamp}, số tiền hợp lệ trên UI, hình thức Tiền mặt; không dùng bản ghi có sẵn`,
    steps:
      "1. Bấm Ghi nhận công đức\n2. Chọn Tiền mặt, nhập đủ trường bắt buộc với tiền tố B\n3. Lưu\n4. Tìm theo họ tên vừa tạo",
    expectedResult:
      "Lưu thành công; bản ghi xuất hiện trên lưới với đúng họ tên/số tiền/hình thức; cleanup sau bằng tiền tố B",
    technique: "EP",
    coverage: "Happy path",
  }),
  C({
    id: "QT_46",
    ref: "D-08 · R-38",
    caseName:
      "[Quản lý công đức] Họ tên có khoảng trắng đầu/cuối — ghi nhận hành vi trim (không bịa rule)",
    priority: "P1",
    prerequisites: "Mở form Ghi nhận công đức",
    testData: `Họ tên «  ${PRE}-TRIM  » (có space đầu/cuối)`,
    steps:
      "1. Nhập họ tên có khoảng trắng đầu/cuối\n2. Điền đủ trường bắt buộc khác\n3. Lưu\n4. Mở lại chi tiết / tìm trên lưới",
    expectedResult:
      "Ghi nhận: hệ cắt trim hoặc giữ nguyên — đối chiếu giá trị đã lưu; không lỗi 500. Rule chưa chốt → không FAIL chỉ vì khác giả định",
    technique: "BVA",
    coverage: "Validation",
  }),
  C({
    id: "QT_47",
    ref: "ASSUMPTION · SĐT",
    caseName:
      "[Quản lý công đức] Nhập SĐT sai định dạng thăm dò — chặn hoặc báo lỗi tiếng Việt",
    priority: "P1",
    prerequisites: "Form Ghi nhận mở; có ô SĐT",
    testData: "SĐT thăm dò: abc · 123 · 0123",
    steps:
      "1. Nhập lần lượt các SĐT sai định dạng\n2. Điền các trường khác hợp lệ\n3. Thử Lưu",
    expectedResult:
      "Không lưu được bản ghi sai SĐT HOẶC có thông báo tiếng Việt rõ; không crash. Nếu UI không validate → ghi nhận PENDING hỏi PO (không bịa regex)",
    technique: "EG",
    coverage: "Validation",
  }),
  C({
    id: "QT_48",
    ref: "PENDING Q2",
    caseName:
      "[Quản lý công đức] Độ dài họ tên — PENDING Q2 (không chấm Pass/Fail theo maxlength tự đặt)",
    priority: "P2",
    prerequisites: "Form Ghi nhận mở",
    testData: "Chuỗi họ tên dài thăm dò (đo maxlength trên UI nếu có); tiền tố B",
    steps:
      "1. Dán chuỗi dài vào Họ tên\n2. Quan sát maxlength / thông báo\n3. Thử Lưu nếu UI cho phép",
    expectedResult:
      "BLOCKED/PENDING Q2 đến khi PO chốt độ dài nghiệp vụ; chỉ ghi nhận hành vi UI (cắt / báo lỗi / nhận)",
    technique: "BVA",
    coverage: "PENDING",
  }),
  C({
    id: "QT_49",
    ref: "PENDING Q3",
    caseName:
      "[Quản lý công đức] Số tiền thập phân — PENDING Q3 (chỉ ghi nhận, không bịa expected)",
    priority: "P2",
    prerequisites: "Form Ghi nhận; chọn Tiền mặt hoặc CK",
    testData: "Số tiền thăm dò có phần thập phân (ví dụ theo UI cho phép gõ)",
    steps:
      "1. Nhập số tiền có thập phân\n2. Quan sát giá trị sau khi rời ô\n3. Thử Lưu nếu được",
    expectedResult:
      "PENDING Q3: ghi nhận giá trị sau chuẩn hóa; không Pass/Fail theo giả định tự đặt",
    technique: "BVA",
    coverage: "PENDING",
  }),
  C({
    id: "QT_50",
    ref: "PENDING Q-13 · H1",
    caseName:
      "[Quản lý công đức][H1] Sau Mock auto-pay ~3s — khoản QR từ A xuất hiện đúng trên lưới B",
    priority: "P0",
    prerequisites:
      "Tester A đã báo xong QR công đức → Mock auto-pay ~3s thành công; B không sửa QrConfig/Mock",
    testData:
      "Mã giao dịch / họ tên / số tiền do A cung cấp trong chat bàn giao H1",
    steps:
      "1. Mở Quản lý công đức\n2. Tìm theo mã GD hoặc tên A cung cấp\n3. Đọc trạng thái và số tiền\n4. Đối chiếu với thông tin A bàn giao",
    expectedResult:
      "Bản ghi có trên lưới với số tiền khớp; tên trạng thái ghi nhận đúng UI — map tên chuẩn PENDING Q-13 (không bịa danh sách trạng thái)",
    technique: "ST",
    coverage: "Cross-module",
  }),
  C({
    id: "QT_51",
    ref: "PENDING Q-13",
    caseName:
      "[Quản lý công đức] Lọc theo trạng thái sau thanh toán — PENDING Q-13",
    priority: "P1",
    prerequisites: "Lưới có cột/bộ lọc trạng thái; có ít nhất 1 khoản đã thanh toán (H1 hoặc sẵn)",
    testData: "Giá trị trạng thái đúng như UI đang hiện (không dịch/bịa)",
    steps:
      "1. Mở bộ lọc trạng thái\n2. Chọn từng giá trị UI có\n3. Kiểm tra mọi dòng kết quả thuộc đúng trạng thái đã chọn",
    expectedResult:
      "Lọc đúng theo nhãn UI; danh mục trạng thái chuẩn chờ Q-13. Thiếu filter trạng thái → BLOCKED ghi rõ",
    technique: "EP",
    coverage: "Filter",
  }),
  C({
    id: "QT_52",
    ref: "D-01 · R-38",
    caseName:
      "[Quản lý công đức] Tìm kiếm chỉ ra khoản tiền tố QA-AUTOTEST-B, không lẫn tiền tố A",
    priority: "P1",
    prerequisites: `Có khoản ${PRE}-… trên lưới (tạo ở QT_45 hoặc case trước)`,
    testData: `Từ khóa ${PRE}`,
    steps:
      "1. Nhập từ khóa tiền tố B vào ô tìm\n2. Áp dụng tìm kiếm\n3. Duyệt kết quả",
    expectedResult:
      "Các dòng khớp chứa tiền tố B; không bắt buộc ẩn khoản A nếu trùng chuỗi — nhưng case tạo/đối chiếu của B chỉ dùng tiền tố B",
    technique: "EP",
    coverage: "Filter",
  }),
  C({
    id: "QT_53",
    ref: "AUDIT-BU-PHU",
    caseName:
      "[Quản lý công đức] Form Ghi nhận ở viewport 390 không tràn ngang / che nút Lưu",
    priority: "P2",
    prerequisites: "Mở form Ghi nhận trên cửa sổ hẹp 390px",
    testData: "Viewport 390×844",
    steps:
      "1. Đặt viewport 390\n2. Mở Ghi nhận công đức\n3. Cuộn và kiểm tra nút Lưu / Hủy",
    expectedResult:
      "Không tràn ngang che control chính; thao tác Lưu/Hủy bấm được. Không có ngưỡng perf → chỉ ghi nhận layout",
    technique: "CL",
    coverage: "AUDIT-BU-PHU",
  }),

  G("DT-Hom-cong-duc › [EP][CL] Chi tiết lần đầu W1-B 2026-12-15"),
  C({
    id: "QT_54",
    ref: "D-13 · HomCongDuc",
    caseName:
      "[Hòm công đức] Mở màn và liệt kê control chính (CRUD / chỉ đọc) — ghi nhận scope",
    priority: "P0",
    prerequisites: `Đăng nhập; mở ${UAT}/Admin/Merit/CongDuc/HomCongDuc`,
    testData: "Không tạo dữ liệu nếu màn chỉ đọc",
    steps:
      "1. Mở Hòm công đức\n2. Ghi danh sách nút/ô: Thêm, Sửa, Xóa, tìm kiếm, lọc\n3. Chụp bằng chứng control",
    expectedResult:
      "Trang HTTP 200; liệt kê được control. Nếu không có Thêm/Sửa → các case CRUD sau đánh BLOCKED «UI chỉ đọc»",
    technique: "CL",
    coverage: "Smoke",
  }),
  C({
    id: "QT_55",
    ref: "R-38",
    caseName:
      "[Hòm công đức] Thêm hòm mới tiền tố QA-AUTOTEST-B (nếu UI có Thêm)",
    priority: "P0",
    prerequisites: "QT_54 xác nhận có nút Thêm",
    testData: `Tên hòm ${PRE}-HOM-{timestamp}; các trường bắt buộc theo UI`,
    steps:
      "1. Bấm Thêm\n2. Nhập đủ trường bắt buộc với tiền tố B\n3. Lưu\n4. Tìm lại trên danh sách",
    expectedResult:
      "Tạo thành công và thấy trên danh sách. Không có nút Thêm → BLOCKED theo QT_54",
    technique: "EP",
    coverage: "Happy path",
  }),
  C({
    id: "QT_56",
    ref: "ASSUMPTION",
    caseName:
      "[Hòm công đức] Bỏ trống tên hòm khi Thêm — chặn lưu, thông báo tiếng Việt",
    priority: "P1",
    prerequisites: "UI có form Thêm hòm",
    testData: "Để trống trường tên (hoặc trường có dấu *)",
    steps:
      "1. Mở Thêm\n2. Để trống trường bắt buộc\n3. Bấm Lưu",
    expectedResult:
      "Không tạo bản ghi; có báo lỗi tiếng Việt / highlight. Không có form Thêm → BLOCKED",
    technique: "EG",
    coverage: "Validation",
  }),
  C({
    id: "QT_57",
    ref: "Mục 19 checklist",
    caseName:
      "[Hòm công đức] XSS thăm dò trong tên hòm — lưu text, không thực thi script",
    priority: "P0",
    prerequisites: "UI cho nhập tên hòm",
    testData: `${PRE}-XSS<script>alert(1)</script>`,
    steps:
      "1. Thêm/Sửa tên chứa payload XSS\n2. Lưu\n3. Xem lại trên lưới và form",
    expectedResult:
      "Hiển thị dạng text đã mã hóa; không chạy alert; không lỗi 500",
    technique: "EG",
    coverage: "Security",
  }),
  C({
    id: "QT_58",
    ref: "R-38",
    caseName:
      "[Hòm công đức] Sửa hòm QA-AUTOTEST-B và giữ nguyên sau F5",
    priority: "P1",
    prerequisites: "Đã có hòm tiền tố B (QT_55)",
    testData: `Đổi tên thành ${PRE}-HOM-EDIT-{timestamp}`,
    steps:
      "1. Mở Sửa hòm B\n2. Đổi tên\n3. Lưu\n4. F5",
    expectedResult:
      "Tên mới giữ sau F5. Không có Sửa → BLOCKED",
    technique: "ST",
    coverage: "CRUD",
  }),
  C({
    id: "QT_59",
    ref: "AUDIT-BU-PHU",
    caseName:
      "[Hòm công đức] Xóa hòm có hộp thoại xác nhận; Hủy thì không xóa",
    priority: "P1",
    prerequisites: "UI có Xóa; có bản ghi tiền tố B dùng để thử",
    testData: `Bản ghi ${PRE}-HOM-… dành riêng cho case xóa`,
    steps:
      "1. Bấm Xóa\n2. Quan sát confirm\n3. Chọn Hủy\n4. Kiểm tra bản ghi còn",
    expectedResult:
      "Có confirm; Hủy → bản ghi còn. Không có Xóa → BLOCKED. Không hoàn tác không confirm → Fail",
    technique: "ST",
    coverage: "AUDIT-BU-PHU",
  }),
  C({
    id: "QT_60",
    ref: "D-13",
    caseName:
      "[Hòm công đức] Empty state khi không có hòm / lọc không khớp",
    priority: "P2",
    prerequisites: "Màn Hòm mở được",
    testData: "Từ khóa chắc không khớp (ví dụ chuỗi thăm dò dài)",
    steps:
      "1. Nếu có ô tìm — nhập từ khóa không khớp\n2. Quan sát danh sách",
    expectedResult:
      "Empty state an toàn, không lỗi JS/500",
    technique: "EP",
    coverage: "Negative",
  }),
  C({
    id: "QT_61",
    ref: "PENDING · TT 04",
    caseName:
      "[Hòm công đức] Assert pháp lý TT 04 — PENDING (chỉ ghi nhận UI, không bịa % phân bổ)",
    priority: "P3",
    prerequisites: "Đã đọc legal_refs/TT-04-2023-TT-BTC.md",
    testData: "Không bịa ngưỡng / % từ thông tư",
    steps:
      "1. Đối chiếu nhãn UI hòm với phạm vi TT 04 trong legal_refs\n2. Liệt kê chỗ UI không đủ để assert",
    expectedResult:
      "PENDING: không Fail vì thiếu %/ngưỡng; chỉ liệt kê gap so với legal_refs",
    technique: "CL",
    coverage: "PENDING",
  }),

  G("DT-Bang-vang-cong-duc › [EP][ST] Gap W1-B 2026-12-15 — xếp hạng / H1 / public"),
  C({
    id: "QT_62",
    ref: "D-10 · R-38",
    caseName:
      "[Bảng vàng Admin] Tạo bản ghi vinh danh QA-AUTOTEST-B và tìm theo tên",
    priority: "P0",
    prerequisites: `Mở ${UAT}/Admin/Merit/CongDuc/BangVang`,
    testData: `Tạo mới ${PRE}-BV-{timestamp}; số tiền theo UI cho phép (không bịa min bảng vàng)`,
    steps:
      "1. Thêm bản ghi bảng vàng với tiền tố B\n2. Lưu\n3. Tìm theo tên",
    expectedResult:
      "Thấy bản ghi trên lưới Admin; không 500",
    technique: "EP",
    coverage: "Happy path",
  }),
  C({
    id: "QT_63",
    ref: "D-10",
    caseName:
      "[Bảng vàng Admin] Lưu thứ hạng sau sắp xếp — thứ tự giữ nguyên khi F5",
    priority: "P1",
    prerequisites: "Có ≥2 dòng có thể sắp xếp; quyền Lưu thứ hạng",
    testData: "Hai dòng gồm ít nhất một dòng tiền tố B",
    steps:
      "1. Đổi thứ hạng\n2. Bấm Lưu thứ hạng\n3. F5\n4. Đối chiếu thứ tự",
    expectedResult:
      "Thứ tự sau F5 khớp lúc lưu",
    technique: "ST",
    coverage: "Functional",
  }),
  C({
    id: "QT_64",
    ref: "PENDING Q6",
    caseName:
      "[Bảng vàng Admin] Khoản ẩn danh không xuất hiện công khai — PENDING Q6 nếu rule chưa chốt",
    priority: "P0",
    prerequisites:
      "Có khoản công đức ẩn danh (do A tạo hoặc B tạo nếu form Admin cho phép)",
    testData: "Khoản ẩn danh đã biết mã/tên nội bộ",
    steps:
      "1. Xác nhận khoản ẩn danh trên Quản lý công đức\n2. Kiểm tra Bảng vàng Admin\n3. Kiểm tra public /bang-vang",
    expectedResult:
      "Đề xuất: không hiện tên thật trên public. Rule chưa chốt → PENDING Q6, chỉ ghi nhận",
    technique: "DT",
    coverage: "PENDING",
  }),
  C({
    id: "QT_65",
    ref: "H1 · D-10",
    caseName:
      "[Bảng vàng Admin][H1] Sau thanh toán QR thành công (A) — đối chiếu xuất hiện trên Bảng vàng theo rule UI",
    priority: "P0",
    prerequisites: "H1: A đã bàn giao giao dịch QR thành công; biết có bật bảng vàng hay không",
    testData: "Thông tin H1 từ A (tên, số tiền, cờ bảng vàng/ẩn danh)",
    steps:
      "1. Mở Bảng vàng Admin\n2. Tìm theo tên/số tiền A cung cấp\n3. Đối chiếu với cờ ẩn danh/bảng vàng lúc tạo QR",
    expectedResult:
      "Nếu giao dịch bật bảng vàng và không ẩn danh → có mặt; ngược lại → không có. Map rule chờ Q6/Q-13 khi chưa chốt",
    technique: "ST",
    coverage: "Cross-module",
  }),
  C({
    id: "QT_66",
    ref: "UI_01",
    caseName:
      "[Bảng vàng Admin] Đơn vị tiền hiển thị thống nhất (VNĐ/₫) trên lưới",
    priority: "P2",
    prerequisites: "Bảng vàng có ít nhất 1 dòng tiền",
    testData: "Quan sát nhãn tiền trên lưới",
    steps:
      "1. Duyệt các dòng có số tiền\n2. Ghi nhận ký hiệu đơn vị",
    expectedResult:
      "Cùng một kiểu đơn vị trên màn; không lẫn đ/Đồng không giải thích. Lệch → Fail",
    technique: "CL",
    coverage: "UI",
  }),
  C({
    id: "QT_67",
    ref: "D-10",
    caseName:
      "[Bảng vàng Admin] Đồng bộ tên/số tiền với public /bang-vang sau khi lưu bản ghi B",
    priority: "P0",
    prerequisites: "Đã có QT_62 thành công",
    testData: `Bản ghi ${PRE}-BV-… vừa tạo`,
    steps:
      "1. Ghi tên và số tiền trên Admin\n2. Mở public /bang-vang (có đăng xuất hoặc cửa sổ ẩn danh)\n3. Tra/tìm bản ghi tương ứng",
    expectedResult:
      "Public hiện đúng tên và số tiền (trừ khi rule ẩn danh/ẩn bảng vàng). Không thấy → Fail hoặc PENDING nếu rule ẩn",
    technique: "CROSS",
    coverage: "Cross-module",
  }),
];

const paymentEvents = [
  G("DT-Tra-cuu › [EP][ST][EG] Gap W1-B 2026-12-15 — PaymentEvents / H1"),
  C({
    id: "CHVH_19",
    ref: "H1 · D-05",
    caseName:
      "[Sự kiện thanh toán][H1] Sau Mock auto-pay ~3s — có event khớp hóa đơn A bàn giao",
    priority: "P0",
    prerequisites:
      "A báo QR→Mock thành công; B mở /Admin/PaymentEvents; không đổi Settings Mock",
    testData: "Mã hóa đơn / số tiền / thời điểm gần đúng do A cung cấp",
    steps:
      "1. Lọc theo từ khóa mã hóa đơn hoặc khoảng thời gian gần giao dịch\n2. Tìm dòng khớp\n3. Đọc trạng thái trên lưới",
    expectedResult:
      "Có ít nhất một event khớp hóa đơn; trạng thái theo nhãn UI (PENDING Q-13 cho tên chuẩn). Không có event → Fail",
    technique: "ST",
    coverage: "Cross-module",
  }),
  C({
    id: "CHVH_20",
    ref: "PENDING Q-13",
    caseName:
      "[Sự kiện thanh toán][H1] Trạng thái event khớp phiếu trên Quản lý công đức — PENDING Q-13",
    priority: "P0",
    prerequisites: "CHVH_19 Pass; biết mã phiếu/GD bên Quản lý công đức",
    testData: "Cặp event ↔ phiếu cùng giao dịch H1",
    steps:
      "1. Đọc trạng thái event\n2. Mở Quản lý công đức, tìm phiếu cùng GD\n3. Đối chiếu hai nhãn trạng thái",
    expectedResult:
      "Ghi nhận cặp nhãn; Pass chỉ khi đã có bảng map Q-13. Chưa có Q-13 → PENDING, không FAIL vì khác wording",
    technique: "CROSS",
    coverage: "PENDING",
  }),
  C({
    id: "CHVH_21",
    ref: "D-05",
    caseName:
      "[Sự kiện thanh toán] Modal JSON của event H1 chứa đủ field định danh giao dịch",
    priority: "P1",
    prerequisites: "Có dòng event H1; nút JSON mở được",
    testData: "Event từ CHVH_19",
    steps:
      "1. Bấm JSON trên dòng H1\n2. Tìm mã hóa đơn / số tiền / trạng thái trong payload\n3. Đóng modal",
    expectedResult:
      "Payload đọc được, có field định danh khớp bàn giao A; modal đóng bình thường. Field bắt buộc cụ thể chưa chốt → ghi nhận có/không",
    technique: "EP",
    coverage: "Functional",
  }),
  C({
    id: "CHVH_22",
    ref: "Mục 19",
    caseName:
      "[Sự kiện thanh toán] Ô từ khóa XSS thăm dò — không thực thi script, không 500",
    priority: "P1",
    prerequisites: "Mở /Admin/PaymentEvents",
    testData: "<script>alert(1)</script>",
    steps:
      "1. Dán payload vào ô từ khóa\n2. Bấm Lọc\n3. Quan sát UI",
    expectedResult:
      "Không alert; không 500; kết quả rỗng hoặc an toàn",
    technique: "EG",
    coverage: "Security",
  }),
  C({
    id: "CHVH_23",
    ref: "EP",
    caseName:
      "[Sự kiện thanh toán] Lọc không khớp — empty state an toàn",
    priority: "P2",
    prerequisites: "Mở PaymentEvents",
    testData: "Từ khóa chắc không tồn tại (chuỗi thăm dò dài tiền tố B)",
    steps:
      "1. Nhập từ khóa không khớp\n2. Lọc\n3. Quan sát bảng",
    expectedResult:
      "Empty state; không lỗi JS/500",
    technique: "EP",
    coverage: "Negative",
  }),
  C({
    id: "CHVH_24",
    ref: "AUDIT-BU-PHU",
    caseName:
      "[Sự kiện thanh toán] Viewport 390 — bộ lọc và nút Lọc/JSON dùng được",
    priority: "P2",
    prerequisites: "PaymentEvents mở được",
    testData: "Viewport 390×844",
    steps:
      "1. Thu nhỏ viewport 390\n2. Thao tác lọc cơ bản\n3. Mở JSON nếu có dòng",
    expectedResult:
      "Control chính không bị che hoàn toàn; thao tác được",
    technique: "CL",
    coverage: "AUDIT-BU-PHU",
  }),
];

const traCuu = [
  G("Tra-cuu-CD + /bang-vang › [EP][CROSS] Gap W1-B 2026-12-15"),
  C({
    id: "TCU_11",
    ref: "D-10 · H1",
    caseName:
      "[Public bảng vàng] Sau H1 — đối chiếu bản ghi QR thành công trên /bang-vang theo cờ bảng vàng",
    priority: "P0",
    prerequisites: "H1 xong; biết giao dịch có bật bảng vàng / ẩn danh",
    testData: "Thông tin H1 từ A",
    steps:
      "1. Mở /bang-vang chưa đăng nhập Admin\n2. Tìm theo tên hoặc duyệt danh sách mới\n3. Đối chiếu với cờ A bàn giao",
    expectedResult:
      "Khớp rule hiển thị (có/không hiện). Rule ẩn danh chưa chốt → PENDING Q6",
    technique: "CROSS",
    coverage: "Cross-module",
  }),
  C({
    id: "TCU_12",
    ref: "D-10 · QT_62",
    caseName:
      "[Public bảng vàng] Bản ghi Admin QA-AUTOTEST-B xuất hiện trên /bang-vang với đúng số tiền",
    priority: "P0",
    prerequisites: "QT_62 Pass",
    testData: `Tên/số tiền ${PRE}-BV-…`,
    steps:
      "1. Mở /bang-vang\n2. Tìm hoặc lọc tới bản ghi B\n3. Đọc số tiền và tên",
    expectedResult:
      "Tên và số tiền khớp Admin; đơn vị tiền nhất quán với UI public",
    technique: "CROSS",
    coverage: "Happy path",
  }),
  C({
    id: "TCU_13",
    ref: "UI_41",
    caseName:
      "[Public bảng vàng] Không hiển thị số điện thoại và email trên danh sách đang hiện",
    priority: "P0",
    prerequisites: "Mở /bang-vang có dữ liệu",
    testData: "Quan sát các dòng đang hiển thị",
    steps:
      "1. Duyệt danh sách bảng vàng public\n2. Kiểm tra có SĐT/email dạng rõ không",
    expectedResult:
      "Không có SĐT/email dạng rõ trên danh sách (khớp UI_41)",
    technique: "CL",
    coverage: "Security",
  }),
  C({
    id: "TCU_14",
    ref: "PENDING Q4",
    caseName:
      "[Tra cứu CD] Tra khoản QA-AUTOTEST-B — ghi nhận mask SĐT (PENDING Q4)",
    priority: "P1",
    prerequisites: "Có khoản B có SĐT; biết entry point tra cứu đang dùng trên UAT",
    testData: `Khoản ${PRE} có SĐT đã biết`,
    steps:
      "1. Tra theo tên/mã khoản B\n2. Đọc SĐT trên kết quả\n3. So với SĐT gốc",
    expectedResult:
      "PENDING Q4: ghi nhận kiểu mask thực tế; không Pass/Fail theo giả định mask tự đặt",
    technique: "EP",
    coverage: "PENDING",
  }),
  C({
    id: "TCU_15",
    ref: "D-10",
    caseName:
      "[Public bảng vàng] Lọc theo tháng/kỳ (nếu có) không lỗi và có thể về mặc định",
    priority: "P2",
    prerequisites: "UI /bang-vang có bộ lọc thời gian",
    testData: "Một tháng có dữ liệu và một tháng trống (quan sát)",
    steps:
      "1. Đổi lọc tháng/kỳ\n2. Quan sát danh sách\n3. Đặt lại mặc định nếu UI có",
    expectedResult:
      "Lọc chạy không 500; tháng trống → empty an toàn. Không có lọc → BLOCKED «UI không có lọc»",
    technique: "EP",
    coverage: "Filter",
  }),
];

const auth = [
  G("Auth-Dang-nhap › [EP] Smoke trước batch W1-B 2026-12-15"),
  C({
    id: "AUTH_23",
    ref: "D-07 · W1-B",
    caseName:
      "[Auth][W1-B] Đăng nhập host_admin vào tenant denkycung trước batch quản trị công đức",
    priority: "P0",
    prerequisites: `Mở ${UAT}/Login hoặc /Admin`,
    testData: "alias host_admin (không ghi mật khẩu vào case)",
    steps:
      "1. Đăng nhập host_admin\n2. Xác nhận đang ở tenant denkycung\n3. Mở menu CÔNG ĐỨC",
    expectedResult:
      "Vào được Admin tenant; menu CÔNG ĐỨC mở được — điều kiện tiên quyết cho các case QT/CHVH W1-B",
    technique: "EP",
    coverage: "Smoke",
  }),
  C({
    id: "AUTH_24",
    ref: "Q-AB-2",
    caseName:
      "[Auth][W1-B] Hai phiên Admin cùng tài khoản — ghi nhận hành vi (PENDING Q-AB-2)",
    priority: "P2",
    prerequisites: "Có thể mở 2 trình duyệt/profile",
    testData: "Cùng alias host_admin trên 2 phiên",
    steps:
      "1. Đăng nhập phiên 1\n2. Đăng nhập phiên 2\n3. Thao tác nhẹ trên cả hai (mở Dashboard)",
    expectedResult:
      "PENDING Q-AB-2: ghi nhận có cho phép song song hay đá phiên; không Fail khi chưa chốt",
    technique: "ST",
    coverage: "PENDING",
  }),
];

const adminSmoke = [
  G("Admin-smoke › [EP] Smoke domain Di tích trước batch W1-B"),
  C({
    id: "AD_04",
    ref: "W1-B",
    caseName:
      "[Admin-smoke][W1-B] Domain Di tích — mở lần lượt Dashboard, CongDuc, HomCongDuc, BangVang, PaymentEvents",
    priority: "P0",
    prerequisites: "Đã login host_admin (AUTH_23)",
    testData: "Các path Admin Merit CongDuc + PaymentEvents",
    steps:
      "1. Mở Dashboard\n2. Mở CongDuc\n3. Mở HomCongDuc\n4. Mở BangVang\n5. Mở PaymentEvents\n6. Ghi HTTP status / lỗi UI",
    expectedResult:
      "Mọi path HTTP 200 hoặc redirect hợp lệ về đúng màn; không 500. Lỗi từng màn → Fail đúng path",
    technique: "EP",
    coverage: "Smoke",
  }),
];

function appendRows(ws, items) {
  const start = ws.rowCount + 1;
  let r = start;
  for (const item of items) {
    if (item.group) {
      const row = ws.getRow(r);
      row.getCell(1).value = item.group;
      // light cue: leave other cells empty like existing group rows
      row.commit();
      r++;
      continue;
    }
    const row = ws.getRow(r);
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
      item.resultDev,
      item.actualResult,
    ];
    vals.forEach((v, i) => {
      row.getCell(i + 1).value = v;
    });
    row.commit();
    r++;
  }
  return { from: start, to: r - 1, added: items.filter((x) => x.id).length };
}

const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(XLSX);

const plan = [
  ["Quan-tri-CongDuc", quanTriCongDuc],
  ["Cau-hinh-Va-Van-Hanh", paymentEvents],
  ["Tra-cuu-CD", traCuu],
  ["Auth-Dang-nhap", auth],
  ["Admin-smoke", adminSmoke],
];

const report = [];
for (const [sheetName, items] of plan) {
  const ws = wb.getWorksheet(sheetName);
  if (!ws) throw new Error("Thiếu sheet " + sheetName);
  // idempotent: skip if first new id already present
  const firstId = items.find((x) => x.id)?.id;
  let exists = false;
  ws.eachRow((row) => {
    if (String(row.getCell(1).value || "") === firstId) exists = true;
  });
  if (exists) {
    report.push({ sheet: sheetName, skipped: true, reason: `Đã có ${firstId}` });
    continue;
  }
  const info = appendRows(ws, items);
  report.push({ sheet: sheetName, skipped: false, ...info });
}

await wb.xlsx.writeFile(XLSX);
console.log(JSON.stringify(report, null, 2));

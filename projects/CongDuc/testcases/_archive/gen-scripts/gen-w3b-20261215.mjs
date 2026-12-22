/**
 * Gen W3-B — Hiện vật / kho / xóa DL (Tester B).
 * Cổng: user «gen» sau plan W3-B.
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

const hvk = [
  G("DT-Tong-quan-hien-vat › [EP][CROSS] Gap W3-B 2026-12-15"),
  C({
    id: "HVK_19",
    ref: "/Admin/Merit/CongDuc/HienVat/TongQuan",
    caseName:
      "[Tổng quan hiện vật] Đổi tháng lọc — biểu đồ nhập/xuất/tồn tải lại, không HTTP 500",
    priority: "P1",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Merit/CongDuc/HienVat/TongQuan`,
    testData: "Hai tháng khác nhau trên UI",
    steps:
      "1. Ghi nhận số liệu/biểu đồ đang hiện\n2. Đổi bộ lọc tháng\n3. Áp dụng (nếu có) và đọc lại",
    expectedResult:
      "3. Biểu đồ/số liệu đổi theo tháng mới; không HTTP 4xx/5xx; không lộ stack trace",
    technique: "EP",
    coverage: "Business rule",
  }),
  C({
    id: "HVK_20",
    ref: "/Admin/Merit/CongDuc/HienVat/TongQuan · CROSS-F",
    caseName:
      "[Tổng quan hiện vật] Đối chiếu tồn/nhập–xuất với Kho hiện vật cùng kỳ",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Trong case: có phát sinh nhập hoặc xuất trên kho tiền tố ${PRE} (tạo kho/loại B nếu thiếu)`,
    testData: `Kho/loại ${PRE}-…; ghi số tồn trên Kho và chỉ số Tổng quan cùng tháng`,
    steps:
      "1. Trên Kho: ghi tồn hiện tại của kho/loại B (sau một thao tác nhập nếu cần)\n2. Mở Tổng quan hiện vật, chọn tháng chứa phát sinh\n3. Đối chiếu chỉ số tồn/nhập–xuất cùng nhãn UI với Kho",
    expectedResult:
      "3. Chỉ số cùng nhãn khớp hoặc giải thích được bằng phiếu nhập/xuất vừa tạo. Lệch → Fail kèm số đo. Không rõ kho nào được cộng → [PENDING Q&A] ghi nhận",
    technique: "CROSS-F",
    coverage: "Cross-module",
  }),
  C({
    id: "HVK_21",
    ref: "/Admin/Merit/CongDuc/HienVat/TongQuan",
    caseName:
      "[Tổng quan hiện vật] Tháng không có phát sinh — empty/số 0 an toàn",
    priority: "P2",
    prerequisites: `- Đăng nhập host_admin\n- Mở Tổng quan hiện vật`,
    testData: "Tháng chắc không có nhập/xuất (quan sát UI)",
    steps:
      "1. Chọn tháng trống\n2. Áp dụng lọc\n3. Quan sát biểu đồ và số",
    expectedResult:
      "3. Empty state hoặc số 0; không HTTP 500; không hiện số liệu tháng khác",
    technique: "EP",
    coverage: "Negative",
  }),
  C({
    id: "HVK_22",
    ref: "AUDIT-BU-PHU · /Admin/Merit/CongDuc/HienVat/TongQuan",
    caseName:
      "[Tổng quan hiện vật] Viewport 390 — bộ lọc tháng thao tác được",
    priority: "P2",
    prerequisites: `- Đăng nhập host_admin\n- Mở Tổng quan hiện vật`,
    testData: "Viewport 390×844",
    steps:
      "1. Đặt viewport 390\n2. Quan sát lọc và biểu đồ\n3. Đổi tháng nếu control còn bấm được",
    expectedResult:
      "2–3. Control lọc thao tác được; không tràn ngang che hoàn toàn",
    technique: "CL",
    coverage: "AUDIT-BU-PHU",
  }),

  G("DT-Loai-hien-vat › [EP][EG][BVA] Gap W3-B 2026-12-15"),
  C({
    id: "HVK_23",
    ref: "R-38 · /Admin/Merit/CongDuc/HienVat",
    caseName:
      "[Loại hiện vật] Thêm loại QA-AUTOTEST-B — xuất hiện trên lưới đúng tên",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Merit/CongDuc/HienVat`,
    testData: `Tạo mới ${PRE}-LOAI-{timestamp}; các trường bắt buộc theo UI; không dùng bản ghi sẵn`,
    steps:
      "1. Bấm Thêm loại hiện vật\n2. Nhập đủ trường bắt buộc với tiền tố B\n3. Lưu\n4. Tìm theo tên vừa tạo",
    expectedResult:
      "3. Form đóng hoặc toast lưu theo UI\n4. Lưới có đúng dòng chứa QA-AUTOTEST-B-LOAI-…",
    technique: "EP",
    coverage: "Happy path",
  }),
  C({
    id: "HVK_24",
    ref: "Mục 19 checklist · /Admin/Merit/CongDuc/HienVat",
    caseName:
      "[Loại hiện vật] XSS trong tên loại — lưu text, không thực thi",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Form Thêm/Sửa loại cho nhập tên`,
    testData: `${PRE}-LOAI-XSS<script>alert(1)</script>`,
    steps: `1. Thêm loại với tên ${PRE}-LOAI-XSS<script>alert(1)</script>\n2. Lưu\n3. Xem lại lưới và form`,
    expectedResult:
      "3. Tên hiện dạng text đã mã hóa; không alert; không HTTP 500",
    technique: "EG",
    coverage: "Error handling",
  }),
  C({
    id: "HVK_25",
    ref: "/Admin/Merit/CongDuc/HienVat",
    caseName:
      "[Loại hiện vật] Họ tên/tên loại có khoảng trắng đầu–cuối — ghi nhận trim",
    priority: "P2",
    prerequisites: `- Đăng nhập host_admin\n- Form Thêm loại mở được`,
    testData: `Tên «  ${PRE}-LOAI-TRIM  »`,
    steps:
      "1. Nhập tên có space đầu/cuối\n2. Điền trường bắt buộc khác\n3. Lưu\n4. Đọc lại tên trên lưới/chi tiết",
    expectedResult:
      "4. Giá trị đã lưu được đọc lại; ghi nhận có trim hay giữ space. Không HTTP 500. Rule chưa chốt → không Fail vì khác giả định",
    technique: "BVA",
    coverage: "Boundary",
  }),
  C({
    id: "HVK_26",
    ref: "PENDING Q&A · /Admin/Merit/CongDuc/HienVat",
    caseName:
      "[Loại hiện vật] Trùng tên loại — ghi nhận rule (PENDING nếu chưa chốt)",
    priority: "P2",
    prerequisites: `- Đăng nhập host_admin\n- Đã có loại ${PRE}-LOAI-… (HVK_23)\n- Rule trùng tên chưa chốt PO`,
    testData: "Cùng tên với loại B đã tạo",
    steps:
      "1. Thêm loại mới với đúng tên loại B đã có\n2. Lưu\n3. Ghi nhận hệ chặn hay cho tạo trùng",
    expectedResult:
      "[PENDING Q&A] 3. Ghi nhận hành vi thực tế; không Pass/Fail theo giả định tự đặt",
    technique: "EG",
    coverage: "Business rule",
  }),
  C({
    id: "HVK_27",
    ref: "D-01 · /Admin/Merit/CongDuc/HienVat",
    caseName:
      "[Loại hiện vật] Xóa chỉ loại tiền tố QA-AUTOTEST-B — không xóa loại ngoài tiền tố",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Có loại ${PRE}-LOAI-DEL-… tạo trong case (chưa phát sinh tồn)\n- Có ít nhất một loại không mang tiền tố QA trên lưới (chỉ quan sát, không xóa)`,
    testData: `Tạo ${PRE}-LOAI-DEL-{timestamp} rồi xóa`,
    steps:
      "1. Tạo loại B-DEL chưa phát sinh\n2. Xóa đúng loại B-DEL (có confirm nếu UI có)\n3. Xác nhận loại B-DEL hết trên lưới\n4. Xác nhận không thao tác xóa loại ngoài tiền tố QA",
    expectedResult:
      "3. Loại B-DEL không còn\n4. Không có loại ngoài QA bị xóa trong case. Loại đang có tồn → chặn xóa (khớp HVK_07)",
    technique: "ST",
    coverage: "State transition",
  }),
  C({
    id: "HVK_28",
    ref: "AUDIT-BU-PHU · /Admin/Merit/CongDuc/HienVat",
    caseName:
      "[Loại hiện vật] Viewport 390 — form Thêm và nút Lưu bấm được",
    priority: "P2",
    prerequisites: `- Đăng nhập host_admin\n- Mở Loại hiện vật`,
    testData: "Viewport 390×844",
    steps:
      "1. Đặt viewport 390\n2. Mở Thêm\n3. Kiểm tra nút Lưu/Hủy",
    expectedResult:
      "3. Nút chính bấm được; không che hoàn toàn",
    technique: "CL",
    coverage: "AUDIT-BU-PHU",
  }),

  G("DT-Kho-hien-vat › [EP][EG][CROSS] Gap + H3 W3-B 2026-12-15"),
  C({
    id: "HVK_29",
    ref: "R-38 · /Admin/Merit/CongDuc/Kho",
    caseName:
      "[Kho hiện vật] Thêm kho QA-AUTOTEST-B — có trên lưới đúng tên",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Merit/CongDuc/Kho`,
    testData: `Tạo mới ${PRE}-KHO-{timestamp}; không dùng kho sẵn`,
    steps:
      "1. Bấm Thêm kho\n2. Nhập đủ trường bắt buộc tiền tố B\n3. Lưu\n4. Tìm lại trên lưới",
    expectedResult:
      "3. Form đóng hoặc toast lưu theo UI\n4. Có dòng chứa QA-AUTOTEST-B-KHO-…",
    technique: "EP",
    coverage: "Happy path",
  }),
  C({
    id: "HVK_30",
    ref: "Mục 19 checklist · /Admin/Merit/CongDuc/Kho",
    caseName:
      "[Kho hiện vật] XSS trong tên kho — không thực thi script",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Form Thêm/Sửa kho cho nhập tên`,
    testData: `${PRE}-KHO-XSS<script>alert(1)</script>`,
    steps: `1. Thêm kho với tên chứa payload XSS\n2. Lưu\n3. Xem lại lưới/form`,
    expectedResult:
      "3. Text mã hóa; không alert; không HTTP 500",
    technique: "EG",
    coverage: "Error handling",
  }),
  C({
    id: "HVK_31",
    ref: "H3 · /Admin/Merit/CongDuc/Kho",
    caseName:
      "[Kho hiện vật][H3] Sau A nhập kho từ Chờ nhập — tồn kho tăng đúng số lượng bàn giao",
    priority: "P0",
    prerequisites:
      "- Tester A đã báo xong «Nhập kho» từ Chờ nhập (H3): mã phiếu/chờ, loại, kho đích, số lượng\n- B mở Kho hiện vật; không thao tác Chờ nhập (A)",
    testData: "SL / kho đích / loại do A cung cấp trong chat",
    steps:
      "1. Ghi tồn kho đích + loại trước khi A nhập (nếu bắt kịp) hoặc đọc tồn ngay sau bàn giao\n2. Mở kho đích A chỉ định\n3. Đọc tồn loại tương ứng\n4. Đối chiếu với SL A bàn giao",
    expectedResult:
      "3–4. Tồn tăng đúng số lượng A báo (hoặc khớp tồn sau nhập nếu không bắt được baseline). Lệch SL → Fail. Thiếu bàn giao A → Blocked",
    technique: "CROSS-A",
    coverage: "Cross-module",
  }),
  C({
    id: "HVK_32",
    ref: "H3 · CROSS-F · /Admin/Merit/CongDuc/Kho",
    caseName:
      "[Kho hiện vật][H3] Sau nhập từ chờ — dòng chờ hết phía A; B chỉ xác nhận tồn ổn định sau F5",
    priority: "P1",
    prerequisites: "HVK_31 Pass hoặc cùng bàn giao H3; A xác nhận dòng chờ đã gỡ",
    testData: "Cùng kho/loại H3",
    steps:
      "1. F5 trang Kho\n2. Đọc lại tồn\n3. Ghi nhận A đã xác nhận chờ nhập hết dòng tương ứng (bằng chứng chat)",
    expectedResult:
      "2. Tồn giữ nguyên sau F5\n3. Có bằng chứng A xác nhận chờ nhập đã gỡ. B không tự mở/sửa Chờ nhập",
    technique: "CROSS-F",
    coverage: "Cross-module",
  }),
  C({
    id: "HVK_33",
    ref: "/Admin/Merit/CongDuc/Kho",
    caseName:
      "[Kho hiện vật] Nhập kho tay tiền tố B — tăng tồn đúng SL vừa nhập",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Có kho và loại ${PRE} (HVK_23/29)\n- UI có Nhập kho`,
    testData: `SL nhập nguyên dương hợp lệ trên UI; diễn giải ${PRE}-NHAP-{timestamp}`,
    steps:
      "1. Ghi tồn trước\n2. Nhập kho với SL đã chọn\n3. Lưu\n4. Đọc tồn sau",
    expectedResult:
      "4. Tồn = tồn trước + SL vừa nhập. Không nhập được → Blocked ghi rõ",
    technique: "EP",
    coverage: "Happy path",
  }),
  C({
    id: "HVK_34",
    ref: "/Admin/Merit/CongDuc/Kho",
    caseName:
      "[Kho hiện vật] Tìm kho không khớp — empty state an toàn",
    priority: "P2",
    prerequisites: `- Đăng nhập host_admin\n- Màn Kho có ô tìm/lọc`,
    testData: "Từ khóa thăm dò dài tiền tố B chắc không khớp",
    steps:
      "1. Nhập từ khóa không khớp\n2. Áp dụng\n3. Quan sát lưới",
    expectedResult:
      "3. Empty an toàn; không HTTP 500. Không có tìm → Blocked «UI không có tìm»",
    technique: "EP",
    coverage: "Negative",
  }),
  C({
    id: "HVK_35",
    ref: "AUDIT-BU-PHU · /Admin/Merit/CongDuc/Kho",
    caseName:
      "[Kho hiện vật] Viewport 390 — nhập/xuất/điều chuyển mở được",
    priority: "P2",
    prerequisites: `- Đăng nhập host_admin\n- Mở Kho hiện vật`,
    testData: "Viewport 390×844",
    steps:
      "1. Đặt viewport 390\n2. Mở form Nhập hoặc Xuất hoặc Điều chuyển\n3. Kiểm tra nút Lưu/Hủy",
    expectedResult:
      "3. Nút chính bấm được; không che hoàn toàn",
    technique: "CL",
    coverage: "AUDIT-BU-PHU",
  }),
];

const xoa = [
  G("DT-Xoa-du-lieu › [ST][CL] Gap W3-B 2026-12-15 — cuối wave, chỉ B"),
  C({
    id: "CHVH_25",
    ref: "3A.5 · /Admin/Merit/CongDuc/XoaDuLieu",
    caseName:
      "[Xóa dữ liệu] Trước khi xóa thật — báo A trong chat (điểm đồng bộ)",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Merit/CongDuc/XoaDuLieu\n- Đã xong H3 và các case tạo dữ liệu B trong W3 (trừ nhánh xóa)`,
    testData: "Nội dung chat: sắp xóa loại dữ liệu nào, chỉ tiền tố QA",
    steps:
      "1. Liệt kê loại dữ liệu dự kiến tick\n2. Gửi thông báo cho A\n3. Giữ bằng chứng chat/Report trước khi sang CHVH_27",
    expectedResult:
      "2–3. Có bằng chứng đã báo A. Xóa thật khi chưa báo → Fail quy trình 3A.5",
    technique: "CL",
    coverage: "Business rule",
  }),
  C({
    id: "CHVH_26",
    ref: "D-01 · /Admin/Merit/CongDuc/XoaDuLieu",
    caseName:
      "[Xóa dữ liệu] Chỉ nhắm dữ liệu tiền tố QA — ghi nhận UI có/không lọc theo tiền tố",
    priority: "P0",
    prerequisites: `- Đăng nhập host_admin\n- Mở Xóa dữ liệu\n- Trên hệ còn bản ghi ${PRE} và (nếu có) dữ liệu ngoài QA chỉ để quan sát`,
    testData: "Màn Xem số lượng sẽ xóa; không bấm Xóa trong case này",
    steps:
      "1. Tick từng loại dữ liệu liên quan công đức/thu–chi/hiện vật\n2. Bấm «Xem số lượng sẽ xóa»\n3. Ghi nhận số lượng và có/không có cách giới hạn theo tiền tố QA/ngày\n4. Không bấm Xóa",
    expectedResult:
      "3. Đã ghi số lượng và khả năng lọc tiền tố. UI xóa cả loại không lọc được → [PENDING Q&A]/ Blocked trừ khi lead xác nhận UAT chỉ còn QA\n4. Không phát sinh xóa trong case này",
    technique: "CL",
    coverage: "Business rule",
  }),
  C({
    id: "CHVH_27",
    ref: "3A.5 · D-01 · /Admin/Merit/CongDuc/XoaDuLieu",
    caseName:
      "[Xóa dữ liệu] Xóa thật sau khi A xác nhận — chỉ khi an toàn cho tiền tố QA",
    priority: "P0",
    prerequisites:
      "- CHVH_25 Pass (đã báo A)\n- A/lead xác nhận được xóa\n- CHVH_26: nếu UI xóa cả loại không lọc QA → chỉ chạy khi lead xác nhận UAT an toàn",
    testData: "Loại dữ liệu đã tick; confirm Đồng ý",
    steps:
      "1. Tick loại đã thống nhất\n2. Xem số lượng sẽ xóa\n3. Bấm Xóa dữ liệu đã chọn\n4. Confirm Đồng ý\n5. Ghi nhận kết quả UI",
    expectedResult:
      "4–5. UI báo xóa xong hoặc số lượng về 0 theo loại đã chọn; không HTTP 500. Chưa được lead/A cho phép → Blocked không xóa",
    technique: "ST",
    coverage: "State transition",
  }),
  C({
    id: "CHVH_28",
    ref: "D-01 · CROSS-F",
    caseName:
      "[Xóa dữ liệu] Sau xóa — remain=0 với tiền tố QA-AUTOTEST-B trên QL công đức / Thu (điểm kiểm)",
    priority: "P0",
    prerequisites: "CHVH_27 Pass hoặc đã xóa thành công loại liên quan",
    testData: `Từ khóa ${PRE} trên Quản lý công đức và Quản lý thu`,
    steps:
      "1. Mở Quản lý công đức, tìm QA-AUTOTEST-B\n2. Mở Quản lý thu, tìm QA-AUTOTEST-B\n3. Ghi số dòng còn lại\n4. (Nếu đã xóa hiện vật) kiểm tra loại/kho B tương ứng",
    expectedResult:
      "3–4. remain=0 với tiền tố B trên các màn thuộc loại đã xóa. Còn sót → Fail kèm số dòng. Loại chưa tick xóa → không yêu cầu remain=0",
    technique: "CROSS-F",
    coverage: "Cross-module",
  }),
  C({
    id: "CHVH_29",
    ref: "AUDIT-BU-PHU · /Admin/Merit/CongDuc/XoaDuLieu",
    caseName:
      "[Xóa dữ liệu] Confirm Đồng ý có; Hủy không xóa (bổ sung nhánh đã có CHVH_14)",
    priority: "P1",
    prerequisites: `- Đăng nhập host_admin\n- Mở Xóa dữ liệu; đã tick ≥1 loại\n- Không cần xóa thật nếu đã chạy CHVH_27 — ưu tiên Hủy`,
    testData: "Hộp thoại xác nhận",
    steps:
      "1. Tick một loại\n2. Bấm Xóa dữ liệu đã chọn\n3. Chọn Hủy trên confirm\n4. Xem số lượng / dữ liệu mẫu B (nếu còn) chưa bị xóa",
    expectedResult:
      "3. Có confirm\n4. Sau Hủy, dữ liệu không bị xóa (số lượng/xem lại không đổi)",
    technique: "ST",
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

const wsHvk = wb.getWorksheet("Quan-tri-Hien-Vat-Kho");
const wsChvh = wb.getWorksheet("Cau-hinh-Va-Van-Hanh");
if (!wsHvk || !wsChvh) throw new Error("Thiếu sheet");

let exists = false;
wsHvk.eachRow((row) => {
  if (String(row.getCell(1).value || "") === "HVK_19") exists = true;
});
if (exists) {
  console.log(JSON.stringify({ skipped: true, reason: "Đã có HVK_19" }));
  process.exit(0);
}

const a1 = appendRows(wsHvk, hvk);
const a2 = appendRows(wsChvh, xoa);
await wb.xlsx.writeFile(XLSX);

console.log(
  JSON.stringify(
    {
      Quan_tri_Hien_Vat_Kho: { added: a1, from: "HVK_19", to: "HVK_35" },
      Cau_hinh_Va_Van_Hanh: { added: a2, from: "CHVH_25", to: "CHVH_29" },
      total: a1 + a2,
    },
    null,
    2
  )
);

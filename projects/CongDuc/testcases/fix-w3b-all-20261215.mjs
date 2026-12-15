/**
 * H-01 W3-B: sửa TẤT CẢ (user «tất cả»).
 *
 * #1  HVK_25 tên case «Họ tên/tên loại» lẫn ngữ cảnh
 * #2  HVK_20 bước nhập mơ hồ / Ref lẫn CROSS-F
 * #3  HVK_31 oracle thiếu baseline → siết H3
 * #4  HVK_30 XSS không ghi đủ chuỗi trong bước
 * #5  HVK_33 expected thiếu bước; PRE tạo kho/loại trong case
 * #6  CHVH_28 Ref lẫn technique; thiếu đăng nhập
 * #7  CHVH_29 phải chạy trước xóa thật (CHVH_27)
 * #8  PRE thiếu URL / đăng nhập đồng bộ (HVK_21,22,28,32,35…)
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
  HVK_19: {
    expectedResult:
      "1. Đã có baseline số liệu\n3. Biểu đồ/số liệu đổi theo tháng mới; không HTTP 4xx/5xx; không lộ stack trace",
  },
  HVK_20: {
    ref: "/Admin/Merit/CongDuc/HienVat/TongQuan",
    prerequisites: `- Đăng nhập host_admin\n- Trong case: tạo/đảm bảo kho + loại tiền tố ${PRE}, thực hiện một lần Nhập kho tay với SL đã ghi`,
    testData: `Kho ${PRE}-KHO-…, loại ${PRE}-LOAI-…, SL nhập nguyên dương; cùng tháng trên Tổng quan`,
    steps: `1. Nếu chưa có: tạo loại ${PRE}-LOAI-TQ-… và kho ${PRE}-KHO-TQ-…\n2. Trên Kho: ghi tồn trước, Nhập kho SL đã chọn, ghi tồn sau\n3. Mở Tổng quan hiện vật, chọn tháng chứa phát sinh\n4. Đối chiếu chỉ số tồn/nhập–xuất cùng nhãn UI với số đo ở bước 2`,
    expectedResult:
      "4. Chỉ số cùng nhãn khớp số đo nhập vừa tạo (hoặc giải thích được trên UI). Lệch → Fail kèm số. Không rõ kho nào được cộng vào tổng → [PENDING Q&A] ghi nhận, không Fail theo giả định",
  },
  HVK_21: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Merit/CongDuc/HienVat/TongQuan`,
  },
  HVK_22: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Merit/CongDuc/HienVat/TongQuan`,
  },
  HVK_23: {
    expectedResult:
      "3. Form đóng hoặc toast lưu theo UI\n4. Lưới có đúng 1 dòng chứa QA-AUTOTEST-B-LOAI-… khớp tên vừa nhập",
  },
  HVK_24: {
    expectedResult:
      "3. Tên hiện dạng text đã mã hóa (thấy chữ script, không chạy alert); không HTTP 500",
  },
  HVK_25: {
    caseName:
      "[Loại hiện vật] Tên loại có khoảng trắng đầu–cuối — ghi nhận trim",
    expectedResult:
      "4. Tên đã lưu đọc lại trên lưới/chi tiết; ghi nhận có trim hay giữ space. Không HTTP 500. Rule trim chưa chốt → không Fail vì khác giả định",
  },
  HVK_26: {
    prerequisites: `- Đăng nhập host_admin\n- HVK_23 Pass (có loại ${PRE}-LOAI-…)\n- Rule trùng tên chưa chốt PO`,
    expectedResult:
      "[PENDING Q&A] 3. Ghi nhận hệ chặn hay cho tạo trùng; không Pass/Fail theo giả định tự đặt",
  },
  HVK_27: {
    prerequisites: `- Đăng nhập host_admin\n- Trong case: tạo loại ${PRE}-LOAI-DEL-… chưa phát sinh tồn\n- Có loại ngoài tiền tố QA trên lưới chỉ để quan sát — không xóa`,
    steps: `1. Tạo loại ${PRE}-LOAI-DEL-{timestamp} chưa phát sinh\n2. Bấm Xóa trên đúng dòng đó\n3. Nếu có confirm: chọn Đồng ý\n4. Xác nhận loại DEL hết trên lưới\n5. Xác nhận không xóa loại ngoài tiền tố QA trong case`,
    expectedResult:
      "3. Có confirm thì phải hiện trước khi xóa (không confirm mà xóa ngay → Fail AUDIT)\n4. Loại DEL không còn\n5. Không có loại ngoài QA bị xóa. Loại đang có tồn → hệ chặn xóa (khớp HVK_07)",
  },
  HVK_28: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Merit/CongDuc/HienVat`,
  },
  HVK_29: {
    expectedResult:
      "3. Form đóng hoặc toast lưu theo UI\n4. Lưới có đúng 1 dòng chứa QA-AUTOTEST-B-KHO-…",
  },
  HVK_30: {
    steps: `1. Thêm kho với tên ${PRE}-KHO-XSS<script>alert(1)</script>\n2. Điền trường bắt buộc khác nếu có\n3. Lưu\n4. Xem lại lưới và form`,
    expectedResult:
      "4. Text mã hóa; không alert; không HTTP 500",
  },
  HVK_31: {
    prerequisites:
      `- Tester A đã bàn giao H3 gồm: kho đích, loại, SL nhập, và tồn trước (hoặc tồn sau kỳ vọng)\n- Đăng nhập host_admin\n- B mở Kho; không mở/sửa Chờ nhập (A)`,
    testData: "Bộ số A cung cấp: kho, loại, SL, tồn_trước và/hoặc tồn_sau kỳ vọng",
    steps:
      "1. Mở đúng kho đích A chỉ định\n2. Đọc tồn loại tương ứng\n3. Nếu A gửi tồn_trước: đối chiếu tồn hiện tại ≈ tồn_trước + SL\n4. Nếu A chỉ gửi tồn_sau kỳ vọng: đối chiếu tồn hiện tại = tồn_sau\n5. Thiếu cả tồn_trước và tồn_sau trong bàn giao → dừng Blocked",
    expectedResult:
      "3 hoặc 4. Tồn khớp công thức/bàn giao A. Lệch SL → Fail kèm số đo. Thiếu baseline/tồn_sau trong bàn giao → Blocked (không đoán)",
  },
  HVK_32: {
    prerequisites: `- Đăng nhập host_admin\n- HVK_31 Pass hoặc cùng bàn giao H3\n- A đã xác nhận dòng chờ nhập tương ứng đã gỡ (bằng chứng chat)`,
    expectedResult:
      "2. Tồn giữ nguyên sau F5 (khớp số HVK_31)\n3. Có bằng chứng A xác nhận chờ nhập đã gỡ. B không tự mở/sửa Chờ nhập",
  },
  HVK_33: {
    prerequisites: `- Đăng nhập host_admin\n- Trong case: đảm bảo có kho ${PRE}-KHO-… và loại ${PRE}-LOAI-… (tạo nếu thiếu, hoặc dùng HVK_23/29)\n- UI có Nhập kho`,
    steps: `1. Chọn kho và loại B; ghi tồn trước\n2. Nhập kho SL đã chọn, diễn giải ${PRE}-NHAP-{timestamp}\n3. Lưu\n4. Đọc tồn sau`,
    expectedResult:
      "3. Form đóng hoặc toast lưu theo UI\n4. Tồn sau = tồn trước + SL vừa nhập. Không nhập được → Blocked ghi rõ",
  },
  HVK_34: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Merit/CongDuc/Kho\n- Màn có ô tìm hoặc lọc`,
  },
  HVK_35: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Merit/CongDuc/Kho`,
    steps:
      "1. Đặt viewport 390\n2. Mở lần lượt form Nhập, Xuất, Điều chuyển (mỗi form mở được là đủ)\n3. Kiểm tra nút Lưu/Hủy trên form đang mở",
    expectedResult:
      "2–3. Ít nhất các form có trên UI mở được; nút Lưu/Hủy bấm được; không che hoàn toàn. Form nào không có trên UI → ghi nhận, không Fail",
  },

  CHVH_25: {
    expectedResult:
      "2. Đã gửi thông báo cho A\n3. Có bằng chứng chat/Report. Xóa thật khi chưa báo → Fail quy trình 3A.5",
  },
  CHVH_26: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Merit/CongDuc/XoaDuLieu\n- Trên hệ còn bản ghi ${PRE} (quan sát); dữ liệu ngoài QA chỉ nhìn, không xóa`,
    expectedResult:
      "3. Đã ghi số lượng và có/không lọc theo tiền tố QA/ngày. UI xóa cả loại không lọc được → [PENDING Q&A] hoặc Blocked trừ khi lead xác nhận UAT chỉ còn QA\n4. Không phát sinh xóa trong case này",
  },
  CHVH_27: {
    prerequisites:
      "- CHVH_25 Pass (đã báo A) và A/lead cho phép xóa\n- CHVH_29 nên chạy trước (nhánh Hủy) nếu chưa xóa thật\n- CHVH_26: nếu UI không lọc QA → chỉ chạy khi lead xác nhận UAT an toàn",
    expectedResult:
      "2. Số lượng sẽ xóa > 0 hoặc đúng loại đã chọn\n4–5. UI báo xóa xong / số lượng loại đã chọn về 0; không HTTP 500. Chưa được A/lead cho phép → Blocked, không bấm Đồng ý",
  },
  CHVH_28: {
    ref: "D-01 · /Admin/Merit/CongDuc/CongDuc · /Admin/Merit/CongDuc/Thu",
    prerequisites: `- Đăng nhập host_admin\n- CHVH_27 Pass hoặc đã xóa thành công đúng loại liên quan`,
    steps: `1. Mở Quản lý công đức, tìm ${PRE}\n2. Mở Quản lý thu, tìm ${PRE}\n3. Ghi số dòng còn lại từng màn\n4. Nếu đã tick xóa hiện vật: kiểm tra loại/kho ${PRE} tương ứng`,
    expectedResult:
      "3–4. remain=0 với tiền tố B trên các màn thuộc loại đã xóa. Còn sót → Fail kèm số dòng. Loại chưa tick → không yêu cầu remain=0",
  },
  CHVH_29: {
    ref: "AUDIT-BU-PHU · /Admin/Merit/CongDuc/XoaDuLieu",
    caseName:
      "[Xóa dữ liệu] Confirm Hủy không xóa — chạy trước CHVH_27",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Merit/CongDuc/XoaDuLieu\n- Chạy trước CHVH_27 (khi dữ liệu B còn)\n- Đã tick ≥1 loại`,
    expectedResult:
      "3. Có hộp thoại xác nhận\n4. Sau Hủy, số lượng/xem lại không đổi; dữ liệu mẫu B (nếu còn) chưa bị xóa",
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
const sheets = ["Quan-tri-Hien-Vat-Kho", "Cau-hinh-Va-Van-Hanh"];
const updated = [];
const missing = new Set(Object.keys(patches));

for (const name of sheets) {
  const ws = wb.getWorksheet(name);
  ws.eachRow((row) => {
    const id = String(row.getCell(1).value || "");
    const p = patches[id];
    if (!p) return;
    for (const [k, v] of Object.entries(p)) {
      const col = colMap[k];
      if (!col) throw new Error(k);
      row.getCell(col).value = v;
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

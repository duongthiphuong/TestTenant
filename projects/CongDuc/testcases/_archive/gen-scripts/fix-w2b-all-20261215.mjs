/**
 * H-01 W2-B: sửa TẤT CẢ (user «tất cả»).
 *
 * #1  Ref yếu / nhầm kỹ thuật (CROSS-F, EG, BVA, ST, EP, ThuChi…)
 * #2  Expected thiếu bước / mơ hồ (TCQ_35,43,51…)
 * #3  TCQ_30: chi chưa duyệt vs tổng — làm rõ oracle
 * #4  TCQ_47: trùng duyệt với TCQ_46 — tách baseline trước duyệt
 * #5  TCQ_57: rủi ro đóng kỳ thật — ưu tiên kỳ QA / Blocked
 * #6  TCQ_36: bước «từng nhóm» mơ hồ
 * #7  Thiếu «Đăng nhập host_admin» ở nhiều PRE
 * #8  TCQ_44 Ref EG trong khi technique BVA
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
  TCQ_29: {
    ref: "D-08 · /Admin/Merit/CongDuc/ThuChi",
    expectedResult:
      "1. Đã có baseline số liệu\n3. Các khối tải lại theo tháng mới; không HTTP 4xx/5xx; không lộ stack trace",
  },
  TCQ_30: {
    ref: "D-08 · /Admin/Merit/CongDuc/ThuChi",
    steps: `1. Lập phiếu thu mới ${PRE}-TQ-THU-…, ghi số tiền\n2. Lập phiếu chi mới ${PRE}-TQ-CHI-… (chưa duyệt), ghi số tiền và trạng thái UI\n3. Mở Tổng quan thu chi, chọn tháng chứa hai phiếu\n4. Đối chiếu chỉ số UI với danh sách Thu/Chi cùng tháng\n5. Ghi nhận phiếu chi chưa duyệt có/không được cộng vào tổng chi`,
    expectedResult:
      "4. Tổng quan phản ánh phiếu thu vừa tạo (hướng tăng thu / đúng số đo được trên chỉ số UI cùng nhãn)\n5. [ASSUMPTION] Nếu UI chỉ tính phiếu chi đã duyệt thì tổng chi có thể chưa đổi — ghi nhận, không Fail. Lệch phiếu thu đã lưu → Fail",
  },
  TCQ_31: {
    ref: "/Admin/Merit/CongDuc/ThuChi",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Merit/CongDuc/ThuChi`,
  },
  TCQ_32: {
    ref: "/Admin/Merit/CongDuc/ThuChi",
    prerequisites: `- Đăng nhập host_admin\n- Đang ở ${UAT}/Admin/Merit/CongDuc/ThuChi`,
  },
  TCQ_33: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Merit/CongDuc/ThuChi`,
  },
  TCQ_34: {
    expectedResult:
      "3. Form đóng hoặc có toast/thông báo lưu theo UI\n4. Lưới có đúng 1 dòng chứa QA-AUTOTEST-B-THU-TM-…, đúng số tiền và quỹ tiền mặt (nhãn UI)",
  },
  TCQ_35: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Merit/CongDuc/Thu`,
    expectedResult:
      "3. Form đóng hoặc toast lưu theo UI\n4. Có dòng QA-AUTOTEST-B-THU-CK-…; quỹ là tiền gửi (nhãn UI). Liệt kê hình thức trên form: ngoài mặt+CK → Fail kèm nhãn (bổ sung TCQ_40)",
  },
  TCQ_36: {
    ref: "D-08 · /Admin/Merit/CongDuc/Thu",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Merit/CongDuc/Thu`,
    steps:
      "1. Mở lập phiếu thu\n2. Để trống tất cả trường có dấu * (không điền số tiền/quỹ/diễn giải bắt buộc)\n3. Bấm Lưu",
    expectedResult:
      "3. Không tạo phiếu mới; có highlight hoặc thông báo tiếng Việt trên form",
  },
  TCQ_37: {
    ref: "D-08 · số tiền · /Admin/Merit/CongDuc/Thu",
    prerequisites: `- Đăng nhập host_admin\n- Mở form lập phiếu thu`,
    expectedResult:
      "3. Với mỗi giá trị 0 / -1 / abc: không lưu được phiếu; có báo lỗi tiếng Việt hoặc ô chặn nhập",
  },
  TCQ_38: {
    ref: "Mục 19 checklist · /Admin/Merit/CongDuc/Thu",
    prerequisites: `- Đăng nhập host_admin\n- Form lập phiếu thu cho nhập diễn giải`,
    steps: `1. Lập phiếu thu hợp lệ, diễn giải = ${PRE}-THU-XSS<script>alert(1)</script>\n2. Lưu\n3. Xem lại trên lưới và chi tiết`,
    expectedResult:
      "3. Diễn giải hiện dạng text đã mã hóa (thấy chữ script, không chạy alert); không HTTP 500",
  },
  TCQ_39: {
    expectedResult:
      "2–3. Có ≥1 dòng khớp số tiền và hình thức A bàn giao; đọc được mã/tên nếu UI có. Không thấy → Fail. Cách sinh phiếu (tự động từ CTV hay thủ công) → ghi nhận, không bịa",
  },
  TCQ_40: {
    ref: "D-08 · /Admin/Merit/CongDuc/Thu",
    prerequisites: `- Đăng nhập host_admin\n- Mở form lập phiếu thu`,
  },
  TCQ_41: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Merit/CongDuc/Thu`,
  },
  TCQ_42: {
    ref: "AUDIT-BU-PHU · /Admin/Merit/CongDuc/Thu",
    prerequisites: `- Đăng nhập host_admin\n- UI cho Xóa phiếu chưa khóa\n- Trong case: tạo phiếu ${PRE}-THU-DEL-{timestamp} rồi thử xóa`,
  },
  TCQ_43: {
    expectedResult:
      "3. Form đóng hoặc toast lưu theo UI\n4. Lưới có dòng QA-AUTOTEST-B-CHI-… đúng số tiền; không HTTP 500",
  },
  TCQ_44: {
    ref: "D-08 · số tiền · /Admin/Merit/CongDuc/Chi",
    prerequisites: `- Đăng nhập host_admin\n- Mở form lập phiếu chi`,
    steps:
      "1. Nhập 0 vào số tiền, điền trường bắt buộc khác, bấm Lưu — ghi nhận\n2. Lặp với -1000\n3. Lặp với xyz",
    expectedResult:
      "1–3. Mỗi lần đều không lưu phiếu; có báo lỗi tiếng Việt hoặc chặn nhập",
  },
  TCQ_45: {
    ref: "Mục 19 checklist · /Admin/Merit/CongDuc/Chi",
    prerequisites: `- Đăng nhập host_admin\n- Form lập phiếu chi cho nhập nội dung`,
  },
  TCQ_46: {
    ref: "QT_05 · /Admin/Merit/CongDuc/Chi",
    expectedResult:
      "2. Phiếu mở ở chế độ xem (trường disable hoặc không có nút Sửa)\n3. Không lưu được thay đổi nội dung/số tiền. Không duyệt được vì thiếu quyền → Blocked ghi rõ",
  },
  TCQ_47: {
    ref: "D-08 · /Admin/Merit/CongDuc/Chi · CROSS-F",
    prerequisites: `- Đăng nhập host_admin\n- Trong case: lập phiếu chi ${PRE}-CHI-SODU-{timestamp} chưa duyệt\n- Chỉ ĐỌC số dư quỹ / Tổng quan (không sửa Quỹ — A giữ)`,
    testData: `Phiếu ${PRE}-CHI-SODU-{timestamp}; ghi số dư quỹ (nhãn UI) trước và sau duyệt`,
    steps:
      "1. Lập phiếu chi B-SODU, chưa duyệt\n2. Đọc và ghi số dư quỹ gắn phiếu (hoặc chỉ số Tổng quan liên quan)\n3. Duyệt phiếu\n4. Đọc lại số dư / Tổng quan cùng kỳ\n5. Đối chiếu hướng giảm đúng số tiền phiếu",
    expectedResult:
      "5. Số dư quỹ (hoặc chỉ số đã chi trên ThuChi) giảm đúng số tiền phiếu vừa duyệt. Lệch → Fail kèm số đo trước/sau. Không đọc được số dư trên UI → Blocked",
  },
  TCQ_48: {
    prerequisites: `- Đăng nhập host_admin\n- Đã đọc legal_refs/TT-04-2023-TT-BTC.md\n- Mở form lập chi`,
  },
  TCQ_49: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Merit/CongDuc/Chi`,
  },
  TCQ_50: {
    ref: "/Admin/Merit/CongDuc/TaiKhoan",
  },
  TCQ_51: {
    expectedResult:
      "3. Form đóng hoặc toast lưu theo UI\n4. Lưới có dòng chứa QA-AUTOTEST-B-TK-… Không có nút Thêm → Blocked theo TCQ_50",
  },
  TCQ_52: {
    ref: "/Admin/Merit/CongDuc/TaiKhoan",
    prerequisites: `- Đăng nhập host_admin\n- UI có form Thêm tài khoản nhận`,
  },
  TCQ_53: {
    ref: "Mục 19 checklist · /Admin/Merit/CongDuc/TaiKhoan",
    prerequisites: `- Đăng nhập host_admin\n- UI cho nhập tên hoặc ghi chú (Thêm/Sửa)\n- Không dùng bản ghi ngoài tiền tố B`,
    steps: `1. Thêm (hoặc Sửa bản ghi B) với tên/ghi chú ${PRE}-TK-XSS<script>alert(1)</script>\n2. Lưu\n3. Xem lại lưới và form`,
    expectedResult:
      "3. Text mã hóa; không alert; không HTTP 500. UI chỉ đọc → Blocked",
  },
  TCQ_54: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Merit/CongDuc/TaiKhoan\n- A giữ QrConfig (3A.5)`,
    expectedResult:
      "3. Đã liệt kê nút Đồng bộ/Lưu QR nếu có; B không bấm Lưu cấu hình dùng chung. Bắt buộc Lưu mới xem được → Blocked và báo A",
  },
  TCQ_55: {
    ref: "/Admin/Merit/CongDuc/TaiKhoan",
    prerequisites: `- Đăng nhập host_admin\n- Màn Tài khoản nhận có ô tìm hoặc lọc`,
  },
  TCQ_56: {
    expectedResult:
      "2. Có bằng chứng đã báo A (ảnh chat hoặc dòng Report)\n3. Chưa chuyển sang Đóng kỳ trong case này. Đóng kỳ khi chưa báo A → Fail quy trình 3A.5",
  },
  TCQ_57: {
    ref: "3A.5 · /Admin/Merit/CongDuc/KyTaiChinh",
    prerequisites: `- TCQ_56 đã báo A\n- Ưu tiên đóng kỳ tạo bởi TCQ_60 (tiền tố ${PRE}). Nếu chỉ có kỳ nghiệp vụ thật trên UAT → hỏi lead; không được tự đóng kỳ đang dùng dữ liệu ngoài QA`,
    testData: `Kỳ ${PRE}-KY-… (ưu tiên) hoặc kỳ lead chỉ định`,
    expectedResult:
      "4. Trạng thái kỳ = đã đóng (nhãn UI); không HTTP 500. Confirm Hủy → kỳ vẫn mở. Chỉ có kỳ thật / lead cấm đóng → Blocked",
  },
  TCQ_58: {
    ref: "/Admin/Merit/CongDuc/KyTaiChinh",
    prerequisites: `- Đăng nhập host_admin\n- TCQ_57 Pass trên đúng kỳ QA/lead cho phép`,
  },
  TCQ_59: {
    ref: "PENDING Q&A · /Admin/Merit/CongDuc/KyTaiChinh",
    prerequisites: `- Đăng nhập host_admin\n- Trong case: tạo phiếu thu hoặc chi ${PRE} chưa khóa/chưa duyệt thuộc kỳ đang mở\n- Rule chặn đóng chưa chốt PO\n- Báo A trước nếu sẽ thử Đóng (3A.5)`,
  },
  TCQ_60: {
    ref: "R-38 · /Admin/Merit/CongDuc/KyTaiChinh",
    prerequisites: `- Đăng nhập host_admin\n- UI có Thêm/tạo kỳ`,
    expectedResult:
      "3. Form đóng hoặc toast lưu theo UI\n4. Danh sách có kỳ chứa QA-AUTOTEST-B-KY-… Không có Thêm → Blocked «UI không tạo kỳ»",
  },
  TCQ_61: {
    ref: "/Admin/Merit/CongDuc/BaoCao · CROSS-F",
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Merit/CongDuc/BaoCao\n- Trong case hoặc batch: đã có phiếu thu/chi ${PRE} thuộc kỳ đang chọn (tạo ở TCQ_34/43 nếu thiếu)`,
    steps:
      "1. Nếu chưa có phiếu B trong kỳ: lập nhanh thu hoặc chi tiền tố B rồi quay lại Báo cáo\n2. Chọn kỳ, ghi số dư và các chỉ số/biểu đồ đang hiện\n3. Mở Tổng quan thu chi cùng kỳ/tháng tương ứng\n4. Đối chiếu chỉ số cùng nhãn UI",
    expectedResult:
      "4. Chỉ số cùng nhãn khớp hoặc giải thích được bằng phiếu trong kỳ. Lệch cùng chỉ số → Fail kèm số đo",
  },
  TCQ_62: {
    ref: "/Admin/Merit/CongDuc/BaoCao",
    prerequisites: `- Đăng nhập host_admin\n- Mở Báo cáo tài chính; UI có ≥2 kỳ`,
  },
  TCQ_63: {
    ref: "/Admin/Merit/CongDuc/BaoCao",
    prerequisites: `- Đăng nhập host_admin\n- Mở Báo cáo; đã chọn một kỳ`,
    expectedResult:
      "2. Trình duyệt tải file PDF (hoặc mở tab PDF)\n3. Nội dung PDF có nhãn/ngày kỳ khớp kỳ đã chọn. Không có nút xuất → Blocked",
  },
  TCQ_64: {
    ref: "/Admin/Merit/CongDuc/BaoCao",
    prerequisites: `- Đăng nhập host_admin\n- Có kỳ trống trên UI (ưu tiên kỳ ${PRE} từ TCQ_60 chưa có phiếu)`,
  },
  TCQ_65: {
    ref: "PENDING Q&A · TT 04 · /Admin/Merit/CongDuc/BaoCao",
    prerequisites: `- Đăng nhập host_admin\n- Mở Báo cáo\n- Đã đọc legal_refs/TT-04-2023-TT-BTC.md`,
  },
  TCQ_66: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/Merit/CongDuc/BaoCao`,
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
const ws = wb.getWorksheet("Quan-tri-Thu-Chi-Quy");
const updated = [];
const missing = new Set(Object.keys(patches));

ws.eachRow((row) => {
  const id = String(row.getCell(1).value || "");
  const p = patches[id];
  if (!p) return;
  for (const [k, v] of Object.entries(p)) {
    const col = colMap[k];
    if (!col) throw new Error(`Unknown ${k}`);
    row.getCell(col).value = v;
  }
  row.commit();
  updated.push(id);
  missing.delete(id);
});

if (missing.size) {
  console.error("MISSING", [...missing].join(", "));
  process.exit(1);
}

await wb.xlsx.writeFile(XLSX);
console.log(JSON.stringify({ updated: updated.length, ids: updated }, null, 2));

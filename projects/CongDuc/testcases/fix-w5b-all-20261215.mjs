/**
 * H-01 W5-B: sửa TẤT CẢ (user «tất cả»).
 *
 * #1  CTT_31 trước CTT_33 trong thứ tự — siết «chạy sau» / tạo trong case
 * #2  CTT_30/46 expected mâu thuẫn Blocked vs ghi nhận
 * #3  XSS steps thiếu chuỗi đầy đủ (32,39,45,49)
 * #4  R-38: CTT_32/33/59 dùng bản ghi mơ hồ — tạo/chọn B rõ
 * #5  CTT_42 confirm «nếu có» vs Fail bắt buộc confirm
 * #6  PRE thiếu URL/login (26,28,30,36,46,54…)
 * #7  Expected thiếu bước (44,48)
 * #8  CTT_54 tiền tố QA không ghi -B; CTT_56 empty vs Blocked seed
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
  CTT_26: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/NhuanBut/ThongKe\n- UI có lọc kỳ hoặc khoảng ngày`,
  },
  CTT_27: {
    prerequisites: `- Đăng nhập host_admin\n- Chạy sau CTT_33 hoặc H4/CTT_35: đã có ≥1 dòng nhuận bút bài viết tiền tố ${PRE}`,
    steps: `1. Mở ${UAT}/Admin/NhuanBut/BaiViet, lọc kỳ đang dùng, ghi tổng/số dòng chứa ${PRE} trên UI\n2. Mở ${UAT}/Admin/NhuanBut/ThongKe cùng kỳ\n3. Đối chiếu chỉ số cùng nhãn UI với số đo bước 1`,
  },
  CTT_28: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/NhuanBut/ThongKe`,
  },
  CTT_30: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/NhuanBut/ThongKe`,
    steps:
      "1. Tìm nút Xuất / Tải / PDF / Excel trên UI\n2. Nếu có: bấm và ghi nhận file tải được\n3. Nếu không có nút: ghi nhận quan sát (không Blocked)",
    expectedResult:
      "[PENDING Q&A] 2. Có nút thì file tải thành công\n3. Không có nút → chỉ ghi nhận; không Fail theo giả định bắt buộc xuất",
  },
  CTT_31: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/NhuanBut/BaiViet\n- Chạy sau CTT_33 hoặc CTT_35 (đã có dòng ${PRE}); nếu chưa có thì tạo/chấm 1 dòng B trong case trước khi lọc`,
    steps: `1. Nếu chưa có dòng B: chấm nhanh 1 dòng gắn ${PRE} (hoặc dùng H4)\n2. Nhập ${PRE} vào ô tìm/lọc\n3. Áp dụng\n4. Duyệt từng dòng kết quả`,
    expectedResult:
      "4. Mọi dòng kết quả chứa QA-AUTOTEST-B (hoặc bài gắn B); có mặt dòng vừa tạo/H4. Không có dòng → Fail",
  },
  CTT_32: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/NhuanBut/BaiViet\n- UI có ô ghi chú khi chấm; trong case dùng dòng ${PRE} (tạo/chấm mới, không lấy dòng sẵn ngoài batch)`,
    steps: `1. Mở form chấm trên dòng ${PRE} (tạo mới nếu thiếu)\n2. Nhập ghi chú = ${PRE}-NB-XSS<script>alert(1)</script>\n3. Lưu\n4. Xem lại ghi chú`,
    expectedResult:
      "4. Text mã hóa; không alert; không HTTP 500. Không có ô ghi chú → Blocked",
  },
  CTT_33: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/NhuanBut/BaiViet\n- Trong case: đảm bảo có CTV ${PRE} và đơn giá ${PRE} (CTT_38/44) hoặc bài H4 từ A; không dùng dòng sẵn ngoài batch`,
    testData: `Dòng/bài gắn ${PRE}; số tiền hoặc đơn giá chọn trên UI (ghi đúng số UI hiện)`,
    steps: `1. Chọn hoặc tạo dòng chấm gắn ${PRE}; ghi số tiền/tổng trước (nếu UI có)\n2. Chấm/cập nhật với CTV/đơn giá/số tiền B\n3. Lưu\n4. Đọc lại số tiền dòng và tổng footer (nếu có)`,
    expectedResult:
      "3. Có xác nhận lưu theo UI\n4. Số tiền dòng khớp giá trị vừa nhập/chọn; tổng footer (nếu có) đổi đúng hướng so với bước 1. Không chấm được → Blocked",
  },
  CTT_34: {
    prerequisites: `- Đăng nhập host_admin\n- Mở form chấm nhuận bút có ô số tiền (trên dòng ${PRE} hoặc form mới)`,
  },
  CTT_35: {
    prerequisites: `- Tester A đã bàn giao H4: tên/mã bài đã duyệt, CTV, (tuỳ chọn) số tiền kỳ vọng\n- Đăng nhập host_admin\n- Mở ${UAT}/Admin/NhuanBut/BaiViet\n- Không sửa Quy trình biên tập / Tin tức (A)`,
    expectedResult:
      "2–3. Có ≥1 dòng khớp bài A bàn giao; CTV khớp nếu A gửi. Số tiền: chỉ đối chiếu khi A/UI cho số — không bịa công thức. Thiếu bàn giao A → Blocked. Tự tạo vs tự động → ghi nhận",
  },
  CTT_36: {
    prerequisites: `- Đăng nhập host_admin\n- CTT_35 Pass\n- Mở ${UAT}/Admin/NhuanBut/BaiViet`,
    steps:
      "1. Tìm đúng dòng H4 đã thấy ở CTT_35; ghi số tiền\n2. F5\n3. Tìm lại cùng bài/CTV",
    expectedResult:
      "3. Dòng vẫn có; số tiền khớp số ghi ở bước 1",
  },
  CTT_38: {
    expectedResult:
      "3. Có toast/xác nhận lưu theo UI\n4. Lưới có đúng 1 dòng chứa QA-AUTOTEST-B-CTV-…",
  },
  CTT_39: {
    steps: `1. Thêm (hoặc Sửa CTV B) với tên = ${PRE}-CTV-XSS<script>alert(1)</script>\n2. Điền trường bắt buộc khác nếu cần\n3. Lưu\n4. Xem lại lưới/form`,
    expectedResult:
      "4. Text mã hóa; không alert; không HTTP 500",
  },
  CTT_41: {
    prerequisites: `- Đăng nhập host_admin\n- CTT_38 Pass: đã có CTV B và ghi lại đúng email đã lưu\n- Rule trùng email chưa chốt PO`,
    testData: "Đúng email đã tạo ở CTT_38; tên CTV mới khác, vẫn tiền tố QA-AUTOTEST-B",
    steps:
      "1. Ghi lại email E từ CTV CTT_38\n2. Thêm CTV mới: cùng email E, tên khác tiền tố B\n3. Lưu\n4. Ghi nhận hệ chặn hay cho tạo trùng",
    expectedResult:
      "[PENDING Q&A] 4. Ghi nhận hành vi; không Pass/Fail theo giả định",
  },
  CTT_42: {
    steps: `1. Tạo CTV ${PRE}-CTV-DEL-{timestamp}\n2. Bấm Xóa trên đúng dòng DEL\n3. Quan sát hộp thoại xác nhận — chọn Đồng ý\n4. Xác nhận DEL hết trên lưới\n5. Xác nhận không xóa CTV ngoài tiền tố QA`,
    expectedResult:
      "3. Phải có confirm trước khi xóa; không có confirm mà xóa ngay → Fail AUDIT\n4. DEL không còn\n5. Không xóa bản ghi ngoài QA trong case",
  },
  CTT_44: {
    steps: `1. Bấm Thêm đơn giá\n2. Nhập tên/mã ${PRE}-DG-{timestamp} và mức giá > 0 theo UI\n3. Lưu\n4. Tìm lại trên lưới`,
    expectedResult:
      "3. Có xác nhận lưu theo UI\n4. Có dòng QA-AUTOTEST-B-DG-… đúng mức giá đã nhập",
  },
  CTT_45: {
    steps: `1. Thêm đơn giá với tên = ${PRE}-DG-XSS<script>alert(1)</script>, mức giá hợp lệ\n2. Lưu\n3. Xem lại`,
    expectedResult:
      "3. Text mã hóa; không alert; không HTTP 500",
  },
  CTT_46: {
    ref: "/Admin/NhuanBut/DonGia · /Admin/NhuanBut/BaiViet",
    prerequisites: `- Đăng nhập host_admin\n- CTT_44 Pass\n- Mở form chấm nhuận bút bài viết có droplist/chọn đơn giá`,
    steps: `1. Mở ${UAT}/Admin/NhuanBut/BaiViet và form chấm\n2. Mở danh sách đơn giá trên form\n3. Tìm và chọn ${PRE}-DG-… vừa tạo ở CTT_44`,
    expectedResult:
      "3. Đơn giá B có trong list và chọn được. CTT_44 Pass mà không thấy B trong list → Fail. Form không có chọn đơn giá → Blocked «UI không map đơn giá»",
  },
  CTT_48: {
    steps: `1. Bấm Thêm\n2. Nhập tên ${PRE}-VT-{timestamp}, Lưu\n3. Tìm lại trên lưới`,
    expectedResult:
      "2. Có xác nhận lưu theo UI\n3. Có dòng QA-AUTOTEST-B-VT-…",
  },
  CTT_49: {
    steps: `1. Thêm vai trò với tên = ${PRE}-VT-XSS<script>alert(1)</script>\n2. Lưu\n3. Xem lại`,
    expectedResult:
      "3. Text mã hóa; không alert; không HTTP 500",
  },
  CTT_50: {
    steps: `1. Tạo vai trò ${PRE}-VT-DEL-{timestamp}\n2. Bấm Xóa\n3. Confirm Đồng ý (bắt buộc có confirm)\n4. Xác nhận hết trên lưới\n5. Không xóa vai trò ngoài QA`,
    expectedResult:
      "3. Có confirm; không confirm → Fail AUDIT\n4. DEL không còn\n5. Không đụng bản ghi ngoài QA",
  },
  CTT_52: {
    expectedResult:
      "3. Empty an toàn; không HTTP 500. Không có ô tìm/lọc → Blocked «UI không có tìm»",
  },
  CTT_53: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/DongBo/NoiDung\n- Có ô tìm/lọc`,
    steps:
      "1. Dán <script>alert(1)</script> vào ô tìm\n2. Lọc\n3. Quan sát UI",
  },
  CTT_54: {
    prerequisites: `- Đăng nhập host_admin\n- Mở ${UAT}/Admin/DongBo/NoiDung\n- Có nút đồng bộ (tham chiếu CTT_20)`,
    testData: `Ưu tiên bản ghi/tiêu đề chứa ${PRE} hoặc QA-AUTOTEST; không đồng bộ hàng loạt dữ liệu thật nếu không lọc/chọn từng dòng được`,
    steps: `1. Quan sát UI có/không tick từng dòng hoặc lọc theo từ khóa\n2. Nếu chọn được: chỉ tick/lọc dòng chứa ${PRE} (hoặc QA-AUTOTEST)\n3. Chạy đồng bộ và mở chi tiết kết quả nếu có\n4. Nếu không lọc/chọn từng dòng được → dừng, không bấm đồng bộ toàn bộ`,
    expectedResult:
      "3. Đồng bộ chỉ trên phạm vi đã chọn/lọc QA; có kết quả theo UI\n4. Không lọc được → Blocked, không đồng bộ toàn bộ dữ liệu thật",
  },
  CTT_56: {
    caseName:
      "[Nội dung ĐV cấp dưới] Mở màn — HTTP 200; thiếu seed đơn vị con thì Blocked",
    steps:
      "1. Mở màn Nội dung đơn vị cấp dưới\n2. Quan sát có danh sách đơn vị/bài hay không\n3. Phân loại: (a) có đơn vị con / bài để test → ghi nhận Pass smoke; (b) UI báo không có đơn vị cấp dưới / không cấu hình → Blocked thiếu seed",
    expectedResult:
      "1. HTTP 200 (hoặc redirect đúng màn)\n3a. Có dữ liệu → các case CTT_57–59 chạy tiếp\n3b. Không có đơn vị con trên UAT → Blocked «thiếu seed đơn vị cấp dưới» (không Fail)",
  },
  CTT_57: {
    prerequisites: `- Đăng nhập host_admin\n- CTT_56 Pass (có UI lọc; không Blocked thiếu seed)\n- Mở ${UAT}/Admin/DonVi/NoiDung`,
  },
  CTT_58: {
    prerequisites: `- Đăng nhập host_admin\n- CTT_56 Pass\n- Mở ${UAT}/Admin/DonVi/NoiDung có ô tìm`,
    steps:
      "1. Dán <script>alert(1)</script> vào ô tìm\n2. Lọc\n3. Quan sát",
  },
  CTT_59: {
    prerequisites: `- Đăng nhập host_admin\n- CTT_56 Pass có dữ liệu\n- UI có Duyệt hoặc Lấy bài\n- Ưu tiên bài/tiêu đề QA nếu có; không duyệt hàng loạt bài ngoài QA`,
    testData: "Một bài trên lưới (ưu tiên gắn QA-AUTOTEST nếu có); ghi mã/tên trước khi thao tác",
    steps:
      "1. Chọn một bài (ưu tiên QA)\n2. Bấm Duyệt hoặc Lấy bài theo đúng nút UI\n3. Đọc trạng thái sau thao tác\n4. Ghi nhận",
    expectedResult:
      "[PENDING Q&A] 3–4. Ghi nhận trạng thái sau thao tác; không bịa ma trận duyệt. Thiếu nút → Blocked",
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
const ws = wb.getWorksheet("CTT-BienTap-NhuanBut");
const updated = [];
const missing = new Set(Object.keys(patches));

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

if (missing.size) {
  console.error("MISSING", [...missing].join(", "));
  process.exit(1);
}

await wb.xlsx.writeFile(XLSX);
console.log(JSON.stringify({ updated: updated.length, ids: updated }, null, 2));

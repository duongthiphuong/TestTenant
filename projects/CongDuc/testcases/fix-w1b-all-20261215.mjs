/**
 * H-01: sửa TẤT CẢ lỗi review W1-B (user: «tất cả»).
 *
 * #1  QT_43 steps còn literal ${PRE}
 * #2  Coverage ngoài 12 nhóm (+ AUDIT-BU-PHU được phép)
 * #3  Kỹ thuật CROSS → CROSS-F / CROSS-C
 * #4  Expected mơ hồ («thành công», «thấy bản ghi»)
 * #5  QT_52 tên/expected mâu thuẫn
 * #6  R-38: tiên quyết «đã có bản ghi» → tạo trong case hoặc chuỗi ID rõ
 * #7  CHVH_23 Ref yếu («EP»)
 * #8  QT_43/67/TCU_12: chuỗi phụ thuộc ghi rõ tạo mới trong bước
 */
import ExcelJS from "exceljs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.dirname(fileURLToPath(import.meta.url));
const XLSX = path.join(root, "testcase_CongDuc.xlsx");

/** col: 1=ID … 12=actual — patch by field name */
const patches = {
  QT_41: {
    coverage: "Business rule",
    expectedResult:
      "1. Đã ghi được số liệu baseline của 4 khối\n2. Bộ lọc đổi được trên UI\n3. 4 khối tải lại theo khoảng mới; không HTTP 4xx/5xx; không lộ stack trace",
  },
  QT_42: {
    coverage: "Positive",
    prerequisites:
      "- Đăng nhập host_admin\n- Đang mở /Admin/Merit/CongDuc/Dashboard\n- Đã chọn một bộ lọc thời gian trên Dashboard",
    expectedResult:
      "2. Mỗi nút điều hướng nhanh đổi sang path Admin hợp lệ (không 404/500)\n3. Nếu URL/query mang filter thì filter khớp lựa chọn trước; nếu không mang → ghi nhận quan sát, không Fail",
  },
  QT_43: {
    technique: "CROSS-F",
    prerequisites:
      "- Đăng nhập host_admin\n- Trong case: tạo mới một khoản tiền mặt tiền tố QA-AUTOTEST-B trên Quản lý công đức (không dùng bản ghi có sẵn)\n- Ghi nhận khoảng kỳ/ngày đang dùng",
    testData:
      "Tạo mới QA-AUTOTEST-B-DASH-{timestamp}, số tiền hợp lệ trên UI, hình thức Tiền mặt; cùng khoảng ngày trên Dashboard và Quản lý công đức",
    steps:
      "1. Trên Quản lý công đức: Ghi nhận khoản tiền mặt mới tiền tố QA-AUTOTEST-B-DASH-…, lưu và ghi số tiền\n2. Mở Dashboard, chọn cùng khoảng ngày chứa khoản vừa tạo\n3. Đọc chỉ số tổng liên quan công đức trên Dashboard\n4. Quay lại Quản lý công đức, lọc cùng kỳ, tìm đúng khoản vừa tạo và đối chiếu với chỉ số Dashboard",
    expectedResult:
      "3–4. Khoản vừa tạo có trên lưới; chỉ số Dashboard cùng kỳ phản ánh đúng số liệu UI đang hiển thị cho kỳ đó. Lệch → Fail kèm số đo được (không bịa công thức tổng)",
  },
  QT_44: {
    expectedResult:
      "3. Không HTTP 500; empty state hoặc số 0 rõ trên các khối; không hiện số liệu của kỳ khác",
  },
  QT_45: {
    expectedResult:
      "3. Hệ báo lưu xong (toast/đóng form theo UI)\n4. Lưới có đúng 1 dòng họ tên QA-AUTOTEST-B-TM-…, đúng số tiền và hình thức Tiền mặt vừa nhập",
  },
  QT_46: {
    coverage: "Boundary",
    expectedResult:
      "4. Giá trị Họ tên đã lưu được đọc lại trên chi tiết/lưới; đối chiếu có trim hay giữ space. Không HTTP 500. Rule trim chưa chốt → [PENDING Q&A] chỉ ghi nhận, không Fail vì khác giả định",
  },
  QT_47: {
    ref: "ASSUMPTION — error guessing · SĐT",
    expectedResult:
      "3. Không tạo bản ghi với SĐT thăm dò sai định dạng, HOẶC có thông báo tiếng Việt trên form; không crash. UI không validate → [PENDING Q&A] hỏi PO (không bịa regex)",
  },
  QT_48: {
    coverage: "Boundary",
    expectedResult:
      "[PENDING Q&A Q2] 2–3. Chỉ ghi nhận: maxlength / cắt / báo lỗi / nhận chuỗi. Không Pass/Fail theo maxlength tự đặt",
  },
  QT_49: {
    coverage: "Boundary",
    expectedResult:
      "[PENDING Q&A Q3] 2–3. Ghi nhận giá trị sau khi rời ô và sau Lưu (nếu Lưu được). Không Pass/Fail theo giả định thập phân tự đặt",
  },
  QT_50: {
    technique: "CROSS-A",
    coverage: "Cross-module",
    expectedResult:
      "2–4. Có đúng bản ghi khớp mã GD/tên/số tiền A bàn giao; số tiền khớp. Nhãn trạng thái ghi đúng như UI — map tên chuẩn [PENDING Q&A Q-13]",
  },
  QT_51: {
    coverage: "Business rule",
    prerequisites:
      "- Đăng nhập host_admin\n- Màn Quản lý công đức mở được\n- Đã có giao dịch H1 từ A (bàn giao) hoặc vừa tạo khoản trong batch B có trạng thái khác «nháp» trên UI",
    expectedResult:
      "2–3. Mọi dòng sau lọc mang đúng nhãn trạng thái đã chọn trên UI. Không có bộ lọc trạng thái → Blocked «UI thiếu filter trạng thái». Danh mục chuẩn [PENDING Q&A Q-13]",
  },
  QT_52: {
    caseName:
      "[Quản lý công đức] Tìm theo tiền tố QA-AUTOTEST-B trả về đúng khoản B vừa tạo",
    coverage: "Business rule",
    prerequisites:
      "- Đăng nhập host_admin\n- Trong case (hoặc ngay trước): đã tạo QT_45 / khoản QA-AUTOTEST-B trên lưới",
    steps:
      "1. Nhập từ khóa QA-AUTOTEST-B vào ô tìm\n2. Áp dụng tìm kiếm\n3. Duyệt từng dòng kết quả",
    expectedResult:
      "3. Mọi dòng kết quả có chứa chuỗi QA-AUTOTEST-B; có mặt khoản B vừa tạo. Case không yêu cầu hệ ẩn khoản A",
  },
  QT_53: {
    expectedResult:
      "3. Form không tràn ngang che nút Lưu/Hủy; hai nút bấm được ở viewport 390×844",
  },
  QT_54: {
    coverage: "Happy path",
    expectedResult:
      "1. HTTP 200 (hoặc redirect về đúng HomCongDuc)\n2. Đã ghi được danh sách control có/không (Thêm, Sửa, Xóa, tìm, lọc)\n3. Có ảnh/bằng chứng. Không có Thêm/Sửa → các case QT_55–59 Blocked «UI chỉ đọc»",
  },
  QT_55: {
    expectedResult:
      "3. Form đóng / báo lưu theo UI\n4. Danh sách có đúng tên hòm QA-AUTOTEST-B-HOM-… vừa nhập. Không có nút Thêm → Blocked theo QT_54",
  },
  QT_56: {
    expectedResult:
      "3. Không tạo bản ghi mới; ô bắt buộc highlight hoặc có thông báo tiếng Việt. Không có form Thêm → Blocked",
  },
  QT_57: {
    coverage: "Error handling",
    prerequisites:
      "- Đăng nhập host_admin\n- UI cho nhập tên hòm (Thêm hoặc Sửa)\n- Trong case: tạo/sửa một hòm tiền tố QA-AUTOTEST-B (không dùng bản ghi sẵn ngoài tiền tố B của batch)",
    steps:
      "1. Mở Thêm (hoặc Sửa hòm B vừa tạo)\n2. Nhập tên QA-AUTOTEST-B-XSS<script>alert(1)</script> và các trường bắt buộc khác\n3. Lưu\n4. Xem lại trên lưới và form",
    expectedResult:
      "4. Tên hiện dạng text đã mã hóa (thấy chữ script, không chạy alert); không HTTP 500",
  },
  QT_58: {
    coverage: "State transition",
    prerequisites:
      "- QT_55 Pass (có hòm QA-AUTOTEST-B)\n- UI có Sửa",
    expectedResult:
      "3. Báo lưu theo UI\n4. Sau F5, tên trên lưới/form là QA-AUTOTEST-B-HOM-EDIT-… vừa lưu. Không có Sửa → Blocked",
  },
  QT_59: {
    prerequisites:
      "- UI có Xóa\n- Trong case: dùng một hòm tiền tố QA-AUTOTEST-B dành riêng (tạo mới trước bước xóa, không xóa dữ liệu ngoài tiền tố B)",
    testData:
      "Tạo mới QA-AUTOTEST-B-HOM-DEL-{timestamp} ngay trong case, rồi thử Xóa",
    steps:
      "1. Tạo hòm QA-AUTOTEST-B-HOM-DEL-… và xác nhận có trên danh sách\n2. Bấm Xóa trên đúng dòng đó\n3. Quan sát hộp thoại xác nhận\n4. Chọn Hủy\n5. Kiểm tra dòng vẫn còn",
    expectedResult:
      "3. Có hộp thoại xác nhận\n4–5. Sau Hủy, hòm DEL vẫn còn trên danh sách. Không có Xóa → Blocked. Xóa không confirm → Fail",
  },
  QT_60: {
    expectedResult:
      "2. Empty state hoặc danh sách rỗng an toàn; không lỗi JS/HTTP 500",
  },
  QT_61: {
    coverage: "Business rule",
    expectedResult:
      "[PENDING Q&A · TT 04] 2. Chỉ liệt kê gap nhãn UI so với legal_refs; không Fail vì thiếu %/ngưỡng phân bổ",
  },
  QT_62: {
    expectedResult:
      "2. Báo lưu theo UI; không HTTP 500\n3. Lưới Admin có đúng tên QA-AUTOTEST-B-BV-… vừa tạo",
  },
  QT_63: {
    coverage: "State transition",
    prerequisites:
      "- Đăng nhập host_admin\n- Trong case: đảm bảo ≥2 dòng trên Bảng vàng có thể sắp xếp (tạo thêm bản ghi QA-AUTOTEST-B nếu lưới chưa đủ)\n- Có nút Lưu thứ hạng",
    testData:
      "Ít nhất một dòng tiền tố QA-AUTOTEST-B; ghi nhận thứ tự trước khi đổi",
    steps:
      "1. Ghi nhận thứ tự hiện tại (kèm tên dòng B)\n2. Đổi thứ hạng các dòng\n3. Bấm Lưu thứ hạng\n4. F5\n5. Đối chiếu thứ tự với bước 3",
    expectedResult:
      "3. UI xác nhận đã lưu thứ hạng\n5. Thứ tự sau F5 khớp thứ tự lúc lưu ở bước 3",
  },
  QT_64: {
    coverage: "Business rule",
    expectedResult:
      "[PENDING Q&A Q6] 2–3. Ghi nhận có/không thấy tên thật trên Admin và public. Đề xuất: public không hiện tên thật khi ẩn danh — chưa chốt thì không Pass/Fail",
  },
  QT_65: {
    technique: "CROSS-A",
    expectedResult:
      "2–3. Nếu H1 bật bảng vàng và không ẩn danh → có dòng khớp tên/số tiền A; nếu ẩn danh hoặc tắt bảng vàng → không có tên thật. Rule chi tiết [PENDING Q&A Q6 / Q-13]",
  },
  QT_66: {
    coverage: "Output conformance",
    prerequisites:
      "- Đăng nhập host_admin\n- Bảng vàng đang có ít nhất 1 dòng có số tiền (quan sát; có thể dùng bản ghi B vừa tạo trong batch)",
    expectedResult:
      "2. Mọi dòng có số tiền dùng cùng một kiểu đơn vị (VNĐ hoặc ₫) trên màn; không lẫn «đ»/«Đồng» không chú thích. Lệch → Fail",
  },
  QT_67: {
    technique: "CROSS-C",
    prerequisites:
      "- QT_62 Pass trong cùng batch (bản ghi QA-AUTOTEST-B-BV-… do case tạo)\n- Có thể mở public /bang-vang ở phiên không phải Admin",
    steps:
      "1. Trên Admin BangVang: ghi lại đúng tên và số tiền bản ghi QA-AUTOTEST-B-BV-… vừa tạo ở QT_62\n2. Mở /bang-vang trên cửa sổ ẩn danh hoặc sau đăng xuất Admin\n3. Tìm/duyệt tới đúng bản ghi\n4. Đọc tên và số tiền public",
    expectedResult:
      "4. Public khớp tên và số tiền Admin (trừ khi rule ẩn danh/ẩn bảng vàng — khi đó [PENDING Q&A Q6]). Không thấy trong khi rule phải hiện → Fail",
  },

  CHVH_19: {
    technique: "CROSS-A",
    expectedResult:
      "2–3. Có ≥1 event khớp mã hóa đơn A; đọc được nhãn trạng thái trên lưới. Không có event → Fail. Tên trạng thái chuẩn [PENDING Q&A Q-13]",
  },
  CHVH_20: {
    technique: "CROSS-F",
    coverage: "Cross-module",
    expectedResult:
      "[PENDING Q&A Q-13] 3. Ghi nhận cặp nhãn event ↔ phiếu. Chỉ Pass khi đã có bảng map Q-13; chưa chốt → không Fail vì khác wording",
  },
  CHVH_21: {
    coverage: "Positive",
    expectedResult:
      "2. Modal mở, đọc được JSON; có field định danh khớp mã/số tiền A (ghi nhận tên field thực tế)\n3. Đóng modal về lại lưới. Field bắt buộc chưa chốt → chỉ ghi nhận có/không",
  },
  CHVH_22: {
    coverage: "Error handling",
    expectedResult:
      "3. Không hiện alert XSS; không HTTP 500; bảng empty hoặc không thực thi script",
  },
  CHVH_23: {
    ref: "/Admin/PaymentEvents",
    expectedResult:
      "3. Empty state hoặc bảng không có dòng; không lỗi JS/HTTP 500",
  },
  CHVH_24: {
    expectedResult:
      "2–3. Ô lọc và nút Lọc bấm được ở 390×844; nếu có dòng thì mở được JSON (không bị che hoàn toàn)",
  },

  TCU_11: {
    technique: "CROSS-A",
    expectedResult:
      "3. Kết quả public khớp cờ bảng vàng/ẩn danh A bàn giao. Rule ẩn danh chưa chốt → [PENDING Q&A Q6], chỉ ghi nhận",
  },
  TCU_12: {
    technique: "CROSS-C",
    prerequisites:
      "- QT_62 Pass (bản ghi QA-AUTOTEST-B-BV-… tạo trong batch)\n- Mở được /bang-vang public",
    expectedResult:
      "3. Public hiện đúng tên và số tiền khớp Admin; ký hiệu tiền nhất quán trên trang public",
  },
  TCU_13: {
    coverage: "Error handling",
    expectedResult:
      "2. Không có số điện thoại hoặc email dạng rõ (đủ số/local-part) trên các dòng danh sách đang hiện (khớp UI_41)",
  },
  TCU_14: {
    coverage: "Business rule",
    prerequisites:
      "- Trong batch: có khoản công đức/tra cứu được gắn SĐT với tiền tố QA-AUTOTEST-B (tạo mới, không lấy hồ sơ sẵn ngoài batch)\n- Biết URL/entry point tra cứu đang dùng trên UAT",
    expectedResult:
      "[PENDING Q&A Q4] 2–3. Ghi nhận kiểu mask SĐT thực tế so với SĐT gốc; không Pass/Fail theo giả định mask tự đặt",
  },
  TCU_15: {
    coverage: "Business rule",
    expectedResult:
      "2. Danh sách đổi theo tháng/kỳ; tháng trống → empty an toàn; không HTTP 500\n3. Đặt lại mặc định được nếu UI có nút/reset. Không có bộ lọc → Blocked «UI không có lọc»",
  },

  AUTH_23: {
    coverage: "Happy path",
    expectedResult:
      "1. Vào được khu Admin tenant denkycung\n2. URL/branding xác nhận đúng tenant (không nhảy host root)\n3. Menu CÔNG ĐỨC mở được danh sách mục con",
  },
  AUTH_24: {
    coverage: "State transition",
    expectedResult:
      "[PENDING Q&A Q-AB-2] 3. Ghi nhận: hai phiên cùng sống hoặc phiên trước bị đá. Chưa chốt → không Fail",
  },

  AD_04: {
    coverage: "Happy path",
    expectedResult:
      "1–5. Mỗi path về đúng màn (HTTP 200 hoặc redirect trong Admin), không HTTP 500\n6. Ghi rõ path lỗi nếu có — Fail đúng path đó",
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

const sheetNames = [
  "Quan-tri-CongDuc",
  "Cau-hinh-Va-Van-Hanh",
  "Tra-cuu-CD",
  "Auth-Dang-nhap",
  "Admin-smoke",
];

const updated = [];
const missing = new Set(Object.keys(patches));

for (const name of sheetNames) {
  const ws = wb.getWorksheet(name);
  ws.eachRow((row) => {
    const id = String(row.getCell(1).value || "");
    const p = patches[id];
    if (!p) return;
    for (const [k, v] of Object.entries(p)) {
      const col = colMap[k];
      if (!col) throw new Error(`Unknown field ${k} for ${id}`);
      row.getCell(col).value = v;
    }
    row.commit();
    updated.push(id);
    missing.delete(id);
  });
}

if (missing.size) {
  console.error("MISSING ids:", [...missing].join(", "));
  process.exit(1);
}

await wb.xlsx.writeFile(XLSX);
console.log(JSON.stringify({ updated: updated.length, ids: updated }, null, 2));

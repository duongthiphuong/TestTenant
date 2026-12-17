/**
 * Deep TC màn chức năng chính — Batch A–E
 * Scope QA: «tất cả» 2026-12-16 · Blueprint: blueprint_deep-main-AE_20261216.md
 * Prefix data: QA-AUTOTEST-D-
 */
import ExcelJS from "exceljs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const XLSX = path.join(path.dirname(fileURLToPath(import.meta.url)), "testcase_CongDuc.xlsx");

const UAT = "UAT https://congduclangson.ddns.net/denkycung mở được";
const ADMIN = `${UAT}; đăng nhập alias host_admin; domain Di tích`;
const CLEAN =
  "Tạo mới tiền tố QA-AUTOTEST-D-; cleanup + verify đã mất / hoàn tác sau case (D-01/D-02)";
const PRE = `${ADMIN}; ${CLEAN}`;
const PRE_RO = `${ADMIN}; ưu tiên không phá số dư/kỳ thật — dùng bản ghi QA-AUTOTEST-D-`;
const PUBLIC = `${UAT}; không bắt buộc admin trừ khi step yêu cầu`;
const MOCK =
  "Mock https://vietinbank-simulator.ddns.me/ mở được; login alias vtb_sim_admin; chọn đúng Client tenant";

function findRow(ws, id) {
  let found = null;
  ws.eachRow((r, i) => {
    if (i === 1) return;
    if (String(r.getCell(1).value || "").trim() === id) found = { r, i };
  });
  return found;
}

function set(r, c, v) {
  r.getCell(c).value = v;
  r.getCell(c).alignment = { wrapText: true, vertical: "top" };
}

function writeGroup(ws, rowNum, title) {
  const row = ws.getRow(rowNum);
  row.getCell(1).value = title;
  try {
    ws.mergeCells(rowNum, 1, rowNum, 12);
  } catch {
    /* ignore */
  }
  row.font = { bold: true };
  row.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FFBDD7EE" },
  };
  row.commit();
}

function writeTc(ws, rowNum, t) {
  const row = ws.getRow(rowNum);
  [
    t.id,
    t.ref,
    t.caseName,
    t.priority,
    t.prerequisites,
    t.testData,
    t.steps,
    t.expectedResult,
    t.technique,
    t.coverage,
    "",
    "",
  ].forEach((v, i) => set(row, i + 1, v));
  row.commit();
}

async function appendBlock(ws, groupTitle, cases, log) {
  if (!ws) {
    log.push(`MISS sheet for ${groupTitle}`);
    return 0;
  }
  let rowNum = (ws.lastRow?.number || 1) + 1;
  writeGroup(ws, rowNum, groupTitle);
  rowNum++;
  let added = 0;
  for (const t of cases) {
    if (findRow(ws, t.id)) {
      log.push(`SKIP ${t.id}`);
      continue;
    }
    writeTc(ws, rowNum, t);
    rowNum++;
    added++;
    log.push(`ADD ${t.id}`);
  }
  return added;
}

const tc = (o) => o;

/* ===================== BATCH A ===================== */
const QT_CD = [
  tc({
    id: "QT_54",
    ref: "DT-Quan-ly-cong-duc · Filter",
    caseName: "[QL Công đức] Lọc theo khoảng ngày hợp lệ — danh sách chỉ còn bản ghi trong khoảng",
    priority: "P0",
    prerequisites: PRE_RO,
    testData: "Từ ngày ≤ Đến ngày; có ≥1 bản ghi QA hoặc quan sát được trong khoảng",
    steps: `1. Mở /Admin/Merit/CongDuc/CongDuc
2. Chọn Từ ngày / Đến ngày hợp lệ (Từ ≤ Đến)
3. Bấm Lọc / Áp dụng
4. Đọc vài dòng kết quả — đối chiếu cột ngày
5. Chụp ảnh kết quả`,
    expectedResult:
      "Danh sách chỉ hiện bản ghi có ngày trong khoảng. Không 500. Toast/lỗi không xuất hiện khi khoảng hợp lệ.",
    technique: "EP",
    coverage: "Filter",
  }),
  tc({
    id: "QT_55",
    ref: "DT-Quan-ly-cong-duc · EG date",
    caseName: "[QL Công đức] Từ ngày > Đến ngày — không trả kết quả sai / có cảnh báo",
    priority: "P0",
    prerequisites: PRE_RO,
    testData: "Từ ngày > Đến ngày (đảo khoảng)",
    steps: `1. Mở Quản lý công đức
2. Đặt Từ ngày sau Đến ngày
3. Bấm Lọc
4. Quan sát UI + HTTP nếu có DevTools`,
    expectedResult:
      "Không hiện danh sách «đúng» xuyên ngày đảo. Có validation/toast tiếng Việt hoặc chặn lọc. Không 500 im lặng.",
    technique: "EG",
    coverage: "Validation",
  }),
  tc({
    id: "QT_56",
    ref: "L-83 · Ẩn danh",
    caseName: "[QL Công đức] Bản ghi Ẩn danh — không cho tích ngôi sao Bảng vàng (disabled/confirm chặn)",
    priority: "P0",
    prerequisites: PRE_RO,
    testData: "≥1 dòng trạng thái/nhãn Ẩn danh trên lưới",
    steps: `1. Tìm dòng Ẩn danh
2. Thử click ngôi sao / đưa lên Bảng vàng
3. Quan sát control + thông báo
4. Refresh — xác nhận không lên Bảng vàng`,
    expectedResult:
      "Không đưa được bản ghi ẩn danh lên Bảng vàng (disabled hoặc chặn kèm msg). Refresh vẫn không có trên Bảng vàng.",
    technique: "EG",
    coverage: "Business rule",
  }),
  tc({
    id: "QT_57",
    ref: "CRUD · Tạo",
    caseName: "[QL Công đức] Tạo ghi nhận mới tiền mặt đủ field bắt buộc — lưu thành công, xuất hiện trên lưới",
    priority: "P0",
    prerequisites: PRE,
    testData:
      "Họ tên QA-AUTOTEST-D-QT57; số tiền hợp lệ tối thiểu theo UI; hình thức Tiền mặt; không ẩn danh",
    steps: `1. Mở form Tạo / Ghi nhận công đức
2. Điền đủ field bắt buộc theo data
3. Lưu
4. Tìm trên lưới theo tên/mã QA-AUTOTEST-D-QT57
5. Cleanup: xóa/ẩn bản ghi theo quy trình`,
    expectedResult:
      "Lưu OK (toast/HTTP 2xx). Có đúng 1 bản ghi mới trên lưới khớp data. Cleanup xong bản ghi không còn (hoặc đúng trạng thái hủy).",
    technique: "EP",
    coverage: "Happy path",
  }),
  tc({
    id: "QT_58",
    ref: "EG · validate tiền",
    caseName: "[QL Công đức] Để trống số tiền (hoặc = 0 nếu UI cho nhập) — không lưu",
    priority: "P0",
    prerequisites: PRE_RO,
    testData: "Họ tên có; số tiền trống hoặc 0 — một invalid/TC",
    steps: `1. Mở form tạo
2. Điền họ tên QA-AUTOTEST-D-QT58; để trống/0 số tiền
3. Lưu
4. Quan sát validation`,
    expectedResult:
      "Không tạo bản ghi. Có msg validation tiếng Việt tại số tiền (hoặc chặn rõ). Không 500.",
    technique: "EG",
    coverage: "Validation",
  }),
  tc({
    id: "QT_59",
    ref: "ST · Sửa",
    caseName: "[QL Công đức] Sửa diễn giải/ghi chú bản ghi QA — lưu và thấy giá trị mới trên lưới/chi tiết",
    priority: "P1",
    prerequisites: PRE,
    testData: "Bản ghi QA-AUTOTEST-D-QT59 (tạo trong case hoặc step 1); ghi chú mới = QA-AUTOTEST-D-QT59-EDIT",
    steps: `1. Tạo hoặc chọn bản ghi QA chưa khóa
2. Mở Sửa — đổi ghi chú/diễn giải theo data
3. Lưu
4. Mở lại chi tiết / lưới
5. Cleanup`,
    expectedResult: "Giá trị mới hiển thị đúng. Không nhân đôi bản ghi. Cleanup OK.",
    technique: "ST",
    coverage: "CRUD",
  }),
  tc({
    id: "QT_60",
    ref: "EG · Xóa confirm",
    caseName: "[QL Công đức] Xóa bản ghi QA — có confirm; Hủy confirm thì bản ghi còn",
    priority: "P1",
    prerequisites: PRE,
    testData: "Bản ghi QA-AUTOTEST-D-QT60 dùng để thử xóa",
    steps: `1. Chọn bản ghi QA → Xóa
2. Ở confirm: chọn Hủy/Đóng
3. Kiểm tra lưới vẫn còn bản ghi
4. Xóa thật + confirm Đồng ý
5. Verify đã mất`,
    expectedResult:
      "Bước Hủy: bản ghi còn. Bước Đồng ý: bản ghi hết trên lưới. Confirm là modal hệ thống hoặc native — ghi nhận loại (liên quan L-84).",
    technique: "EG",
    coverage: "Delete confirm",
  }),
  tc({
    id: "QT_61",
    ref: "Export",
    caseName: "[QL Công đức] Xuất Excel sau khi lọc — file tải được, có dòng khớp bộ lọc",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Bộ lọc hẹp còn ≥1 dòng; nút Xuất/Export",
    steps: `1. Áp dụng bộ lọc còn ít dòng
2. Bấm Xuất
3. Mở file — đối chiếu số dòng/header
4. Không có nút → Not test + ảnh`,
    expectedResult:
      "File xlsx/csv tải OK; nội dung khớp filter (không xuất cả DB ngoài filter nếu UI nói «xuất theo lọc»). Không nút → Not test.",
    technique: "EP",
    coverage: "Export",
  }),
  tc({
    id: "QT_62",
    ref: "AUDIT-BU-PHU · Responsive",
    caseName: "[QL Công đức] Viewport 390px — vẫn thấy nút Tạo/Lọc chính (OBS, không chấm Pass/Fail layout)",
    priority: "P2",
    prerequisites: PRE_RO,
    testData: "Viewport 390×844",
    steps: `1. Đặt viewport 390
2. Mở Quản lý công đức
3. Ghi nhận nút Tạo/Lọc có trong viewport hoặc menu
4. Chụp ảnh`,
    expectedResult:
      "Chỉ OBS: ghi được nút chính còn thao tác được hay bị che. Không Fail chỉ vì lệch pixel khi spec không có ngưỡng.",
    technique: "CL",
    coverage: "AUDIT-BU-PHU",
  }),
];

const TN_CTV = [
  tc({
    id: "TN_CTV_45",
    ref: "UC-04 · TM",
    caseName: "[Tiếp nhận CTV] Tạo phiếu tiền mặt đủ bắt buộc — sang màn khách / trạng thái chờ đúng",
    priority: "P0",
    prerequisites: PRE,
    testData:
      "Điểm TN đang mở; Họ tên QA-AUTOTEST-D-CTV45; số tiền ≥ min UI; hình thức Tiền mặt",
    steps: `1. Mở tiếp nhận CTV / quầy
2. Chọn điểm đang mở
3. Điền data → Lưu/Cấp phiếu
4. Quan sát chuyển màn khách hoặc mã phiếu
5. Cleanup phiếu QA`,
    expectedResult:
      "Tạo thành công; có mã/phiếu; màn khách hoặc danh sách phản ánh đúng số tiền + tên (trừ ẩn danh).",
    technique: "EP",
    coverage: "Happy path",
  }),
  tc({
    id: "TN_CTV_46",
    ref: "UC-04 · CK",
    caseName: "[Tiếp nhận CTV] Tạo phiếu chuyển khoản — sinh QR / chờ CK theo UI",
    priority: "P0",
    prerequisites: `${PRE}; mock VTB sẵn nếu cần pay`,
    testData: "Hình thức CK/QR; QA-AUTOTEST-D-CTV46; số tiền hợp lệ",
    steps: `1. Chọn điểm + hình thức CK/QR
2. Điền data → xác nhận
3. Quan sát QR hoặc trạng thái chờ thanh toán trên màn khách
4. Cleanup`,
    expectedResult: "Có QR hoặc trạng thái chờ CK rõ. Số tiền trên QR/phiếu khớp. Không 500.",
    technique: "ST",
    coverage: "Happy path",
  }),
  tc({
    id: "TN_CTV_47",
    ref: "EG · min tiền",
    caseName: "[Tiếp nhận CTV] Số tiền dưới mức tối thiểu UI — chặn + msg tiếng Việt",
    priority: "P0",
    prerequisites: PRE_RO,
    testData: "Số tiền < min hiển thị trên UI/placeholder (không bịa min — đọc từ UI); 1 invalid",
    steps: `1. Đọc min trên UI (nếu không có → PENDING/Not test)
2. Nhập số < min + đủ field khác
3. Submit
4. Quan sát`,
    expectedResult:
      "Không tạo phiếu. Msg tiếng Việt nêu min. Không có min trên UI → Not test / PENDING, không bịa số.",
    technique: "BVA",
    coverage: "Validation",
  }),
  tc({
    id: "TN_CTV_48",
    ref: "EG · trống tên",
    caseName: "[Tiếp nhận CTV] Bỏ trống Họ tên (không ẩn danh) — không lưu",
    priority: "P0",
    prerequisites: PRE_RO,
    testData: "Ẩn danh OFF; Họ tên trống; số tiền hợp lệ",
    steps: `1. Tắt ẩn danh
2. Để trống Họ tên
3. Submit
4. Quan sát validation`,
    expectedResult: "Chặn submit; msg tại Họ tên. Không tạo phiếu.",
    technique: "EG",
    coverage: "Validation",
  }),
  tc({
    id: "TN_CTV_49",
    ref: "EG · điểm đóng",
    caseName: "[Tiếp nhận CTV] Điểm tiếp nhận Tạm đóng/Tạm ẩn — không cho tạo phiếu mới",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Điểm trạng thái không nhận (Tạm đóng/ẩn) — chọn từ danh sách thật",
    steps: `1. Chọn điểm không nhận
2. Thử điền form và lưu
3. Quan sát`,
    expectedResult:
      "Không tạo được phiếu (disabled điểm / msg). Nếu UI vẫn cho tạo → Fail (lệch nghiệp vụ).",
    technique: "EG",
    coverage: "Business rule",
  }),
  tc({
    id: "TN_CTV_50",
    ref: "EG · Hủy form",
    caseName: "[Tiếp nhận CTV] Đã nhập form — Hủy/Đóng — không phát sinh phiếu",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Form đã nhập QA-AUTOTEST-D-CTV50; bấm Hủy",
    steps: `1. Nhập form gần đủ
2. Hủy/Đóng
3. Kiểm tra không có phiếu mới theo tên QA`,
    expectedResult: "Không có phiếu QA mới. Có hỏi confirm nếu form dirty (OBS).",
    technique: "EG",
    coverage: "Cancel",
  }),
  tc({
    id: "TN_CTV_51",
    ref: "ST · In phiếu",
    caseName: "[Tiếp nhận CTV] In phiếu sau tạo — mở preview/print; thiếu phôi → ghi BLOCKED D-09",
    priority: "P1",
    prerequisites: PRE,
    testData: "Phiếu QA vừa tạo; chức năng In",
    steps: `1. Tạo phiếu QA
2. Bấm In
3. Quan sát preview/dialog in
4. Không có mẫu phôi trong Docs → ghi BLOCKED theo D-09 (không Fail layout)
5. Cleanup`,
    expectedResult:
      "Có luồng In. Assert layout phôi chỉ khi có file mẫu (D-09); không thì BLOCKED phần layout, vẫn Pass mở được print UI.",
    technique: "ST",
    coverage: "Print",
  }),
  tc({
    id: "TN_CTV_52",
    ref: "EG · double submit",
    caseName: "[Tiếp nhận CTV] Double-click Lưu nhanh — không tạo 2 phiếu trùng",
    priority: "P1",
    prerequisites: PRE,
    testData: "Data unique QA-AUTOTEST-D-CTV52; double click nút Lưu",
    steps: `1. Điền form unique
2. Double-click Lưu trong <1s
3. Đếm số phiếu/mã sinh ra
4. Cleanup tất cả phiếu QA vừa tạo`,
    expectedResult: "Chỉ 1 phiếu (hoặc UI disable nút sau click 1). Không 2 mã khác nhau cùng data.",
    technique: "EG",
    coverage: "Idempotency",
  }),
];

const KH = [
  tc({
    id: "KH_14",
    ref: "UC-05 · ST sync",
    caseName: "[Màn khách] Sau CTV tạo CK — màn khách hiện đúng số tiền + trạng thái chờ",
    priority: "P0",
    prerequisites: PRE,
    testData: "Phiếu CK QA-AUTOTEST-D-KH14 vừa tạo từ CTV",
    steps: `1. Tạo phiếu CK từ CTV (data KH14)
2. Chuyển/quan sát màn khách gắn điểm
3. Đối chiếu số tiền, tên/ẩn danh, trạng thái
4. Cleanup`,
    expectedResult: "Màn khách khớp phiếu CTV (tiền, trạng thái chờ). Không lệch điểm.",
    technique: "ST",
    coverage: "Sync",
  }),
  tc({
    id: "KH_15",
    ref: "UC-05 · QR content",
    caseName: "[Màn khách] Nội dung QR / thông tin CK hiển thị đủ số tiền và định danh giao dịch",
    priority: "P0",
    prerequisites: PRE,
    testData: "Phiếu có QR; ghi nhận chuỗi/amount hiển thị",
    steps: `1. Mở màn khách đang có QR
2. Đọc số tiền trên UI cạnh QR
3. Nếu decode được QR (tool) — đối chiếu amount
4. Không decode được → Pass phần UI số tiền + ảnh`,
    expectedResult: "Số tiền trên UI khớp phiếu. Decode được thì amount QR khớp; không thì OBS + ảnh.",
    technique: "EP",
    coverage: "QR",
  }),
  tc({
    id: "KH_16",
    ref: "ST · mock pay",
    caseName: "[Màn khách] Mock auto-pay / Pay — trạng thái chuyển Thành công trên màn khách",
    priority: "P0",
    prerequisites: `${PRE}; ${MOCK}; auto-pay bật hoặc Pay thủ công (D-05)`,
    testData: "Phiếu CK đang chờ; Client mock đúng tenant",
    steps: `1. Tạo phiếu CK + mở màn khách
2. Chờ auto-pay ~3s+buffer hoặc Pay trên mock
3. Quan sát màn khách cập nhật
4. Trả Settings mock về mặc định
5. Cleanup`,
    expectedResult:
      "Trạng thái Thành công / đã thanh toán trên màn khách (tên UI theo hệ). Mock trả default sau case.",
    technique: "ST",
    coverage: "Payment",
  }),
  tc({
    id: "KH_17",
    ref: "EG · hết hạn",
    caseName: "[Màn khách] QR hết hạn / hủy phía CTV — màn khách không cho trả tiếp (nếu UI hỗ trợ)",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Phiếu bị hủy hoặc QR hết hạn — theo control thật trên UI",
    steps: `1. Tạo trạng thái hủy/hết hạn theo UI (hoặc chờ hết hạn nếu có countdown)
2. Quan sát màn khách
3. Thử Pay trên mock nếu còn QR
4. Không có hết hạn trên UI → Not test`,
    expectedResult:
      "Không thanh toán thành công sau hủy/hết hạn. Không có cơ chế hết hạn → Not test (không bịa TTL).",
    technique: "EG",
    coverage: "Negative",
  }),
  tc({
    id: "KH_18",
    ref: "EG · refresh",
    caseName: "[Màn khách] Refresh trang khi đang chờ — vẫn giữ đúng phiếu/điểm đang phục vụ",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Phiếu chờ đang chiếu",
    steps: `1. Đang ở màn khách chờ
2. F5 / reload
3. Đối chiếu phiếu/số tiền`,
    expectedResult: "Vẫn đúng phiếu đang phục vụ hoặc quay về trạng thái chờ an toàn — không hiện phiếu người khác.",
    technique: "EG",
    coverage: "Session",
  }),
  tc({
    id: "KH_19",
    ref: "CL · 390",
    caseName: "[Màn khách] Viewport 390 — QR và số tiền còn đọc được (OBS)",
    priority: "P2",
    prerequisites: PRE_RO,
    testData: "Viewport 390; màn có QR",
    steps: `1. Viewport 390
2. Mở màn khách có QR
3. Chụp ảnh; ghi QR có cắt/che không`,
    expectedResult: "OBS: QR + số tiền còn nhìn thấy để khách CK. Không Fail pixel khi thiếu spec.",
    technique: "CL",
    coverage: "AUDIT-BU-PHU",
  }),
];

const TCU = [
  tc({
    id: "TCU_16",
    ref: "UC-02 · mã",
    caseName: "[Tra cứu CD] Tra đúng mã phiếu QA — ra đúng 1 kết quả khớp",
    priority: "P0",
    prerequisites: PRE,
    testData: "Mã phiếu vừa tạo QA-AUTOTEST-D-TCU16",
    steps: `1. Tạo phiếu/công đức có mã
2. Mở tra cứu công đức (entry D-10 / URL quan sát)
3. Nhập đúng mã → Tìm
4. Đối chiếu kết quả
5. Cleanup`,
    expectedResult: "Đúng 1 kết quả; thông tin khớp phiếu. Sai URL entry → BLOCKED Q-CONGDUC-18.",
    technique: "EP",
    coverage: "Happy path",
  }),
  tc({
    id: "TCU_17",
    ref: "UC-02 · SĐT",
    caseName: "[Tra cứu CD] Tra theo SĐT đã gắn phiếu — có kết quả liên quan",
    priority: "P1",
    prerequisites: PRE,
    testData: "SĐT test không phải PII thật; gắn phiếu QA",
    steps: `1. Tạo phiếu có SĐT test
2. Tra cứu theo SĐT
3. Đối chiếu
4. Cleanup`,
    expectedResult: "Hiện phiếu liên quan SĐT. Không lộ phiếu người khác ngoài kết quả tìm.",
    technique: "EP",
    coverage: "Search",
  }),
  tc({
    id: "TCU_18",
    ref: "EG · không có",
    caseName: "[Tra cứu CD] Mã không tồn tại — empty state tiếng Việt, không 500",
    priority: "P0",
    prerequisites: PUBLIC,
    testData: "Mã QA-AUTOTEST-D-NOTEXIST-999",
    steps: `1. Nhập mã không tồn tại
2. Tìm
3. Quan sát`,
    expectedResult: "Thông báo không tìm thấy / empty rõ ràng bằng tiếng Việt. Không 500/trắng.",
    technique: "EG",
    coverage: "Empty",
  }),
  tc({
    id: "TCU_19",
    ref: "EG · XSS",
    caseName: "[Tra cứu CD] Nhập `<script>alert(1)</script>` — không execute script, không vỡ trang",
    priority: "P1",
    prerequisites: PUBLIC,
    testData: "`<script>alert(1)</script>`",
    steps: `1. Dán payload vào ô tìm
2. Submit
3. Quan sát DOM/alert`,
    expectedResult: "Không alert XSS. Trang không vỡ. Kết quả rỗng hoặc escape hiển thị.",
    technique: "EG",
    coverage: "Security",
  }),
  tc({
    id: "TCU_20",
    ref: "EG · SQL thăm dò",
    caseName: "[Tra cứu CD] Nhập `' OR 1=1--` — không dump toàn bộ dữ liệu",
    priority: "P1",
    prerequisites: PUBLIC,
    testData: `"' OR 1=1--"`,
    steps: `1. Nhập payload
2. Tìm
3. Đếm kết quả — so với tìm rỗng/mã sai`,
    expectedResult: "Không trả «mọi phiếu». Hành vi giống không có kết quả hoặc lỗi an toàn.",
    technique: "EG",
    coverage: "Security",
  }),
  tc({
    id: "TCU_21",
    ref: "EG · empty submit",
    caseName: "[Tra cứu CD] Bỏ trống ô tìm — chặn hoặc hướng dẫn nhập",
    priority: "P2",
    prerequisites: PUBLIC,
    testData: "Ô tìm trống",
    steps: `1. Để trống
2. Bấm Tìm
3. Quan sát`,
    expectedResult: "Validation hoặc không gọi API ầm ỉ. Không 500.",
    technique: "EG",
    coverage: "Validation",
  }),
];

/* ===================== BATCH B ===================== */
const THU = [
  tc({
    id: "TCQ_75",
    ref: "DT-Thu · EP",
    caseName: "[Quản lý thu] Tạo khoản thu tiền mặt QA — xuất hiện lưới, số tiền đúng",
    priority: "P0",
    prerequisites: PRE,
    testData: "Thu TM; diễn giải QA-AUTOTEST-D-THU75; số tiền nhỏ hợp lệ",
    steps: `1. Mở /Admin/Merit/CongDuc/Thu
2. Tạo thu TM theo data
3. Lưu
4. Tìm trên lưới
5. Cleanup/đảo nếu quy trình cho`,
    expectedResult: "Có khoản thu mới khớp số tiền + diễn giải. Không 500.",
    technique: "EP",
    coverage: "Happy path",
  }),
  tc({
    id: "TCQ_76",
    ref: "DT-Thu · CK",
    caseName: "[Quản lý thu] Tạo khoản thu chuyển khoản — sổ/quỹ phản ánh đúng hướng D-08",
    priority: "P0",
    prerequisites: PRE,
    testData: "Thu CK; QA-AUTOTEST-D-THU76",
    steps: `1. Ghi số dư quỹ TG trước (nếu UI cho)
2. Tạo thu CK
3. Đối chiếu danh sách thu + quỹ (nếu liên thông)
4. Cleanup`,
    expectedResult: "Thu CK lưu OK. Nếu có liên thông quỹ: TG tăng đúng — không bịa phân bổ nhiều quỹ.",
    technique: "ST",
    coverage: "D-08",
  }),
  tc({
    id: "TCQ_77",
    ref: "EG · trống",
    caseName: "[Quản lý thu] Thiếu field bắt buộc (số tiền hoặc diễn giải) — không lưu",
    priority: "P0",
    prerequisites: PRE_RO,
    testData: "Một field bắt buộc trống — chỉ 1 invalid",
    steps: `1. Mở tạo thu
2. Để trống 1 bắt buộc
3. Lưu
4. Quan sát`,
    expectedResult: "Validation tiếng Việt; không tạo dòng mới.",
    technique: "EG",
    coverage: "Validation",
  }),
  tc({
    id: "TCQ_78",
    ref: "Filter đảo ngày",
    caseName: "[Quản lý thu] Lọc Từ ngày > Đến ngày — chặn / cảnh báo (L-52)",
    priority: "P0",
    prerequisites: PRE_RO,
    testData: "Khoảng ngày đảo",
    steps: `1. Đặt Từ > Đến
2. Lọc
3. Quan sát`,
    expectedResult: "Không trả data «đúng». Có chặn hoặc msg. Không 500.",
    technique: "EG",
    coverage: "Validation",
  }),
  tc({
    id: "TCQ_79",
    ref: "Export",
    caseName: "[Quản lý thu] Xuất Excel sau lọc — file hợp lệ",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Filter hẹp; nút ExportExcel",
    steps: `1. Lọc
2. Xuất
3. Mở file
4. Network fail → ghi môi trường (không ghi bug SP nếu unreachable tái hiện hạ tầng)`,
    expectedResult: "File tải OK và có dữ liệu theo lọc. Unreachable hạ tầng → BLOCKED ENV.",
    technique: "EP",
    coverage: "Export",
  }),
  tc({
    id: "TCQ_80",
    ref: "ST · khóa",
    caseName: "[Quản lý thu] Khoản thu đã khóa — không cho sửa số tiền (xem được)",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Khoản đã khóa (hoặc khóa bản ghi QA)",
    steps: `1. Mở khoản đã khóa
2. Thử đổi số tiền / Lưu
3. Quan sát`,
    expectedResult: "Không lưu thay đổi số tiền. Xem vẫn được. (Liên quan L-50 nếu còn).",
    technique: "ST",
    coverage: "State",
  }),
  tc({
    id: "TCQ_81",
    ref: "Confirm xóa",
    caseName: "[Quản lý thu] Xóa khoản QA — Hủy confirm giữ nguyên; Đồng ý thì hết",
    priority: "P1",
    prerequisites: PRE,
    testData: "Khoản QA-AUTOTEST-D-THU81",
    steps: `1. Tạo khoản QA
2. Xóa → Hủy confirm → còn
3. Xóa → Đồng ý → mất`,
    expectedResult: "Hủy: còn. Đồng ý: mất khỏi lưới.",
    technique: "EG",
    coverage: "Delete",
  }),
];

const CHI = [
  tc({
    id: "TCQ_82",
    ref: "DT-Chi · EP",
    caseName: "[Quản lý chi] Tạo phiếu chi đủ bắt buộc + lý do — Lưu & gửi duyệt thành công",
    priority: "P0",
    prerequisites: PRE,
    testData: "Nội dung chi QA-AUTOTEST-D-CHI82; số tiền nhỏ; lý do ngắn hợp lệ",
    steps: `1. Mở /Admin/Merit/CongDuc/Chi
2. Tạo phiếu chi theo data
3. Lưu & gửi duyệt (theo UI)
4. Tìm trên lưới
5. Cleanup theo quy trình`,
    expectedResult: "Phiếu xuất hiện đúng số tiền + nội dung. Không 500.",
    technique: "EP",
    coverage: "Happy path",
  }),
  tc({
    id: "TCQ_83",
    ref: "EG · lý do trống",
    caseName: "[Quản lý chi] Thiếu lý do/nội dung bắt buộc — không gửi duyệt",
    priority: "P0",
    prerequisites: PRE_RO,
    testData: "Lý do/nội dung trống; số tiền có",
    steps: `1. Form chi — để trống bắt buộc
2. Lưu/gửi
3. Quan sát`,
    expectedResult: "Validation; không tạo/gửi phiếu.",
    technique: "EG",
    coverage: "Validation",
  }),
  tc({
    id: "TCQ_84",
    ref: "EG · nội dung dài",
    caseName: "[Quản lý chi] Nội dung rất dài (thăm dò) — không 500; có chặn hoặc lưu được có kiểm soát",
    priority: "P1",
    prerequisites: PRE,
    testData: "Chuỗi ~2k–5k ký tự QA-AUTOTEST-D-CHI84-LONG… (liên quan L-51)",
    steps: `1. Dán nội dung dài
2. Lưu & gửi duyệt
3. Quan sát UI/HTTP
4. Cleanup nếu tạo được`,
    expectedResult: "Không 500 trắng. Hoặc chặn rõ, hoặc lưu OK. Ghi nhận hành vi.",
    technique: "EG",
    coverage: "Boundary",
  }),
  tc({
    id: "TCQ_85",
    ref: "ST · đã duyệt",
    caseName: "[Quản lý chi] Phiếu đã duyệt/chốt — không còn Lưu & gửi duyệt / không sửa số (L-17)",
    priority: "P0",
    prerequisites: PRE_RO,
    testData: "Phiếu trạng thái đã duyệt/chốt",
    steps: `1. Mở phiếu đã duyệt
2. Kiểm tra nút sửa/Lưu gửi duyệt
3. Thử đổi nếu control còn`,
    expectedResult: "Không cho sửa/gửi lại như phiếu nháp. Control sửa phải khóa.",
    technique: "ST",
    coverage: "State",
  }),
  tc({
    id: "TCQ_86",
    ref: "Export",
    caseName: "[Quản lý chi] Xuất Excel — file tải được",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Nút ExportExcel",
    steps: `1. Mở Chi
2. Xuất
3. Mở file`,
    expectedResult: "File OK hoặc BLOCKED ENV nếu network unreachable.",
    technique: "EP",
    coverage: "Export",
  }),
  tc({
    id: "TCQ_87",
    ref: "Filter",
    caseName: "[Quản lý chi] Lọc theo trạng thái (nếu có) — danh sách khớp",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Dropdown trạng thái có trên UI",
    steps: `1. Chọn 1 trạng thái
2. Lọc
3. Đối chiếu cột trạng thái
4. Không có filter → Not test`,
    expectedResult: "Mọi dòng khớp trạng thái chọn. Không control → Not test.",
    technique: "EP",
    coverage: "Filter",
  }),
  tc({
    id: "TCQ_88",
    ref: "Dark mode OBS",
    caseName: "[Quản lý chi] Dark mode — chữ nội dung chi còn đọc được (OBS/L-16)",
    priority: "P2",
    prerequisites: PRE_RO,
    testData: "Theme Dark",
    steps: `1. Bật Dark
2. Mở lập/xem phiếu chi
3. Chụp vùng nội dung chi`,
    expectedResult: "Chữ không lẫn nền đến mức không đọc được. Fail nếu chữ «biến mất».",
    technique: "CL",
    coverage: "UI",
  }),
];

const QUY = [
  tc({
    id: "TCQ_89",
    ref: "D-08 · sổ",
    caseName: "[Quỹ] Sau thu TM QA — sổ quỹ tiền mặt tăng đúng số (đối chiếu trước/sau)",
    priority: "P0",
    prerequisites: PRE,
    testData: "Thu TM QA-AUTOTEST-D-QUY89 số tiền ghi nhận",
    steps: `1. Ghi số dư TM + dòng sổ mới nhất
2. Tạo thu TM số X
3. Quay lại Quỹ/Sổ — đối chiếu
4. Cleanup/đối ứng`,
    expectedResult: "TM tăng đúng X; có dòng sổ khớp diễn giải QA. Không quỹ ảo ngoài TM/TG.",
    technique: "ST",
    coverage: "D-08",
  }),
  tc({
    id: "TCQ_90",
    ref: "EG · điều chỉnh âm chữ",
    caseName: "[Quỹ] Điều chỉnh số dư nhập chữ/âm — chặn",
    priority: "P0",
    prerequisites: PRE_RO,
    testData: "Giá trị «abc» hoặc số âm — 1 invalid/TC (chạy 2 lần nếu cần tách)",
    steps: `1. Mở Điều chỉnh số dư
2. Nhập invalid
3. Lưu
4. Đối chiếu số dư không đổi`,
    expectedResult: "Không lưu; validation. Số dư trước = sau.",
    technique: "EG",
    coverage: "Validation",
  }),
  tc({
    id: "TCQ_91",
    ref: "ST · ghi lãi",
    caseName: "[Quỹ] Ghi lãi hợp lệ nhỏ — TG tăng; có dòng sổ",
    priority: "P1",
    prerequisites: PRE,
    testData: "Lãi số nhỏ dương; ghi chú QA-AUTOTEST-D-QUY91",
    steps: `1. Ghi dư TG
2. Ghi lãi
3. Đối chiếu
4. Cleanup nếu có đảo`,
    expectedResult: "TG tăng đúng lãi; sổ có dòng. Control không có → Not test.",
    technique: "EP",
    coverage: "Happy path",
  }),
  tc({
    id: "TCQ_92",
    ref: "AUTHZ OBS",
    caseName: "[Quỹ] User không quyền quỹ (nếu có account) — AccessDenied/ẩn menu (PENDING Q-04 nếu thiếu user)",
    priority: "P2",
    prerequisites: `${UAT}; account không quyền quỹ — chưa có thì PENDING`,
    testData: "Alias norole / thủ quỹ — theo account.md",
    steps: `1. Login user hạn chế
2. Mở /Admin/Merit/CongDuc/Quy
3. Quan sát
4. Không có user → PENDING Q-04`,
    expectedResult: "Không thao tác được quỹ. Thiếu account → PENDING, không Fail.",
    technique: "EP",
    coverage: "AUTHZ",
  }),
];

const DSK = [
  tc({
    id: "DSK_15",
    ref: "Đối soát · khớp",
    caseName: "[Đối soát két] Nhập số đếm = số sổ — lưu biên bản khớp thành công",
    priority: "P0",
    prerequisites: PRE,
    testData: "Số đếm = số dư sổ hiện tại; ghi chú QA-AUTOTEST-D-DSK15",
    steps: `1. Mở /Admin/Merit/CongDuc/Quy/DoiSoatKet
2. Đọc số sổ
3. Nhập số đếm bằng số sổ
4. Ghi nhận
5. Xem lịch sử biên bản`,
    expectedResult: "Lưu OK; biên bản trạng thái khớp (theo nhãn UI). Có trong lịch sử.",
    technique: "EP",
    coverage: "Happy path",
  }),
  tc({
    id: "DSK_16",
    ref: "Đối soát · thừa",
    caseName: "[Đối soát két] Số đếm > số sổ — lưu được biên bản lệch thừa (hoặc cảnh báo rõ)",
    priority: "P1",
    prerequisites: PRE,
    testData: "Số đếm = sổ + số nhỏ; QA-AUTOTEST-D-DSK16",
    steps: `1. Nhập số đếm > sổ
2. Ghi nhận
3. Đọc kết quả lệch`,
    expectedResult: "Hệ ghi nhận lệch thừa hoặc chặn theo rule UI — hành vi nhất quán, có số lệch.",
    technique: "EP",
    coverage: "ST",
  }),
  tc({
    id: "DSK_17",
    ref: "Đối soát · thiếu",
    caseName: "[Đối soát két] Số đếm < số sổ — biên bản lệch thiếu",
    priority: "P1",
    prerequisites: PRE,
    testData: "Số đếm = sổ − số nhỏ (>0)",
    steps: `1. Nhập số đếm < sổ
2. Ghi nhận
3. Đọc lệch`,
    expectedResult: "Ghi nhận lệch thiếu hoặc rule tương đương trên UI.",
    technique: "EP",
    coverage: "ST",
  }),
  tc({
    id: "DSK_18",
    ref: "EG · trống",
    caseName: "[Đối soát két] Để trống số đếm — không lưu (msg VI, không Please fill English-only)",
    priority: "P0",
    prerequisites: PRE_RO,
    testData: "Số đếm trống",
    steps: `1. Để trống số tiền đếm
2. Ghi nhận
3. Quan sát msg`,
    expectedResult: "Không lưu. Msg tiếng Việt rõ (không chỉ tooltip EN).",
    technique: "EG",
    coverage: "Validation",
  }),
  tc({
    id: "DSK_19",
    ref: "ST · không sửa cũ",
    caseName: "[Đối soát két] Biên bản đã lưu — không cho sửa số đếm (nếu UI khóa)",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Biên bản trong lịch sử",
    steps: `1. Mở biên bản cũ
2. Thử sửa số
3. Không có khóa → Not test + ảnh`,
    expectedResult: "Không sửa được số đã chốt. Không khóa → Not test.",
    technique: "ST",
    coverage: "State",
  }),
];

const HOM = [
  tc({
    id: "HOM_01",
    ref: "Hòm · mở",
    caseName: "[Hòm công đức] Tạo/mở phiên hòm QA — trạng thái Đang mở",
    priority: "P0",
    prerequisites: PRE,
    testData: "Hòm/phiên QA-AUTOTEST-D-HOM01",
    steps: `1. Mở màn Hòm công đức
2. Tạo/mở hòm theo UI
3. Đối chiếu trạng thái
4. Cleanup đóng hòm`,
    expectedResult: "Trạng thái Đang mở (hoặc tương đương). Control không có → Not test.",
    technique: "EP",
    coverage: "Happy path",
  }),
  tc({
    id: "HOM_02",
    ref: "Hòm · kiểm đếm",
    caseName: "[Hòm công đức] Kiểm đếm và chốt — tăng quỹ mặt đúng tổng đếm (D-08/TT04 hướng)",
    priority: "P0",
    prerequisites: PRE,
    testData: "Số đếm dương nhỏ; ghi chú QA-AUTOTEST-D-HOM02",
    steps: `1. Có hòm đang mở hoặc mở mới
2. Nhập kiểm đếm
3. Chốt
4. Đối chiếu quỹ mặt nếu liên thông
5. Cleanup`,
    expectedResult: "Chốt OK; nếu liên thông quỹ thì TM tăng đúng. Không bịa % pháp lý.",
    technique: "ST",
    coverage: "D-08",
  }),
  tc({
    id: "HOM_03",
    ref: "EG · đếm trống",
    caseName: "[Hòm công đức] Chốt khi chưa nhập số đếm — chặn",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Số đếm trống",
    steps: `1. Mở form kiểm đếm
2. Để trống → Chốt
3. Quan sát`,
    expectedResult: "Không chốt; validation.",
    technique: "EG",
    coverage: "Validation",
  }),
  tc({
    id: "HOM_04",
    ref: "ST · đóng",
    caseName: "[Hòm công đức] Đóng hòm — không cho gửi thêm vào phiên đã đóng",
    priority: "P1",
    prerequisites: PRE,
    testData: "Phiên đã đóng",
    steps: `1. Đóng hòm QA
2. Thử thao tác thêm/đếm tiếp
3. Quan sát`,
    expectedResult: "Không thêm được vào phiên đã đóng (disabled/msg).",
    technique: "ST",
    coverage: "State",
  }),
];

/* ===================== BATCH C ===================== */
const CHVH = [
  tc({
    id: "CHVH_25",
    ref: "QrConfig · mở",
    caseName: "[Cấu hình QR] Mở /Admin/Merit/CongDuc/QrConfig — form cấu hình load (không đá Login)",
    priority: "P0",
    prerequisites: PRE_RO,
    testData: "Session host_admin còn hạn",
    steps: `1. Login admin
2. Mở QrConfig
3. Quan sát URL/form
4. Chụp ảnh`,
    expectedResult: "HTTP 200; form cấu hình hiện. Không redirect Login.",
    technique: "EP",
    coverage: "Smoke",
  }),
  tc({
    id: "CHVH_26",
    ref: "QrConfig · validate",
    caseName: "[Cấu hình QR] Để trống field bắt buộc (STK/merchant…) — không lưu",
    priority: "P0",
    prerequisites: PRE_RO,
    testData: "1 field bắt buộc trống",
    steps: `1. Xóa 1 bắt buộc
2. Lưu
3. Quan sát
4. Không lưu phá config — hủy/restore`,
    expectedResult: "Không lưu; validation. Config cũ giữ nếu Hủy.",
    technique: "EG",
    coverage: "Validation",
  }),
  tc({
    id: "CHVH_27",
    ref: "QrConfig · rollback",
    caseName: "[Cấu hình QR] Đổi 1 giá trị QA rồi Hủy/khôi phục — config về như trước",
    priority: "P1",
    prerequisites: PRE,
    testData: "Ghi giá trị cũ; đổi tạm QA-AUTOTEST-D-QR27",
    steps: `1. Ghi giá trị hiện tại
2. Đổi sang giá trị QA
3. Hủy hoặc Save rồi đổi lại giá trị cũ
4. Verify`,
    expectedResult: "Kết thúc case config = giá trị ban đầu (cleanup bắt buộc).",
    technique: "ST",
    coverage: "Cleanup",
  }),
  tc({
    id: "CHVH_28",
    ref: "QrConfig · bật tắt",
    caseName: "[Cấu hình QR] Toggle bật/tắt thanh toán QR (nếu có) — trạng thái giữ sau F5",
    priority: "P1",
    prerequisites: PRE,
    testData: "Toggle trên UI; nhớ trạng thái ban đầu để trả lại",
    steps: `1. Ghi trạng thái toggle
2. Đổi trạng thái → Lưu
3. F5
4. Trả lại trạng thái ban đầu`,
    expectedResult: "Trạng thái persist sau F5. Cuối case = trạng thái đầu.",
    technique: "ST",
    coverage: "Config",
  }),
];

const MK = [
  tc({
    id: "MK_23",
    ref: "D-05 · auto-pay off",
    caseName: "[Mock VTB] Tắt auto-pay — tạo QR không tự Pay trong >5s; bật lại cuối case",
    priority: "P0",
    prerequisites: `${MOCK}; có QR từ app hoặc Pay menu`,
    testData: "Settings tắt tự động thanh toán khi tạo QR",
    steps: `1. Tắt auto-pay trên Settings
2. Tạo QR từ app công đức/CTV
3. Chờ >5s — xác nhận chưa auto Pay
4. Pay thủ công hoặc bỏ
5. Bật lại auto-pay mặc định (D-05)`,
    expectedResult: "Không auto-pay khi tắt. Settings trả mặc định ON ~3s cuối case.",
    technique: "ST",
    coverage: "Settings",
  }),
  tc({
    id: "MK_24",
    ref: "EG · sai chữ ký",
    caseName: "[Mock VTB] Kịch bản notify sai chữ ký — app không chuyển Thành công oan",
    priority: "P0",
    prerequisites: `${PRE}; ${MOCK}`,
    testData: "Scenario sai chữ ký trên mock Home/Settings",
    steps: `1. Chọn kịch bản sai chữ ký
2. Tạo giao dịch QR từ app
3. Quan sát mock + app
4. Trả scenario mặc định`,
    expectedResult: "App không Thành công khi Penny từ chối. Mock trả default.",
    technique: "EG",
    coverage: "Negative pay",
  }),
  tc({
    id: "MK_25",
    ref: "EG · trùng transId",
    caseName: "[Mock VTB] Gửi lại notify trùng transId — không nhân đôi doanh thu phía app (quan sát)",
    priority: "P1",
    prerequisites: `${PRE}; ${MOCK}`,
    testData: "Giao dịch đã thành công; nút Gửi lại trên Transactions",
    steps: `1. Có GD Thành công
2. Gửi lại notify
3. Đối chiếu số lần ghi nhận trên app/admin
4. Cleanup cấu hình`,
    expectedResult: "Không tạo thêm khoản thu trùng. Hành vi idempotent hoặc báo trùng.",
    technique: "EG",
    coverage: "Idempotency",
  }),
  tc({
    id: "MK_26",
    ref: "Balance CK",
    caseName: "[Mock VTB] Balance CK trực tiếp đúng STK nhận — mock ghi nhận giao dịch",
    priority: "P1",
    prerequisites: MOCK,
    testData: "STK nhận quan sát trên cấu hình (vd product 116002680669 chỉ khi đúng env); số nhỏ",
    steps: `1. Mở Balance
2. Chọn Client đúng
3. CK số nhỏ vào STK cấu hình UAT
4. Xem lịch sử mock
5. Không assert NH thật (D-06)`,
    expectedResult: "Mock ghi nhận CK. Không kỳ vọng tiền vào NH production.",
    technique: "EP",
    coverage: "Balance",
  }),
  tc({
    id: "MK_27",
    ref: "Cleanup Settings",
    caseName: "[Mock VTB] Cuối phiên — Settings về auto-pay mặc định và Client đúng",
    priority: "P0",
    prerequisites: MOCK,
    testData: "Checklist cleanup",
    steps: `1. Mở Settings
2. Xác nhận auto-pay ON ~3s
3. Client đúng tenant đang test
4. Chụp ảnh xác nhận`,
    expectedResult: "Đúng mặc định D-05. Sai → Fail cleanup (blocker phiên sau).",
    technique: "CL",
    coverage: "Cleanup",
  }),
];

const CD_QR = [
  tc({
    id: "CD_33",
    ref: "Public CD · ST",
    caseName: "[Công đức online] Form public → tạo QR → mock pay → trạng thái thành công trên UI",
    priority: "P0",
    prerequisites: `${PUBLIC}; ${MOCK}; auto-pay ON`,
    testData: "donorName QA-AUTOTEST-D-CD33; amount hợp lệ min UI; #dt-cong-duc hoặc /cong-duc",
    steps: `1. Mở form công đức public
2. Điền data → Tạo QR
3. Chờ auto-pay / Pay mock
4. Quan sát UI thành công
5. Cleanup Settings mock`,
    expectedResult: "Có QR; sau pay UI báo thành công/cảm ơn. Fingerprint đủ URL app+mock (E-02).",
    technique: "ST",
    coverage: "E2E pay",
  }),
  tc({
    id: "CD_34",
    ref: "Public CD · validate",
    caseName: "[Công đức online] Thiếu tên hoặc tiền < min — không tạo QR",
    priority: "P0",
    prerequisites: PUBLIC,
    testData: "Một invalid: tên trống HOẶC tiền < min UI",
    steps: `1. Submit invalid
2. Quan sát
3. Không có captcha trên product — ghi nhận (L-30/audit)`,
    expectedResult: "Không tạo QR; validation VI. Min đọc từ UI — không bịa.",
    technique: "EG",
    coverage: "Validation",
  }),
  tc({
    id: "CD_35",
    ref: "Public CD · ẩn danh",
    caseName: "[Công đức online] Chọn Ẩn danh — alert/bảng vàng copy đúng rule UI (L-10 nếu còn)",
    priority: "P1",
    prerequisites: PUBLIC,
    testData: "Ẩn danh ON",
    steps: `1. Bật Ẩn danh
2. Quan sát alert/helper
3. Tạo QR nếu cho phép
4. Cleanup nếu phát sinh GD`,
    expectedResult: "Có thông báo hành vi ẩn danh theo UI. QR vẫn tạo được nếu rule cho.",
    technique: "EP",
    coverage: "UX",
  }),
  tc({
    id: "CD_36",
    ref: "Public CD · Hủy",
    caseName: "[Công đức online] Đóng form giữa chừng sau khi nhập — không tạo GD",
    priority: "P2",
    prerequisites: PUBLIC,
    testData: "Form dirty",
    steps: `1. Nhập một phần
2. Điều hướng away / đóng
3. Kiểm tra không QR/GD mới`,
    expectedResult: "Không phát sinh QR/GD. Confirm leave nếu có (OBS).",
    technique: "EG",
    coverage: "Cancel",
  }),
];

/* ===================== BATCH D ===================== */
const DTN = [
  tc({
    id: "DTN_19",
    ref: "Điểm TN · CRUD",
    caseName: "[Điểm tiếp nhận] Tạo điểm mới QA — hiện lưới với trạng thái Đang dùng",
    priority: "P0",
    prerequisites: PRE,
    testData: "Tên QA-AUTOTEST-D-DTN19; mã tự sinh hoặc nhập unique",
    steps: `1. Mở DiemTiepNhan
2. Tạo điểm
3. Tìm trên lưới
4. Cleanup xóa/ẩn điểm QA`,
    expectedResult: "Điểm mới có trên lưới. Cleanup OK.",
    technique: "EP",
    coverage: "CRUD",
  }),
  tc({
    id: "DTN_20",
    ref: "Điểm TN · trùng mã",
    caseName: "[Điểm tiếp nhận] Tạo trùng mã điểm — chặn",
    priority: "P0",
    prerequisites: PRE_RO,
    testData: "Mã đã tồn tại",
    steps: `1. Tạo điểm với mã trùng
2. Lưu
3. Quan sát`,
    expectedResult: "Không tạo trùng; msg rõ. Mã chỉ đọc sau tạo → Not test phần nhập mã.",
    technique: "EG",
    coverage: "Validation",
  }),
  tc({
    id: "DTN_21",
    ref: "Điểm TN · tạm ẩn",
    caseName: "[Điểm tiếp nhận] Đổi trạng thái Tạm ẩn — CTV không chọn được điểm này",
    priority: "P0",
    prerequisites: PRE,
    testData: "Điểm QA đổi Tạm ẩn",
    steps: `1. Đặt điểm QA = Tạm ẩn
2. Mở CTV — kiểm tra dropdown điểm
3. Trả trạng thái / cleanup`,
    expectedResult: "Điểm không còn trong danh sách chọn CTV (hoặc disabled).",
    technique: "ST",
    coverage: "State",
  }),
  tc({
    id: "DTN_22",
    ref: "EG · thiếu tên",
    caseName: "[Điểm tiếp nhận] Thiếu tên điểm — không lưu",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Tên trống",
    steps: `1. Form tạo — thiếu tên
2. Lưu`,
    expectedResult: "Validation; không tạo.",
    technique: "EG",
    coverage: "Validation",
  }),
  tc({
    id: "DTN_23",
    ref: "UI · field thừa",
    caseName: "[Điểm tiếp nhận] Popup tạo — không còn field thừa «Thứ tự»/«Biểu tượng» nếu đã chốt bỏ (L-23)",
    priority: "P2",
    prerequisites: PRE_RO,
    testData: "Form tạo điểm",
    steps: `1. Mở popup tạo
2. Liệt kê field
3. Đối chiếu quyết định UI hiện tại`,
    expectedResult: "Field đúng scope hiện tại. Còn field thừa đã chốt bỏ → Fail.",
    technique: "CL",
    coverage: "UI",
  }),
];

const CNCD = [
  tc({
    id: "CNCD_14",
    ref: "Chờ nhập · EP",
    caseName: "[Chờ nhập từ công đức] Nhập kho một dòng chờ — trạng thái chuyển Đã nhập",
    priority: "P0",
    prerequisites: PRE,
    testData: "Dòng chờ có sẵn hoặc tạo từ phiếu HV QA",
    steps: `1. Mở ChoNhapCongDuc
2. Chọn dòng chờ → Nhập kho
3. Điền loại HV nếu hỏi
4. Xác nhận
5. Đối chiếu kho`,
    expectedResult: "Dòng không còn Chờ (hoặc Đã nhập). Kho có tăng tương ứng.",
    technique: "ST",
    coverage: "Happy path",
  }),
  tc({
    id: "CNCD_15",
    ref: "Chờ nhập · từ chối",
    caseName: "[Chờ nhập từ công đức] Từ chối dòng chờ — có lý do; không vào kho",
    priority: "P1",
    prerequisites: PRE,
    testData: "Dòng chờ; lý do QA-AUTOTEST-D-CNCD15",
    steps: `1. Từ chối dòng
2. Nhập lý do nếu bắt buộc
3. Kiểm tra kho không tăng`,
    expectedResult: "Từ chối OK; kho không tăng. Thiếu control từ chối → Not test.",
    technique: "EP",
    coverage: "Negative path",
  }),
  tc({
    id: "CNCD_16",
    ref: "EG · thiếu loại",
    caseName: "[Chờ nhập từ công đức] Nhập kho khi thiếu loại hiện vật — chặn",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Form thiếu loại HV",
    steps: `1. Thử nhập kho bỏ trống loại
2. Quan sát`,
    expectedResult: "Không nhập; validation. Field loại không có → Not test.",
    technique: "EG",
    coverage: "Validation",
  }),
  tc({
    id: "CNCD_17",
    ref: "Filter",
    caseName: "[Chờ nhập từ công đức] Lọc theo trạng thái Chờ — chỉ còn dòng chờ",
    priority: "P2",
    prerequisites: PRE_RO,
    testData: "Filter trạng thái",
    steps: `1. Lọc Chờ
2. Đối chiếu cột trạng thái`,
    expectedResult: "Mọi dòng là Chờ. Không filter → Not test.",
    technique: "EP",
    coverage: "Filter",
  }),
];

const HVK = [
  tc({
    id: "HVK_36",
    ref: "Kho · tồn",
    caseName: "[Kho hiện vật] Tồn kho sau nhập QA — số lượng tăng đúng",
    priority: "P0",
    prerequisites: PRE,
    testData: "Loại HV + số lượng nhập QA-AUTOTEST-D-HVK36",
    steps: `1. Ghi tồn trước
2. Nhập kho số N
3. Ghi tồn sau
4. Cleanup xuất/đảo nếu có`,
    expectedResult: "Tồn sau = trước + N.",
    technique: "ST",
    coverage: "Happy path",
  }),
  tc({
    id: "HVK_37",
    ref: "Kho · xuất",
    caseName: "[Kho hiện vật] Xuất kho số ≤ tồn — tồn giảm đúng",
    priority: "P0",
    prerequisites: PRE,
    testData: "Xuất n ≤ tồn",
    steps: `1. Ghi tồn
2. Xuất n
3. Đối chiếu`,
    expectedResult: "Tồn giảm đúng n. Xuất > tồn → case riêng.",
    technique: "EP",
    coverage: "Happy path",
  }),
  tc({
    id: "HVK_38",
    ref: "EG · xuất vượt",
    caseName: "[Kho hiện vật] Xuất > tồn — chặn",
    priority: "P0",
    prerequisites: PRE_RO,
    testData: "Số xuất = tồn + 1",
    steps: `1. Thử xuất vượt
2. Quan sát`,
    expectedResult: "Không xuất; validation. Tồn không đổi.",
    technique: "EG",
    coverage: "Validation",
  }),
  tc({
    id: "HVK_39",
    ref: "Filter",
    caseName: "[Kho hiện vật] Lọc/tìm theo tên loại — danh sách khớp",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Từ khóa tên loại đang có",
    steps: `1. Search/lọc
2. Đối chiếu`,
    expectedResult: "Kết quả chứa từ khóa. Empty khi không có.",
    technique: "EP",
    coverage: "Filter",
  }),
  tc({
    id: "HVK_40",
    ref: "Export",
    caseName: "[Kho hiện vật] Xuất Excel danh mục tồn — file tải được",
    priority: "P2",
    prerequisites: PRE_RO,
    testData: "Nút xuất nếu có",
    steps: `1. Xuất
2. Mở file
3. Không nút → Not test`,
    expectedResult: "File OK hoặc Not test.",
    technique: "EP",
    coverage: "Export",
  }),
];

const LHV = [
  tc({
    id: "LHV_01",
    ref: "Loại HV · CRUD",
    caseName: "[Loại hiện vật] Tạo loại QA — có trên danh sách",
    priority: "P0",
    prerequisites: PRE,
    testData: "Tên QA-AUTOTEST-D-LHV01",
    steps: `1. Tạo loại
2. Tìm trên lưới
3. Cleanup xóa nếu cho phép`,
    expectedResult: "Loại mới xuất hiện. Cleanup OK hoặc đánh dấu tạm.",
    technique: "EP",
    coverage: "CRUD",
  }),
  tc({
    id: "LHV_02",
    ref: "EG · trùng tên",
    caseName: "[Loại hiện vật] Tạo trùng tên — chặn",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Tên đã có",
    steps: `1. Tạo trùng tên
2. Lưu`,
    expectedResult: "Không tạo trùng; msg.",
    technique: "EG",
    coverage: "Validation",
  }),
  tc({
    id: "LHV_03",
    ref: "EG · xóa đang dùng",
    caseName: "[Loại hiện vật] Xóa loại đang được kho/phiếu dùng — chặn hoặc cảnh báo",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Loại đang có tồn/tham chiếu",
    steps: `1. Thử xóa loại đang dùng
2. Quan sát`,
    expectedResult: "Không xóa silent. Có chặn/cảnh báo.",
    technique: "EG",
    coverage: "Referential integrity",
  }),
  tc({
    id: "LHV_04",
    ref: "Sửa tên",
    caseName: "[Loại hiện vật] Đổi tên loại QA — tên mới hiện trên lưới",
    priority: "P2",
    prerequisites: PRE,
    testData: "QA-AUTOTEST-D-LHV04 → …-EDIT",
    steps: `1. Sửa tên
2. Lưu
3. Verify
4. Cleanup`,
    expectedResult: "Tên mới hiển thị đúng.",
    technique: "ST",
    coverage: "CRUD",
  }),
];

/* ===================== BATCH E ===================== */
const BV = [
  tc({
    id: "QT_68",
    ref: "Bảng vàng · filter",
    caseName: "[Bảng vàng] Lọc theo tháng/kỳ — danh sách khớp kỳ chọn (L-11 hướng tháng)",
    priority: "P0",
    prerequisites: PRE_RO,
    testData: "Kỳ/tháng có dữ liệu",
    steps: `1. Mở BangVang
2. Chọn kỳ/tháng
3. Đối chiếu
4. Ghi nhận UI đang kỳ hay tháng`,
    expectedResult: "Danh sách thuộc kỳ đã chọn. Lệch rule tháng vs quý → ghi bug/tiếp L-11.",
    technique: "EP",
    coverage: "Filter",
  }),
  tc({
    id: "QT_69",
    ref: "Bảng vàng · sao",
    caseName: "[Bảng vàng] Toggle hiển thị sao — không 500 (L-15)",
    priority: "P0",
    prerequisites: PRE_RO,
    testData: "Dòng có ngôi sao",
    steps: `1. Toggle sao/hiển thị
2. Quan sát UI/HTTP
3. F5 kiểm tra persist nếu có`,
    expectedResult: "Không 500. Trạng thái nhất quán.",
    technique: "EG",
    coverage: "Stability",
  }),
  tc({
    id: "QT_70",
    ref: "Bảng vàng · ẩn danh",
    caseName: "[Bảng vàng] Dòng ẩn danh hiển thị đúng copy (không lộ họ tên)",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Có dòng ẩn danh trên bảng",
    steps: `1. Tìm dòng ẩn danh
2. Đọc nhãn hiển thị`,
    expectedResult: "Không hiện họ tên thật; đúng copy ẩn danh theo UI.",
    technique: "EP",
    coverage: "Privacy",
  }),
  tc({
    id: "QT_71",
    ref: "Bảng vàng · export",
    caseName: "[Bảng vàng] Xuất danh sách (nếu có) — file OK",
    priority: "P2",
    prerequisites: PRE_RO,
    testData: "Nút xuất",
    steps: `1. Xuất
2. Mở file
3. Không nút → Not test`,
    expectedResult: "File OK hoặc Not test.",
    technique: "EP",
    coverage: "Export",
  }),
];

const BCR = [
  tc({
    id: "BCR_01",
    ref: "BCTC · mở",
    caseName: "[Báo cáo tài chính] Mở màn — có kỳ/bộ lọc và vùng báo cáo",
    priority: "P0",
    prerequisites: PRE_RO,
    testData: "Path báo cáo tài chính trên menu",
    steps: `1. Mở báo cáo
2. Quan sát control kỳ + bảng/biểu đồ
3. Chụp ảnh`,
    expectedResult: "Trang load 200; có vùng dữ liệu hoặc empty rõ.",
    technique: "EP",
    coverage: "Smoke",
  }),
  tc({
    id: "BCR_02",
    ref: "BCTC · kỳ",
    caseName: "[Báo cáo tài chính] Đổi kỳ — số liệu đổi theo kỳ (không giữ kỳ cũ)",
    priority: "P0",
    prerequisites: PRE_RO,
    testData: "2 kỳ khác nhau",
    steps: `1. Chọn kỳ A — ghi nhận số
2. Chọn kỳ B — ghi nhận số
3. So sánh`,
    expectedResult: "Số liệu/khung phản ánh kỳ B. Lỗi giữ số kỳ A → Fail.",
    technique: "ST",
    coverage: "Filter",
  }),
  tc({
    id: "BCR_03",
    ref: "BCTC · export",
    caseName: "[Báo cáo tài chính] Xuất báo cáo — file tải được",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Nút xuất",
    steps: `1. Xuất
2. Mở file
3. Không nút → Not test`,
    expectedResult: "File OK hoặc Not test.",
    technique: "EP",
    coverage: "Export",
  }),
  tc({
    id: "BCR_04",
    ref: "BCTC · empty",
    caseName: "[Báo cáo tài chính] Kỳ không có dữ liệu — empty state VI",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Kỳ trống nếu chọn được",
    steps: `1. Chọn kỳ trống
2. Quan sát`,
    expectedResult: "Empty/msg VI; không 500. Không chọn được kỳ trống → Not test.",
    technique: "EG",
    coverage: "Empty",
  }),
];

const KTC = [
  tc({
    id: "KTC_01",
    ref: "Kỳ TC · mở",
    caseName: "[Kỳ tài chính] Tạo/mở kỳ QA — hiện danh sách kỳ",
    priority: "P0",
    prerequisites: PRE,
    testData: "Kỳ QA-AUTOTEST-D-KTC01 (nếu UI cho tạo)",
    steps: `1. Mở kỳ tài chính
2. Tạo kỳ QA hoặc chọn kỳ đang mở
3. Verify
4. Không cho tạo → Not test phần tạo`,
    expectedResult: "Kỳ hiển thị đúng trạng thái Mở.",
    technique: "EP",
    coverage: "Happy path",
  }),
  tc({
    id: "KTC_02",
    ref: "Kỳ TC · khóa",
    caseName: "[Kỳ tài chính] Khóa/đóng kỳ — không tạo thu/chi mới vào kỳ đã khóa",
    priority: "P0",
    prerequisites: PRE,
    testData: "Kỳ có thể khóa (không khóa kỳ production đang dùng nếu rủi ro — dùng kỳ QA)",
    steps: `1. Khóa kỳ QA
2. Thử tạo thu/chi gán kỳ đó
3. Quan sát
4. Mở lại kỳ nếu cần cleanup`,
    expectedResult: "Không ghi mới vào kỳ khóa. Cảnh báo rõ.",
    technique: "ST",
    coverage: "State",
  }),
  tc({
    id: "KTC_03",
    ref: "EG · trùng kỳ",
    caseName: "[Kỳ tài chính] Tạo kỳ trùng khoảng/ngày — chặn",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Khoảng trùng kỳ có sẵn",
    steps: `1. Thử tạo trùng
2. Quan sát
3. Không tạo được kỳ → Not test`,
    expectedResult: "Chặn trùng. Không hỗ trợ tạo → Not test.",
    technique: "EG",
    coverage: "Validation",
  }),
];

const TKN = [
  tc({
    id: "TKN_01",
    ref: "STK · CRUD",
    caseName: "[Tài khoản nhận] Thêm STK QA — có trên danh sách",
    priority: "P0",
    prerequisites: PRE,
    testData: "Số TK test không phải TK thật khách; tên QA-AUTOTEST-D-TKN01",
    steps: `1. Mở TaiKhoan nhận
2. Thêm STK
3. Verify lưới
4. Cleanup xóa STK QA`,
    expectedResult: "STK QA có trên list. Cleanup xóa được.",
    technique: "EP",
    coverage: "CRUD",
  }),
  tc({
    id: "TKN_02",
    ref: "EG · số TK trống",
    caseName: "[Tài khoản nhận] Thiếu số tài khoản — không lưu",
    priority: "P0",
    prerequisites: PRE_RO,
    testData: "Số TK trống",
    steps: `1. Form thêm — thiếu số TK
2. Lưu`,
    expectedResult: "Validation; không tạo.",
    technique: "EG",
    coverage: "Validation",
  }),
  tc({
    id: "TKN_03",
    ref: "ST · mặc định",
    caseName: "[Tài khoản nhận] Đặt STK mặc định nhận — chỉ 1 mặc định (nếu UI có)",
    priority: "P1",
    prerequisites: PRE,
    testData: "2 STK; đặt mặc định lần lượt; trả lại mặc định cũ cuối case",
    steps: `1. Đặt STK A mặc định
2. Đặt STK B mặc định
3. Kiểm tra chỉ B là mặc định
4. Restore mặc định ban đầu`,
    expectedResult: "Chỉ một mặc định. Cleanup restore. Không có cờ mặc định → Not test.",
    technique: "ST",
    coverage: "Business rule",
  }),
  tc({
    id: "TKN_04",
    ref: "EG · trùng STK",
    caseName: "[Tài khoản nhận] Thêm trùng số TK — chặn",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Số TK đã có",
    steps: `1. Thêm trùng
2. Lưu`,
    expectedResult: "Không trùng; msg.",
    technique: "EG",
    coverage: "Validation",
  }),
];

async function main() {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  const log = [];
  const added = {};

  const jobs = [
    ["DT-Quan-ly-cong-duc", "DT-Quan-ly-cong-duc › [DEEP A] Gap sâu 2026-12-16 · QA tất cả A–E", QT_CD],
    ["Tiep-nhan-CTV", "Tiep-nhan-CTV › [DEEP A] Gap sâu 2026-12-16", TN_CTV],
    ["Man-hinh-khach", "Man-hinh-khach › [DEEP A] Gap sâu 2026-12-16", KH],
    ["Tra-cuu-CD", "Tra-cuu-CD › [DEEP A] Gap sâu 2026-12-16", TCU],
    ["DT-Quan-ly-thu", "DT-Quan-ly-thu › [DEEP B] Gap sâu 2026-12-16", THU],
    ["DT-Quan-ly-chi", "DT-Quan-ly-chi › [DEEP B] Gap sâu 2026-12-16", CHI],
    ["DT-Quy", "DT-Quy › [DEEP B] Gap sâu 2026-12-16", QUY],
    ["DT-Doi-soat-ket", "DT-Doi-soat-ket › [DEEP B] Gap sâu 2026-12-16", DSK],
    ["DT-Hom-cong-duc", "DT-Hom-cong-duc › [DEEP B] Gap sâu 2026-12-16", HOM],
    ["DT-Cau-hinh-QR-Thanh-toan", "DT-Cau-hinh-QR-Thanh-toan › [DEEP C] Gap sâu 2026-12-16", CHVH],
    ["Mock-VTB", "Mock-VTB › [DEEP C] Gap sâu 2026-12-16", MK],
    ["ARCHIVE_Cong-duc-QR", "ARCHIVE_Cong-duc-QR › [DEEP C] Public QR E2E 2026-12-16", CD_QR],
    ["DT-Diem-tiep-nhan", "DT-Diem-tiep-nhan › [DEEP D] Gap sâu 2026-12-16", DTN],
    ["DT-Cho-nhap-tu-cong-duc", "DT-Cho-nhap-tu-cong-duc › [DEEP D] Gap sâu 2026-12-16", CNCD],
    ["DT-Kho-hien-vat", "DT-Kho-hien-vat › [DEEP D] Gap sâu 2026-12-16", HVK],
    ["DT-Loai-hien-vat", "DT-Loai-hien-vat › [DEEP D] Gap sâu 2026-12-16", LHV],
    ["DT-Bang-vang-cong-duc", "DT-Bang-vang-cong-duc › [DEEP E] Gap sâu 2026-12-16", BV],
    ["DT-Bao-cao-tai-chinh", "DT-Bao-cao-tai-chinh › [DEEP E] Gap sâu 2026-12-16", BCR],
    ["DT-Ky-tai-chinh", "DT-Ky-tai-chinh › [DEEP E] Gap sâu 2026-12-16", KTC],
    ["DT-Tai-khoan-nhan", "DT-Tai-khoan-nhan › [DEEP E] Gap sâu 2026-12-16", TKN],
  ];

  for (const [sheet, title, cases] of jobs) {
    const n = await appendBlock(wb.getWorksheet(sheet), title, cases, log);
    added[sheet] = n;
  }

  await wb.xlsx.writeFile(XLSX);
  const total = Object.values(added).reduce((a, b) => a + b, 0);
  console.log(JSON.stringify({ total, added, skipped: log.filter((x) => x.startsWith("SKIP")).length }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

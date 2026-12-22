/**
 * W3-A gap sâu — user «gen» = Duyệt W3-A, gen (2026-12-15)
 */
import ExcelJS from "exceljs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const XLSX = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "testcase_CongDuc.xlsx"
);

const UAT = "UAT https://congduclangson.ddns.net/denkycung mở được";
const ADMIN = `${UAT}; đăng nhập alias host_admin; domain Di tích`;
const CLEAN =
  "Tạo mới tiền tố QA-AUTOTEST-A-; cleanup + verify đã mất sau case (D-01/D-02)";
const PRE = `${ADMIN}; ${CLEAN}`;
const PRE_RO = `${ADMIN}; không phá cấu hình dùng chung nếu không hoàn tác được`;
const PRE_CTV = `${UAT}; /tiep-nhan-cong-duc; ${CLEAN}`;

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
    fgColor: { argb: "FFC6EFCE" },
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
  let rowNum = (ws.lastRow?.number || 1) + 1;
  writeGroup(ws, rowNum, groupTitle);
  rowNum++;
  let n = 0;
  for (const t of cases) {
    if (findRow(ws, t.id)) {
      log.push(`SKIP ${t.id}`);
      continue;
    }
    writeTc(ws, rowNum, t);
    rowNum++;
    n++;
    log.push(`ADD ${t.id}`);
  }
  return n;
}

function supersede(ws, id, target, log) {
  const f = findRow(ws, id);
  if (!f) {
    log.push(`SUPER miss ${id}`);
    return;
  }
  const old = String(f.r.getCell(3).value || "");
  if (old.includes("[ĐÃ GỘP")) {
    log.push(`SUPER already ${id}`);
    return;
  }
  set(f.r, 3, `[ĐÃ GỘP→${target}] ${old}`);
  set(f.r, 2, target);
  set(
    f.r,
    7,
    `1. Không chạy gộp trên case này
2. Chạy ${target}
3. Đánh dấu Not test tại đây`
  );
  set(
    f.r,
    8,
    `Not test. Nguồn sự thật: ${target}. Tránh chạy trùng.`
  );
  set(f.r, 10, "Superseded");
  f.r.commit();
  log.push(`SUPER ${id}`);
}

const DTN = [
  {
    id: "DTN_11",
    ref: "CHVH_01 · R-38 Tạo",
    caseName:
      "[Điểm tiếp nhận] Tạo mới điểm QA-AUTOTEST-A — hiện CTV + có mã tự động",
    priority: "P0",
    prerequisites: PRE,
    testData: "Tên QA-AUTOTEST-A-DTN-11; trạng thái Đang hoạt động",
    steps: `1. Thêm điểm — tên QA-AUTOTEST-A-DTN-11
2. Lưu — ghi mã điểm (readonly)
3. Mở /tiep-nhan-cong-duc — thấy điểm
4. Cleanup (xóa) sau các case phụ thuộc nếu chạy lẻ`,
    expectedResult:
      "Tạo thành công; mã tự sinh không nhập tay; điểm hiện trên CTV. Cleanup verify mất (hoặc giữ nếu chuỗi case — ghi rõ).",
    technique: "ST",
    coverage: "Happy path",
  },
  {
    id: "DTN_12",
    ref: "CHVH_01 · R-38 Sửa",
    caseName:
      "[Điểm tiếp nhận] Sửa tên điểm QA-AUTOTEST-A — CTV và kiosk phản ánh tên mới",
    priority: "P0",
    prerequisites: PRE,
    testData: "Tạo điểm QA-AUTOTEST-A-DTN-12 rồi đổi tên thành …-EDIT",
    steps: `1. Tạo điểm mới
2. Sửa tên → …-EDIT — Lưu
3. CTV thấy tên mới
4. Mở kiosk pointId — tên khớp
5. Cleanup`,
    expectedResult: "Tên mới hiện CTV + kiosk. pointId không đổi. Cleanup xong.",
    technique: "ST",
    coverage: "Happy path",
  },
  {
    id: "DTN_13",
    ref: "CHVH_01 · R-38 Xóa",
    caseName:
      "[Điểm tiếp nhận] Xóa điểm QA-AUTOTEST-A — biến mất CTV; kiosk cũ không còn hợp lệ",
    priority: "P0",
    prerequisites: PRE,
    testData: "Tạo điểm chỉ để xóa QA-AUTOTEST-A-DTN-13",
    steps: `1. Tạo điểm
2. Copy link kiosk / ghi pointId
3. Xóa điểm — xác nhận
4. CTV không còn điểm
5. Mở lại URL kiosk cũ — empty/lỗi rõ`,
    expectedResult:
      "Điểm biến mất danh sách + CTV. Kiosk cũ không hiện phiếu điểm đã xóa (empty/lỗi tiếng Việt).",
    technique: "ST",
    coverage: "Happy path",
  },
  {
    id: "DTN_14",
    ref: "Q-P03 · TN_CTV_05",
    caseName:
      "[Điểm tiếp nhận] Đặt Ngừng hoạt động — CTV không bắt đầu tiếp nhận được [PENDING Q-P03 nếu lệch]",
    priority: "P0",
    prerequisites: PRE,
    testData: "Điểm QA-AUTOTEST-A-DTN-14 → đổi Ngừng hoạt động",
    steps: `1. Tạo điểm Đang hoạt động
2. Sửa → Ngừng hoạt động — Lưu
3. Mở CTV — thử chọn / Bắt đầu tiếp nhận
4. Ghi nguyên văn UI
5. Cleanup (bật lại hoặc xóa)`,
    expectedResult:
      "CTV không cho tiếp nhận (disabled/ẩn/toast). Lệch hành vi → ghi OBS + [PENDING Q-P03]. Cleanup xong.",
    technique: "ST",
    coverage: "State transition",
  },
  {
    id: "DTN_15",
    ref: "EG whitespace",
    caseName:
      "[Điểm tiếp nhận] Tên chỉ khoảng trắng → không tạo được",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Tên = «   » (chỉ space)",
    steps: `1. Thêm điểm — tên chỉ khoảng trắng
2. Lưu`,
    expectedResult: "Không lưu; lỗi tiếng Việt (một invalid).",
    technique: "EG",
    coverage: "Validation",
  },
  {
    id: "DTN_16",
    ref: "K-02 XSS",
    caseName:
      "[Điểm tiếp nhận] Tên chứa `<script>alert(1)</script>` → không thực thi XSS",
    priority: "P1",
    prerequisites: PRE,
    testData: "QA-AUTOTEST-A-DTN-16 + payload XSS trong tên",
    steps: `1. Tạo điểm với payload XSS trong tên (hoặc bị validate)
2. Kiểm DOM/CTV không execute
3. Cleanup nếu tạo được`,
    expectedResult: "Không alert/script. Encode/escape hoặc từ chối.",
    technique: "EG",
    coverage: "Security",
  },
  {
    id: "DTN_17",
    ref: "⚠0 max length",
    caseName:
      "[Điểm tiếp nhận] Độ dài tên max — [PENDING ngưỡng] chỉ quan sát",
    priority: "P2",
    prerequisites: PRE_RO,
    testData: "Chuỗi dài thăm dò (vd 200–500 ký tự) — không bịa max đã chốt",
    steps: `1. Thử tên rất dài
2. Ghi nhận: cắt / lỗi / nhận
3. Không Pass/Fail theo số tự đặt`,
    expectedResult:
      "⚠ Không Pass/Fail theo ngưỡng chưa chốt. Ghi hành vi + hỏi PO max length. Cleanup nếu tạo được.",
    technique: "EG",
    coverage: "Pending clarification",
  },
  {
    id: "DTN_18",
    ref: "KH_12 · pointId",
    caseName:
      "[Điểm tiếp nhận] Sau Sửa tên — pointId/URL kiosk giữ nguyên, tên trên kiosk đổi",
    priority: "P1",
    prerequisites: PRE,
    testData: "QA-AUTOTEST-A-DTN-18; ghi pointId trước/sau sửa",
    steps: `1. Tạo điểm — copy URL kiosk / pointId
2. Sửa tên
3. So pointId và mở kiosk`,
    expectedResult: "pointId không đổi; kiosk hiện tên mới.",
    technique: "ST",
    coverage: "Cross-module",
  },
];

const CNCD = [
  {
    id: "CNCD_07",
    ref: "H3 · ST nhập một phần",
    caseName:
      "[Chờ nhập] Nhập kho một phần số lượng (nếu UI cho) — phần còn lại vẫn chờ [PENDING nếu không có]",
    priority: "P1",
    prerequisites: PRE,
    testData: "Dòng chờ SL≥2 từ CTV hiện vật QA-AUTOTEST-A-CNCD-07",
    steps: `1. CTV tạo hiện vật SL≥2
2. Chờ nhập — thử nhập một phần
3. Quan sát SL còn chờ
4. Cleanup / nhập hết + báo B (H3)`,
    expectedResult:
      "Nếu UI hỗ trợ: còn dòng chờ với SL còn lại. Không hỗ trợ → Not test / chỉ nhập đủ một lần (ghi nhận).",
    technique: "ST",
    coverage: "State transition",
  },
  {
    id: "CNCD_08",
    ref: "ST hủy/từ chối",
    caseName:
      "[Chờ nhập] Hủy / Từ chối dòng chờ (nếu có nút) — khỏi danh sách chờ, không vào kho",
    priority: "P1",
    prerequisites: PRE,
    testData: "Dòng chờ QA-AUTOTEST-A-CNCD-08",
    steps: `1. Có dòng chờ test
2. Bấm Hủy/Từ chối đúng nhãn UI
3. Xác nhận
4. Kiểm chờ + báo B không thấy trong kho`,
    expectedResult:
      "Hết khỏi chờ; không tăng kho. Không có nút → Not test + ảnh.",
    technique: "ST",
    coverage: "Happy path",
  },
  {
    id: "CNCD_09",
    ref: "EG",
    caseName:
      "[Chờ nhập] Bấm Nhập kho / Xác nhận khi chưa chọn dòng → lỗi hoặc no-op",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Không chọn dòng",
    steps: `1. Không chọn dòng
2. Bấm Nhập/Xác nhận
3. Quan sát`,
    expectedResult: "Không nhập ảo; thông báo hoặc nút disabled.",
    technique: "EG",
    coverage: "Validation",
  },
  {
    id: "CNCD_10",
    ref: "EG double-submit",
    caseName:
      "[Chờ nhập] Double-submit Nhập kho → một lần nhập, không nhân đôi kho",
    priority: "P1",
    prerequisites: PRE,
    testData: "Dòng chờ QA-AUTOTEST-A-CNCD-10; báo B đối chiếu kho nếu cần",
    steps: `1. Chọn dòng chờ
2. Double-click Nhập kho
3. Đối chiếu chờ hết 1 lần; H3 báo B kiểm SL kho`,
    expectedResult: "Một lần nhập; không nhân đôi SL kho.",
    technique: "EG",
    coverage: "Error guessing",
  },
  {
    id: "CNCD_11",
    ref: "DT loại hiện vật",
    caseName:
      "[Chờ nhập] Hiện vật phân loại chuẩn và loại Khác đều tạo được dòng chờ từ CTV",
    priority: "P1",
    prerequisites: PRE_CTV,
    testData: "Hai phiếu: loại chuẩn + Khác QA-AUTOTEST-A-CNCD-11",
    steps: `1. CTV hiện vật loại chuẩn → mở Chờ nhập thấy dòng
2. CTV loại Khác + tên → thấy dòng
3. Cleanup / nhập / hủy`,
    expectedResult: "Cả hai loại xuất hiện đúng phân loại trên chờ.",
    technique: "DT",
    coverage: "Decision table",
  },
  {
    id: "CNCD_12",
    ref: "H3 OBS",
    caseName:
      "[Chờ nhập · H3] Sau nhập kho — ghi bàn giao B kiểm Kho (A không Pass kho hộ B)",
    priority: "P0",
    prerequisites: PRE,
    testData: "Phiếu đã nhập từ CNCD_04/10; mã/SL gửi B",
    steps: `1. Hoàn tất nhập một dòng QA-AUTOTEST-A-
2. Ghi mã phiếu/SL/thời điểm vào chat/báo cáo H3
3. Không tự Pass case kho của B`,
    expectedResult:
      "A Pass phần «đã nhập khỏi chờ + đã bàn giao thông tin». Kết luận kho đúng/sai thuộc B (H3).",
    technique: "ST",
    coverage: "Cross-module",
  },
  {
    id: "CNCD_13",
    ref: "Q-CONGDUC-20",
    caseName:
      "[Chờ nhập] Ghi sổ hiện vật không qua NH — [PENDING Q-20] chỉ quan sát đường đi dữ liệu",
    priority: "P2",
    prerequisites: PRE_RO,
    testData: "Một phiếu hiện vật; không tạo giao dịch NH",
    steps: `1. Theo dõi từ CTV → Chờ nhập → (nhập kho)
2. Xác nhận không phát sinh QR/NH
3. Ghi đường đi`,
    expectedResult:
      "⚠ Không Pass/Fail mô hình sổ đến khi Q-20 chốt. Ghi nhận không đi NH.",
    technique: "ST",
    coverage: "Pending clarification",
  },
];

const MA = [
  {
    id: "MA_15",
    ref: "CHVH_11 · tách <0",
    caseName:
      "[Âm thanh] Âm lượng < 0 → không lưu / validate (một invalid) [ASSUMPTION range 0–100]",
    priority: "P1",
    prerequisites: `${PRE_RO}; snapshot; ★ MA_13 hoàn tác`,
    testData: "volume = -1",
    steps: `0. Snapshot
1. Nhập -1
2. Lưu
3. ★ Hoàn tác snapshot`,
    expectedResult:
      "Không nhận âm lượng âm. Nếu UI range khác 0–100 → BLOCKED SPEC / ghi range thật. Hoàn tác xong.",
    technique: "EG",
    coverage: "Validation",
  },
  {
    id: "MA_16",
    ref: "CHVH_11 · tách >100",
    caseName:
      "[Âm thanh] Âm lượng > 100 → không lưu / validate (một invalid) [ASSUMPTION]",
    priority: "P1",
    prerequisites: `${PRE_RO}; snapshot; ★ hoàn tác`,
    testData: "volume = 101",
    steps: `0. Snapshot
1. Nhập 101
2. Lưu
3. ★ Hoàn tác`,
    expectedResult:
      "Từ chối hoặc clamp có thông báo. Range UI khác → ghi thực tế. Hoàn tác xong.",
    technique: "EG",
    coverage: "Validation",
  },
  {
    id: "MA_17",
    ref: "CHVH_11 · tách chữ",
    caseName:
      "[Âm thanh] Âm lượng nhập chữ (abc) → không lưu",
    priority: "P1",
    prerequisites: `${PRE_RO}; snapshot; ★ hoàn tác`,
    testData: "volume = abc",
    steps: `0. Snapshot
1. Nhập abc
2. Lưu
3. ★ Hoàn tác`,
    expectedResult: "Validate tiếng Việt; không 5xx. Hoàn tác xong.",
    technique: "EG",
    coverage: "Validation",
  },
  {
    id: "MA_18",
    ref: "EP prefix/suffix",
    caseName:
      "[Âm thanh] Prefix/suffix có giá trị — Nghe thử phát kèm (quan sát); rồi hoàn tác",
    priority: "P1",
    prerequisites: `${PRE_RO}; snapshot; ★ hoàn tác`,
    testData: "prefix/suffix QA-AUTOTEST-A ngắn",
    steps: `0. Snapshot
1. Điền prefix/suffix test — Lưu
2. Nhập số tiền — Nghe thử
3. Quan sát có đọc kèm hay không (ghi nhận)
4. ★ Hoàn tác`,
    expectedResult:
      "Lưu được; Nghe thử không crash. Có/không đọc prefix: ghi nhận (thiếu spec chi tiết → không Fail oan). Hoàn tác khớp snapshot.",
    technique: "EP",
    coverage: "Positive",
  },
  {
    id: "MA_19",
    ref: "EP tự phát",
    caseName:
      "[Âm thanh] Bật/tắt «Tự phát» — Lưu + F5 giữ; ★ hoàn tác về snapshot",
    priority: "P1",
    prerequisites: `${PRE_RO}; snapshot`,
    testData: "Đảo trạng thái tự phát so với snapshot",
    steps: `0. Snapshot trạng thái Tự phát
1. Đảo ON/OFF — Lưu — F5
2. ★ Trả snapshot — F5`,
    expectedResult: "F5 giữ trạng thái thử; sau hoàn tác = snapshot.",
    technique: "ST",
    coverage: "Functional",
  },
  {
    id: "MA_20",
    ref: "EG số tiền chữ",
    caseName:
      "[Âm thanh] Nghe thử khi số tiền là chữ (abc) — không crash",
    priority: "P2",
    prerequisites: PRE_RO,
    testData: "amount = abc",
    steps: `1. Nhập abc vào số tiền
2. Nghe thử`,
    expectedResult: "Không crash; thông báo hoặc no-op.",
    technique: "EG",
    coverage: "Validation",
  },
  {
    id: "MA_21",
    ref: "EG số dài",
    caseName:
      "[Âm thanh] Nghe thử số tiền chuỗi rất dài — không treo trình duyệt",
    priority: "P2",
    prerequisites: PRE_RO,
    testData: "Chuỗi số ~30–40 chữ số (thăm dò, không bịa max)",
    steps: `1. Dán chuỗi số dài
2. Nghe thử — chờ ≤10s
3. Quan sát`,
    expectedResult:
      "Không treo vô hạn; có thể cắt/lỗi rõ. Ghi nhận. Không Pass/Fail theo ngưỡng độ dài chưa chốt.",
    technique: "EG",
    coverage: "Error guessing",
  },
];

async function main() {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  const log = [];

  const dtn = wb.getWorksheet("DT-Diem-tiep-nhan");
  const cncd = wb.getWorksheet("DT-Cho-nhap-tu-cong-duc");
  const ma = wb.getWorksheet("DT-Am-thanh-doc-so-tien");

  supersede(dtn, "CHVH_01", "DTN_11 / DTN_12 / DTN_13", log);
  supersede(ma, "CHVH_11", "MA_15 / MA_16 / MA_17", log);

  const n1 = await appendBlock(
    dtn,
    "DT-Diem-tiep-nhan › [ST][EG] Gap sâu W3-A đã duyệt 2026-12-15",
    DTN,
    log
  );
  const n2 = await appendBlock(
    cncd,
    "DT-Cho-nhap-tu-cong-duc › [ST][EG][DT] Gap sâu W3-A · H3 2026-12-15",
    CNCD,
    log
  );
  const n3 = await appendBlock(
    ma,
    "DT-Am-thanh-doc-so-tien › [EG][EP][ST] Gap sâu W3-A 2026-12-15",
    MA,
    log
  );

  await wb.xlsx.writeFile(XLSX);
  console.log(
    JSON.stringify({ added: { DTN: n1, CNCD: n2, MA: n3, total: n1 + n2 + n3 }, log }, null, 2)
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

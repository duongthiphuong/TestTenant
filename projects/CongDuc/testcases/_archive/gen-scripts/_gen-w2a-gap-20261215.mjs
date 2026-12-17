/**
 * W2-A gap sâu — duyệt «duyệt» = Duyệt W2-A, gen (2026-12-15)
 * DT-Quy · DT-Doi-soat-ket · Cong-khai-va-UI (thu–chi)
 * + Gộp TCQ_23/24 → DSK_*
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
  "Tạo mới tiền tố QA-AUTOTEST-A-; cleanup + verify đã mất / hoàn tác sau case (D-01/D-02)";
const PRE = `${ADMIN}; ${CLEAN}`;
const PRE_RO = `${ADMIN}; ưu tiên không phá số dư thật — dùng số nhỏ QA-AUTOTEST-A-`;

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

const QUY = [
  {
    id: "TCQ_28",
    ref: "TCQ_16 · Xuất Excel",
    caseName:
      "[Quỹ] Xuất Excel danh sách quỹ / sổ (nếu có nút Xuất) — file tải được, có dòng quỹ",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Nút Xuất Excel trên Quỹ hoặc Sổ quỹ",
    steps: `1. Mở /Admin/Merit/CongDuc/Quy
2. Nếu có Xuất/Export: bấm tải
3. Mở file — đọc header và ≥1 dòng
4. Không có nút → Not test + ảnh`,
    expectedResult:
      "File tải thành công (xlsx/csv); có dữ liệu quỹ. Không có control Xuất → Not test.",
    technique: "EP",
    coverage: "Export",
  },
  {
    id: "TCQ_29",
    ref: "D-08 · ST nộp một phần",
    caseName:
      "[Quỹ] Nộp tiền mặt → ngân hàng một phần số dư — TM giảm, TG tăng đúng số nộp",
    priority: "P0",
    prerequisites: PRE,
    testData:
      "Ghi số dư TM & TG trước; nộp số nhỏ dương < số dư TM (vd một phần); ghi chú QA-AUTOTEST-A-NOP-29",
    steps: `1. Ghi số dư Quỹ tiền mặt và Quỹ tiền gửi
2. Thực hiện Nộp tiền mặt vào ngân hàng với số < số dư TM
3. Xác nhận
4. Đối chiếu hai quỹ + Sổ quỹ
5. Cleanup/đối ứng nếu quy trình cho phép; không thì ghi số đã nộp để dọn tay`,
    expectedResult:
      "TM giảm đúng số nộp; TG tăng đúng số nộp; sổ quỹ có dòng khớp. Không bịa % phân bổ ngoài D-08.",
    technique: "ST",
    coverage: "Happy path",
  },
  {
    id: "TCQ_30",
    ref: "D-08 · ST nộp toàn bộ",
    caseName:
      "[Quỹ] Nộp toàn bộ số dư tiền mặt hiện có → TM về 0 (hoặc đúng số dư trước), TG tăng",
    priority: "P1",
    prerequisites: `${PRE}; số dư TM > 0. TM = 0 sẵn → BLOCKED DATA (tạo thu nhỏ trước)`,
    testData: "Nộp = đúng số dư TM đang hiện; QA-AUTOTEST-A-NOP-30",
    steps: `1. Ghi số dư TM
2. Nộp đúng bằng số dư đó
3. Đối chiếu TM/TG/sổ
4. Ghi nhận / hoàn tác nếu có`,
    expectedResult:
      "TM giảm hết phần đã nộp (thường về 0 nếu nộp hết); TG tăng đúng. Lệch → Fail.",
    technique: "ST",
    coverage: "Boundary-ish",
  },
  {
    id: "TCQ_31",
    ref: "EG hủy",
    caseName:
      "[Quỹ] Hủy / Đóng form Nộp giữa chừng — không phát sinh biến động quỹ",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Form nộp đã nhập số; bấm Hủy/Đóng/Esc theo UI",
    steps: `1. Ghi số dư TM/TG
2. Mở Nộp — nhập số QA
3. Hủy/Đóng không Xác nhận
4. Đối chiếu số dư`,
    expectedResult:
      "Số dư không đổi. Không có dòng sổ mới. Nút Hủy không có → Not test + ảnh.",
    technique: "EG",
    coverage: "Error guessing",
  },
  {
    id: "TCQ_32",
    ref: "TCQ_20 · EG",
    caseName:
      "[Quỹ] Điều chỉnh số dư — để trống «Lý do» → không lưu (một invalid)",
    priority: "P0",
    prerequisites: PRE_RO,
    testData: "Lý do trống; các field khác tối thiểu",
    steps: `1. Mở Điều chỉnh số dư
2. Để trống Lý do
3. Lưu`,
    expectedResult:
      "Không lưu; lỗi tiếng Việt tại/ gần Lý do. (Nếu UI không bắt buộc lý do → ghi OBS + PENDING PO, không Pass giả.)",
    technique: "EG",
    coverage: "Validation",
  },
  {
    id: "TCQ_33",
    ref: "TCQ_19 · EG",
    caseName:
      "[Quỹ] Ghi lãi ngân hàng — số tiền chữ (abc) → không lưu",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Số lãi = abc",
    steps: `1. Mở Ghi lãi
2. Nhập abc
3. Lưu`,
    expectedResult: "Không lưu; validate tiếng Việt. Không 5xx.",
    technique: "EG",
    coverage: "Validation",
  },
  {
    id: "TCQ_34",
    ref: "TCQ_19 · EG",
    caseName:
      "[Quỹ] Ghi lãi ngân hàng — số âm → không lưu [ASSUMPTION]",
    priority: "P1",
    prerequisites: PRE_RO,
    testData: "Số lãi = -1",
    steps: `1. Nhập -1 vào số lãi
2. Lưu
3. Ghi hành vi`,
    expectedResult:
      "Không chấp nhận số âm. Nếu lưu được → Fail. Không bịa trần lãi.",
    technique: "EG",
    coverage: "Validation",
  },
  {
    id: "TCQ_35",
    ref: "Q-CONGDUC-04",
    caseName:
      "[Quỹ] Tài khoản role thủ quỹ (không host_admin) thao tác được [PENDING Q-04]",
    priority: "P2",
    prerequisites:
      "Có alias thủ quỹ trong account.md. Thiếu → BLOCKED ACCOUNT — không bịa tài khoản.",
    testData: "alias thủ quỹ nếu có; chỉ đọc số dư hoặc thao tác tối thiểu theo quyền",
    steps: `1. Đăng nhập alias thủ quỹ
2. Mở Quỹ — thao tác đúng quyền mô tả (nếu có ma trận)
3. So với host_admin`,
    expectedResult:
      "⚠ Không Pass phần quyền đến khi Q-04 chốt. Có account: ghi nhận được/không được. Không account: BLOCKED ACCOUNT.",
    technique: "AUTHZ",
    coverage: "Authorization",
  },
];

const DSK = [
  {
    id: "DSK_08",
    ref: "EP khớp sổ",
    caseName:
      "[Đối soát két] Lập biên bản số đếm = số dư sổ quỹ tiền mặt — lưu thành công, ghi khớp",
    priority: "P0",
    prerequisites: PRE,
    testData:
      "Số đếm = số dư sổ/TM đang hiện trên UI; ghi chú QA-AUTOTEST-A-DSK-08",
    steps: `1. Đọc số dư/sổ TM tham chiếu trên màn
2. Nhập số đếm đúng bằng số đó
3. Lưu biên bản
4. Đọc lịch sử — trạng thái/ghi chú khớp
5. Cleanup nếu cho xóa`,
    expectedResult:
      "Lưu OK; lịch sử thể hiện khớp / không lệch (đúng nhãn UI). Cleanup hoặc ghi sót.",
    technique: "EP",
    coverage: "Happy path",
  },
  {
    id: "DSK_09",
    ref: "EP lệch thừa",
    caseName:
      "[Đối soát két] Số đếm > số sổ (lệch thừa) — hệ cho lưu kèm ghi nhận lệch hoặc chặn [PENDING PO]",
    priority: "P0",
    prerequisites: PRE,
    testData: "Số đếm = số sổ + số dương nhỏ; QA-AUTOTEST-A-DSK-09",
    steps: `1. Đọc số sổ
2. Nhập số đếm lớn hơn
3. Lưu
4. Ghi nguyên văn thông báo / trường lệch`,
    expectedResult:
      "⚠ Không tự Pass một nhánh. Ghi nhận: cho lưu có đánh dấu lệch HOẶC chặn. Chưa chốt PO → chỉ quan sát; đủ bằng chứng thì Pass đúng nhánh UI thực tế.",
    technique: "EP",
    coverage: "Pending clarification",
  },
  {
    id: "DSK_10",
    ref: "EP lệch thiếu",
    caseName:
      "[Đối soát két] Số đếm < số sổ (lệch thiếu) — ghi nhận lệch hoặc chặn [PENDING PO]",
    priority: "P0",
    prerequisites: PRE,
    testData: "Số đếm = max(0, số sổ − số nhỏ); QA-AUTOTEST-A-DSK-10",
    steps: `1. Đọc số sổ
2. Nhập số đếm nhỏ hơn
3. Lưu
4. Ghi nguyên văn`,
    expectedResult:
      "⚠ Giống DSK_09: quan sát cho lưu lệch / chặn. Không bịa quy tắc duyệt.",
    technique: "EP",
    coverage: "Pending clarification",
  },
  {
    id: "DSK_11",
    ref: "EG thập phân",
    caseName:
      "[Đối soát két] Số đếm thập phân (vd 1000.5) — chấp nhận hoặc từ chối rõ ràng",
    priority: "P2",
    prerequisites: PRE_RO,
    testData: "1000.5 (hoặc 1000,5 theo locale UI)",
    steps: `1. Nhập thập phân
2. Lưu
3. Ghi hành vi`,
    expectedResult:
      "Hoặc validate từ chối tiếng Việt, hoặc lưu đúng format tiền VN. Không 5xx. Hành vi mơ hồ → PENDING.",
    technique: "EG",
    coverage: "Validation",
  },
  {
    id: "DSK_12",
    ref: "EG leading zero",
    caseName:
      "[Đối soát két] Số đếm leading zero (vd 010000) — chuẩn hóa hoặc từ chối",
    priority: "P2",
    prerequisites: PRE_RO,
    testData: "010000",
    steps: `1. Nhập 010000
2. Lưu / blur field
3. Đọc giá trị hệ nhận`,
    expectedResult:
      "Chuẩn hóa thành 10000 hoặc báo lỗi. Không nhân đôi số vì leading zero.",
    technique: "EG",
    coverage: "Validation",
  },
  {
    id: "DSK_13",
    ref: "ST khóa biên bản",
    caseName:
      "[Đối soát két] Sau khi lưu — biên bản cũ không sửa được (hoặc có audit) [PENDING nếu UI khác]",
    priority: "P1",
    prerequisites: PRE,
    testData: "Biên bản QA-AUTOTEST-A vừa lưu",
    steps: `1. Lưu biên bản test
2. Mở lại từ lịch sử — thử Sửa
3. Ghi control có/không`,
    expectedResult:
      "Không sửa im lặng được; hoặc có Sửa kèm audit. Ghi nhận. UI cho sửa tự do không dấu vết → Fail hoặc PENDING PO.",
    technique: "ST",
    coverage: "State transition",
  },
  {
    id: "DSK_14",
    ref: "GRID lịch sử",
    caseName:
      "[Đối soát két] Lịch sử biên bản — phân trang hoặc cuộn tải thêm (nếu có)",
    priority: "P2",
    prerequisites: PRE_RO,
    testData: "Lịch sử có đủ trang (nếu ít dòng → Not test)",
    steps: `1. Mở lịch sử
2. Nếu có phân trang/«Xem thêm»: thao tác
3. Quan sát danh sách đổi`,
    expectedResult:
      "Trang sau khác trang trước hoặc Not test khi không đủ dữ liệu/control.",
    technique: "EP",
    coverage: "Grid",
  },
];

const UI = [
  {
    id: "UI_56",
    ref: "/cong-khai-thu-chi",
    caseName:
      "[Công khai thu–chi] Chọn kỳ không có dữ liệu — empty state tiếng Việt, không lỗi JS",
    priority: "P1",
    prerequisites: UAT,
    testData: "Kỳ/lọc không có giao dịch (thử các kỳ trên UI)",
    steps: `1. Mở /cong-khai-thu-chi
2. Chọn kỳ/lọc khả dĩ trống
3. Đọc UI + console`,
    expectedResult:
      "Empty state hoặc số 0 rõ ràng tiếng Việt; không crash/JS error đỏ. Không chọn được kỳ trống → Not test.",
    technique: "EP",
    coverage: "Negative",
  },
  {
    id: "UI_57",
    ref: "UI_08 · đối chiếu dòng",
    caseName:
      "[Công khai thu–chi] Đối chiếu 1 phiếu chi/thu QA-AUTOTEST-A trên Admin với dòng/public tổng",
    priority: "P0",
    prerequisites: `${UAT}; có phiếu Thu hoặc Chi QA-AUTOTEST-A- đã duyệt/chốt trên Admin (thiếu → tạo tối thiểu + cleanup)`,
    testData: "1 phiếu amount biết trước; alias host_admin đối chiếu Admin",
    steps: `1. Ghi mã/amount phiếu trên Admin Thu hoặc Chi
2. Mở công khai thu–chi — lọc kỳ tương ứng
3. Tìm dòng hoặc đối chiếu tổng có chứa amount
4. Cleanup phiếu test`,
    expectedResult:
      "Public phản ánh đúng amount (dòng hoặc tổng). Không thấy trong khi Admin đã chốt → Fail (trừ cache đã ghi ở UI_55).",
    technique: "ST",
    coverage: "Cross-module",
  },
  {
    id: "UI_58",
    ref: "CL responsive",
    caseName:
      "[Công khai thu–chi] Viewport 390×844 và 768×1024 không tràn ngang",
    priority: "P2",
    prerequisites: UAT,
    testData: "390×844; 768×1024",
    steps: `1. Mở trang ở 390 — đo scrollWidth vs clientWidth
2. Lặp ở 768
3. Chụp`,
    expectedResult: "scrollWidth ≤ clientWidth cả hai viewport; số liệu đọc được.",
    technique: "CL",
    coverage: "Responsive",
  },
  {
    id: "UI_59",
    ref: "EG query",
    caseName:
      "[Công khai thu–chi] Thăm dò query filter trên URL (nếu có) — không XSS/500",
    priority: "P2",
    prerequisites: UAT,
    testData: "Thêm ?q=<script>alert(1)</script> hoặc param lọc lạ nếu URL có filter",
    steps: `1. Quan sát URL khi đổi kỳ/lọc
2. Nếu có query param: gắn payload thăm dò
3. Tải trang — kiểm DOM/console`,
    expectedResult:
      "Không execute script; không 5xx. Không có param trên URL → Not test.",
    technique: "EG",
    coverage: "Security",
  },
  {
    id: "UI_60",
    ref: "OBS perf",
    caseName:
      "[Công khai thu–chi][OBS] Đo thời gian tải nội dung chính — không chấm SLA",
    priority: "P3",
    prerequisites: UAT,
    testData: "1 lần tải lạnh",
    steps: `1. Mở trang (cold)
2. Ghi ms đến khi tổng thu/chi hiện
3. Không Pass/Fail theo ngưỡng`,
    expectedResult:
      "Chỉ ghi số đo (OBS). Không có SLA trong spec → không chấm Pass/Fail hiệu năng.",
    technique: "CL",
    coverage: "Performance",
  },
];

async function appendBlock(ws, groupTitle, cases, log) {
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

async function mergeTcq2324(wb, log) {
  const ws = wb.getWorksheet("DT-Quy");
  for (const [id, target] of [
    ["TCQ_23", "DSK_02 / DSK_08"],
    ["TCQ_24", "DSK_03 / DSK_04 / DSK_05"],
  ]) {
    const f = findRow(ws, id);
    if (!f) {
      log.push(`MERGE miss ${id}`);
      continue;
    }
    const oldName = String(f.r.getCell(3).value || "");
    set(
      f.r,
      3,
      `[ĐÃ GỘP→${target}] ${oldName.replace(/^\[ĐÃ GỘP[^\]]*\]\s*/, "")}`
    );
    set(f.r, 2, `Sheet DT-Doi-soat-ket · ${target}`);
    set(
      f.r,
      7,
      `1. Không chạy case này trên sheet DT-Quy
2. Chạy các case ${target} trên sheet DT-Doi-soat-ket
3. Đánh dấu Not test tại đây`
    );
    set(
      f.r,
      8,
      `Not test trên DT-Quy. Nguồn sự thật: ${target} (DT-Doi-soat-ket). Tránh chạy trùng đối soát.`
    );
    set(f.r, 10, "Superseded");
    f.r.commit();
    log.push(`MERGE ${id}`);
  }
}

async function main() {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  const log = [];

  await mergeTcq2324(wb, log);

  const n1 = await appendBlock(
    wb.getWorksheet("DT-Quy"),
    "DT-Quy › [ST][EG][EP] Gap sâu W2-A đã duyệt 2026-12-15",
    QUY,
    log
  );
  const n2 = await appendBlock(
    wb.getWorksheet("DT-Doi-soat-ket"),
    "DT-Doi-soat-ket › [EP][ST][EG] Gap sâu W2-A đã duyệt 2026-12-15",
    DSK,
    log
  );
  const n3 = await appendBlock(
    wb.getWorksheet("Cong-khai-va-UI"),
    "Cong-khai-va-UI › [EP][ST][CL] Công khai thu–chi gap sâu W2-A 2026-12-15",
    UI,
    log
  );

  await wb.xlsx.writeFile(XLSX);
  console.log(JSON.stringify({ added: { Quy: n1, DSK: n2, UI: n3 }, log }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

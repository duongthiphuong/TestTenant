/**
 * W2-A Jordan #1–#7 — QA «tất cả» 2026-12-15
 */
import ExcelJS from "exceljs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const XLSX = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "testcase_CongDuc.xlsx"
);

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

async function main() {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  const log = [];

  const quy = wb.getWorksheet("DT-Quy");
  const dsk = wb.getWorksheet("DT-Doi-soat-ket");
  const ui = wb.getWorksheet("Cong-khai-va-UI");

  // ——— #1 TCQ_29, TCQ_30 snapshot + CLEANUP_FAILED ———
  {
    const f = findRow(quy, "TCQ_29");
    set(
      f.r,
      5,
      `UAT denkycung; host_admin; domain Di tích
⚠ Số nộp phải rất nhỏ (thỏa thuận QA lead) và ≤ số dư TM hiện có.
Bắt buộc snapshot số dư TM+TG trước; sau case ★ đối ứng/hoàn tác được thì mới Pass. Không hoàn tác được → CLEANUP_FAILED + báo Tester B.`
    );
    set(
      f.r,
      7,
      `0. Chụp snapshot số dư Quỹ tiền mặt + Quỹ tiền gửi (+ dòng sổ gần nhất)
1. Chọn số nộp nhỏ dương < số dư TM (ghi đúng số)
2. Thực hiện Nộp tiền mặt vào ngân hàng — ghi chú QA-AUTOTEST-A-NOP-29
3. Xác nhận
4. Đối chiếu hai quỹ + Sổ quỹ với số đã nộp
5. ★ Đối ứng/hoàn tác theo quy trình UI nếu có; không có → ghi CLEANUP_FAILED kèm snapshot vs hiện tại và báo B
6. Không để quỹ lệch im lặng`
    );
    set(
      f.r,
      8,
      "TM giảm đúng số nộp; TG tăng đúng số nộp; sổ khớp. Pass chỉ khi bước 5 hoàn tác được HOẶC đã ghi CLEANUP_FAILED rõ (không Pass nếu quỹ lệch mà không khai báo). Không bịa % ngoài D-08."
    );
    set(
      f.r,
      6,
      "Snapshot TM/TG trước; số nộp nhỏ QA-AUTOTEST-A-NOP-29; ★ hoàn tác/đối ứng bắt buộc"
    );
    f.r.commit();
    log.push("#1 TCQ_29");
  }
  {
    const f = findRow(quy, "TCQ_30");
    set(
      f.r,
      5,
      `UAT denkycung; host_admin
⚠ Nộp toàn bộ chỉ khi số dư TM đang là số nhỏ do chính case/fixture QA-AUTOTEST-A tạo (không «quét» sạch quỹ lớn của UAT).
TM lớn sẵn → BLOCKED DATA hoặc giảm phạm vi (chỉ nộp một phần = TCQ_29).
Snapshot trước + ★ đối ứng/hoàn tác; không được → CLEANUP_FAILED + báo B.`
    );
    set(
      f.r,
      7,
      `0. Snapshot TM+TG. Nếu TM lớn / không phải số test → dừng BLOCKED DATA (chuyển TCQ_29)
1. Đảm bảo TM hiện tại là số nhỏ kiểm soát được (fixture QA)
2. Nộp đúng bằng số dư TM đó — QA-AUTOTEST-A-NOP-30
3. Đối chiếu TM/TG/sổ
4. ★ Đối ứng/hoàn tác hoặc CLEANUP_FAILED + báo B`
    );
    set(
      f.r,
      8,
      "TM giảm hết phần đã nộp (về 0 nếu nộp hết số test); TG tăng đúng. Pass kèm hoàn tác/CLEANUP_FAILED khai báo. Quỹ production-like bị quét sạch → Fail quy trình."
    );
    set(f.r, 10, "State transition");
    set(
      f.r,
      6,
      "Chỉ khi TM = số nhỏ QA; snapshot; ★ hoàn tác/CLEANUP_FAILED"
    );
    f.r.commit();
    log.push("#1+#5 TCQ_30");
  }

  // ——— #2 DSK_09, DSK_10 P1 + ⚠ ———
  for (const id of ["DSK_09", "DSK_10"]) {
    const f = findRow(dsk, id);
    set(f.r, 4, "P1");
    const exp = String(f.r.getCell(8).value || "");
    if (!exp.startsWith("⚠")) {
      set(
        f.r,
        8,
        `⚠ Không Pass/Fail nhánh lệch thừa/thiếu đến khi PO chốt quy tắc. ${exp.replace(/^⚠[^\n]*\n?/, "")}`
      );
    }
    f.r.commit();
    log.push(`#2 ${id}`);
  }

  // ——— #3 UI_57 H2 / CTV ———
  {
    const f = findRow(ui, "UI_57");
    set(
      f.r,
      5,
      `UAT denkycung
Nguồn phiếu ưu tiên: CTV tiền mặt / công đức QA-AUTOTEST-A- → phản ánh Quỹ/Thu (H2) — Tester A tự tạo, không bắt buộc vào sheet Thu/Chi của B.
Nếu chỉ có phiếu do B tạo: dùng khi B đã bàn giao mã; không có phiếu → BLOCKED DATA (không tự vào module B để tạo).`
    );
    set(
      f.r,
      7,
      `1. Tạo nguồn phát sinh phía A (vd CTV TM QA-AUTOTEST-A-) HOẶC nhận mã phiếu B đã bàn giao
2. Ghi amount / mã trên Admin mà A được phép xem (Quỹ / công đức) — không bắt buộc mở sheet Quản lý thu/chi của B
3. Mở /cong-khai-thu-chi — lọc kỳ tương ứng
4. Đối chiếu dòng hoặc tổng có chứa amount
5. Cleanup phần A đã tạo`
    );
    set(
      f.r,
      8,
      "Public phản ánh đúng amount. Không có nguồn A và B chưa bàn giao → BLOCKED DATA. Không Fail vì A không vào sheet B."
    );
    set(
      f.r,
      3,
      "[Công khai thu–chi] Đối chiếu phát sinh QA-AUTOTEST-A (ưu tiên CTV/H2, không phụ thuộc sheet B)"
    );
    f.r.commit();
    log.push("#3 UI_57");
  }

  // ——— #4 TCQ_35 ⚠ ———
  {
    const f = findRow(quy, "TCQ_35");
    set(
      f.r,
      8,
      "⚠ Không Pass phần quyền/PENDING. Có account thủ quỹ trong account.md: ghi nhận thao tác được/không đúng mô tả. Không có account: BLOCKED ACCOUNT — Q-CONGDUC-04. Không bịa tài khoản."
    );
    f.r.commit();
    log.push("#4 TCQ_35");
  }

  // ——— #5 already done with TCQ_30 coverage ———

  // ——— #6 TCQ_36 double-submit ———
  if (!findRow(quy, "TCQ_36")) {
    const rowNum = (quy.lastRow?.number || 1) + 1;
    writeTc(quy, rowNum, {
      id: "TCQ_36",
      ref: "EG double-submit · D-08",
      caseName:
        "[Quỹ] Double-submit nút Xác nhận Nộp tiền mặt → chỉ một biến động quỹ",
      priority: "P1",
      prerequisites:
        "UAT denkycung; host_admin; snapshot TM/TG; số nộp nhỏ; ★ hoàn tác/CLEANUP_FAILED như TCQ_29",
      testData: "QA-AUTOTEST-A-NOP-36; double-click Xác nhận",
      steps: `0. Snapshot TM/TG
1. Mở Nộp — nhập số nhỏ
2. Double-click / bấm liên tiếp Xác nhận
3. Đếm số dòng sổ / mức giảm TM
4. ★ Hoàn tác hoặc CLEANUP_FAILED`,
      expectedResult:
        "Chỉ một biến động đúng số nộp (TM −1 lần, TG +1 lần). Nhân đôi biến động → Fail. Cleanup theo #1.",
      technique: "EG",
      coverage: "Error guessing",
    });
    log.push("#6 TCQ_36 added");
  } else log.push("#6 TCQ_36 exists");

  // ——— #7 DSK_08 rename ———
  {
    const f = findRow(dsk, "DSK_08");
    set(
      f.r,
      3,
      "[Đối soát két] Bắt buộc đọc số sổ/TM trên UI rồi nhập số đếm đúng bằng số đó — lưu khớp (phân biệt DSK_02)"
    );
    set(
      f.r,
      7,
      `1. Mở Đối soát két — đọc và ghi rõ số dư/sổ TM đang hiện (nguồn UI, không nhớ mù)
2. Nhập số đếm = đúng số vừa đọc
3. Lưu biên bản — ghi chú QA-AUTOTEST-A-DSK-08
4. Lịch sử thể hiện khớp
5. Cleanup nếu cho xóa
(Khác DSK_02: nhấn bước đọc số sổ trước khi nhập, chống nhập số đoán.)`
    );
    f.r.commit();
    log.push("#7 DSK_08");
  }

  await wb.xlsx.writeFile(XLSX);
  console.log(JSON.stringify(log, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

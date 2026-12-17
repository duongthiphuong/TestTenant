/**
 * Jordan deep A–E — vá mục thật (bỏ false-positive cleanup trên case validate/OBS).
 * QA «có» = Jordan + chạy P0 (2026-12-16)
 */
import ExcelJS from "exceljs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const XLSX = path.join(path.dirname(fileURLToPath(import.meta.url)), "testcase_CongDuc.xlsx");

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

const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(XLSX);
const log = [];

// ——— #1 TCQ_90 tách chữ / âm ———
{
  const ws = wb.getWorksheet("DT-Quy");
  const f = findRow(ws, "TCQ_90");
  set(f.r, 3, "[Quỹ] Điều chỉnh số dư nhập chữ («abc») — chặn, số dư không đổi");
  set(f.r, 6, "Giá trị «abc» — một invalid/TC; snapshot số dư trước");
  set(
    f.r,
    7,
    `0. Snapshot số dư quỹ đang chỉnh
1. Mở Điều chỉnh số dư
2. Nhập «abc»
3. Lưu
4. Đối chiếu số dư = snapshot`,
  );
  set(f.r, 8, "Không lưu; validation. Số dư trước = sau.");
  f.r.commit();
  log.push("#1 TCQ_90 chữ");

  if (!findRow(ws, "TCQ_90_1")) {
    const rowNum = (ws.lastRow?.number || 1) + 1;
    writeTc(ws, rowNum, {
      id: "TCQ_90_1",
      ref: "TCQ_90 · tách âm",
      caseName: "[Quỹ] Điều chỉnh số dư nhập số âm — chặn, số dư không đổi",
      priority: "P0",
      prerequisites:
        "UAT denkycung; host_admin; snapshot số dư trước; không phá quỹ lớn",
      testData: "Số âm (vd -1) — một invalid/TC",
      steps: `0. Snapshot số dư
1. Mở Điều chỉnh số dư
2. Nhập số âm
3. Lưu
4. Đối chiếu số dư = snapshot`,
      expectedResult: "Không lưu; validation. Số dư không đổi.",
      technique: "EG",
      coverage: "Validation",
    });
    log.push("#1 ADD TCQ_90_1");
  }
}

// ——— #2 TN_CTV_47: BVA → EG + ASSUMPTION; thêm min / min+1 ———
{
  const ws = wb.getWorksheet("Tiep-nhan-CTV");
  const f = findRow(ws, "TN_CTV_47");
  set(f.r, 9, "EG");
  set(
    f.r,
    5,
    `UAT denkycung; host_admin
⚠ ASSUMPTION: min tiền = số đọc được trên UI/placeholder form CTV (BUG/inventory từng ghi 10.000). UAT lệch số trên UI → BLOCKED SPEC, không Fail theo số bịa.
Tag không dùng BVA đến khi PO chốt min trong D-*.`,
  );
  set(
    f.r,
    6,
    "Số tiền = minUI−1 (đọc min từ UI); Họ tên QA-AUTOTEST-D-CTV47; ẩn danh OFF",
  );
  set(
    f.r,
    7,
    `1. Đọc min trên UI — không có → Not test / PENDING (không bịa)
2. Nhập số = min−1 + đủ field khác
3. Submit
4. Quan sát validation
5. ★ Không tạo phiếu → verify không có mã QA-AUTOTEST-D-CTV47`,
  );
  set(
    f.r,
    8,
    "⚠ Không Pass theo số bịa. Chặn + msg VI khi min đọc được từ UI. Không có min trên UI → Not test/PENDING. Có phiếu mới → Fail.",
  );
  f.r.commit();
  log.push("#2 TN_CTV_47 EG+ASSUMPTION");

  if (!findRow(ws, "TN_CTV_47_1")) {
    let rowNum = (ws.lastRow?.number || 1) + 1;
    writeTc(ws, rowNum++, {
      id: "TN_CTV_47_1",
      ref: "TN_CTV_47 · biên min",
      caseName: "[Tiếp nhận CTV] Số tiền = đúng min UI — cho tạo (ASSUMPTION min từ UI)",
      priority: "P0",
      prerequisites:
        "UAT denkycung; host_admin; ⚠ ASSUMPTION min đọc từ UI; cleanup QA-AUTOTEST-D-CTV47_1",
      testData: "Số = minUI; QA-AUTOTEST-D-CTV47_1",
      steps: `1. Đọc min UI
2. Nhập đúng min + đủ field
3. Submit
4. Verify phiếu tạo được
5. ★ Cleanup phiếu`,
      expectedResult:
        "Tạo được phiếu ở đúng min. Không đọc được min → Not test. Cleanup remain=0.",
      technique: "EP",
      coverage: "Boundary-ish",
    });
    writeTc(ws, rowNum++, {
      id: "TN_CTV_47_2",
      ref: "TN_CTV_47 · min+1",
      caseName: "[Tiếp nhận CTV] Số tiền = min UI + 1 — cho tạo",
      priority: "P1",
      prerequisites:
        "UAT denkycung; host_admin; ⚠ ASSUMPTION min từ UI; cleanup QA-AUTOTEST-D-CTV47_2",
      testData: "Số = minUI+1; QA-AUTOTEST-D-CTV47_2",
      steps: `1. Đọc min UI
2. Nhập min+1
3. Submit
4. ★ Cleanup`,
      expectedResult: "Tạo OK. Không min → Not test. Cleanup OK.",
      technique: "EP",
      coverage: "Boundary-ish",
    });
    log.push("#2 ADD TN_CTV_47_1/47_2");
  }
}

// ——— #3 HOM_02 snapshot + CLEANUP_FAILED ———
{
  const f = findRow(wb.getWorksheet("DT-Hom-cong-duc"), "HOM_02");
  set(
    f.r,
    5,
    `UAT denkycung; host_admin
Bắt buộc snapshot số dư TM (+ dòng sổ) trước khi chốt đếm.
★ Sau case: đối ứng/hoàn tác được thì mới Pass quỹ; không → CLEANUP_FAILED + báo.
Không bịa % TT-04.`,
  );
  set(
    f.r,
    7,
    `0. Snapshot TM + sổ quỹ gần nhất
1. Có hòm đang mở hoặc mở mới
2. Nhập kiểm đếm số nhỏ QA-AUTOTEST-D-HOM02
3. Chốt
4. Đối chiếu TM/sổ với snapshot + số đếm
5. ★ Đối ứng/hoàn tác nếu UI cho; không → CLEANUP_FAILED kèm số lệch
6. Đóng hòm QA nếu còn mở`,
  );
  set(
    f.r,
    8,
    "Chốt OK; nếu liên thông quỹ thì TM tăng đúng số đếm. Pass quỹ chỉ khi bước 5 hoàn tác được HOẶC đã CLEANUP_FAILED rõ. Không bịa % pháp lý.",
  );
  f.r.commit();
  log.push("#3 HOM_02 snapshot");
}

// ——— #4 TCQ_89 nhấn snapshot + cleanup ———
{
  const f = findRow(wb.getWorksheet("DT-Quy"), "TCQ_89");
  set(
    f.r,
    5,
    `UAT denkycung; host_admin
Snapshot TM + sổ trước. Thu số nhỏ. ★ Đối ứng/xóa thu QA hoặc hoàn tác; không → CLEANUP_FAILED.`,
  );
  set(
    f.r,
    7,
    `0. Snapshot số dư TM + dòng sổ mới nhất
1. Tạo thu TM số X (QA-AUTOTEST-D-QUY89)
2. Quay lại Quỹ/Sổ — đối chiếu tăng đúng X
3. ★ Cleanup/đối ứng thu QA; verify remain
4. Không để quỹ lệch im lặng`,
  );
  set(
    f.r,
    8,
    "TM tăng đúng X; sổ khớp diễn giải QA. Pass chỉ khi cleanup/đối ứng xong hoặc CLEANUP_FAILED đã khai báo.",
  );
  f.r.commit();
  log.push("#4 TCQ_89");
}

// ——— #5 TCQ_84 / DSK_16 / KH_15 lưỡng khả → OBS/BLOCKED ———
{
  const f = findRow(wb.getWorksheet("DT-Quan-ly-chi"), "TCQ_84");
  set(
    f.r,
    8,
    "OBS bắt buộc: ghi HTTP/UI. (a) Chặn rõ + không 500 → Pass nhánh chặn. (b) Lưu được có kiểm soát + cleanup → Pass nhánh lưu. (c) 500/trắng → Fail. Hai nhánh (a)(b) đều chấp nhận chỉ khi đã ghi OBS — không Pass mơ hồ.",
  );
  f.r.commit();
  log.push("#5 TCQ_84");
}
{
  const f = findRow(wb.getWorksheet("DT-Doi-soat-ket"), "DSK_16");
  set(f.r, 4, "P1");
  set(
    f.r,
    8,
    "⚠ Không Pass đến khi PO chốt: lệch thừa được lưu biên bản hay chỉ cảnh báo. Trước đó: OBS — ghi hành vi thật (lưu / cảnh báo / chặn) + số lệch; thiếu chốt PO → BLOCKED SPEC phần Pass/Fail nghiệp vụ (vẫn Fail nếu 500).",
  );
  f.r.commit();
  const f17 = findRow(wb.getWorksheet("DT-Doi-soat-ket"), "DSK_17");
  if (f17) {
    set(
      f17.r,
      8,
      "⚠ Cùng DSK_16: OBS hành vi lệch thiếu; Pass/Fail nghiệp vụ BLOCKED SPEC đến PO chốt. 500 → Fail.",
    );
    f17.r.commit();
  }
  log.push("#5 DSK_16/17");
}
{
  const f = findRow(wb.getWorksheet("Man-hinh-khach"), "KH_15");
  set(
    f.r,
    8,
    "Số tiền trên UI khớp phiếu = bắt buộc Pass/Fail. Decode QR: chỉ OBS — decode được thì amount khớp; không decode được → không Fail (ảnh + ghi OBS). Không dùng nhánh decode để Pass oan.",
  );
  f.r.commit();
  log.push("#5 KH_15");
}

// ——— #6 CD_34 một invalid/TC ———
{
  const ws = wb.getWorksheet("ARCHIVE_Cong-duc-QR");
  const f = findRow(ws, "CD_34");
  set(f.r, 3, "[Công đức online] Thiếu tên (tiền hợp lệ) — không tạo QR");
  set(f.r, 6, "Tên trống; tiền hợp lệ min UI — một invalid/TC");
  set(
    f.r,
    7,
    `1. Mở form public
2. Để trống tên; nhập tiền hợp lệ
3. Submit
4. Quan sát — không QR`,
  );
  set(f.r, 8, "Không tạo QR; validation VI tại tên.");
  f.r.commit();
  if (!findRow(ws, "CD_34_1")) {
    writeTc(ws, (ws.lastRow?.number || 1) + 1, {
      id: "CD_34_1",
      ref: "CD_34 · tách tiền",
      caseName: "[Công đức online] Tiền < min UI (tên đủ) — không tạo QR",
      priority: "P0",
      prerequisites:
        "Public UAT denkycung; ⚠ ASSUMPTION min đọc từ UI; không bịa số",
      testData: "Tên QA-AUTOTEST-D-CD34_1; tiền = minUI−1",
      steps: `1. Đọc min UI — không có → Not test/PENDING
2. Điền tên; tiền min−1
3. Submit`,
      expectedResult:
        "Không QR; validation. Không min trên UI → Not test/PENDING.",
      technique: "EG",
      coverage: "Validation",
    });
    log.push("#6 CD_34_1");
  }
  log.push("#6 CD_34");
}

// ——— #7 TCQ_77 một invalid ———
{
  const ws = wb.getWorksheet("DT-Quan-ly-thu");
  const f = findRow(ws, "TCQ_77");
  set(f.r, 3, "[Quản lý thu] Thiếu số tiền — không lưu");
  set(f.r, 6, "Số tiền trống; diễn giải có QA-AUTOTEST-D-THU77 — một invalid");
  set(
    f.r,
    7,
    `1. Mở tạo thu
2. Điền diễn giải; để trống số tiền
3. Lưu
4. Verify không có dòng QA mới`,
  );
  set(f.r, 8, "Validation tại số tiền; không tạo dòng mới.");
  f.r.commit();
  if (!findRow(ws, "TCQ_77_1")) {
    writeTc(ws, (ws.lastRow?.number || 1) + 1, {
      id: "TCQ_77_1",
      ref: "TCQ_77 · tách diễn giải",
      caseName: "[Quản lý thu] Thiếu diễn giải/nội dung bắt buộc — không lưu",
      priority: "P0",
      prerequisites: "UAT denkycung; host_admin; không phá dữ liệu",
      testData: "Số tiền hợp lệ; diễn giải trống — một invalid",
      steps: `1. Mở tạo thu
2. Điền số tiền; để trống diễn giải bắt buộc
3. Lưu
4. Verify không tạo dòng`,
      expectedResult: "Validation; không tạo dòng mới. Field diễn giải không bắt buộc → Not test.",
      technique: "EG",
      coverage: "Validation",
    });
    log.push("#7 TCQ_77_1");
  }
}

// ——— #8 DSK_15 cleanup biên bản QA ———
{
  const f = findRow(wb.getWorksheet("DT-Doi-soat-ket"), "DSK_15");
  set(
    f.r,
    5,
    `UAT denkycung; host_admin
Ghi chú biên bản QA-AUTOTEST-D-DSK15. ★ Sau case: không xóa được biên bản thì ghi OBS + không lặp spam biên bản mỗi lần chạy.`,
  );
  set(
    f.r,
    7,
    `1. Mở DoiSoatKet
2. Đọc số sổ
3. Nhập số đếm = số sổ; ghi chú QA-AUTOTEST-D-DSK15
4. Ghi nhận
5. Xem lịch sử có biên bản QA
6. ★ Không tạo thêm biên bản trùng mục đích trong cùng phiên nếu đã Pass`,
  );
  f.r.commit();
  log.push("#8 DSK_15");
}

await wb.xlsx.writeFile(XLSX);
console.log(JSON.stringify({ log }, null, 2));

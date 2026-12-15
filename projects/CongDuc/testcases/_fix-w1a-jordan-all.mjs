/**
 * Áp dụng Jordan #1–#6 (QA: tất cả) — W1-A 2026-12-15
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

function setCell(r, col, val) {
  r.getCell(col).value = val;
  r.getCell(col).alignment = { wrapText: true, vertical: "top" };
}

function writeFullTc(ws, rowNum, tc) {
  const row = ws.getRow(rowNum);
  const vals = [
    tc.id,
    tc.ref,
    tc.caseName,
    tc.priority,
    tc.prerequisites,
    tc.testData,
    tc.steps,
    tc.expectedResult,
    tc.technique,
    tc.coverage,
    "",
    "",
  ];
  vals.forEach((v, i) => setCell(row, i + 1, v));
  row.commit();
}

async function main() {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);

  const log = [];

  // ——— #1 UI_48, UI_49, TN_CTV_37 ———
  {
    const ws = wb.getWorksheet("Cong-khai-va-UI");
    const u48 = findRow(ws, "UI_48");
    setCell(
      u48.r,
      2,
      "ASSUMPTION · quan sát inventory QR-wave1 / BUG-LIST (min≈10000) — chưa có D-* chốt"
    );
    setCell(
      u48.r,
      8,
      "Không tạo mã QR; thông báo lỗi tiếng Việt tại/ gần trường Số tiền (hoặc chặn bước tiếp). Không 5xx. Nếu UAT chấp nhận 9.999 hoặc từ chối khác ngưỡng 10.000 → BLOCKED SPEC, ghi số/hành vi thực tế (không Pass/Fail theo ASSUMPTION)."
    );
    u48.r.commit();
    log.push("#1 UI_48 ref+expected");

    const u49 = findRow(ws, "UI_49");
    setCell(
      u49.r,
      2,
      "ASSUMPTION · quan sát inventory QR-wave1 / BUG-LIST (min≈10000) — chưa có D-* chốt"
    );
    setCell(
      u49.r,
      8,
      "Tạo QR thành công với số tiền 10.000. (MAX chưa chốt — không assert trần.) Nếu UAT từ chối 10.000 hoặc min thực tế khác → BLOCKED SPEC, ghi số thực tế."
    );
    u49.r.commit();
    log.push("#1 UI_49 ref+expected");
  }
  {
    const ws = wb.getWorksheet("Tiep-nhan-CTV");
    const t = findRow(ws, "TN_CTV_37");
    setCell(
      t.r,
      2,
      "ASSUMPTION · min≈10000 quan sát cùng public CD — chưa có D-* chốt · D-08 CK"
    );
    setCell(
      t.r,
      8,
      "Tạo phiếu CK thành công; hiện QR hoặc trạng thái chờ thanh toán; số tiền 10.000. Cleanup xong. Nếu UAT từ chối/ chấp nhận khác ngưỡng 10.000 → BLOCKED SPEC, ghi số thực tế."
    );
    t.r.commit();
    log.push("#1 TN_CTV_37 ref+expected");
  }

  // ——— #2 TN_CTV_39 BVA → EG ———
  {
    const ws = wb.getWorksheet("Tiep-nhan-CTV");
    const t = findRow(ws, "TN_CTV_39");
    setCell(t.r, 9, "EG");
    setCell(t.r, 10, "Error guessing");
    setCell(
      t.r,
      3,
      "[CTV · Hiện vật] Số lượng = 0 → không tạo phiếu, báo lỗi"
    );
    setCell(
      t.r,
      8,
      "Không tạo phiếu; lỗi tiếng Việt tại/ gần số lượng. Không 5xx. (Tag EG — không khẳng định min SL=1 đã chốt trong spec.)"
    );
    t.r.commit();
    log.push("#2 TN_CTV_39 technique EG");
  }

  // ——— #3 UI_49b min+1=10001 ———
  {
    const ws = wb.getWorksheet("Cong-khai-va-UI");
    if (findRow(ws, "UI_49b")) {
      log.push("#3 UI_49b already exists — skip");
    } else {
      const after = findRow(ws, "UI_49");
      const insertAt = after.i + 1;
      ws.spliceRows(insertAt, 0, []);
      writeFullTc(ws, insertAt, {
        id: "UI_49b",
        ref: "ASSUMPTION · min≈10000 → min+1=10001 · chưa có D-* chốt",
        caseName:
          "[Công đức trực tuyến] Số tiền 10.001 đ (min+1) → tạo QR được",
        priority: "P1",
        prerequisites:
          "Môi trường UAT Đền Kỳ Cùng (https://congduclangson.ddns.net/denkycung) mở được; Mock VietinBank mở được; Tạo mới tiền tố QA-AUTOTEST-A-; cleanup + verify sau case",
        testData: "Tạo mới QA-AUTOTEST-A-CD-49b; amount = 10001",
        steps: `1. Điền field hợp lệ, số tiền 10001
2. Tiếp tục → Xác nhận & tạo mã QR
3. Cleanup sau case`,
        expectedResult:
          "Tạo QR thành công với số tiền 10.001. Nếu UAT từ chối hoặc min thực tế khác → BLOCKED SPEC, ghi số thực tế.",
        technique: "BVA",
        coverage: "Boundary",
      });
      log.push(`#3 UI_49b inserted at row ${insertAt}`);
    }
  }

  // ——— #4 KH_13 ST ✗ ———
  {
    const ws = wb.getWorksheet("Man-hinh-khach");
    if (findRow(ws, "KH_13")) {
      log.push("#4 KH_13 already exists — skip");
    } else {
      const rowNum = (ws.lastRow?.number || 1) + 1;
      // group line optional
      const g = ws.getRow(rowNum);
      g.getCell(1).value =
        "Man-hinh-khach › [ST] Chuyển không hợp lệ / PENDING (W1-A Jordan #4)";
      try {
        ws.mergeCells(rowNum, 1, rowNum, 12);
      } catch {
        /* ignore */
      }
      g.font = { bold: true };
      g.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFC6EFCE" },
      };
      g.commit();

      writeFullTc(ws, rowNum + 1, {
        id: "KH_13",
        ref: "ST ✗ · Q-CONGDUC-13 · PENDING Dev/PO",
        caseName:
          "[Kiosk · ST ✗] Sau thanh toán thành công — CTV hủy phiếu: kỳ vọng? [PENDING]",
        priority: "P1",
        prerequisites:
          "UAT denkycung; 2 phiên CTV + kiosk; mock auto-pay; phiếu QA-AUTOTEST-A-KH-13 đã paid trên kiosk (màn thành công)",
        testData:
          "Tạo mới QA-AUTOTEST-A-KH-13; CK → auto-pay xong → kiosk «CÔNG ĐỨC THÀNH CÔNG»; CTV thử Hủy",
        steps: `1. Tạo phiếu CK → kiosk hiện QR → chờ auto-pay thành công (màn thành công)
2. Trên CTV: thử Hủy / hủy phiếu (nếu còn nút)
3. Quan sát kiosk + Admin phiếu
4. Ghi nguyên văn — không tự đặt expected
5. Cleanup`,
        expectedResult:
          "⚠ Không Pass/Fail phần kỳ vọng nghiệp vụ đến khi Dev/PO chốt. Ghi nhận: nút Hủy còn/không; kiosk có reset về chờ hay giữ màn thành công; phiếu Admin trạng thái gì. [PENDING Q-CONGDUC-13 / hủy sau paid].",
        technique: "ST",
        coverage: "Invalid transition",
      });
      log.push(`#4 KH_13 added at row ${rowNum + 1}`);
    }
  }

  // ——— #5 UI_43, CHVH_14, TN_CTV_44 ———
  {
    const ws = wb.getWorksheet("Cong-khai-va-UI");
    const u = findRow(ws, "UI_43");
    setCell(
      u.r,
      8,
      "⚠ Không Pass phần nhãn/PENDING. Mock ghi nhận thanh toán/notify thành công. UI app đổi khỏi trạng thái «chờ QR» sang trạng thái sau thanh toán. Nhãn exact: [PENDING Q-CONGDUC-13] — chỉ ghi nguyên văn quan sát; chưa chốt PO thì không Pass/Fail phần nhãn."
    );
    u.r.commit();
    log.push("#5 UI_43 expected");
  }
  {
    const ws = wb.getWorksheet("DT-Cau-hinh-QR-Thanh-toan");
    const c = findRow(ws, "CHVH_14");
    setCell(
      c.r,
      8,
      "⚠ Không Pass phần nhãn/PENDING map tĩnh–động. Cả hai lần không 5xx. Khác biệt key/ảnh: ghi nhận. Map QR tĩnh vs động: [PENDING Q-CONGDUC-19] — chưa chốt thì không Pass/Fail phần map."
    );
    c.r.commit();
    log.push("#5 CHVH_14 expected");
  }
  {
    const ws = wb.getWorksheet("Tiep-nhan-CTV");
    const t = findRow(ws, "TN_CTV_44");
    setCell(
      t.r,
      8,
      "⚠ Không Pass/Fail phần PENDING. [PENDING Q-P03] Chỉ ghi nhận hành vi thực tế (disabled / toast / cho vào form…). Chưa Pass/Fail đến khi PO chốt: chặn hẳn hay cho vào form."
    );
    t.r.commit();
    log.push("#5 TN_CTV_44 expected");
  }

  // ——— #6 CHVH_09 ———
  {
    const ws = wb.getWorksheet("DT-Cau-hinh-QR-Thanh-toan");
    const c = findRow(ws, "CHVH_09");
    setCell(
      c.r,
      7,
      `0. Chụp snapshot cấu hình hiện tại (TK nhận + mẫu QR) — bắt buộc trước khi đổi
1. Mở QrConfig; Đồng bộ từ Penny nếu danh sách trống
2. Chọn tài khoản nhận
3. Chọn mẫu A → Xem QR tĩnh → chụp
4. Chọn mẫu B → Xem QR tĩnh → chụp so sánh
5. ⛔ Không bấm «Lưu vào tài khoản» trong case này (chỉ xem). Nếu đã Lưu nhầm → chạy ngay CHVH_12 để trả snapshot`
    );
    setCell(
      c.r,
      8,
      "Ảnh/mã QR đổi theo mẫu; không 5xx. Không lưu cấu hình trong case này. Cấu hình UAT khớp snapshot bước 0 sau case (A là chủ QrConfig)."
    );
    setCell(
      c.r,
      6,
      "≥2 mẫu QR; chỉ Xem — cấm Lưu; nếu Lưu nhầm → CHVH_12 ngay sau"
    );
    c.r.commit();
    log.push("#6 CHVH_09 steps+expected");
  }

  await wb.xlsx.writeFile(XLSX);
  console.log(JSON.stringify(log, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

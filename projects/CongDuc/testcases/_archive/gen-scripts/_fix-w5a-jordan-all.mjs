/**
 * W5-A Jordan #1–#5 — QA «tất cả» 2026-12-15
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

async function main() {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  const log = [];

  // ——— #1 CTT_08–11 → ND_08–11 trên sheet Nội dung ———
  {
    const ws = wb.getWorksheet("CTT-Cac-muc-Noi-dung");
    const map = [
      ["CTT_08", "ND_08"],
      ["CTT_09", "ND_09"],
      ["CTT_10", "ND_10"],
      ["CTT_11", "ND_11"],
    ];
    for (const [oldId, newId] of map) {
      const f = findRow(ws, oldId);
      if (!f) {
        // maybe already renamed
        if (findRow(ws, newId)) {
          log.push(`#1 already ${newId}`);
          continue;
        }
        log.push(`#1 miss ${oldId}`);
        continue;
      }
      if (findRow(ws, newId)) {
        log.push(`#1 conflict ${newId} exists — skip rename ${oldId}`);
        continue;
      }
      set(f.r, 1, newId);
      const name = String(f.r.getCell(3).value || "");
      if (!name.includes("sheet Nội dung") && !name.includes("[ND]")) {
        set(f.r, 3, name.replace(/^\[/, "[ND · sheet CTT-Cac-muc-Noi-dung] ["));
        // cleaner: prefix
        set(
          f.r,
          3,
          `[ND] ${name.replace(/^\[ND[^\]]*\]\s*/, "")}`
        );
      }
      const ref = String(f.r.getCell(2).value || "");
      set(
        f.r,
        2,
        `CTT-Cac-muc-Noi-dung · ${ref} · ID ${newId} (tránh trùng CTT_* sheet Quy trình)`
      );
      f.r.commit();
      log.push(`#1 ${oldId}→${newId}`);
    }
  }

  // ——— #2 MENU_07, MENU_10, ADV_09 Public remain=0 ———
  {
    const menu = wb.getWorksheet("CTT-Menu");
    for (const id of ["MENU_07", "MENU_10"]) {
      const f = findRow(menu, id);
      if (!f) continue;
      const exp = String(f.r.getCell(8).value || "");
      if (!exp.includes("remain=0")) {
        set(
          f.r,
          8,
          `${exp} ★ Điều kiện Pass: sau cleanup, Admin + Public không còn mục QA-AUTOTEST-A- (remain=0); còn sót = CLEANUP_FAILED — không Pass.`
        );
      }
      const pre = String(f.r.getCell(5).value || "");
      if (!pre.includes("remain=0")) {
        set(
          f.r,
          5,
          `${pre}\n★ Verify Public+Admin remain=0 trước khi Pass.`
        );
      }
      f.r.commit();
      log.push(`#2 ${id}`);
    }
    const adv = wb.getWorksheet("CTT-Quang-cao");
    const f = findRow(adv, "ADV_09");
    if (f) {
      set(
        f.r,
        8,
        `Ghi nhận QC có/không hiện Public (phụ thuộc zone). ★ Điều kiện Pass: sau cleanup không còn nội dung QA-AUTOTEST-A- trên Public (remain=0); còn sót = CLEANUP_FAILED.`
      );
      const pre = String(f.r.getCell(5).value || "");
      set(
        f.r,
        5,
        `${pre}\n★ Cleanup + verify Public remain=0 bắt buộc.`
      );
      f.r.commit();
      log.push("#2 ADV_09");
    }
  }

  // ——— #3 QTBT_05 ⚠ Q-05 ———
  {
    const ws = wb.getWorksheet("CTT-Quy-trinh-bien-tap");
    const f = findRow(ws, "QTBT_05");
    if (f) {
      set(
        f.r,
        8,
        "⚠ Không Pass phần tên bước / PENDING Q-CONGDUC-05. Chuyển bước thành công theo UI — ghi nguyên văn tên bước trước/sau. Chưa chốt Q-05 thì không Pass/Fail nhãn bước."
      );
      f.r.commit();
      log.push("#3 QTBT_05");
    }
  }

  // ——— #4 CAMP_09 → ĐÃ GỘP CAMP_05 ———
  {
    const ws = wb.getWorksheet("CTT-Chien-dich");
    const f = findRow(ws, "CAMP_09");
    if (f) {
      const old = String(f.r.getCell(3).value || "");
      if (!old.includes("[ĐÃ GỘP")) {
        set(f.r, 3, `[ĐÃ GỘP→CAMP_05] ${old}`);
        set(f.r, 2, "CAMP_05 · sheet CTT-Chien-dich");
        set(
          f.r,
          7,
          `1. Không chạy case này
2. Chạy CAMP_05 (bỏ trống field bắt buộc)
3. Not test tại CAMP_09`
        );
        set(
          f.r,
          8,
          "Not test. Nguồn sự thật: CAMP_05 (trùng validate tên trống)."
        );
        set(f.r, 10, "Superseded");
        f.r.commit();
      }
      log.push("#4 CAMP_09 gộp");
    }
  }

  // ——— #5 ND_11 (was CTT_11) H4 template ———
  {
    const ws = wb.getWorksheet("CTT-Cac-muc-Noi-dung");
    const f = findRow(ws, "ND_11") || findRow(ws, "CTT_11");
    if (f) {
      set(
        f.r,
        7,
        `1. Tạo + XB/duyệt nội dung QA-AUTOTEST-A- theo UI
2. Bàn giao H4 — bắt buộc ghi đủ:
   · Tiêu đề đầy đủ
   · URL Admin và/hoặc Public
   · Thời điểm (ISO hoặc giờ VN)
   · Alias tài khoản đã XB
3. Gửi B (nhuận bút) — A không tự Pass nhuận bút
4. Cleanup khi B xong hoặc theo thỏa thuận giữ fixture`
      );
      set(
        f.r,
        8,
        "A Pass khi đã XB và bàn giao đủ 4 mục (tiêu đề · URL · thời điểm · alias). Thiếu một mục → không Pass bàn giao. Kết luận nhuận bút thuộc B (H4)."
      );
      set(
        f.r,
        6,
        "Template H4: tiêu đề | URL | thời điểm | alias · QA-AUTOTEST-A-H4"
      );
      f.r.commit();
      log.push(`#5 H4 template ${f.r.getCell(1).value}`);
    } else log.push("#5 miss ND_11/CTT_11");
  }

  await wb.xlsx.writeFile(XLSX);
  console.log(JSON.stringify(log, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

/**
 * W7-A Jordan #1–#4 — QA «tất cả» 2026-12-15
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
    if (String(r.getCell(1).value || "").trim() === id) found = r;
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

  // #1 HOME_04
  {
    const r = findRow(wb.getWorksheet("CTT-Noi-dung-trang-chu"), "HOME_04");
    set(
      r,
      5,
      `${String(r.getCell(5).value || "")}\n★ Pass chỉ khi sau hoàn tác: Public không còn chuỗi QA-AUTOTEST-A- (remain=0).`
    );
    set(
      r,
      8,
      "Public phản ánh chuỗi test khi đang bật. ★ Điều kiện Pass: sau hoàn tác snapshot, Public remain=0 (không còn QA-AUTOTEST-A-HOME-04); còn sót = CLEANUP_FAILED — không Pass. Admin khớp snapshot."
    );
    r.commit();
    log.push("#1 HOME_04");
  }

  // #2 DBG_04
  {
    const r = findRow(wb.getWorksheet("CTT-Go-loi"), "DBG_04");
    set(
      r,
      7,
      `0. Snapshot mọi cờ debug (ghi ON/OFF từng dòng)
1. Bật đúng 1 cờ — Lưu — F5
2. ★ Tắt về snapshot — Lưu — F5
3. Độc lập: đóng trang → mở lại /Admin/Settings/debugging → đối chiếu từng cờ với snapshot bước 0
4. Bất kỳ cờ nào còn ON lệch snapshot → CLEANUP_FAILED + tắt tay ngay + báo B
5. Không để debug bật sau case`
    );
    set(
      r,
      8,
      "Cuối case = snapshot. Bước 3 (mở lại trang) bắt buộc: còn ON lệch snapshot → không Pass (CLEANUP_FAILED)."
    );
    r.commit();
    log.push("#2 DBG_04");
  }

  // #3 GEN_04
  {
    const r = findRow(wb.getWorksheet("CTT-Tong-quat"), "GEN_04");
    set(
      r,
      2,
      "GEN_02 · /Admin/Settings/general · site name · bổ sung cấm URL"
    );
    const name = String(r.getCell(3).value || "");
    if (!name.includes("bổ sung GEN_02")) {
      set(
        r,
        3,
        name.replace("[Tổng quát]", "[Tổng quát · bổ sung GEN_02]")
      );
    }
    r.commit();
    log.push("#3 GEN_04");
  }

  // #4 RECIPE_04
  {
    const r = findRow(wb.getWorksheet("CTT-Cong-thuc"), "RECIPE_04");
    set(
      r,
      8,
      "Không có recipe QA/safe → Not test + ảnh (đây là kết quả hợp lệ). Có recipe QA: chạy 1 lần không 5xx, không phá dữ liệu hàng loạt. Không Run recipe hệ thống."
    );
    r.commit();
    log.push("#4 RECIPE_04");
  }

  await wb.xlsx.writeFile(XLSX);
  console.log(JSON.stringify(log, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

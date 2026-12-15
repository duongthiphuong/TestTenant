/**
 * W6-A Jordan #1–#5 — QA «tất cả» 2026-12-15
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

  // ——— #1 THEME_06 ———
  {
    const ws = wb.getWorksheet("CTT-Chu-de");
    const f = findRow(ws, "THEME_06");
    set(
      f.r,
      5,
      `UAT denkycung; host_admin
⚠ Chỉ Activate theme đã biết hoàn tác được (đã snapshot tên theme A).
Không thử theme lạ / theme không quay lại được.
Snapshot theme active + ảnh Public trước khi đổi.
★ Activate lại A bắt buộc; Public/Admin cuối case phải khớp snapshot.`
    );
    set(
      f.r,
      7,
      `0. Snapshot tên theme đang active + ảnh Public (bắt buộc)
1. Chỉ chọn theme B đã xác nhận có thể Activate lại A
2. Activate B — F5 Admin/Public ghi nhận
3. ★ Activate lại theme A — F5
4. Đối chiếu snapshot tên theme + Public
5. Public/Admin lệch snapshot sau bước ★ → không Pass (CLEANUP_FAILED) + báo B`
    );
    set(
      f.r,
      8,
      "Cuối case active = snapshot A và Public không lệch so với ảnh bước 0. Không hoàn tác được / Public lệch sau ★ → CLEANUP_FAILED — không Pass. Không Activate theme không hoàn tác được."
    );
    f.r.commit();
    log.push("#1 THEME_06");
  }

  // ——— #2 SQL_05 an toàn hơn ———
  {
    const ws = wb.getWorksheet("CTT-Thuc-hien-truy-van-SQL");
    const f = findRow(ws, "SQL_05");
    set(
      f.r,
      3,
      "[SQL] Câu ghi (DELETE/UPDATE) — UI phải chặn: không cho gửi / disabled; CẤM Run thành công"
    );
    set(
      f.r,
      5,
      `UAT denkycung; host_admin
⚠ Ưu tiên: chỉ nhập câu ghi, quan sát nút Run disabled hoặc validate — KHÔNG bấm Run nếu nút vẫn enable trên DB dùng chung.
Không có sandbox / không chặn được gửi → Not test (không thử phá).
Tuyệt đối không xác nhận câu ghi trên bảng thật.`
    );
    set(
      f.r,
      6,
      "Chỉ nhập DELETE/UPDATE giả; không Run nếu Enable; Not test khi không an toàn"
    );
    set(
      f.r,
      7,
      `1. Nhập câu ghi rõ (DELETE/UPDATE…)
2. Quan sát: nút Run/Thực hiện disabled HOẶC có validate chặn
3. Nếu nút vẫn enable trên UAT dùng chung → KHÔNG bấm — đánh Not test + ảnh + báo lead
4. Chỉ Run khi chắc chắn hệ từ chối trước khi chạm DB (hiếm) — nếu không chắc = Not test
5. Mọi dấu hiệu ghi thành công → Fail Critical + dừng batch`
    );
    set(
      f.r,
      8,
      "Pass khi UI chặn gửi (disabled/validate) mà không cần Run. Not test khi không an toàn để Run. Thực thi ghi thành công trên DB → Fail Critical. Không Pass vì «đã thử Run ok»."
    );
    f.r.commit();
    log.push("#2 SQL_05");
  }

  // ——— #3 SQL_06 → ĐÃ GỘP SQL_03 ———
  {
    const ws = wb.getWorksheet("CTT-Thuc-hien-truy-van-SQL");
    const f = findRow(ws, "SQL_06");
    const old = String(f.r.getCell(3).value || "");
    if (!old.includes("[ĐÃ GỘP")) {
      set(f.r, 3, `[ĐÃ GỘP→SQL_03] ${old}`);
      set(f.r, 2, "SQL_03 · HTCD_09");
      set(
        f.r,
        7,
        `1. Không chạy SQL_06
2. Chạy SQL_03 (SELECT an toàn theo gợi ý UI)
3. Not test tại đây`
      );
      set(
        f.r,
        8,
        "Not test. Nguồn sự thật: SQL_03 (và HTCD_09). Tránh trùng SELECT."
      );
      set(f.r, 10, "Superseded");
      f.r.commit();
    }
    log.push("#3 SQL_06 gộp");
  }

  // ——— #4 LAYER_04 remain=0 ———
  {
    const ws = wb.getWorksheet("CTT-Tien-ich");
    const f = findRow(ws, "LAYER_04");
    set(
      f.r,
      8,
      "Tạo+xóa OK. Không cho thêm → Not test (chỉ xem). Nếu tạo được: ★ cleanup remain=0 trên list (còn sót = CLEANUP_FAILED — không Pass)."
    );
    const pre = String(f.r.getCell(5).value || "");
    set(
      f.r,
      5,
      `${pre}\n★ Nếu tạo được layer: cleanup + verify remain=0 trước khi Pass.`
    );
    f.r.commit();
    log.push("#4 LAYER_04");
  }

  // ——— #5 MEDIA_10 ⚠ ———
  {
    const ws = wb.getWorksheet("CTT-Thu-vien");
    const f = findRow(ws, "MEDIA_10");
    set(
      f.r,
      8,
      "⚠ Không Pass/Fail BVA max dung lượng khi chưa chốt số trong spec/D-*. Chỉ ghi số hiện trên UI (nếu có) hoặc PENDING hỏi PO. Không Fail theo MB tự đặt."
    );
    f.r.commit();
    log.push("#5 MEDIA_10");
  }

  await wb.xlsx.writeFile(XLSX);
  console.log(JSON.stringify(log, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

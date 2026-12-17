/**
 * W4-A Jordan #1–#6 — QA «vá đi» (= tất cả) 2026-12-15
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

  const tn = wb.getWorksheet("Tin-tuc");
  const ui = wb.getWorksheet("Cong-khai-va-UI");
  const cms = wb.getWorksheet("CTT-Tin-tuc");
  const email = wb.getWorksheet("CTT-Email-bi-chan");
  const bl = wb.getWorksheet("CTT-Binh-luan");

  // ——— #1 TN_19 gộp → UI_20 (Sao chép liên kết) ———
  {
    const f = findRow(tn, "TN_19");
    set(
      f.r,
      3,
      "[Tin tức Public] [ĐÃ GỘP→UI_20] Sao chép liên kết — Not test (chạy UI_20)"
    );
    set(
      f.r,
      4,
      "P2"
    );
    set(
      f.r,
      5,
      `UAT https://congduclangson.ddns.net/denkycung mở được
⚠ Trùng UI_20 («Sao chép liên kết» + In bài) — không chạy lại copy link tại đây.
Share mạng xã hội: nếu UI có nút Share riêng ≠ Sao chép → ghi OBS + đề xuất TC mới; không Pass/Fail share khi chưa có case.`
    );
    set(
      f.r,
      7,
      `1. Xác nhận UI_20 đã cover «Sao chép liên kết»
2. Quét chi tiết bài: có nút Share MXH riêng không?
3. Không có Share riêng → đánh Not test [ĐÃ GỘP→UI_20]
4. Có Share riêng → Not test + ghi đề xuất TC Share (không Pass oan)`
    );
    set(
      f.r,
      8,
      "[ĐÃ GỘP→UI_20] Not test cho nhánh Sao chép liên kết. Không Fail vì «thiếu Share». Có Share MXH → chỉ OBS + đề xuất, không Pass."
    );
    set(f.r, 10, "Duplicate / Not test");
    f.r.commit();
    log.push("#1 TN_19→UI_20");
  }

  // ——— #2 TN_20, CMS_23 verify Public sau cleanup + BLOCKED ACCOUNT ———
  {
    const f20 = findRow(tn, "TN_20");
    set(
      f20.r,
      5,
      `UAT https://congduclangson.ddns.net/denkycung mở được; đăng nhập alias host_admin
Ưu tiên không phá nội dung production — dùng QA-AUTOTEST-A-
Cần 1 bài không xuất bản / đã ẩn do A tạo — thiếu → BLOCKED DATA
Thiếu quyền Xuất bản/Ẩn → BLOCKED ACCOUNT (không Pass giả)`
    );
    set(
      f20.r,
      7,
      `1. Tạo/giữ bài nháp hoặc bỏ xuất bản (Admin) QA-AUTOTEST-A-
2. Mở URL public trực tiếp + tìm trên /tin-tuc
3. ★ Cleanup (xóa/gỡ XB)
4. ★ Verify lại: URL/list Public không còn lộ bài — remain=0`
    );
    set(
      f20.r,
      8,
      "Không hiện trong danh sách; URL trực tiếp 404 hoặc không lộ nội dung đầy đủ. ★ Pass chỉ khi sau cleanup Public verify sạch. Thiếu fixture → BLOCKED DATA. Thiếu quyền XB → BLOCKED ACCOUNT."
    );
    f20.r.commit();
    log.push("#2 TN_20");

    const f23 = findRow(cms, "CMS_23");
    set(
      f23.r,
      5,
      `UAT https://congduclangson.ddns.net/denkycung mở được; đăng nhập alias host_admin
Tạo mới tiền tố QA-AUTOTEST-A-; cleanup + verify đã mất sau case (D-01/D-02)
Thiếu quyền Xuất bản → BLOCKED ACCOUNT — không Pass`
    );
    set(
      f23.r,
      7,
      `1. Tạo bài — tiêu đề QA-AUTOTEST-A-TT-23
2. Xuất bản / Đăng (không được → BLOCKED ACCOUNT)
3. Mở Public tìm bài
4. ★ Cleanup (gỡ XB / xóa)
5. ★ Verify Public: tìm theo tiêu đề + mở URL cũ — không còn (remain=0); còn sót = CLEANUP_FAILED`
    );
    set(
      f23.r,
      8,
      "Public thấy bài khi đã XB. ★ Pass chỉ khi sau cleanup Public+Admin không còn QA-AUTOTEST-A-TT-23 (remain=0). Thiếu quyền XB → BLOCKED ACCOUNT."
    );
    f23.r.commit();
    log.push("#2 CMS_23");
  }

  // ——— #3 EMAIL_04 domain theo policy UAT ———
  {
    const f = findRow(email, "EMAIL_04");
    set(
      f.r,
      6,
      `Email test: ưu tiên domain/policy UAT (docs dự án / account.md alias giả).
Fallback: qa-autotest-a-email04@example.com — nếu policy chặn @example.com → dùng alias giả đã ghi trong docs; vẫn không được → BLOCKED DATA (không bịa domain production).`
    );
    set(
      f.r,
      7,
      `1. Chọn email theo policy UAT (không PII thật)
2. Thêm email — nếu bị chặn vì domain format → đổi alias giả trong docs / BLOCKED DATA
3. Tìm thấy trên list
4. Cleanup gỡ email + verify mất`
    );
    set(
      f.r,
      8,
      "Thêm thành công; sau gỡ không còn. Domain theo policy UAT — không Fail oan vì @example.com bị chặn nếu đã chuyển sang alias giả hợp lệ hoặc đã ghi BLOCKED DATA."
    );
    f.r.commit();
    log.push("#3 EMAIL_04");
  }

  // ——— #4 UI_61 dry_run / không spam POST ———
  {
    const f = findRow(ui, "UI_61");
    set(
      f.r,
      5,
      `UAT https://congduclangson.ddns.net/denkycung mở được
⚠ Form liên hệ public: ưu tiên dry_run — kiểm validate + nút Gửi hiện; CHỈ bấm Gửi/POST khi mutations form public được QA lead cho phép trong lượt chạy.
Không spam nhiều lần. Không có form → Not test + ảnh trang.`
    );
    set(
      f.r,
      7,
      `1. Mở /lien-he
2. Nếu không có form gửi → Not test
3. Điền hợp lệ QA-AUTOTEST-A-LH-61
4. dry_run: kiểm validate/enable nút — nếu chưa được phép POST → dừng OBS + Pass phần UI (không gửi)
5. Được phép POST: Gửi 1 lần — quan sát thông báo (không cần email thật)`
    );
    set(
      f.r,
      8,
      "Có thông báo gửi thành công / chờ xử lý tiếng Việt khi đã POST. dry_run không POST: Pass nếu form+validate OK. Không 5xx. Không form → Not test. Không spam UAT."
    );
    f.r.commit();
    log.push("#4 UI_61");
  }

  // ——— #5 CMS_25 ⚠ Không Pass phần PENDING giờ ———
  {
    const f = findRow(cms, "CMS_25");
    set(
      f.r,
      8,
      `⚠ Không Pass phần PENDING giờ / SLA thời điểm xuất bản — chỉ Pass «có control + lưu được lịch» hoặc Not test khi không có control.
Not test nếu không có. Có control: lưu được lịch; không 5xx. Không chờ giờ thật nếu quá lâu → OBS.`
    );
    f.r.commit();
    log.push("#5 CMS_25");
  }

  // ——— #6 BL_10 cleanup + không để payload trên bài thật ———
  {
    const f = findRow(bl, "BL_10");
    set(
      f.r,
      5,
      `UAT https://congduclangson.ddns.net/denkycung mở được; đăng nhập alias host_admin
Tạo mới tiền tố QA-AUTOTEST-A-; cleanup + verify đã mất (D-01/D-02)
⚠ Chỉ gắn bình luận XSS lên bài QA-AUTOTEST-A- — CẤM để payload trên bài production/thật`
    );
    set(
      f.r,
      7,
      `1. Tạo/chọn bài QA-AUTOTEST-A- (không dùng bài thật)
2. Tạo bình luận chứa script QA-AUTOTEST-A-
3. Duyệt / xem chi tiết Admin + Public — không execute
4. ★ Cleanup BL + (nếu tạo bài phụ) cleanup bài — verify không còn payload trên Public/Admin
5. Còn sót → CLEANUP_FAILED`
    );
    set(
      f.r,
      8,
      "Không alert; nội dung escape. ★ Pass chỉ khi cleanup BL (+ bài QA nếu có) verify sạch — không để payload XSS trên bài thật/UAT dùng chung."
    );
    f.r.commit();
    log.push("#6 BL_10");
  }

  await wb.xlsx.writeFile(XLSX);
  console.log(log.join("\n"));
  console.log("W4-A Jordan OK →", XLSX);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

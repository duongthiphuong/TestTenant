/**
 * W3-A Jordan #1–#7 — QA «vá đi» (= tất cả) 2026-12-15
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

  const dtn = wb.getWorksheet("DT-Diem-tiep-nhan");
  const cncd = wb.getWorksheet("DT-Cho-nhap-tu-cong-duc");
  const ma = wb.getWorksheet("DT-Am-thanh-doc-so-tien");

  // ——— #1 DTN_11 cleanup bắt buộc khi chạy lẻ; chuỗi DTN_11→12 ———
  {
    const f11 = findRow(dtn, "DTN_11");
    set(
      f11.r,
      5,
      `UAT https://congduclangson.ddns.net/denkycung mở được; đăng nhập alias host_admin; domain Di tích
Tạo mới tiền tố QA-AUTOTEST-A-; cleanup + verify đã mất sau case (D-01/D-02)
⚠ Chạy lẻ: cleanup bắt buộc cuối case — không giữ điểm «cho chuỗi».
Chuỗi DTN_11→DTN_12: tiên quyết DTN_12 ghi «dùng điểm vừa tạo / tạo mới»; cleanup chỉ ở cuối chuỗi.`
    );
    set(
      f11.r,
      7,
      `1. Thêm điểm — tên QA-AUTOTEST-A-DTN-11
2. Lưu — ghi mã điểm (readonly)
3. Mở /tiep-nhan-cong-duc — thấy điểm
4. ★ Cleanup (xóa) + verify list không còn — bắt buộc khi chạy lẻ
5. Nếu chạy chuỗi với DTN_12: bỏ bước 4; cleanup ở cuối DTN_12`
    );
    set(
      f11.r,
      8,
      "Tạo thành công; mã tự sinh không nhập tay; điểm hiện trên CTV. Chạy lẻ: Pass chỉ khi cleanup verify mất. Chuỗi: được giữ tới DTN_12 rồi cleanup cuối chuỗi — ghi rõ trong báo cáo."
    );
    f11.r.commit();
    log.push("#1 DTN_11");

    const f12 = findRow(dtn, "DTN_12");
    set(
      f12.r,
      5,
      `UAT https://congduclangson.ddns.net/denkycung mở được; đăng nhập alias host_admin; domain Di tích
Chuỗi sau DTN_11: dùng điểm vừa tạo QA-AUTOTEST-A-DTN-11 (hoặc tạo mới QA-AUTOTEST-A-DTN-12 nếu chạy lẻ)
Cleanup + verify đã mất ở cuối case này (cuối chuỗi) — D-01/D-02`
    );
    set(
      f12.r,
      7,
      `1. Dùng điểm từ DTN_11 hoặc tạo điểm mới QA-AUTOTEST-A-DTN-12
2. Sửa tên → …-EDIT — Lưu
3. CTV thấy tên mới
4. Mở kiosk pointId — tên khớp
5. ★ Cleanup (xóa) + verify đã mất — bắt buộc (cuối chuỗi)`
    );
    set(
      f12.r,
      8,
      "Tên mới hiện CTV + kiosk. pointId không đổi. Cleanup verify mất — không Pass nếu còn sót điểm QA-AUTOTEST-A-."
    );
    f12.r.commit();
    log.push("#1 DTN_12 chain");
  }

  // ——— #2 DTN_14 ⚠ Không Pass phần PENDING Q-P03 ———
  {
    const f = findRow(dtn, "DTN_14");
    set(
      f.r,
      8,
      `⚠ Không Pass/Fail phần PENDING Q-P03 — chỉ Pass nhánh quan sát được trên UI; lệch hành vi → ghi OBS + [PENDING Q-P03], không tự chấm đạt/không đạt theo giả định.
CTV không cho tiếp nhận (disabled/ẩn/toast) khi Ngừng hoạt động. Cleanup (bật lại hoặc xóa) xong.`
    );
    f.r.commit();
    log.push("#2 DTN_14");
  }

  // ——— #3 CNCD_07 nhánh nhập toàn bộ + H3 ———
  {
    const f = findRow(cncd, "CNCD_07");
    set(
      f.r,
      3,
      "[Chờ nhập] Nhập kho một phần (nếu UI cho) — không hỗ trợ thì nhập toàn bộ 1 lần + bàn giao H3"
    );
    set(
      f.r,
      7,
      `1. CTV tạo hiện vật SL≥2 (QA-AUTOTEST-A-CNCD-07)
2. Chờ nhập — thử nhập một phần
3a. UI hỗ trợ: quan sát SL còn chờ
3b. UI không hỗ trợ nhập một phần → Không Not test dừng: nhập **toàn bộ** 1 lần, ghi OBS «không partial»
4. Cleanup / hoàn tất + ★ bàn giao H3 cho B (mã phiếu · SL · thời điểm · alias) — không bỏ H3`
    );
    set(
      f.r,
      8,
      "Nếu UI hỗ trợ: còn dòng chờ với SL còn lại. Không hỗ trợ: nhập đủ 1 lần + OBS; vẫn Pass phần nhập khỏi chờ nếu thành công. ★ Bàn giao H3 bắt buộc ở cả hai nhánh — không dừng ở Not test."
    );
    f.r.commit();
    log.push("#3 CNCD_07");
  }

  // ——— #4 MA_15–17 range từ UI ———
  {
    for (const [id, data, stepsExtra] of [
      [
        "MA_15",
        "volume = -1 (invalid dưới min UI)",
        "1. Đọc min/max/step từ attribute UI (nếu có) — ghi vào evidence\n2. Nhập -1\n3. Lưu\n4. ★ Hoàn tác snapshot",
      ],
      [
        "MA_16",
        "volume = 101 (invalid trên max UI — chỉ nếu max đọc được =100; khác thì dùng max+1 theo UI)",
        "1. Đọc min/max từ attribute UI — ghi evidence\n2. Nhập giá trị > max UI (vd 101 nếu max=100)\n3. Lưu\n4. ★ Hoàn tác",
      ],
      [
        "MA_17",
        "volume = abc",
        "0. Snapshot\n1. Nhập abc\n2. Lưu\n3. ★ Hoàn tác",
      ],
    ]) {
      const f = findRow(ma, id);
      if (!f) {
        log.push(`#4 miss ${id}`);
        continue;
      }
      set(f.r, 6, data);
      if (id !== "MA_17") {
        set(
          f.r,
          7,
          `0. Snapshot cấu hình âm thanh\n${stepsExtra}`
        );
      }
      const base =
        id === "MA_17"
          ? "Validate tiếng Việt; không 5xx. Hoàn tác xong."
          : "Không nhận giá trị ngoài range UI. ";
      set(
        f.r,
        8,
        `${base}★ Range lấy từ UI (min/max attribute hoặc nhãn form); không có attribute → chỉ quan sát hành vi, không Fail theo giả định 0–100. ASSUMPTION 0–100 chỉ là gợi ý probe — không phải spec.`
      );
      f.r.commit();
      log.push(`#4 ${id}`);
    }
  }

  // ——— #5 CNCD_12 template bàn giao ———
  {
    const f = findRow(cncd, "CNCD_12");
    set(
      f.r,
      7,
      `1. Hoàn tất nhập một dòng QA-AUTOTEST-A-
2. ★ Ghi bàn giao H3 bắt buộc đủ: mã phiếu · SL · thời điểm · alias người chạy
3. Không tự Pass case kho của B`
    );
    set(
      f.r,
      8,
      "A Pass phần «đã nhập khỏi chờ + đã bàn giao thông tin» chỉ khi evidence có đủ mã phiếu · SL · thời điểm · alias. Thiếu một mục → BLOCKED DATA / không Pass H3. Kết luận kho đúng/sai thuộc B (H3)."
    );
    f.r.commit();
    log.push("#5 CNCD_12");
  }

  // ——— #6 DTN_16 cleanup bắt buộc ———
  {
    const f = findRow(dtn, "DTN_16");
    set(
      f.r,
      7,
      `1. Tạo điểm với payload XSS trong tên (hoặc bị validate)
2. Kiểm DOM/CTV không execute
3. ★ Cleanup bắt buộc kể cả khi validate chỉ chặn một phần / tạo được bản ghi bẩn — verify list không còn QA-AUTOTEST-A-DTN-16
4. Không hoàn tác được → CLEANUP_FAILED`
    );
    set(
      f.r,
      8,
      "Không alert/script. Encode/escape hoặc từ chối. Pass chỉ khi cleanup verify mất (hoặc CLEANUP_FAILED đã ghi) — không để điểm tên XSS sót UAT."
    );
    f.r.commit();
    log.push("#6 DTN_16");
  }

  // ——— #7 MA_18 crash/5xx = Fail ———
  {
    const f = findRow(ma, "MA_18");
    set(
      f.r,
      8,
      "Lưu được; Nghe thử không crash. Crash / 5xx / trang trắng = Fail. Có/không đọc prefix: chỉ OBS (thiếu spec chi tiết — không Fail vì «không đọc kèm»). Hoàn tác khớp snapshot."
    );
    f.r.commit();
    log.push("#7 MA_18");
  }

  await wb.xlsx.writeFile(XLSX);
  console.log(log.join("\n"));
  console.log("W3-A Jordan OK →", XLSX);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

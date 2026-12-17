/**
 * Sửa toàn bộ theo Jordan W2–W7-A (+ củng cố SQL/settings)
 * QA: «sửa toàn bộ theo jordan» 2026-12-15
 *
 * #1 SQL — siết thêm HTCD_09 + prerequisites
 * #2 Trùng CTT_03–06 ↔ MENU/ADV/CAMP — gộp: đánh dấu [ĐÃ GỘP] Not test + trỏ sheet đúng
 * #3 Settings/Themes/Features — snapshot + hoàn tác bắt buộc; lệch = CLEANUP_FAILED
 *    + CRUD Menu/QC/Chiến dịch nhắc ảnh hưởng Public + cleanup cứng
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

function set(r, col, val) {
  r.getCell(col).value = val;
  r.getCell(col).alignment = { wrapText: true, vertical: "top" };
}

const CLEAN_SETTINGS =
  "⚠ Bắt buộc: (0) chụp snapshot trước mọi đổi; (cuối) hoàn tác về snapshot + F5 xác nhận. Lệch sau case = CLEANUP_FAILED — không kết thúc Pass. Không để cấu hình UAT lệch cho Tester B.";

async function main() {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  const log = [];

  // ——— #2 Gộp trùng CTT_03–06 ———
  {
    const ws = wb.getWorksheet("CTT-Cac-muc-Noi-dung");
    const merges = [
      {
        id: "CTT_03",
        name: "[ĐÃ GỘP→CTT-Menu] Đồng bộ Menu → thanh điều hướng Public (chỉ đối chiếu; CRUD ở MENU_*)",
        ref: "Sheet CTT-Menu · MENU_02+ · Public nav",
        steps: `1. Không tạo/sửa Menu trên sheet này
2. Đảm bảo đã có case MENU_* trên sheet CTT-Menu (hoặc chạy MENU_02 trước)
3. Mở Public trang chủ — đối chiếu mục menu hiển thị khớp cấu hình Admin
4. Ghi nhận lệch (nếu có)`,
        exp: "⚠ Case CRUD Menu đã chuyển sang sheet CTT-Menu (MENU_02…06). Trên sheet này chỉ Pass/Fail phần đối chiếu Public. Chưa chạy MENU_* → Not test phần Admin; vẫn có thể OBS Public.",
        tech: "ST",
        cov: "Cross-module",
        data: "Không tạo QA-AUTOTEST trên case này — dùng dữ liệu/menu sau MENU_* hoặc menu sẵn có",
        pre: "UAT denkycung; host_admin; ưu tiên chạy sau MENU_03 cleanup xong",
      },
      {
        id: "CTT_04",
        name: "[ĐÃ GỘP→MENU_03] Thêm menu QA-AUTOTEST — Not test tại sheet Nội dung",
        ref: "CTT-Menu · MENU_03 / MENU_04 / MENU_06",
        steps: `1. Mở sheet CTT-Menu trong workbook
2. Chạy MENU_03 (tạo) → MENU_04 (sửa nếu cần) → cleanup
3. Đánh dấu case này Not test`,
        exp: "Not test trên sheet CTT-Cac-muc-Noi-dung. Nguồn sự thật: MENU_03 trên CTT-Menu. Không tạo menu trùng tại đây.",
        tech: "ST",
        cov: "Superseded",
        data: "—",
        pre: "Xem sheet CTT-Menu",
      },
      {
        id: "CTT_05",
        name: "[ĐÃ GỘP→ADV_*] Quảng cáo CRUD — Not test tại sheet Nội dung",
        ref: "CTT-Quang-cao · ADV_02…06",
        steps: `1. Chạy ADV_* trên sheet CTT-Quang-cao
2. Đánh dấu case này Not test`,
        exp: "Not test tại đây. Nguồn sự thật: sheet CTT-Quang-cao (ADV_*).",
        tech: "ST",
        cov: "Superseded",
        data: "—",
        pre: "Xem sheet CTT-Quang-cao",
      },
      {
        id: "CTT_06",
        name: "[ĐÃ GỘP→CAMP_*] Chiến dịch CRUD — Not test tại sheet Nội dung",
        ref: "CTT-Chien-dich · CAMP_02…06",
        steps: `1. Chạy CAMP_* trên sheet CTT-Chien-dich
2. Đánh dấu case này Not test`,
        exp: "Not test tại đây. Nguồn sự thật: sheet CTT-Chien-dich (CAMP_*).",
        tech: "ST",
        cov: "Superseded",
        data: "—",
        pre: "Xem sheet CTT-Chien-dich",
      },
    ];
    for (const m of merges) {
      const f = findRow(ws, m.id);
      if (!f) {
        log.push(`#2 MISSING ${m.id}`);
        continue;
      }
      set(f.r, 2, m.ref);
      set(f.r, 3, m.name);
      set(f.r, 5, m.pre);
      set(f.r, 6, m.data);
      set(f.r, 7, m.steps);
      set(f.r, 8, m.exp);
      set(f.r, 9, m.tech);
      set(f.r, 10, m.cov);
      f.r.commit();
      log.push(`#2 gộp ${m.id}`);
    }
  }

  // ——— #1 SQL siết HTCD_09 + SQL_* prerequisites ———
  {
    const ws = wb.getWorksheet("CTT-Thuc-hien-truy-van-SQL");
    const sqlPre =
      "UAT denkycung; host_admin; ⚠ CHỈ đọc (SELECT). CẤM DELETE/UPDATE/DROP/INSERT. Không chắc câu an toàn → Not test / BLOCKED — không đoán SQL.";

    for (const id of ["HTCD_09", "SQL_02", "SQL_03", "SQL_04"]) {
      const f = findRow(ws, id);
      if (!f) continue;
      if (id !== "SQL_04") set(f.r, 5, sqlPre);
      if (id === "HTCD_09") {
        set(
          f.r,
          8,
          "Chỉ Pass khi câu là đọc (SELECT) hoặc UI từ chối câu ghi. Có stack trace / chạy được câu ghi dữ liệu → Fail. Thiếu gợi ý SELECT an toàn trên UI → BLOCKED DATA / Not test."
        );
        set(
          f.r,
          6,
          "CHỈ SELECT theo gợi ý UI; CẤM câu ghi. Không có gợi ý → không tự bịa SQL."
        );
        set(
          f.r,
          3,
          "[TÌM KIẾM · SQL] Chạy SELECT chỉ đọc — CẤM câu ghi/xóa (Jordan #1)"
        );
      }
      f.r.commit();
      log.push(`#1 SQL harden ${id}`);
    }
  }

  // ——— #3 Settings snapshot/cleanup ———
  const settingsIds = [
    ["CTT-Chu-de", ["THEME_03"]],
    ["CTT-Tien-ich", ["LAYER_02"]],
    ["CTT-Loai-Noi-dung", ["CTYPE_02"]],
    ["CTT-Phan-Noi-dung", ["CPART_02"]],
    ["CTT-Ho-so", ["MPROF_02"]],
    ["CTT-Tuy-chon", ["MOPT_02"]],
    ["CTT-Tong-quat", ["GEN_02"]],
    ["CTT-Go-loi", ["DBG_02"]],
    ["CTT-Ngon-ngu", ["LOC_03"]],
    ["CTT-Khu-vuc", ["ZONE_02"]],
    ["CTT-Noi-dung-trang-chu", ["HOME_02"]],
    ["CTT-Site-Search", ["SSEARCH_02"]],
  ];

  for (const [sheet, ids] of settingsIds) {
    const ws = wb.getWorksheet(sheet);
    if (!ws) {
      log.push(`#3 missing sheet ${sheet}`);
      continue;
    }
    for (const id of ids) {
      const f = findRow(ws, id);
      if (!f) {
        log.push(`#3 missing ${sheet}/${id}`);
        continue;
      }
      const pre = String(f.r.getCell(5).value || "");
      set(
        f.r,
        5,
        `${pre}\n${CLEAN_SETTINGS}`
      );
      set(
        f.r,
        7,
        `0. Chụp snapshot toàn bộ control sẽ đụng (bắt buộc)
1. Đổi đúng 1 giá trị thử nghiệm an toàn (không tắt feature cốt lõi / không đổi domain dùng chung của B)
2. Lưu (nếu có)
3. F5 — xác nhận giá trị thử
4. ★ Hoàn tác về snapshot → Lưu → F5 đối chiếu từng field
5. Nếu không hoàn tác được: ghi CLEANUP_FAILED + ảnh snapshot vs hiện tại; báo Tester B`
      );
      set(
        f.r,
        8,
        "Giá trị thử giữ sau F5 bước 3. Sau bước 4: khớp 100% snapshot bước 0 — đây là điều kiện Pass. Lệch / không hoàn tác được → không Pass (CLEANUP_FAILED), kể cả chức năng đổi giá trị đúng."
      );
      set(
        f.r,
        6,
        "Snapshot trước; đúng 1 control; ★ hoàn tác bắt buộc trước khi đóng case"
      );
      f.r.commit();
      log.push(`#3 settings ${id}`);
    }
  }

  // Features / Recipes / Background — không đổi trạng thái production
  {
    const ws = wb.getWorksheet("CTT-Tinh-nang");
    const f = findRow(ws, "FEAT_02");
    if (f) {
      set(
        f.r,
        5,
        "UAT denkycung; host_admin; ⚠ CHỈ ĐỌC danh sách Features — CẤM Enable/Disable tính năng trên UAT dùng chung (3A.5 / Jordan #3)"
      );
      set(
        f.r,
        7,
        `1. Mở /Admin/Features
2. Đọc danh sách / trạng thái
3. Không bấm Enable/Disable
4. Chụp`
      );
      set(
        f.r,
        8,
        "HTTP 200; danh sách hiện được. Mọi thay đổi Enable/Disable trong case này = Fail quy trình (phá UAT)."
      );
      set(
        f.r,
        3,
        "[Tính năng] Mở danh sách — CHỈ ĐỌC, không Enable/Disable (Jordan #3)"
      );
      f.r.commit();
      log.push("#3 FEAT_02 read-only");
    }
  }

  // CRUD Menu/ADV/CAMP — cleanup + public impact
  const crudSheets = [
    ["CTT-Menu", ["MENU_03", "MENU_04"], "Menu", "có thể ảnh hưởng nav Public"],
    ["CTT-Quang-cao", ["ADV_03", "ADV_04"], "Quảng cáo", "có thể hiện Public"],
    [
      "CTT-Chien-dich",
      ["CAMP_03", "CAMP_04"],
      "Chiến dịch",
      "có thể ảnh hưởng chiến dịch đang chạy",
    ],
  ];
  for (const [sheet, ids, label, risk] of crudSheets) {
    const ws = wb.getWorksheet(sheet);
    for (const id of ids) {
      const f = findRow(ws, id);
      if (!f) continue;
      const pre = String(f.r.getCell(5).value || "");
      set(
        f.r,
        5,
        `${pre}\n⚠ ${label}: ${risk}. Cleanup + verify mất bắt buộc trước khi Pass. Không để QA-AUTOTEST-A sót trên Public.`
      );
      const exp = String(f.r.getCell(8).value || "");
      if (!exp.includes("CLEANUP")) {
        set(
          f.r,
          8,
          `${exp} Thiếu cleanup/verify còn sót → không Pass (CLEANUP_FAILED).`
        );
      }
      f.r.commit();
      log.push(`#3 CRUD harden ${id}`);
    }
  }

  // Lucene / Indexes — không mutate index nặng nếu có nút rebuild
  for (const [sheet, id, label] of [
    ["CTT-Indexes", "IDX_02", "Indexes"],
    ["CTT-Indexes", "IDX_03", "Indexes"],
    ["CTT-All-Queries", "AQ_02", "All Queries"],
    ["CTT-All-Queries", "AQ_03", "All Queries"],
    ["CTT-Run-Lucene-Query", "LUC_02", "Lucene"],
    ["CTT-Run-Lucene-Query", "LUC_03", "Lucene"],
  ]) {
    const ws = wb.getWorksheet(sheet);
    const f = findRow(ws, id);
    if (!f) continue;
    const pre = String(f.r.getCell(5).value || "");
    if (!pre.includes("CẤM rebuild")) {
      set(
        f.r,
        5,
        `${pre}\n⚠ CẤM bấm Rebuild/Reindex toàn bộ trên UAT dùng chung trừ khi QA lead cho phép trong lượt chạy.`
      );
      f.r.commit();
      log.push(`#3 query warn ${id}`);
    }
  }

  await wb.xlsx.writeFile(XLSX);
  console.log(JSON.stringify(log, null, 2));
  console.log("total fixes:", log.length);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

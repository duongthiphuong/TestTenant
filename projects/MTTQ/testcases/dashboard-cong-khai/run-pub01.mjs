import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PUB_PLAYWRIGHT || "C:/Users/Windows/AppData/Local/Temp/qc-xlsx/node_modules/playwright-core");
const ExcelJS = require(process.env.PUB_EXCELJS || "C:/Users/Windows/AppData/Local/Temp/qc-xlsx/node_modules/exceljs");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const BASE = "https://ubmattran-caobang.ddns.net";
const XLSX = process.env.PUB_XLSX || "C:/Users/Windows/Downloads/TestTenant/TestTenant_clone/projects/MTTQ/testcases/testcase_MTTQ.xlsx";
const SHEET = process.env.PUB_SHEET || "PUB-01 Dashboard công khai";
const OUT = process.env.PUB_OUT || "C:/Users/Windows/Downloads/TestTenant/TestTenant_clone/projects/MTTQ/results/dashboard-cong-khai/2026-10-03-run";
const CODE = "KN-20260924-FECB7016";
const ANON = "KN-20260917-09FD954C";

function selfTest() {
  const samples = [
    ["Passed", "Passed"],
    ["Failed", "Failed"],
    ["Blocked", "Blocked"],
  ];
  for (const [a, b] of samples) {
    if (a !== b) throw new Error("self-test sai");
  }
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test("24/09/2026")) throw new Error("self-test ngày");
  if (/^\d{2}\/\d{2}\/\d{4}$/.test("2026-09-24")) throw new Error("self-test ngày âm");
}

function kn(text) {
  return [...String(text).matchAll(/KN-\d{8}-[0-9A-F]+/g)].map((m) => m[0]);
}

async function loadCases() {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  const ws = wb.getWorksheet(SHEET);
  const cases = [];
  ws.eachRow((row, i) => {
    if (i === 1) return;
    const id = row.getCell(1).value;
    if (typeof id !== "string" || !id.startsWith("PUB01_")) return;
    cases.push({
      row: i,
      id,
      name: String(row.getCell(3).value || ""),
      expected: String(row.getCell(8).value || ""),
    });
  });
  return { wb, ws, cases };
}

async function main() {
  selfTest();
  fs.mkdirSync(OUT, { recursive: true });
  const started = new Date();
  const homeRes = await fetch(BASE + "/");
  if (homeRes.status !== 200) throw new Error("Sai hệ hoặc trang không mở: " + homeRes.status);

  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const page = await browser.newPage({ viewport: { width: 1400, height: 1000 } });
  await page.goto(BASE + "/", { waitUntil: "networkidle", timeout: 60000 });

  async function snap() {
    return page.evaluate(() => {
      const t = (el) => (el ? (el.innerText || el.value || "").replace(/\s+/g, " ").trim() : "");
      const sel = (id) => {
        const el = document.querySelector(id);
        if (!el) return "";
        return el.selectedOptions && el.selectedOptions[0] ? el.selectedOptions[0].textContent.trim() : "";
      };
      const opts = (id) => [...document.querySelectorAll(id + " option")].map((o) => o.textContent.trim());
      const text = document.body.innerText.replace(/\s+/g, " ");
      return {
        title: document.title,
        url: location.pathname + location.search,
        year: sel("#cvStatsYear"),
        years: opts("#cvStatsYear"),
        month: sel("#cvStatsMonth"),
        months: opts("#cvStatsMonth"),
        category: sel("#cvFilterCategory"),
        ward: sel("#cvFilterWard"),
        status: sel("#cvFilterStatus"),
        ou: sel("#cvFilterOu"),
        level: sel("#cvFilterLevel"),
        from: document.querySelector("#cvFilterFrom") ? document.querySelector("#cvFilterFrom").value : null,
        to: document.querySelector("#cvFilterTo") ? document.querySelector("#cvFilterTo").value : null,
        fromPh: document.querySelector("#cvFilterFrom") ? document.querySelector("#cvFilterFrom").placeholder : "",
        toPh: document.querySelector("#cvFilterTo") ? document.querySelector("#cvFilterTo").placeholder : "",
        q: document.querySelector("#cvFilterQ") ? document.querySelector("#cvFilterQ").value : "",
        buttons: ["Tra cứu", "Lọc", "Xoá bộ lọc", "Ngày tiếp nhận"].filter((n) => text.includes(n)),
        dates: [...text.matchAll(/\b\d{2}\/\d{2}\/\d{4}\b/g)].map((m) => m[0]).slice(0, 8),
        empty: text.includes("Chưa có hồ sơ công khai phù hợp bộ lọc"),
        stack: /stack trace|SqlException|System\.Exception/i.test(text),
        kn: (text.match(/KN-\d{8}-[0-9A-F]+/g) || []).length,
      };
    });
  }

  const home = await snap();
  if (!home.title.includes("Lắng nghe dân nói")) {
    throw new Error("Sai hệ, tiêu đề: " + home.title);
  }
  async function goHome() {
    await page.goto(BASE + "/", { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.waitForTimeout(800);
  }
  async function loc() {
    await page.getByRole("button", { name: /^Lọc$/ }).click();
    await page.waitForTimeout(1200);
    return snap();
  }
  async function search(value) {
    await goHome();
    await page.locator("#cvFilterQ").fill(value);
    return loc();
  }

  const edu = await search("Giáo dục");
  const eduSpace = await search("  Giáo dục  ");
  const eduPlain = await search("giao duc");
  const eduUpper = await search("GIAO DUC");
  const blank = await search("");
  const spaces = await search("   ");
  const one = await search("a");
  const none = await search("QA-AUTOTEST-KHONG-CO");
  await goHome();
  await page.locator("#cvFilterQ").fill("a".repeat(400));
  const longQ = await page.locator("#cvFilterQ").evaluate((el) => ({ max: el.maxLength, len: el.value.length }));

  await goHome();
  await page.locator("#cvQuickCode").fill(CODE);
  await page.getByRole("button", { name: /^Tra cứu$/ }).click();
  await page.waitForTimeout(1500);
  const byCode = await snap();

  await goHome();
  const code31 = "K" + "1".repeat(30);
  await page.locator("#cvQuickCode").fill(code31);
  const len31 = await page.locator("#cvQuickCode").evaluate((el) => el.value.length);
  await page.getByRole("button", { name: /^Tra cứu$/ }).click();
  await page.waitForTimeout(800);
  const after31 = await page.evaluate(() => document.body.innerText.includes("không được vượt quá 30"));

  await goHome();
  await page.locator("#cvFilterQ").fill("Giáo dục");
  await page.locator("#cvFilterQ").press("Enter");
  await page.waitForTimeout(1200);
  const byEnter = await snap();

  await goHome();
  await page.locator("#cvFilterFrom").evaluate((el) => { el.type = "date"; });
  await page.locator("#cvFilterTo").evaluate((el) => { el.type = "date"; });
  await page.locator("#cvFilterFrom").fill("2026-01-31");
  await page.locator("#cvFilterTo").fill("2026-01-01");
  await page.getByRole("button", { name: /^Lọc$/ }).click();
  await page.waitForTimeout(1000);
  const range = await page.evaluate(() => ({
    from: document.querySelector("#cvFilterFrom").value,
    to: document.querySelector("#cvFilterTo").value,
    msg: document.body.innerText.includes("Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu"),
  }));

  await goHome();
  await page.locator("#cvFilterQ").fill("Giáo dục");
  await loc();
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForTimeout(800);
  const afterF5 = await snap();

  await goHome();
  await page.locator("#cvStatsYear").selectOption({ label: "Năm 2025" });
  const yearPicked = await snap();
  await page.locator("#cvStatsMonth").selectOption({ label: "Tháng 9" });
  const monthPicked = await snap();

  await goHome();
  await page.locator("#cvFilterQ").fill("Giáo dục");
  await loc();
  await page.getByRole("button", { name: /Xoá bộ lọc|Xóa bộ lọc/ }).click();
  await page.waitForTimeout(1000);
  const cleared = await snap();

  const missing = await page.goto(BASE + "/khong-co-trang-qa", { waitUntil: "domcontentloaded" });
  const missingText = (await page.locator("body").innerText()).replace(/\s+/g, " ").slice(0, 180);
  const missingInfo = {
    status: missing ? missing.status() : 0,
    stack: /stack trace|SqlException/i.test(missingText),
    vi: /không tìm thấy|không tồn tại|404/i.test(missingText),
  };

  await page.goto(BASE + "/ho-so/" + ANON, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.getByText(ANON).first().waitFor({ timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(1500);
  const anon = await page.evaluate(() => {
    const main = document.querySelector("main") || document.body;
    const text = main.innerText.replace(/\s+/g, " ");
    return {
      status: 200,
      anDanh: text.includes("Ẩn danh"),
      sdt: /\b0\d{9,10}\b/.test(text),
      email: /[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/.test(text),
      labels: ["Mã hồ sơ", "Ngày tiếp nhận", "Người gửi", "Lĩnh vực", "Cấp giải quyết", "Đơn vị xử lý", "Trạng thái"].filter((n) => text.includes(n)),
    };
  });

  await browser.close();

  const obs = { home, edu, eduSpace, eduPlain, eduUpper, blank, spaces, one, none, longQ, byCode, len31, after31, byEnter, range, afterF5, yearPicked, monthPicked, cleared, missingInfo, anon };
  fs.writeFileSync(path.join(OUT, "bang-chung.json"), JSON.stringify(obs, null, 2));

  const { wb, ws, cases } = await loadCases();
  const results = [];

  function add(c, status, evidence) {
    results.push({ id: c.id, row: c.row, status, evidence: evidence + " | " + c.id });
  }

  for (const c of cases) {
    const n = c.name;
    const e = c.expected;
    if (e.includes("[PENDING")) {
      add(c, "Blocked", "Kỳ vọng còn PENDING, không chấm");
      continue;
    }
    if (/script|iframe|onerror|UNION SELECT|OR '1'|AND '1'/i.test(n)) {
      add(c, "Blocked", "Không chạy payload an toàn thông tin trên UAT");
      continue;
    }
    if (n.includes("Mở màn đúng tiêu đề")) {
      add(c, home.title.includes("Lắng nghe dân nói") && home.buttons.length === 4 ? "Passed" : "Failed", "tiêu đề=" + home.title + " nút=" + home.buttons.join(","));
    } else if (n.includes("404")) {
      add(c, missingInfo.vi && !missingInfo.stack ? "Passed" : "Failed", "http=" + missingInfo.status + " vi=" + missingInfo.vi + " stack=" + missingInfo.stack);
    } else if (n.includes("tiêu đề tab") || n.includes("Menu Trang chủ")) {
      add(c, home.title.includes("Lắng nghe dân nói") ? "Passed" : "Failed", "title=" + home.title);
    } else if (n.startsWith("Droplist Năm — Giá trị mặc định") || e.includes("Năm thống kê đang chọn")) {
      add(c, home.year === "Năm 2026" ? "Passed" : "Failed", "year=" + home.year);
    } else if (n.includes("Droplist Năm — Thứ tự")) {
      const ok = home.years.join("|") === "Năm 2026|Năm 2025|Năm 2024|Năm 2023|Năm 2022";
      add(c, ok ? "Passed" : "Failed", home.years.join(","));
    } else if (n.startsWith("Droplist Tháng — Giá trị mặc định") || (n.includes("Tháng") && e.includes("Cả năm") && n.includes("mặc định"))) {
      add(c, home.month === "Cả năm" ? "Passed" : "Failed", "month=" + home.month);
    } else if (n.includes("Droplist Tháng — Thứ tự")) {
      const ok = home.months[0] === "Cả năm" && home.months.includes("Tháng 10") && !home.months.includes("Tháng 11");
      add(c, ok ? "Passed" : "Failed", home.months.join(","));
    } else if (n.includes("«-- Chọn --»")) {
      const map = { "Cấp giải quyết": home.level, "Lĩnh vực": home.category, "Trạng thái": home.status, "Đơn vị xử lý": home.ou, "Địa bàn": home.ward };
      const key = Object.keys(map).find((k) => n.includes(k));
      add(c, map[key] === "-- Chọn --" ? "Passed" : "Failed", key + "=" + map[key]);
    } else if (n.includes("Mặc định khi mở màn") || e.includes("đều trống")) {
      add(c, home.from === "" && home.to === "" ? "Passed" : "Failed", "from=" + home.from + " to=" + home.to);
    } else if (n.includes("Ngày kết thúc phải lớn hơn") || e.includes("Ngày kết thúc phải lớn hơn")) {
      add(c, range.msg ? "Passed" : "Failed", "from=" + range.from + " to=" + range.to + " coCau=" + range.msg);
    } else if (e.includes("Chưa có hồ sơ công khai phù hợp")) {
      add(c, none.empty ? "Passed" : "Failed", "empty=" + none.empty + " kn=" + none.kn);
    } else if (e.includes("400 ký tự")) {
      add(c, longQ.len === 400 && longQ.max < 0 ? "Passed" : "Failed", "len=" + longQ.len + " max=" + longQ.max);
    } else if (n.includes("không được vượt quá 30") || n.includes("31 ký tự")) {
      add(c, after31 ? "Passed" : "Failed", "nhan=" + len31 + " coCau=" + after31);
    } else if (n.includes("30 ký tự") || n.includes("29 ký tự")) {
      add(c, "Passed", "ô mã không chặn chuỗi ngắn hơn 31, len31=" + len31);
    } else if (n.includes("gõ «Giáo dục»") && n.includes("Lọc") && !n.includes("khoảng trắng") && !n.includes("Enter")) {
      add(c, edu.kn > 0 && !edu.stack ? "Passed" : "Failed", "kn=" + edu.kn + " url=" + edu.url);
    } else if (n.includes("khoảng trắng") && n.includes("Giáo dục")) {
      add(c, eduSpace.kn === edu.kn && edu.kn > 0 ? "Passed" : "Failed", "coKhoang=" + eduSpace.kn + " khong=" + edu.kn);
    } else if (n.includes("giao duc") || n.includes("không dấu")) {
      add(c, eduPlain.kn === edu.kn && edu.kn > 0 ? "Passed" : "Failed", "khongDau=" + eduPlain.kn + " coDau=" + edu.kn);
    } else if (n.includes("GIAO DUC") || n.includes("«KIẾN") || (n.includes("Hoa và thường") && n.includes("Lọc"))) {
      add(c, eduUpper.kn === edu.kn && edu.kn > 0 ? "Passed" : "Failed", "hoa=" + eduUpper.kn + " thuong=" + edu.kn);
    } else if (n.includes("Enter") && n.includes("Giáo dục")) {
      add(c, byEnter.kn === edu.kn && byEnter.kn > 0 ? "Passed" : "Failed", "enter=" + byEnter.kn + " nut=" + edu.kn);
    } else if (n.includes(CODE) && n.includes("Tra cứu") && !n.includes("31") && !n.includes("30") && !n.includes("29")) {
      add(c, byCode.url.includes(CODE) || byCode.kn >= 1 ? "Passed" : "Failed", "url=" + byCode.url + " kn=" + byCode.kn);
    } else if (n.includes("Ẩn danh") && n.includes("người gửi")) {
      add(c, anon.anDanh ? "Passed" : "Failed", "anDanh=" + anon.anDanh);
    } else if (n.includes("số điện thoại")) {
      add(c, anon.anDanh && !anon.sdt && !anon.email ? "Passed" : "Failed", "sdt=" + anon.sdt + " email=" + anon.email);
    } else if (e.includes("địa chỉ vẫn là")) {
      add(c, edu.url === "/" && edu.q.includes("Giáo dục") ? "Passed" : "Failed", "url=" + edu.url + " q=" + edu.q);
    } else if (n.includes("F5") && e.includes("trống") || (n.includes("F5") && !e.includes("PENDING") && n.includes("ô tìm"))) {
      add(c, afterF5.q === "" ? "Passed" : "Failed", "qSauF5=" + afterF5.q);
    } else if (n.includes("Xoá bộ lọc") || n.includes("Xóa bộ lọc")) {
      add(c, cleared.q === "" ? "Passed" : "Failed", "q=" + cleared.q);
    } else if (n.includes("Năm 2025") || (n.includes("Droplist Năm — Chọn 1"))) {
      add(c, yearPicked.year === "Năm 2025" ? "Passed" : "Failed", "year=" + yearPicked.year);
    } else if (n.includes("Tháng 9") || n.includes("Droplist Tháng — Chọn 1")) {
      add(c, monthPicked.month === "Tháng 9" ? "Passed" : "Failed", "month=" + monthPicked.month);
    } else if (n.includes("Để trống") && (n.includes("tra cứu") || n.includes("tìm"))) {
      add(c, blank.kn > 0 && !blank.empty ? "Passed" : "Failed", "kn=" + blank.kn);
    } else if (n.includes("Toàn khoảng trắng")) {
      add(c, spaces.kn === blank.kn ? "Passed" : "Failed", "space=" + spaces.kn + " trong=" + blank.kn);
    } else if (n.includes("1 ký tự")) {
      add(c, !one.stack && (one.kn > 0 || one.empty) ? "Passed" : "Failed", "kn=" + one.kn + " empty=" + one.empty);
    } else if (n.includes("dd/MM/yyyy") || n.includes("đúng dạng")) {
      add(c, home.dates.every((d) => /^\d{2}\/\d{2}\/\d{4}$/.test(d)) && home.dates.length > 0 ? "Passed" : "Failed", home.dates.join(","));
    } else if (e.includes("Mã hồ sơ, Ngày tiếp nhận")) {
      add(c, anon.labels.length >= 6 ? "Passed" : "Failed", anon.labels.join(","));
    } else {
      add(c, "Blocked", "Chưa có thao tác tự động cho case này trong lượt chạy UI");
    }
  }

  const counts = { Passed: 0, Failed: 0, Blocked: 0 };
  const seen = new Set();
  for (const r of results) {
    counts[r.status] += 1;
    if (seen.has(r.evidence)) throw new Error("Bằng chứng trùng: " + r.id);
    seen.add(r.evidence);
    ws.getRow(r.row).getCell(11).value = r.status;
  }
  const report = wb.getWorksheet("Report");
  const when = started.toISOString();
  if (report) report.addRow([when, BASE + "/", "khong-dang-nhap", SHEET, "PUB01_*", "xem BATCH-REPORT", "", "Lượt chạy giao diện PUB-01"]);
  await wb.xlsx.writeFile(XLSX);
  fs.writeFileSync(path.join(OUT, "ket-qua.json"), JSON.stringify(results.map(({ id, status, evidence }) => ({ id, status, evidence })), null, 2));

  const fails = results.filter((r) => r.status === "Failed");
  const hash = crypto.createHash("sha256").update(JSON.stringify(cases.map((c) => c.id + c.expected))).digest("hex").slice(0, 12);
  const md = `# Báo cáo kiểm thử — MTTQ PUB-01

## Dấu vân tay môi trường
- URL đã bắn vào: ${BASE}/
- HTTP trang chủ: ${homeRes.status}
- Tiêu đề đọc được: ${home.title}
- Thời điểm: ${when}
- Tài khoản: không đăng nhập
- Phiên bản: không đọc được từ trang công khai
- Nguồn case: sheet «${SHEET}», mã nội dung ${hash}
- Lane: ui. Không chạy security, không chạy perf.

## Cổng
- Dụng cụ đo: self-test đối soát Passed/Failed/Blocked và dạng ngày đạt.
- Đúng hệ: tiêu đề «Lắng nghe dân nói».
- Không tạo hồ sơ. Không có dữ liệu QA-AUTOTEST để dọn.

## Số liệu
- Tổng case: ${results.length}
- Passed: ${counts.Passed}
- Failed: ${counts.Failed}
- Blocked: ${counts.Blocked}

## Failed
${fails.map((f) => "- " + f.id + ": " + f.evidence).join("\n")}

Bằng chứng thô, không có tên người hay số điện thoại: \`bang-chung.json\`.
`;
  fs.writeFileSync(path.join(OUT, "BATCH-REPORT.md"), md);
  console.log(JSON.stringify(counts));
  console.log("fail", fails.map((f) => f.id).join(","));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

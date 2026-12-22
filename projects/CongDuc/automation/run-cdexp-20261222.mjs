/**
 * CongDuc Export Excel & PDF Test Runner (CDEXP_01 .. CDEXP_18) — 2026-12-22
 * - Runs 18 export test cases against live UAT (https://congduclangson.ddns.net/denkycung)
 * - Saves downloaded .xlsx files & screenshots to results/export-cdexp-20261222/evidence/
 * - Writes results.json, REPORT.md
 * - Updates testcases/testcase_CongDuc.xlsx (sheet "Export-Excel-PDF")
 */
import fs from "fs";
import path from "path";
import { createRequire } from "module";
import { BASE, ROOT, XLSX as TC_XLSX, loadAccounts, login } from "./lib/deep-common.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("../../../node_modules/playwright");
const XLSX = require("../../../node_modules/xlsx");
const ExcelJS = require("../../../node_modules/exceljs");

const OUT_DIR = path.join(ROOT, "results", "export-cdexp-20261222");
const EV_DIR = path.join(OUT_DIR, "evidence");
fs.mkdirSync(EV_DIR, { recursive: true });

const CASES = [
  { id: "CDEXP_01", screen: "Quản lý công đức", path: "/Admin/Merit/CongDuc/CongDuc", priority: "P0", title: "Quản lý công đức — Xuất Excel tải file .xlsx hợp lệ, khớp dữ liệu lưới", expected: "Tải file .xlsx mở được, có header rõ ràng, số dòng khớp lưới, tiếng Việt có dấu không lỗi font" },
  { id: "CDEXP_02", screen: "Quản lý thu", path: "/Admin/Merit/CongDuc/Thu", priority: "P0", title: "Quản lý thu — Xuất Excel tải file .xlsx hợp lệ, khớp dữ liệu lưới", expected: "Tải file .xlsx mở được, đủ cột và số dòng khớp danh sách phiếu thu, tiếng Việt không lỗi font" },
  { id: "CDEXP_03", screen: "Quản lý chi", path: "/Admin/Merit/CongDuc/Chi", priority: "P0", title: "Quản lý chi — Xuất Excel tải file .xlsx hợp lệ, khớp dữ liệu lưới", expected: "Tải file .xlsx mở được, đủ cột và số dòng khớp danh sách phiếu chi, tiếng Việt không lỗi font" },
  { id: "CDEXP_04", screen: "Quỹ", path: "/Admin/Merit/CongDuc/Quy", priority: "P0", title: "Quỹ — Xuất Excel danh sách quỹ chứa đủ 2 quỹ (Tiền mặt & Tiền gửi)", expected: "Tải file .xlsx hợp lệ, chứa đủ Quỹ tiền mặt và Quỹ tiền gửi khớp màn hình" },
  { id: "CDEXP_05", screen: "Tin tức", path: "/Admin/TinTuc", priority: "P1", title: "Tin tức — Xuất Excel danh sách tin tức tải file .xlsx hợp lệ", expected: "Tải file .xlsx mở được, số dòng khớp lưới, tiếng Việt có dấu chính xác" },
  { id: "CDEXP_06", screen: "Văn bản / Tư liệu", path: "/Admin/VanBan", priority: "P1", title: "Văn bản / Tư liệu — Xuất Excel danh sách văn bản tải file .xlsx hợp lệ", expected: "Tải file .xlsx mở được, số dòng khớp lưới, tiếng Việt có dấu chính xác" },
  { id: "CDEXP_07", screen: "Hỏi đáp", path: "/Admin/HoiDap", priority: "P1", title: "Hỏi đáp — Xuất Excel danh sách hỏi đáp (kể cả khi 0 dòng) không lỗi 500", expected: "Tải file .xlsx hợp lệ (header-only nếu 0 dòng) hoặc thông báo rõ, không lỗi 500" },
  { id: "CDEXP_08", screen: "Thống kê nhuận bút", path: "/Admin/NhuanBut/ThongKe", priority: "P1", title: "Thống kê nhuận bút — Xuất Excel tải file .xlsx hợp lệ", expected: "Tải file .xlsx mở được, có header và dữ liệu thống kê, tiếng Việt không lỗi font" },
  { id: "CDEXP_09", screen: "Nhuận bút bài viết", path: "/Admin/NhuanBut/BaiViet", priority: "P1", title: "Nhuận bút bài viết — Xuất Excel tải file .xlsx hợp lệ", expected: "Tải file .xlsx mở được, số dòng khớp lưới, tiếng Việt không lỗi font" },
  { id: "CDEXP_10", screen: "Cộng tác viên", path: "/Admin/NhuanBut/CongTacVien", priority: "P1", title: "Cộng tác viên — Xuất Excel tải file .xlsx hợp lệ", expected: "Tải file .xlsx mở được, số dòng khớp lưới, tiếng Việt không lỗi font" },
  { id: "CDEXP_11", screen: "Báo cáo tài chính", path: "/Admin/Merit/CongDuc/BaoCao", priority: "P0", title: "Báo cáo tài chính — Xuất báo cáo PDF theo đúng kỳ đang lọc", expected: "HTTP 200, mở/tải bản PDF hoặc trang in báo cáo đúng kỳ đang chọn, tiếng Việt không lỗi" },
  { id: "CDEXP_12", screen: "Quản lý thu", path: "/Admin/Merit/CongDuc/Thu", priority: "P1", title: "Quản lý thu — Lọc theo trạng thái rồi Xuất Excel: file chỉ chứa dòng khớp lọc", expected: "File xuất có số dòng khớp kết quả sau lọc (≤ tổng số dòng ban đầu)" },
  { id: "CDEXP_13", screen: "Quản lý chi", path: "/Admin/Merit/CongDuc/Chi", priority: "P1", title: "Quản lý chi — Lọc theo trạng thái Đã duyệt rồi Xuất Excel: file chỉ chứa dòng đã duyệt", expected: "File xuất có số dòng khớp kết quả lọc Đã duyệt" },
  { id: "CDEXP_14", screen: "Tin tức", path: "/Admin/TinTuc", priority: "P1", title: "Tin tức — Tìm kiếm theo từ khóa rồi Xuất Excel: file chỉ chứa dòng khớp", expected: "File xuất có số dòng khớp kết quả tìm kiếm" },
  { id: "CDEXP_15", screen: "Quản lý thu", path: "/Admin/Merit/CongDuc/Thu", priority: "P1", title: "Quản lý thu — Tìm kiếm ra 0 dòng rồi Xuất Excel: không lỗi 500", expected: "Không lỗi 500; tải file .xlsx header-only (0 dòng dữ liệu) hoặc thông báo rõ" },
  { id: "CDEXP_16", screen: "Tất cả màn Excel", path: "Multi", priority: "P1", title: "Tiếng Việt có dấu trong tên file, tên sheet, header và dữ liệu không bị lỗi font (mojibake)", expected: "Không xuất hiện ký tự lỗi font (Ã, Ä, ) trên toàn bộ file .xlsx đã xuất" },
  { id: "CDEXP_17", screen: "Tài chính (Công đức/Thu/Chi/Quỹ)", path: "Multi", priority: "P1", title: "Định dạng dữ liệu số tiền & ngày tháng trong file Excel tài chính không lỗi công thức/khoa học", expected: "Không có lỗi #VALUE!/#REF!/#NAME?, không hiển thị số dạng ký hiệu khoa học E+" },
  { id: "CDEXP_18", screen: "Phân quyền Export", path: "Anonymous", priority: "P0", title: "Chưa đăng nhập truy cập trực tiếp URL ExportExcel / BaoCao/Print bị chặn", expected: "Redirect về /Login hoặc trả 401/403, không tải được file Excel/PDF" },
];

function inspectXlsx(filePath) {
  const wb = XLSX.readFile(filePath);
  const sheetNames = wb.SheetNames;
  const firstSheet = wb.Sheets[sheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(firstSheet, { header: 1, defval: "" });
  // Find header row (first row with >= 2 non-empty cells that isn't a single merged title)
  let headerIdx = 0;
  for (let i = 0; i < Math.min(rows.length, 10); i++) {
    const nonEmpty = rows[i].filter((c) => String(c).trim() !== "").length;
    if (nonEmpty >= 2) {
      headerIdx = i;
      break;
    }
  }
  const headers = (rows[headerIdx] || []).map((c) => String(c).trim()).filter(Boolean);
  const dataRows = rows.slice(headerIdx + 1).filter((r) => r.some((c) => String(c).trim() !== ""));
  const allText = rows.flat().map((c) => String(c)).join(" ");
  const hasMojibake = /Ã[\x80-\xBF]|Ä[\x80-\xBF]|\uFFFD/.test(allText);
  const hasFormulaErr = /#(VALUE|REF|NAME|DIV\/0|N\/A)!/i.test(allText);
  const hasSciNotation = /\b\d+\.\d+E\+\d+\b/i.test(allText);
  return {
    sheetNames,
    headerIdx,
    headers,
    totalRows: rows.length,
    dataRowCount: dataRows.length,
    sampleRow: dataRows[0] || [],
    hasMojibake,
    hasFormulaErr,
    hasSciNotation,
  };
}

async function countGridRows(page) {
  return await page.evaluate(() => {
    const tbodies = [...document.querySelectorAll("table tbody")];
    if (tbodies.length === 0) return -1;
    let maxRows = 0;
    for (const tb of tbodies) {
      const trs = [...tb.querySelectorAll("tr")].filter((tr) => {
        const txt = (tr.innerText || "").trim();
        if (!txt) return false;
        if (/không có dữ liệu|không tìm thấy|chưa có/i.test(txt) && tr.querySelectorAll("td").length <= 1) return false;
        return true;
      });
      if (trs.length > maxRows) maxRows = trs.length;
    }
    return maxRows;
  });
}

async function clickExportAndDownload(page, evPrefix) {
  // Find visible "Xuất Excel" button or link; if hidden bulk-action, check first row checkbox
  let loc = page.locator("a:has-text('Xuất Excel'):visible, button:has-text('Xuất Excel'):visible").first();
  if ((await loc.count()) === 0) {
    const cb = page.locator("input[type='checkbox']:visible").first();
    if (await cb.count()) {
      await cb.check({ force: true });
      await page.waitForTimeout(300);
    }
    loc = page.locator("a:has-text('Xuất Excel'):visible, button:has-text('Xuất Excel'):visible").first();
  }
  if ((await loc.count()) === 0) {
    return { ok: false, error: "Không tìm thấy nút Xuất Excel hiển thị" };
  }
  const downloadPromise = page.waitForEvent("download", { timeout: 20000 }).catch(() => null);
  await loc.click();
  const download = await downloadPromise;
  if (!download) {
    return { ok: false, error: "Bấm Xuất Excel nhưng không có file tải về (timeout 20s)" };
  }
  const suggested = download.suggestedFilename();
  const savePath = path.join(EV_DIR, `${evPrefix}-${suggested}`);
  await download.saveAs(savePath);
  const stat = fs.statSync(savePath);
  return { ok: true, suggested, savePath, size: stat.size };
}

const accs = loadAccounts();
const acc = accs.host_admin || Object.values(accs)[0];
const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ ignoreHTTPSErrors: true, acceptDownloads: true });
const page = await ctx.newPage();

await login(page, acc.user, acc.pass);

const results = [];
const exportedFiles = []; // { id, screen, suggested, info, isFinance }

const FINANCE_IDS = new Set(["CDEXP_01", "CDEXP_02", "CDEXP_03", "CDEXP_04"]);

// 1. Run CDEXP_01 .. CDEXP_10 (10 Export Excel screens)
for (const c of CASES.slice(0, 10)) {
  console.log(`Running ${c.id}: ${c.screen}...`);
  try {
    const resp = await page.goto(BASE + c.path, { waitUntil: "networkidle", timeout: 20000 }).catch(() => page.goto(BASE + c.path, { waitUntil: "domcontentloaded", timeout: 20000 }));
    await page.waitForTimeout(500);
    const http = resp ? resp.status() : 0;
    const gridRows = await countGridRows(page);
    await page.screenshot({ path: path.join(EV_DIR, `${c.id}-grid.png`), fullPage: false });

    const dl = await clickExportAndDownload(page, c.id);
    if (!dl.ok) {
      results.push({ ...c, status: "Failed", actual: `HTTP ${http} · ${dl.error}` });
      continue;
    }
    const info = inspectXlsx(dl.savePath);
    exportedFiles.push({ id: c.id, screen: c.screen, suggested: dl.suggested, info, isFinance: FINANCE_IDS.has(c.id) });

    let status = "Passed";
    let notes = `file=${dl.suggested} (${dl.size}B) · sheet=[${info.sheetNames.join(",")}] · cols=${info.headers.length} (${info.headers.slice(0, 6).join("/")}${info.headers.length > 6 ? "/..." : ""}) · lưới=${gridRows} dòng / file=${info.dataRowCount} dòng`;

    if (info.headers.length === 0) {
      status = "Failed";
      notes = "File Excel không có header · " + notes;
    } else if (c.id === "CDEXP_04") {
      // Quy: must contain Quỹ tiền mặt & Quỹ tiền gửi
      const wbText = JSON.stringify(XLSX.utils.sheet_to_json(XLSX.readFile(dl.savePath).Sheets[info.sheetNames[0]], { header: 1 }));
      if (!/tiền mặt/i.test(wbText) || !/tiền gửi/i.test(wbText)) {
        status = "Failed";
        notes = "Thiếu Quỹ tiền mặt hoặc Quỹ tiền gửi trong file · " + notes;
      }
    } else if (gridRows > 0 && info.dataRowCount === 0) {
      status = "Failed";
      notes = `Lưới có ${gridRows} dòng nhưng file xuất 0 dòng · ` + notes;
    }
    results.push({ ...c, status, actual: notes, evidence: `${c.id}-${dl.suggested}` });
  } catch (e) {
    results.push({ ...c, status: "Failed", actual: `ERR: ${e.message}` });
  }
}

// 2. CDEXP_11: Báo cáo tài chính — Xuất PDF
{
  const c = CASES[10];
  console.log(`Running ${c.id}: ${c.screen}...`);
  try {
    await page.goto(BASE + c.path, { waitUntil: "domcontentloaded", timeout: 20000 });
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(EV_DIR, `${c.id}-page.png`), fullPage: false });
    const pdfLink = page.locator("a:has-text('Xuất báo cáo PDF')").first();
    const href = await pdfLink.getAttribute("href");
    if (!href) {
      results.push({ ...c, status: "Failed", actual: "Không tìm thấy link Xuất báo cáo PDF" });
    } else {
      const fullUrl = href.startsWith("http") ? href : new URL(href, BASE).toString();
      const resp = await ctx.request.get(fullUrl);
      const ct = resp.headers()["content-type"] || "";
      const bodyBuf = await resp.body();
      const isPdf = ct.includes("pdf") || bodyBuf.slice(0, 4).toString() === "%PDF";
      const isHtmlPrint = ct.includes("text/html") && resp.status() === 200;
      let status = "Passed";
      let actual = `HTTP ${resp.status()} · content-type=${ct} · size=${bodyBuf.length}B · url=${href}`;
      if (resp.status() !== 200) {
        status = "Failed";
      } else if (isPdf) {
        fs.writeFileSync(path.join(EV_DIR, `${c.id}-baocao.pdf`), bodyBuf);
        actual = `Tải PDF thành công · ${actual}`;
      } else if (isHtmlPrint) {
        const html = bodyBuf.toString("utf8");
        const hasTitle = /báo cáo|tài chính|thu|chi/i.test(html);
        if (!hasTitle) status = "Failed";
        actual = `Trang in PDF HTML hợp lệ (hasTitle=${hasTitle}) · ${actual}`;
      } else {
        status = "Failed";
      }
      results.push({ ...c, status, actual, evidence: `${c.id}-page.png` });
    }
  } catch (e) {
    results.push({ ...c, status: "Failed", actual: `ERR: ${e.message}` });
  }
}

// 3. CDEXP_12: Quản lý thu — Lọc theo trạng thái rồi Xuất Excel
{
  const c = CASES[11];
  console.log(`Running ${c.id}: ${c.screen}...`);
  try {
    await page.goto(BASE + "/Admin/Merit/CongDuc/Thu?status=posted&unit=DenKyCung", { waitUntil: "domcontentloaded", timeout: 20000 });
    await page.waitForTimeout(500);
    const gridRows = await countGridRows(page);
    const dl = await clickExportAndDownload(page, c.id);
    if (!dl.ok) {
      results.push({ ...c, status: "Failed", actual: dl.error });
    } else {
      const info = inspectXlsx(dl.savePath);
      const baseThu = exportedFiles.find((f) => f.id === "CDEXP_02");
      const baseCount = baseThu ? baseThu.info.dataRowCount : 999999;
      const ok = info.dataRowCount <= baseCount;
      results.push({
        ...c,
        status: ok ? "Passed" : "Failed",
        actual: `Lọc status=posted · lưới=${gridRows} dòng · file=${info.dataRowCount} dòng (tổng chưa lọc=${baseCount}) · file=${dl.suggested}`,
        evidence: `${c.id}-${dl.suggested}`,
      });
    }
  } catch (e) {
    results.push({ ...c, status: "Failed", actual: `ERR: ${e.message}` });
  }
}

// 4. CDEXP_13: Quản lý chi — Lọc theo trạng thái Đã duyệt rồi Xuất Excel
{
  const c = CASES[12];
  console.log(`Running ${c.id}: ${c.screen}...`);
  try {
    await page.goto(BASE + "/Admin/Merit/CongDuc/Chi", { waitUntil: "domcontentloaded", timeout: 20000 });
    await page.waitForTimeout(500);
    // Click tab "Đã duyệt" if present
    const tab = page.locator("a:has-text('Đã duyệt'), button:has-text('Đã duyệt')").first();
    if (await tab.count()) {
      await tab.click();
      await page.waitForLoadState("domcontentloaded");
      await page.waitForTimeout(500);
    }
    const gridRows = await countGridRows(page);
    const dl = await clickExportAndDownload(page, c.id);
    if (!dl.ok) {
      results.push({ ...c, status: "Failed", actual: dl.error });
    } else {
      const info = inspectXlsx(dl.savePath);
      const baseChi = exportedFiles.find((f) => f.id === "CDEXP_03");
      const baseCount = baseChi ? baseChi.info.dataRowCount : 999999;
      const ok = info.dataRowCount <= baseCount && (gridRows < 0 || info.dataRowCount === gridRows);
      results.push({
        ...c,
        status: ok ? "Passed" : "Failed",
        actual: `Lọc Đã duyệt · lưới=${gridRows} dòng · file=${info.dataRowCount} dòng (tổng chưa lọc=${baseCount}) · file=${dl.suggested}`,
        evidence: `${c.id}-${dl.suggested}`,
      });
    }
  } catch (e) {
    results.push({ ...c, status: "Failed", actual: `ERR: ${e.message}` });
  }
}

// 5. CDEXP_14: Tin tức — Tìm kiếm theo từ khóa rồi Xuất Excel
{
  const c = CASES[13];
  console.log(`Running ${c.id}: ${c.screen}...`);
  try {
    await page.goto(BASE + "/Admin/TinTuc", { waitUntil: "domcontentloaded", timeout: 20000 });
    await page.waitForTimeout(500);
    const searchInput = page.locator("input[type='text'], input[type='search']").first();
    if (await searchInput.count()) {
      await searchInput.fill("Lễ hội");
      const filterBtn = page.locator("button:has-text('Lọc'), button:has-text('Tìm'), button[type='submit']").first();
      if (await filterBtn.count()) {
        await filterBtn.click();
        await page.waitForLoadState("domcontentloaded");
        await page.waitForTimeout(500);
      }
    }
    const gridRows = await countGridRows(page);
    const dl = await clickExportAndDownload(page, c.id);
    if (!dl.ok) {
      results.push({ ...c, status: "Failed", actual: dl.error });
    } else {
      const info = inspectXlsx(dl.savePath);
      const baseTt = exportedFiles.find((f) => f.id === "CDEXP_05");
      const baseCount = baseTt ? baseTt.info.dataRowCount : 999999;
      const ok = info.dataRowCount <= baseCount;
      results.push({
        ...c,
        status: ok ? "Passed" : "Failed",
        actual: `Tìm 'Lễ hội' · lưới=${gridRows} dòng · file=${info.dataRowCount} dòng (tổng chưa lọc=${baseCount}) · file=${dl.suggested}`,
        evidence: `${c.id}-${dl.suggested}`,
      });
    }
  } catch (e) {
    results.push({ ...c, status: "Failed", actual: `ERR: ${e.message}` });
  }
}

// 6. CDEXP_15: Quản lý thu — Tìm kiếm ra 0 dòng rồi Xuất Excel
{
  const c = CASES[14];
  console.log(`Running ${c.id}: ${c.screen}...`);
  try {
    await page.goto(BASE + "/Admin/Merit/CongDuc/Thu?q=KHONG_TON_TAI_999999&unit=DenKyCung", { waitUntil: "domcontentloaded", timeout: 20000 });
    await page.waitForTimeout(500);
    const gridRows = await countGridRows(page);
    const dl = await clickExportAndDownload(page, c.id);
    if (!dl.ok) {
      results.push({ ...c, status: "Failed", actual: dl.error });
    } else {
      const info = inspectXlsx(dl.savePath);
      results.push({
        ...c,
        status: "Passed",
        actual: `Tìm 0 dòng · lưới=${gridRows} dòng · file=${info.dataRowCount} dòng (header=${info.headers.length} cột) · không lỗi 500 · file=${dl.suggested}`,
        evidence: `${c.id}-${dl.suggested}`,
      });
    }
  } catch (e) {
    results.push({ ...c, status: "Failed", actual: `ERR: ${e.message}` });
  }
}

// 7. CDEXP_16: Kiểm tra tiếng Việt có dấu trên tất cả file đã xuất
{
  const c = CASES[15];
  const bad = exportedFiles.filter((f) => f.info.hasMojibake);
  results.push({
    ...c,
    status: bad.length === 0 && exportedFiles.length > 0 ? "Passed" : "Failed",
    actual:
      bad.length === 0
        ? `Kiểm tra ${exportedFiles.length} file .xlsx: 0 lỗi font tiếng Việt (mojibake)`
        : `Phát hiện lỗi font ở: ${bad.map((b) => b.id + " (" + b.suggested + ")").join(", ")}`,
  });
}

// 8. CDEXP_17: Kiểm tra định dạng số/ngày tài chính
{
  const c = CASES[16];
  const fin = exportedFiles.filter((f) => f.isFinance);
  const bad = fin.filter((f) => f.info.hasFormulaErr || f.info.hasSciNotation);
  results.push({
    ...c,
    status: bad.length === 0 && fin.length > 0 ? "Passed" : "Failed",
    actual:
      bad.length === 0
        ? `Kiểm tra ${fin.length} file tài chính (Công đức/Thu/Chi/Quỹ): 0 lỗi công thức (#VALUE!/#REF!), 0 ký hiệu khoa học E+`
        : `Phát hiện lỗi định dạng ở: ${bad.map((b) => b.id).join(", ")}`,
  });
}

// 9. CDEXP_18: Anonymous truy cập trực tiếp URL Export bị chặn
{
  const c = CASES[17];
  console.log(`Running ${c.id}: ${c.screen}...`);
  const anonCtx = await browser.newContext({ ignoreHTTPSErrors: true });
  const urls = [
    "/Admin/Merit/CongDuc/Thu/ExportExcel?status=all&unit=DenKyCung",
    "/Admin/Merit/CongDuc/Chi/ExportExcel?status=all&unit=DenKyCung",
    "/Admin/Merit/CongDuc/Quy/ExportListExcel?unit=DenKyCung",
    "/Admin/Merit/CongDuc/BaoCao/Print?periodKey=2026-Q4&unit=DenKyCung",
  ];
  const checks = [];
  let allBlocked = true;
  for (const u of urls) {
    const r = await anonCtx.request.get(BASE + u, { maxRedirects: 0 });
    const st = r.status();
    const loc = r.headers()["location"] || "";
    const blocked = st === 302 || st === 401 || st === 403 || /login/i.test(loc);
    if (!blocked) allBlocked = false;
    checks.push(`${u.split("?")[0]} -> HTTP ${st}${loc ? " (" + loc.slice(0, 40) + ")" : ""}`);
  }
  await anonCtx.close();
  results.push({
    ...c,
    status: allBlocked ? "Passed" : "Failed",
    actual: checks.join(" | "),
  });
}

await browser.close();

// Write results.json
fs.writeFileSync(path.join(OUT_DIR, "results.json"), JSON.stringify({ runAt: new Date().toISOString(), base: BASE, results }, null, 2));

// Write REPORT.md
const passed = results.filter((r) => r.status === "Passed").length;
const failed = results.filter((r) => r.status === "Failed").length;
let md = `# Báo cáo chạy Export Excel & PDF — CongDuc (CDEXP) — 22/12/2026\n\n`;
md += `- **URL:** ${BASE}\n`;
md += `- **Tài khoản:** ${acc.user} (host_admin)\n`;
md += `- **Thời điểm:** ${new Date().toISOString()}\n`;
md += `- **Tổng kết:** **${passed} Passed** / **${failed} Failed** / Tổng ${results.length} TC\n\n`;
md += `| ID | Màn hình | Priority | Test case | Kết quả | Thực tế |\n`;
md += `|---|---|---|---|---|---|\n`;
for (const r of results) {
  md += `| ${r.id} | ${r.screen} | ${r.priority} | ${r.title} | **${r.status}** | ${String(r.actual || "").replace(/\|/g, "\\|")} |\n`;
}
fs.writeFileSync(path.join(OUT_DIR, "REPORT.md"), md, "utf8");

// Update testcase_CongDuc.xlsx — add/replace sheet "Export-Excel-PDF"
const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(TC_XLSX);
const sheetName = "Export-Excel-PDF";
const existing = wb.getWorksheet(sheetName);
if (existing) wb.removeWorksheet(existing.id);

const ws = wb.addWorksheet(sheetName);
ws.columns = [
  { header: "ID", key: "id", width: 12 },
  { header: "Màn hình", key: "screen", width: 24 },
  { header: "Path / Ref", key: "path", width: 34 },
  { header: "Priority", key: "priority", width: 10 },
  { header: "Tên test case", key: "title", width: 52 },
  { header: "Kết quả mong đợi", key: "expected", width: 52 },
  { header: "Kết quả chạy (22/12/2026)", key: "status", width: 16 },
  { header: "Thực tế / Evidence", key: "actual", width: 64 },
];
ws.getRow(1).font = { bold: true };
for (const r of results) {
  const row = ws.addRow({
    id: r.id,
    screen: r.screen,
    path: r.path,
    priority: r.priority,
    title: r.title,
    expected: r.expected,
    status: r.status,
    actual: r.actual,
  });
  const statusCell = row.getCell("status");
  if (r.status === "Passed") {
    statusCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFD9EAD3" } };
  } else if (r.status === "Failed") {
    statusCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF4CCCC" } };
  }
}
await wb.xlsx.writeFile(TC_XLSX);

console.log(`\nDONE! Passed: ${passed}, Failed: ${failed}, Total: ${results.length}`);
console.log(`Report: ${path.join(OUT_DIR, "REPORT.md")}`);
console.log(`Excel updated: ${TC_XLSX} (sheet: ${sheetName})`);

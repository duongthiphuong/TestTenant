/**
 * Run W2 CongDuc — Thu–chi & quỹ — UAT denkycung (2026-12-15)
 * Smoke/UI-open theo URL ref; 404/500/Login → FAIL; H2 E2E / Xóa DL → Not test
 * FAIL để QA duyệt sau.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const { chromium } = require("../../../node_modules/playwright");
const ExcelJS = require("../../../node_modules/exceljs");

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const BASE = "https://congduclangson.ddns.net/denkycung";
const XLSX = path.join(ROOT, "testcases", "testcase_CongDuc.xlsx");
const OUT = path.join(ROOT, "results", "run-w2-uat-2026-12-15");
const EV = path.join(OUT, "evidence");
fs.mkdirSync(EV, { recursive: true });

const W2_SHEETS = [
  "DT-Tong-quan-thu-chi",
  "DT-Quan-ly-thu",
  "DT-Quan-ly-chi",
  "DT-Quy",
  "DT-Doi-soat-ket",
  "DT-Tai-khoan-nhan",
  "DT-Ky-tai-chinh",
  "DT-Bao-cao-tai-chinh",
];

const DEFAULT_PATH = {
  "DT-Tong-quan-thu-chi": "/Admin/Merit/CongDuc/ThuChi",
  "DT-Quan-ly-thu": "/Admin/Merit/CongDuc/Thu",
  "DT-Quan-ly-chi": "/Admin/Merit/CongDuc/Chi",
  "DT-Quy": "/Admin/Merit/CongDuc/Quy",
  "DT-Doi-soat-ket": "/Admin/Merit/CongDuc/DoiSoatKet",
  "DT-Tai-khoan-nhan": "/Admin/Merit/CongDuc/TaiKhoanNhan",
  "DT-Ky-tai-chinh": "/Admin/Merit/CongDuc/KyTaiChinh",
  "DT-Bao-cao-tai-chinh": "/Admin/Merit/CongDuc/BaoCao",
};

function loadAccounts() {
  const txt = fs.readFileSync(path.join(ROOT, "account.md"), "utf8");
  const acc = {};
  for (const line of txt.split(/\r?\n/)) {
    const m = line.match(
      /^\|\s*([a-zA-Z0-9_]+)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|$/
    );
    if (m && m[1] !== "Alias") {
      acc[m[1]] = { user: m[2].trim(), pass: m[3].trim(), url: m[4].trim() };
    }
  }
  return acc;
}

const results = [];
function record(sheet, id, status, note, evidence = "") {
  results.push({ sheet, id, status, note, evidence });
  console.log(
    `[${status.padEnd(8)}] ${sheet} / ${id}: ${String(note).slice(0, 110)}`
  );
}

async function snap(page, name) {
  const file = `${name.replace(/[^\w.-]+/g, "_").slice(0, 80)}.png`;
  try {
    await page.screenshot({ path: path.join(EV, file), fullPage: false });
    return `evidence/${file}`;
  } catch {
    return "";
  }
}

function firstAdminPath(ref) {
  const s = String(ref || "");
  const m = s.match(/\/Admin\/[^\s,·|]+/i);
  if (m) return m[0].replace(/\/$/, "");
  if (/cong-khai-thu-chi/i.test(s)) return "/cong-khai-thu-chi";
  return null;
}

async function login(page, user, pass) {
  await page.goto(
    `${BASE}/Login?ReturnUrl=${encodeURIComponent("/denkycung/Admin")}`,
    { waitUntil: "domcontentloaded", timeout: 30000 }
  );
  await page
    .locator(
      'input[name="UserName"], input[id="UserName"], input[name*="UserName"], input[type="text"]'
    )
    .first()
    .fill(user);
  await page.locator('input[type="password"]').first().fill(pass);
  await Promise.all([
    page
      .waitForNavigation({ waitUntil: "domcontentloaded", timeout: 25000 })
      .catch(() => {}),
    page.locator('button[type="submit"], input[type="submit"]').first().click(),
  ]);
  await page.waitForTimeout(1000);
  return !/\/Login/i.test(page.url());
}

async function gotoCheck(page, urlPath) {
  const url = urlPath.startsWith("http")
    ? urlPath
    : `${BASE}${urlPath.startsWith("/") ? "" : "/"}${urlPath}`;
  const resp = await page
    .goto(url, { waitUntil: "domcontentloaded", timeout: 30000 })
    .catch((e) => ({
      status: () => 0,
      _err: String(e.message || e),
    }));
  await page.waitForTimeout(500);
  const status = typeof resp?.status === "function" ? resp.status() : 0;
  const body = await page.locator("body").innerText().catch(() => "");
  const is500 =
    status >= 500 || /HTTP ERROR 500|internal server error/i.test(body);
  const is404 =
    status === 404 ||
    /không tìm thấy|not found|HTTP ERROR 404/i.test(body.slice(0, 500));
  const onLogin = /\/Login/i.test(page.url());
  return { status, is500, is404, onLogin, url: page.url(), bodyLen: body.length };
}

function judge(r, p, crud) {
  if (r.onLogin) return ["FAIL", `Bị đá Login khi mở ${p}`];
  if (r.is500) return ["FAIL", `HTTP 500 tại ${p}`];
  if (r.is404 || r.status === 404)
    return ["FAIL", `URL 404 tại ${p} status≈${r.status}`];
  if (r.status && r.status >= 400)
    return ["FAIL", `HTTP ${r.status} tại ${p}`];
  const tag = crud
    ? `SMOKE-mở-màn ${p} status≈${r.status} (CRUD đầy đủ: duyệt tay sau)`
    : `SMOKE ${p} status≈${r.status} len=${r.bodyLen}`;
  return ["PASS", tag];
}

(async () => {
  const accounts = loadAccounts();
  const acc = accounts.host_admin;
  if (!acc) throw new Error("Missing host_admin");

  const wbRead = new ExcelJS.Workbook();
  await wbRead.xlsx.readFile(XLSX);
  const catalog = {};
  for (const name of W2_SHEETS) {
    const ws = wbRead.getWorksheet(name);
    catalog[name] = [];
    if (!ws) continue;
    ws.eachRow((r, i) => {
      if (i === 1) return;
      const id = String(r.getCell(1).value || "");
      if (!/^[A-Z][A-Z0-9]*_\d+$/.test(id)) return;
      catalog[name].push({
        id,
        ref: String(r.getCell(2).value || ""),
        name: String(r.getCell(3).value || ""),
      });
    });
  }

  // Public thu-chi subset from Cong-khai-va-UI
  const publicList = [];
  const wsUi = wbRead.getWorksheet("Cong-khai-va-UI");
  if (wsUi) {
    wsUi.eachRow((r, i) => {
      if (i === 1) return;
      const id = String(r.getCell(1).value || "");
      if (!/^[A-Z][A-Z0-9]*_\d+$/.test(id)) return;
      const blob = `${r.getCell(2).value || ""} ${r.getCell(3).value || ""}`;
      if (/cong-khai-thu-chi|công khai thu/i.test(blob)) {
        publicList.push({
          id,
          ref: String(r.getCell(2).value || ""),
          name: String(r.getCell(3).value || ""),
        });
      }
    });
  }

  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({
    ignoreHTTPSErrors: true,
    viewport: { width: 1440, height: 900 },
  });
  const page = await ctx.newPage();

  const okLogin = await login(page, acc.user, acc.pass);
  const evLogin = await snap(page, "W2_login");
  if (!okLogin) {
    console.error("LOGIN FAIL — abort W2");
    record("Auth-Dang-nhap", "W2_GATE", "FAIL", "Không login host_admin — dừng W2", evLogin);
  } else {
    record(
      "Auth-Dang-nhap",
      "W2_GATE",
      "PASS",
      `Login OK → ${page.url()}`,
      evLogin
    );

    for (const sheet of W2_SHEETS) {
      const fallback = DEFAULT_PATH[sheet];
      const cases = catalog[sheet] || [];
      if (!cases.length) {
        record(sheet, "(sheet)", "BLOCKED", "0 case trên sheet", "");
        continue;
      }
      for (const c of cases) {
        if (/xóa dữ liệu|xoá dữ liệu|xoadulieu/i.test(c.name + c.ref)) {
          record(sheet, c.id, "Not test", "Không chạy Xóa dữ liệu trong W2 smoke", "");
          continue;
        }
        if (
          /\[h2\]|\bH2\b|sau.*ctv|phiếu.*thu|bàn giao/i.test(c.name + " " + c.ref)
        ) {
          record(
            sheet,
            c.id,
            "Not test",
            "H2 / bàn giao CTV→Thu — chạy E2E tay sau (QA duyệt FAIL riêng)",
            ""
          );
          continue;
        }
        const p = firstAdminPath(c.ref) || fallback;
        const r = await gotoCheck(page, p);
        const ev = await snap(page, `${sheet}_${c.id}`);
        const crud =
          /tạo|thêm|sửa|xóa|xoá|lập|duyệt|nộp|ghi lãi|điều chỉnh/i.test(c.name) &&
          !/mở màn|hiển thị|smoke|viewport|empty|tổng quan/i.test(c.name);
        const [st, note] = judge(r, p, crud);
        record(sheet, c.id, st, note, ev);
      }
    }

    // Public công khai thu chi
    for (const c of publicList) {
      const p = firstAdminPath(c.ref) || "/cong-khai-thu-chi";
      const pathUse = p.startsWith("/Admin") ? "/cong-khai-thu-chi" : p;
      const r = await gotoCheck(page, pathUse);
      const ev = await snap(page, `UI_${c.id}`);
      const [st, note] = judge(r, pathUse, false);
      record("Cong-khai-va-UI", c.id, st, `W2 subset thu-chi — ${note}`, ev);
    }
  }

  await browser.close();

  const counts = { PASS: 0, FAIL: 0, BLOCKED: 0, "Not test": 0 };
  for (const r of results) counts[r.status] = (counts[r.status] || 0) + 1;

  const md = [
    `# Run W2 UAT — CongDuc (2026-12-15)`,
    ``,
    `- **Môi trường:** \`${BASE}\``,
    `- **Tài khoản:** \`host_admin\``,
    `- **Phạm vi:** W2 smoke/UI-open Thu–chi & quỹ; H2 E2E = Not test`,
    `- **Tổng:** **${results.length}** | PASS ${counts.PASS} | FAIL ${counts.FAIL} | BLOCKED ${counts.BLOCKED} | Not test ${counts["Not test"]}`,
    ``,
    `| Sheet | ID | Kết quả | Ghi chú | Evidence |`,
    `|---|---|---|---|---|`,
    ...results.map(
      (r) =>
        `| ${r.sheet} | ${r.id} | **${r.status}** | ${String(r.note).replace(/\|/g, "/")} | ${r.evidence || "—"} |`
    ),
  ].join("\n");
  fs.writeFileSync(path.join(OUT, "RESULT.md"), md, "utf8");
  fs.writeFileSync(
    path.join(OUT, "results.json"),
    JSON.stringify(results, null, 2),
    "utf8"
  );

  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  const bySheet = {};
  for (const r of results) {
    if (r.id === "(sheet)" || r.id === "W2_GATE") continue;
    if (!bySheet[r.sheet]) bySheet[r.sheet] = {};
    bySheet[r.sheet][r.id] = r;
  }
  for (const [sName, map] of Object.entries(bySheet)) {
    const ws = wb.getWorksheet(sName);
    if (!ws) continue;
    ws.eachRow((row, rowNum) => {
      if (rowNum <= 1) return;
      const id = String(row.getCell(1).value || "").trim();
      if (map[id]) {
        row.getCell(12).value = `[${map[id].status}] ${map[id].note}`.slice(
          0,
          500
        );
      }
    });
  }
  const wsRep = wb.getWorksheet("Report");
  if (wsRep) {
    const nowStr = "2026-12-15 18:40";
    for (const r of results) {
      if (r.id === "(sheet)") continue;
      wsRep.addRow([
        nowStr,
        BASE,
        "host_admin",
        r.sheet,
        r.id,
        r.status,
        r.note,
      ]);
    }
  }
  await wb.xlsx.writeFile(XLSX);

  console.log("\nDONE", counts);
  console.log("OUT", OUT);
  console.log(
    "FAIL_IDS",
    results.filter((r) => r.status === "FAIL").map((r) => r.id).join(",")
  );
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

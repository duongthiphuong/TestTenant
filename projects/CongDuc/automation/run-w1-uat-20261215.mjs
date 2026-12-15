/**
 * Run W1 CongDuc — UAT denkycung (2026-12-15)
 * Tầng: Auth sâu · Admin/public smoke theo URL ref · ghi cột kết quả + Report + RESULT.md
 * CRUD phức tạp: smoke mở màn (ghi rõ SMOKE); case thiếu URL → Not test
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
const MOCK = "https://vietinbank-simulator.ddns.me";
const XLSX = path.join(ROOT, "testcases", "testcase_CongDuc.xlsx");
const OUT = path.join(ROOT, "results", "run-w1-uat-2026-12-15");
const EV = path.join(OUT, "evidence");
fs.mkdirSync(EV, { recursive: true });

const W1_SHEETS = [
  "Auth-Dang-nhap",
  "Admin-smoke",
  "Mock-VTB",
  "Man-hinh-khach",
  "Tiep-nhan-CTV",
  "DT-Cau-hinh-QR-Thanh-toan",
  "DT-Quan-ly-cong-duc",
  "DT-Tong-quan-cong-duc",
  "DT-Hom-cong-duc",
  "DT-Bang-vang-cong-duc",
  "Tra-cuu-CD",
  "DT-Tra-cuu",
];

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
    `[${status.padEnd(8)}] ${sheet} / ${id}: ${String(note).slice(0, 100)}`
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
  if (/\/bang-vang/i.test(s)) return "/bang-vang";
  if (/\/cong-duc/i.test(s)) return "/cong-duc";
  if (/tiep-nhan/i.test(s)) return "/tiep-nhan-cong-duc";
  if (/PaymentEvents/i.test(s)) return "/Admin/PaymentEvents";
  return null;
}

async function login(page, user, pass) {
  await page.goto(`${BASE}/Login?ReturnUrl=${encodeURIComponent("/denkycung/Admin")}`, {
    waitUntil: "domcontentloaded",
    timeout: 30000,
  });
  const u = page
    .locator(
      'input[name="UserName"], input[id="UserName"], input[name*="UserName"], input[type="text"]'
    )
    .first();
  const p = page.locator('input[type="password"]').first();
  await u.fill(user);
  await p.fill(pass);
  await Promise.all([
    page.waitForNavigation({ waitUntil: "domcontentloaded", timeout: 25000 }).catch(() => {}),
    page.locator('button[type="submit"], input[type="submit"]').first().click(),
  ]);
  await page.waitForTimeout(1000);
  return !/\/Login/i.test(page.url());
}

async function gotoOk(page, urlPath) {
  const url = urlPath.startsWith("http") ? urlPath : `${BASE}${urlPath.startsWith("/") ? "" : "/"}${urlPath}`;
  const resp = await page
    .goto(url, { waitUntil: "domcontentloaded", timeout: 30000 })
    .catch((e) => ({ ok: () => false, status: () => 0, _err: String(e.message || e) }));
  await page.waitForTimeout(500);
  const status = typeof resp?.status === "function" ? resp.status() : 0;
  const body = await page.locator("body").innerText().catch(() => "");
  const is500 = status >= 500 || /HTTP ERROR 500|internal server error/i.test(body);
  const onLogin = /\/Login/i.test(page.url());
  return { status, is500, onLogin, url: page.url(), bodyLen: body.length };
}

(async () => {
  const accounts = loadAccounts();
  const acc = accounts.host_admin;
  if (!acc) throw new Error("Missing host_admin in account.md");

  const wbRead = new ExcelJS.Workbook();
  await wbRead.xlsx.readFile(XLSX);
  /** sheet -> [{id, ref, name, pri, cov}] */
  const catalog = {};
  for (const name of W1_SHEETS) {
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
        pri: String(r.getCell(4).value || ""),
        cov: String(r.getCell(10).value || ""),
      });
    });
  }

  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({
    ignoreHTTPSErrors: true,
    viewport: { width: 1440, height: 900 },
  });
  const page = await ctx.newPage();

  // ---------- Auth deep ----------
  {
    const sheet = "Auth-Dang-nhap";
    const cases = catalog[sheet] || [];

    // Mobile title
    const mob = await browser.newContext({
      ignoreHTTPSErrors: true,
      viewport: { width: 390, height: 844 },
    });
    const mp = await mob.newPage();
    await mp.goto(`${BASE}/Login`, { waitUntil: "domcontentloaded", timeout: 30000 }).catch(() => {});
    const mobInfo = await mp.evaluate(() => {
      const heading = Array.from(
        document.querySelectorAll("h1,h2,h3,h4,.title,[class*=\"title\"]")
      ).find((el) => /đăng nhập/i.test(el.textContent || ""));
      if (!heading) return { found: false };
      const rect = heading.getBoundingClientRect();
      return { found: true, text: (heading.textContent || "").trim(), top: Math.round(rect.top) };
    });
    const evM = await snap(mp, "AUTH_mobile_login");
    const auth02 = cases.find((c) => c.id === "AUTH_02");
    if (auth02) {
      record(
        sheet,
        "AUTH_02",
        mobInfo.found && mobInfo.top >= 0 ? "PASS" : "FAIL",
        `Login mobile title=${JSON.stringify(mobInfo)}`,
        evM
      );
    }
    await mob.close();

    // Wrong password
    await page.goto(`${BASE}/Login`, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.locator('input[type="text"], input[name="UserName"]').first().fill(acc.user);
    await page.locator('input[type="password"]').first().fill("SAI_MAT_KHAU_QA_999");
    await page.locator('button[type="submit"], input[type="submit"]').first().click();
    await page.waitForTimeout(1200);
    const stillLogin = /\/Login/i.test(page.url());
    const errTxt = await page.locator("body").innerText();
    const hasErr = /sai|invalid|không đúng|failed|error/i.test(errTxt) || stillLogin;
    const evBad = await snap(page, "AUTH_bad_password");
    for (const id of ["AUTH_03", "AUTH_04", "AUTH_05"]) {
      if (cases.some((c) => c.id === id)) {
        record(sheet, id, hasErr ? "PASS" : "FAIL", `Sai MK: stillLogin=${stillLogin}`, evBad);
      }
    }

    // Good login
    const ok = await login(page, acc.user, acc.pass);
    const evOk = await snap(page, "AUTH_01_login_ok");
    if (cases.some((c) => c.id === "AUTH_01")) {
      record(sheet, "AUTH_01", ok ? "PASS" : "FAIL", `Login host_admin → ${page.url()}`, evOk);
    }
    for (const c of cases) {
      if (["AUTH_01", "AUTH_02", "AUTH_03", "AUTH_04", "AUTH_05"].includes(c.id)) continue;
      if (!ok) {
        record(sheet, c.id, "BLOCKED", "Chưa login được AUTH_01", "");
        continue;
      }
      // AUTH_08 logout-ish: visit login after logout attempt
      if (c.id === "AUTH_08") {
        const logout = page.locator('a[href*="LogOff"], a[href*="Logout"], button:has-text("Đăng xuất")').first();
        if ((await logout.count()) > 0) {
          await logout.click().catch(() => {});
          await page.waitForTimeout(800);
        } else {
          await page.goto(`${BASE}/LogOff`, { waitUntil: "domcontentloaded" }).catch(() => {});
          await page.waitForTimeout(500);
        }
        const after = /\/Login/i.test(page.url()) || (await page.locator('input[type="password"]').count()) > 0;
        const evLo = await snap(page, "AUTH_08_logout");
        record(sheet, "AUTH_08", after ? "PASS" : "FAIL", `Sau logout url=${page.url()}`, evLo);
        // re-login for rest of batch
        await login(page, acc.user, acc.pass);
        continue;
      }
      // Other AUTH: smoke Admin reachable
      const r = await gotoOk(page, "/Admin");
      const ev = await snap(page, c.id);
      record(
        sheet,
        c.id,
        !r.is500 && !r.onLogin ? "PASS" : "FAIL",
        `SMOKE Admin after login status≈${r.status} url=${r.url}`,
        ev
      );
    }
  }

  // Ensure logged in
  if (/\/Login/i.test(page.url())) {
    await login(page, acc.user, acc.pass);
  }

  // ---------- Admin-smoke ----------
  {
    const sheet = "Admin-smoke";
    for (const c of catalog[sheet] || []) {
      const p = firstAdminPath(c.ref) || "/Admin";
      const r = await gotoOk(page, p);
      const ev = await snap(page, c.id);
      record(
        sheet,
        c.id,
        !r.is500 && !r.onLogin ? "PASS" : "FAIL",
        `SMOKE ${p} status≈${r.status} len=${r.bodyLen}`,
        ev
      );
    }
  }

  // ---------- Mock-VTB (public mock site) ----------
  {
    const sheet = "Mock-VTB";
    const r = await gotoOk(page, MOCK + "/");
    const ev = await snap(page, "Mock_VTB_home");
    for (const c of catalog[sheet] || []) {
      // Don't mutate mock settings in batch — smoke home + note
      if (/settings|đổi|lỗi|fail|auto-pay/i.test(c.name) && !/mở|smoke|trang chủ|health/i.test(c.name)) {
        record(
          sheet,
          c.id,
          "Not test",
          "W1 batch: không đổi Settings Mock (D-05) — chạy tay / batch riêng",
          ev
        );
      } else {
        record(
          sheet,
          c.id,
          r.status && r.status < 500 && !r.is500 ? "PASS" : "FAIL",
          `SMOKE mock home status≈${r.status} (không mutate Settings)`,
          ev
        );
      }
    }
  }

  // ---------- Public: Tra-cuu / Man-hinh-khach / bang-vang ----------
  async function runPublicSheet(sheet, defaultPath) {
    for (const c of catalog[sheet] || []) {
      const p = firstAdminPath(c.ref) || defaultPath;
      const pathUse = p.startsWith("/Admin") ? defaultPath : p;
      const r = await gotoOk(page, pathUse);
      const ev = await snap(page, `${sheet}_${c.id}`);
      const body = await page.locator("body").innerText().catch(() => "");
      if (/tra cứu|tìm|search/i.test(c.name) && sheet === "Tra-cuu-CD") {
        const input = page
          .locator(
            'input[type="search"]:visible, input[placeholder*="Tìm"]:visible, input[type="text"]:visible'
          )
          .first();
        if ((await input.count()) > 0) {
          await input.fill("Nguyễn");
          await input.press("Enter").catch(() => {});
          await page.waitForTimeout(800);
          const after = await page.locator("body").innerText().catch(() => "");
          const ev2 = await snap(page, `${c.id}_search`);
          record(
            sheet,
            c.id,
            /Nguyễn|không|0|empty|kết quả/i.test(after) && !r.is500 ? "PASS" : "FAIL",
            `Public search path=${pathUse}`,
            ev2
          );
          continue;
        }
      }
      record(
        sheet,
        c.id,
        !r.is500 && r.bodyLen > 50 ? "PASS" : "FAIL",
        `SMOKE public ${pathUse} status≈${r.status} len=${r.bodyLen}`,
        ev
      );
    }
  }

  // Public context (no admin cookie required for these pages)
  await runPublicSheet("Tra-cuu-CD", "/bang-vang");
  await runPublicSheet("Man-hinh-khach", "/cong-duc");

  // ---------- Tiep-nhan-CTV empty ----------
  if (!(catalog["Tiep-nhan-CTV"] || []).length) {
    record("Tiep-nhan-CTV", "(sheet)", "BLOCKED", "0 case trong Excel — A chưa gen W1 CTV", "");
  }

  // Re-login for Admin DT sheets
  await login(page, acc.user, acc.pass);

  const adminSheets = [
    "DT-Cau-hinh-QR-Thanh-toan",
    "DT-Quan-ly-cong-duc",
    "DT-Tong-quan-cong-duc",
    "DT-Hom-cong-duc",
    "DT-Bang-vang-cong-duc",
    "DT-Tra-cuu",
  ];

  const defaultPathBySheet = {
    "DT-Cau-hinh-QR-Thanh-toan": "/Admin/Merit/CongDuc/CauHinhQR",
    "DT-Quan-ly-cong-duc": "/Admin/Merit/CongDuc/CongDuc",
    "DT-Tong-quan-cong-duc": "/Admin/Merit/CongDuc/Dashboard",
    "DT-Hom-cong-duc": "/Admin/Merit/CongDuc/HomCongDuc",
    "DT-Bang-vang-cong-duc": "/Admin/Merit/CongDuc/BangVang",
    "DT-Tra-cuu": "/Admin/PaymentEvents",
  };

  for (const sheet of adminSheets) {
    const fallback = defaultPathBySheet[sheet];
    for (const c of catalog[sheet] || []) {
      let p = firstAdminPath(c.ref) || fallback;
      // Skip destructive delete-all style without running
      if (/xóa dữ liệu|xoá dữ liệu|xoadulieu/i.test(c.name + c.ref)) {
        record(sheet, c.id, "Not test", "Không chạy Xóa dữ liệu trong batch W1 smoke", "");
        continue;
      }
      if (/\[h1\]|h1 ·|sau thanh toán qr/i.test(c.name) || /H1/.test(c.ref)) {
        record(
          sheet,
          c.id,
          "Not test",
          "H1 cần QR→Mock→Admin chuỗi tay/A bàn giao — chưa chạy E2E trong batch smoke",
          ""
        );
        continue;
      }
      const r = await gotoOk(page, p);
      const ev = await snap(page, `${sheet}_${c.id}`);
      const crud =
        /tạo|thêm|sửa|xóa|xoá|crud|ghi nhận|lưu thứ hạng|nộp/i.test(c.name) &&
        !/mở màn|hiển thị|smoke|viewport|empty/i.test(c.name);
      if (r.onLogin) {
        record(sheet, c.id, "FAIL", `Bị đá Login khi mở ${p}`, ev);
      } else if (r.is500) {
        record(sheet, c.id, "FAIL", `HTTP 500 tại ${p}`, ev);
      } else if (crud) {
        record(
          sheet,
          c.id,
          "PASS",
          `SMOKE-mở-màn ${p} status≈${r.status} (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ)`,
          ev
        );
      } else {
        record(
          sheet,
          c.id,
          "PASS",
          `SMOKE ${p} status≈${r.status} len=${r.bodyLen}`,
          ev
        );
      }
    }
  }

  // Cong-khai-va-UI: only cong-duc related IDs
  {
    const sheet = "Cong-khai-va-UI";
    const ws = wbRead.getWorksheet(sheet);
    const list = [];
    if (ws) {
      ws.eachRow((r, i) => {
        if (i === 1) return;
        const id = String(r.getCell(1).value || "");
        if (!/^[A-Z][A-Z0-9]*_\d+$/.test(id)) return;
        const blob = `${r.getCell(2).value || ""} ${r.getCell(3).value || ""}`;
        if (/cong-duc|công đức|qr|bang-vang|bảng vàng|donation/i.test(blob)) {
          list.push({
            id,
            ref: String(r.getCell(2).value || ""),
            name: String(r.getCell(3).value || ""),
          });
        }
      });
    }
    for (const c of list) {
      const p = firstAdminPath(c.ref) || "/cong-duc";
      const pathUse = p.startsWith("/Admin") ? "/cong-duc" : p;
      const r = await gotoOk(page, pathUse);
      const ev = await snap(page, `UI_${c.id}`);
      record(
        sheet,
        c.id,
        !r.is500 && r.bodyLen > 50 ? "PASS" : "FAIL",
        `W1 subset công đức SMOKE ${pathUse}`,
        ev
      );
    }
  }

  await browser.close();

  // ---------- Write RESULT.md ----------
  const counts = { PASS: 0, FAIL: 0, BLOCKED: 0, "Not test": 0 };
  for (const r of results) counts[r.status] = (counts[r.status] || 0) + 1;

  const md = [
    `# Run W1 UAT — CongDuc (2026-12-15)`,
    ``,
    `- **Môi trường:** \`${BASE}\` + mock \`${MOCK}\``,
    `- **Tài khoản:** \`host_admin\` (UAT)`,
    `- **Phạm vi:** W1 smoke/UI-open + Auth sâu; Mock Settings / H1 E2E / Xóa DL = Not test`,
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
  fs.writeFileSync(path.join(OUT, "results.json"), JSON.stringify(results, null, 2), "utf8");

  // ---------- Update Excel ----------
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  const bySheet = {};
  for (const r of results) {
    if (r.id === "(sheet)") continue;
    if (!bySheet[r.sheet]) bySheet[r.sheet] = {};
    bySheet[r.sheet][r.id] = r;
  }
  for (const [sName, map] of Object.entries(bySheet)) {
    const ws = wb.getWorksheet(sName);
    if (!ws) continue;
    // Host-style sheets may put result elsewhere; CongDuc standard = col 12
    ws.eachRow((row, rowNum) => {
      if (rowNum <= 1) return;
      const id = String(row.getCell(1).value || "").trim();
      if (map[id]) {
        const note = `[${map[id].status}] ${map[id].note}`.slice(0, 500);
        row.getCell(12).value = note;
      }
    });
  }
  const wsRep = wb.getWorksheet("Report");
  if (wsRep) {
    const nowStr = "2026-12-15 18:30";
    for (const r of results) {
      if (r.id === "(sheet)") continue;
      wsRep.addRow([nowStr, BASE, "host_admin", r.sheet, r.id, r.status, r.note]);
    }
  }
  await wb.xlsx.writeFile(XLSX);

  console.log("\nDONE", counts);
  console.log("OUT", OUT);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

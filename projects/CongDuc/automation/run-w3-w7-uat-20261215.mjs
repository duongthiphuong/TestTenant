/**
 * Run W3–W7 CongDuc UAT denkycung (2026-12-15)
 * Smoke/UI-open; 404/500/Login → FAIL; H3/H4/E2E/XóaDL/Host-scope → Not test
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
const HOST = "https://congduclangson.ddns.net";
const XLSX = path.join(ROOT, "testcases", "testcase_CongDuc.xlsx");
const OUT = path.join(ROOT, "results", "run-w3-w7-uat-2026-12-15");
const EV = path.join(OUT, "evidence");
fs.mkdirSync(EV, { recursive: true });

const WAVES = {
  W3: {
    sheets: [
      "DT-Tong-quan-hien-vat",
      "DT-Loai-hien-vat",
      "DT-Cho-nhap-tu-cong-duc",
      "DT-Kho-hien-vat",
      "DT-Diem-tiep-nhan",
      "DT-Am-thanh-doc-so-tien",
      "DT-Xoa-du-lieu",
    ],
    defaults: {
      "DT-Tong-quan-hien-vat": "/Admin/Merit/CongDuc/HienVat/TongQuan",
      "DT-Loai-hien-vat": "/Admin/Merit/CongDuc/HienVat",
      "DT-Cho-nhap-tu-cong-duc": "/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc",
      "DT-Kho-hien-vat": "/Admin/Merit/CongDuc/Kho",
      "DT-Diem-tiep-nhan": "/Admin/Merit/CongDuc/DiemTiepNhan",
      "DT-Am-thanh-doc-so-tien": "/Admin/Merit/CongDuc/AmThanh",
      "DT-Xoa-du-lieu": "/Admin/Merit/CongDuc/XoaDuLieu",
    },
  },
  W4: {
    sheets: [
      "Tin-tuc",
      "Cong-thong-tin",
      "CTT-Tin-tuc",
      "CTT-Gioi-thieu-trang-chu",
      "CTT-Thong-tin-cong-thong-tin",
      "CTT-Van-ban-Tu-lieu",
      "CTT-Binh-luan",
      "CTT-Email-bi-chan",
    ],
    defaults: {
      "Tin-tuc": "/tin-tuc",
      "Cong-thong-tin": "/",
      "CTT-Tin-tuc": "/Admin/Contents/ContentItems",
      "CTT-Gioi-thieu-trang-chu": "/Admin/TrangChu/GioiThieu",
      "CTT-Thong-tin-cong-thong-tin": "/Admin/ThongTinCong",
      "CTT-Van-ban-Tu-lieu": "/Admin/Contents/ContentItems",
      "CTT-Binh-luan": "/Admin/BinhLuan",
      "CTT-Email-bi-chan": "/Admin/EmailBiChan",
    },
    publicUiFilter: /tin.?tức|giới thiệu|lien-he|liên hệ|#dt-|nav|hero|footer/i,
  },
  W5: {
    sheets: [
      "CTT-Cac-muc-Noi-dung",
      "CTT-Menu",
      "CTT-Quang-cao",
      "CTT-Chien-dich",
      "CTT-Quy-trinh-bien-tap",
      "CTT-Danh-sach-bien-tap",
      "CTT-Hoi-dap",
      "CTT-Thong-ke-nhuan-but",
      "CTT-Nhuan-but-bai-viet",
      "CTT-Cong-tac-vien",
      "CTT-Don-gia-nhuan-but",
      "CTT-Vai-tro-nhuan-but",
      "CTT-Dong-bo-noi-dung",
      "CTT-Noi-dung-don-vi-cap-duoi",
    ],
    defaults: {
      "CTT-Cac-muc-Noi-dung": "/Admin/Contents/ContentTypes",
      "CTT-Menu": "/Admin/Navigation/Menu",
      "CTT-Quang-cao": "/Admin/QuangCao",
      "CTT-Chien-dich": "/Admin/ChienDich",
      "CTT-Quy-trinh-bien-tap": "/Admin/BienTap/QuyTrinh",
      "CTT-Danh-sach-bien-tap": "/Admin/BienTap/DanhSach",
      "CTT-Hoi-dap": "/Admin/HoiDap",
      "CTT-Thong-ke-nhuan-but": "/Admin/NhuanBut/ThongKe",
      "CTT-Nhuan-but-bai-viet": "/Admin/NhuanBut/BaiViet",
      "CTT-Cong-tac-vien": "/Admin/NhuanBut/CongTacVien",
      "CTT-Don-gia-nhuan-but": "/Admin/NhuanBut/DonGia",
      "CTT-Vai-tro-nhuan-but": "/Admin/NhuanBut/VaiTro",
      "CTT-Dong-bo-noi-dung": "/Admin/DongBo/NoiDung",
      "CTT-Noi-dung-don-vi-cap-duoi": "/Admin/DonVi/NoiDung",
    },
  },
  W6: {
    sheets: [
      "CTT-Chu-de",
      "CTT-Tien-ich",
      "CTT-Loai-Noi-dung",
      "CTT-Phan-Noi-dung",
      "CTT-Thu-vien",
      "CTT-Ho-so",
      "CTT-Tuy-chon",
      "CTT-Indexes",
      "CTT-All-Queries",
      "CTT-Run-Lucene-Query",
      "CTT-Thuc-hien-truy-van-SQL",
      "CTT-Applications",
      "CTT-Scopes",
      "CTT-Nguoi-dung",
      "CTT-Vai-tro",
      "Phan-quyen-Va-Audit",
    ],
    defaults: {
      "CTT-Chu-de": "/Admin/Themes",
      "CTT-Tien-ich": "/Admin/Layers",
      "CTT-Loai-Noi-dung": "/Admin/ContentTypes/List",
      "CTT-Phan-Noi-dung": "/Admin/ContentTypes/ListParts",
      "CTT-Thu-vien": "/Admin/Media",
      "CTT-Ho-so": "/Admin/MediaProfiles",
      "CTT-Tuy-chon": "/Admin/Media/Options",
      "CTT-Indexes": "/Admin/indexing",
      "CTT-All-Queries": "/Admin/Queries/Index",
      "CTT-Run-Lucene-Query": "/Admin/Lucene/query",
      "CTT-Thuc-hien-truy-van-SQL": "/Admin/Queries/Sql/Query",
      "CTT-Applications": "/Admin/OpenId/Application",
      "CTT-Scopes": "/Admin/OpenId/Scope",
      "CTT-Nguoi-dung": "/Admin/Users/Index",
      "CTT-Vai-tro": "/Admin/Roles/Index",
      "Phan-quyen-Va-Audit": "/Admin/Users/Index",
    },
  },
  W7: {
    sheets: [
      "CTT-Tong-quat",
      "CTT-Go-loi",
      "CTT-Ngon-ngu",
      "CTT-Khu-vuc",
      "CTT-Noi-dung-trang-chu",
      "CTT-Site-Search",
      "CTT-Cong-thuc",
      "CTT-LS-hoat-dong",
      "CTT-Tac-vu-Chay-nen",
      "CTT-Tinh-nang",
      "CTT-Nguoi-dung-dang-nhap",
      "CTT-reCaptcha",
      "CTT-Quan-tri",
      "CTT-Authorization-Server",
      "CTT-Token-Validation",
      "CTT-Audit-Settings",
      "Host-Landing-Public",
      "Host-QuanTri-Tenant",
      "Host-ThietBi-IoT",
    ],
    defaults: {
      "CTT-Tong-quat": "/Admin/Settings/general",
      "CTT-Go-loi": "/Admin/Settings/debugging",
      "CTT-Ngon-ngu": "/Admin/Settings/localization",
      "CTT-Khu-vuc": "/Admin/Settings/zones",
      "CTT-Noi-dung-trang-chu": "/Admin/Settings/HomepageContent",
      "CTT-Site-Search": "/Admin/Settings/search",
      "CTT-Cong-thuc": "/Admin/Recipes",
      "CTT-LS-hoat-dong": "/Admin/AuditTrail",
      "CTT-Tac-vu-Chay-nen": "/Admin/BackgroundTasks",
      "CTT-Tinh-nang": "/Admin/Features",
      "CTT-Nguoi-dung-dang-nhap": "/Admin/Settings/userLogin",
      "CTT-reCaptcha": "/Admin/Settings/recaptcha",
      "CTT-Quan-tri": "/Admin/Settings/admin",
      "CTT-Authorization-Server": "/Admin/OpenId/ServerConfiguration",
      "CTT-Token-Validation": "/Admin/OpenId/ValidationConfiguration",
      "CTT-Audit-Settings": "/Admin/Settings/AuditTrail",
      "Host-Landing-Public": `${HOST}/`,
      "Host-QuanTri-Tenant": `${HOST}/admin`,
      "Host-ThietBi-IoT": `${HOST}/Admin/Devices`,
    },
  },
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
function record(wave, sheet, id, status, note, evidence = "") {
  results.push({ wave, sheet, id, status, note, evidence });
  console.log(
    `[${wave}][${status.padEnd(8)}] ${sheet} / ${id}: ${String(note).slice(0, 95)}`
  );
}

async function snap(page, name) {
  const file = `${name.replace(/[^\w.-]+/g, "_").slice(0, 90)}.png`;
  try {
    await page.screenshot({ path: path.join(EV, file), fullPage: false });
    return `evidence/${file}`;
  } catch {
    return "";
  }
}

function firstPath(ref, fallback) {
  const s = String(ref || "");
  const abs = s.match(/https?:\/\/[^\s,·|]+/i);
  if (abs) return abs[0];
  const m = s.match(/\/Admin\/[^\s,·|]+/i) || s.match(/\/[a-z0-9#\-_/]+/i);
  if (m) return m[0].replace(/\/$/, "");
  return fallback;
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
  await page.waitForTimeout(900);
  return !/\/Login/i.test(page.url());
}

async function gotoCheck(page, urlPath) {
  const url = urlPath.startsWith("http")
    ? urlPath
    : `${BASE}${urlPath.startsWith("/") ? "" : "/"}${urlPath}`;
  const resp = await page
    .goto(url, { waitUntil: "domcontentloaded", timeout: 30000 })
    .catch(() => ({ status: () => 0 }));
  await page.waitForTimeout(400);
  const status = typeof resp?.status === "function" ? resp.status() : 0;
  const body = await page.locator("body").innerText().catch(() => "");
  const is500 =
    status >= 500 || /HTTP ERROR 500|internal server error/i.test(body);
  const is404 =
    status === 404 ||
    /không tìm thấy|not found|HTTP ERROR 404/i.test(body.slice(0, 600));
  const onLogin = /\/Login/i.test(page.url()) && !/host/i.test(urlPath);
  return { status, is500, is404, onLogin, url: page.url(), bodyLen: body.length };
}

function judge(r, p) {
  if (r.onLogin) return ["FAIL", `Bị đá Login khi mở ${p}`];
  if (r.is500) return ["FAIL", `HTTP 500 tại ${p}`];
  if (r.is404 || r.status === 404)
    return ["FAIL", `URL 404 tại ${p} status≈${r.status}`];
  if (r.status && r.status >= 400)
    return ["FAIL", `HTTP ${r.status} tại ${p}`];
  return ["PASS", `SMOKE ${p} status≈${r.status} len=${r.bodyLen}`];
}

function shouldSkipNotTest(wave, sheet, c) {
  const blob = `${c.name} ${c.ref} ${sheet}`;
  if (/xóa dữ liệu|xoá dữ liệu|xoadulieu/i.test(blob) || sheet === "DT-Xoa-du-lieu")
    return "W3: DT-Xoa-du-lieu / destructive — chạy cuối tay, không smoke mutate";
  if (/\bH3\b|\[h3\]/i.test(blob))
    return "H3 E2E — Not test trong batch smoke";
  if (/\bH4\b|\[h4\]/i.test(blob))
    return "H4 E2E nhuận bút — Not test trong batch smoke";
  if (/\[PENDING Q-04\]|chờ q-04|ma trận role/i.test(blob))
    return "Chờ Q-04 — Not test assert ma trận";
  if (/Host-/i.test(sheet) || /^HL_|^HT_|^HIOT_/.test(c.id)) {
    if (/scope|cổng — chỉ chạy|ngoài d-04/i.test(blob) || /HL_09|HT_15|HIOT_13/.test(c.id))
      return "Host ngoài D-04 — Blocked/Not test đến khi mở scope (ghi Not test)";
    return "Host ngoài D-04 — Not test (chưa mở scope)";
  }
  if (/lỡ save|không save|cancel only|tuyệt đối không bấm save/i.test(blob) && /OIDC|Authorization Server|Token Validation|recaptcha|userLogin/i.test(blob))
    return null; // still open page smoke OK
  return null;
}

function loadCases(wb, sheetName) {
  const ws = wb.getWorksheet(sheetName);
  const out = [];
  if (!ws) return out;
  const isHost = sheetName.startsWith("Host-");
  ws.eachRow((r, i) => {
    if (i === 1) return;
    const id = String(r.getCell(1).value || "");
    if (!/^[A-Z][A-Z0-9]*_\d+$/.test(id)) return;
    out.push({
      id,
      ref: String(r.getCell(isHost ? 6 : 2).value || ""),
      name: String(r.getCell(isHost ? 2 : 3).value || ""),
    });
  });
  return out;
}

(async () => {
  const accounts = loadAccounts();
  const acc = accounts.host_admin;
  if (!acc) throw new Error("Missing host_admin");

  const wbRead = new ExcelJS.Workbook();
  await wbRead.xlsx.readFile(XLSX);

  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({
    ignoreHTTPSErrors: true,
    viewport: { width: 1440, height: 900 },
  });
  const page = await ctx.newPage();

  const ok = await login(page, acc.user, acc.pass);
  const evL = await snap(page, "W3W7_login");
  if (!ok) {
    record("GATE", "Auth-Dang-nhap", "W3W7_GATE", "FAIL", "Login fail — abort", evL);
    await browser.close();
    process.exit(1);
  }
  record("GATE", "Auth-Dang-nhap", "W3W7_GATE", "PASS", `Login OK ${page.url()}`, evL);

  for (const [wave, cfg] of Object.entries(WAVES)) {
    console.log(`\n===== ${wave} =====`);
    for (const sheet of cfg.sheets) {
      const cases = loadCases(wbRead, sheet);
      if (!cases.length) {
        record(wave, sheet, "(sheet)", "BLOCKED", "0 case trên sheet", "");
        continue;
      }
      const fallback = cfg.defaults[sheet];
      for (const c of cases) {
        const skip = shouldSkipNotTest(wave, sheet, c);
        if (skip) {
          record(wave, sheet, c.id, "Not test", skip, "");
          continue;
        }
        let p = firstPath(c.ref, fallback) || fallback;
        // Host paths absolute
        if (sheet.startsWith("Host-") && fallback) p = fallback;

        // Public tin-tuc etc without Admin
        const needsAdmin = /\/Admin/i.test(p) || sheet.startsWith("CTT-") || sheet.startsWith("DT-") || sheet === "Phan-quyen-Va-Audit";
        if (needsAdmin && /\/Login/i.test(page.url())) {
          await login(page, acc.user, acc.pass);
        }

        const r = await gotoCheck(page, p);
        const ev = await snap(page, `${wave}_${sheet}_${c.id}`);
        const [st, note] = judge(r, p);
        record(wave, sheet, c.id, st, note, ev);
      }
    }

    // W4: Cong-khai-va-UI remaining (non W1 cong-duc / W2 thu-chi already covered — still smoke filtered)
    if (wave === "W4" && cfg.publicUiFilter) {
      const list = [];
      const ws = wbRead.getWorksheet("Cong-khai-va-UI");
      if (ws) {
        ws.eachRow((row, i) => {
          if (i === 1) return;
          const id = String(row.getCell(1).value || "");
          if (!/^[A-Z][A-Z0-9]*_\d+$/.test(id)) return;
          const blob = `${row.getCell(2).value || ""} ${row.getCell(3).value || ""}`;
          if (cfg.publicUiFilter.test(blob)) {
            list.push({
              id,
              ref: String(row.getCell(2).value || ""),
              name: String(row.getCell(3).value || ""),
            });
          }
        });
      }
      for (const c of list.slice(0, 40)) {
        const p = firstPath(c.ref, `${BASE}/`) || "/";
        const pathUse = p.startsWith("/Admin") ? "/" : p;
        const r = await gotoCheck(page, pathUse);
        const ev = await snap(page, `W4_UI_${c.id}`);
        const [st, note] = judge(r, pathUse);
        record("W4", "Cong-khai-va-UI", c.id, st, `W4 UI — ${note}`, ev);
      }
    }
  }

  await browser.close();

  const counts = { PASS: 0, FAIL: 0, BLOCKED: 0, "Not test": 0 };
  const byWave = {};
  for (const r of results) {
    counts[r.status] = (counts[r.status] || 0) + 1;
    if (!byWave[r.wave])
      byWave[r.wave] = { PASS: 0, FAIL: 0, BLOCKED: 0, "Not test": 0 };
    byWave[r.wave][r.status] = (byWave[r.wave][r.status] || 0) + 1;
  }

  const fails = results.filter((r) => r.status === "FAIL");
  const md = [
    `# Run W3–W7 UAT — CongDuc (2026-12-15)`,
    ``,
    `- **Môi trường:** \`${BASE}\``,
    `- **Tài khoản:** \`host_admin\``,
    `- **Phạm vi:** smoke/UI-open; Host/H3/H4/XóaDL/Q-04 = Not test`,
    `- **Tổng:** **${results.length}** | PASS ${counts.PASS} | FAIL ${counts.FAIL} | BLOCKED ${counts.BLOCKED} | Not test ${counts["Not test"]}`,
    ``,
    `## Theo wave`,
    ...Object.entries(byWave).map(
      ([w, c]) =>
        `- **${w}:** PASS ${c.PASS || 0} · FAIL ${c.FAIL || 0} · BLOCKED ${c.BLOCKED || 0} · Not test ${c["Not test"] || 0}`
    ),
    ``,
    `## FAIL (${fails.length})`,
    ...fails.map((r) => `- ${r.wave} · ${r.sheet} · **${r.id}**: ${r.note}`),
    ``,
    `| Wave | Sheet | ID | Kết quả | Ghi chú | Evidence |`,
    `|---|---|---|---|---|---|`,
    ...results.map(
      (r) =>
        `| ${r.wave} | ${r.sheet} | ${r.id} | **${r.status}** | ${String(r.note).replace(/\|/g, "/")} | ${r.evidence || "—"} |`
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
    if (r.id === "(sheet)" || r.id === "W3W7_GATE") continue;
    if (!bySheet[r.sheet]) bySheet[r.sheet] = {};
    bySheet[r.sheet][r.id] = r;
  }
  for (const [sName, map] of Object.entries(bySheet)) {
    const ws = wb.getWorksheet(sName);
    if (!ws) continue;
    const isHost = sName.startsWith("Host-");
    ws.eachRow((row, rowNum) => {
      if (rowNum <= 1) return;
      const id = String(row.getCell(1).value || "").trim();
      if (!map[id]) return;
      const col = isHost ? 11 : 12; // Host: Kết quả thực tế col 11
      row.getCell(col).value = `[${map[id].status}] ${map[id].note}`.slice(
        0,
        500
      );
    });
  }
  const wsRep = wb.getWorksheet("Report");
  if (wsRep) {
    const nowStr = "2026-12-15 18:50";
    for (const r of results) {
      if (r.id === "(sheet)") continue;
      wsRep.addRow([
        nowStr,
        BASE,
        "host_admin",
        `${r.wave}/${r.sheet}`,
        r.id,
        r.status,
        r.note,
      ]);
    }
  }
  await wb.xlsx.writeFile(XLSX);

  console.log("\nDONE", counts);
  console.log("BY_WAVE", byWave);
  console.log("OUT", OUT);
  console.log(
    "FAIL_SAMPLE",
    fails
      .slice(0, 30)
      .map((r) => r.id)
      .join(",")
  );
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

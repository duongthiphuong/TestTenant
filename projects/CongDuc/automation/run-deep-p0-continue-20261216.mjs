/**
 * 1) Recheck case FAIL 500 / network từ P0 smoke
 * 2) Chạy tiếp mọi P0 deep A–E chưa chạy
 * 2026-12-16
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import {
  ROOT,
  BASE,
  XLSX,
  ACC_ALIAS,
  loadAccounts,
  loadCases,
  login,
  runDeepCase,
  writeResultMd,
  chromium,
  ExcelJS,
} from "./lib/deep-common.mjs";

const PREV = path.join(ROOT, "results", "run-deep-p0-smoke-2026-12-16", "results.json");
const OUT = path.join(ROOT, "results", "run-deep-p0-continue-2026-12-16");
const EV = path.join(OUT, "evidence");
const MARKER = "2026-12-16";

const FALLBACK = {
  "DT-Quan-ly-cong-duc": "/Admin/Merit/CongDuc/CongDuc",
  "Tiep-nhan-CTV": "/tiep-nhan",
  "Man-hinh-khach": "/",
  "Tra-cuu-CD": "/bang-vang",
  "DT-Quan-ly-thu": "/Admin/Merit/CongDuc/Thu",
  "DT-Quan-ly-chi": "/Admin/Merit/CongDuc/Chi",
  "DT-Quy": "/Admin/Merit/CongDuc/Quy",
  "DT-Doi-soat-ket": "/Admin/Merit/CongDuc/Quy/DoiSoatKet",
  "DT-Hom-cong-duc": "/Admin/Merit/CongDuc/HomCongDuc",
  "DT-Cau-hinh-QR-Thanh-toan": "/Admin/Merit/CongDuc/QrConfig",
  "Mock-VTB": process.env.CONGDUC_MOCK || "https://vietinbank-simulator.ddns.me/",
  "ARCHIVE_Cong-duc-QR": "/cong-duc",
  "DT-Diem-tiep-nhan": "/Admin/Merit/CongDuc/DiemTiepNhan",
  "DT-Cho-nhap-tu-cong-duc": "/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc",
  "DT-Kho-hien-vat": "/Admin/Merit/CongDuc/HienVat/Kho",
  "DT-Loai-hien-vat": "/Admin/Merit/CongDuc/HienVat",
  "DT-Bang-vang-cong-duc": "/Admin/Merit/CongDuc/BangVang",
  "DT-Bao-cao-tai-chinh": "/Admin/Merit/CongDuc/BaoCao",
  "DT-Ky-tai-chinh": "/Admin/Merit/CongDuc/KyTaiChinh",
  "DT-Tai-khoan-nhan": "/Admin/Merit/CongDuc/TaiKhoan",
};

const SHEETS = Object.keys(FALLBACK);

function listDeepP0(wb) {
  const out = [];
  for (const name of SHEETS) {
    const ws = wb.getWorksheet(name);
    if (!ws) continue;
    let inDeep = false;
    ws.eachRow((r, i) => {
      if (i === 1) return;
      const id = String(r.getCell(1).value || "").trim();
      if (id.includes("DEEP") && id.includes(MARKER)) {
        inDeep = true;
        return;
      }
      if (id.includes("›") && !id.includes("DEEP")) {
        inDeep = false;
        return;
      }
      if (!inDeep) return;
      if (!/^[A-Za-z][A-Za-z0-9]*(_[A-Za-z0-9]+)*_\d+$/.test(id)) return;
      const pri = String(r.getCell(4).value || "");
      if (pri === "P0") out.push({ sheet: name, id });
    });
  }
  return out;
}

function isEnvFail(note) {
  return /HTTP 500|Network\/unreachable|status≈500/i.test(String(note || ""));
}

async function runOne(page, accounts, acc, wb, sheet, id, tag, results) {
  const cases = loadCases(wb, sheet);
  const c = cases.find((x) => x.id === id);
  if (!c) {
    results.push({
      wave: tag,
      sheet,
      id,
      status: "BLOCKED",
      note: "ID không load được (regex/sheet)",
      evidence: "",
    });
    console.log(`[${tag}][BLOCKED ] ${sheet} / ${id}`);
    return;
  }
  try {
    if (/\/Login/i.test(page.url())) await login(page, acc.user, acc.pass);
    // soft recover: về dashboard trước case nếu vừa 500
    if (/500|Error/i.test(await page.title().catch(() => ""))) {
      await page.goto(`${BASE}/Admin`, { waitUntil: "domcontentloaded", timeout: 30000 }).catch(() => {});
      await login(page, acc.user, acc.pass);
    }
    const res = await runDeepCase(page, {
      sheet,
      c,
      fallback: FALLBACK[sheet] || "/Admin",
      evDir: EV,
      accounts,
      wave: tag,
    });
    results.push({
      wave: tag,
      sheet,
      id,
      status: res.status,
      note: res.note,
      evidence: res.evidence || "",
    });
    console.log(`[${tag}][${res.status.padEnd(8)}] ${sheet} / ${id}: ${String(res.note).slice(0, 110)}`);
  } catch (e) {
    results.push({
      wave: tag,
      sheet,
      id,
      status: "FAIL",
      note: `exception: ${String(e.message || e).slice(0, 160)}`,
      evidence: "",
    });
    console.log(`[${tag}][FAIL    ] ${sheet} / ${id}: exception`);
  }
}

async function main() {
  fs.mkdirSync(EV, { recursive: true });
  const prev = fs.existsSync(PREV) ? JSON.parse(fs.readFileSync(PREV, "utf8")) : [];
  const prevRan = new Set(prev.filter((r) => r.id !== "LOGIN").map((r) => `${r.sheet}|${r.id}`));
  const recheck = prev
    .filter((r) => r.id !== "LOGIN" && isEnvFail(r.note))
    .map((r) => ({ sheet: r.sheet, id: r.id }));

  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  const allP0 = listDeepP0(wb);
  const unrun = allP0.filter((x) => !prevRan.has(`${x.sheet}|${x.id}`));

  // dedupe queuecheck vs unrun queuecheck first
  const keysRecheck = new Set(recheck.map((x) => `${x.sheet}|${x.id}`));
  const unrunOnly = unrun.filter((x) => !keysRecheck.has(`${x.sheet}|${x.id}`));

  console.log(
    JSON.stringify(
      {
        BASE,
        recheck: recheck.length,
        unrunP0: unrunOnly.length,
        allDeepP0: allP0.length,
        prevRan: prevRan.size,
        recheckIds: recheck.map((x) => x.id),
        unrunIds: unrunOnly.map((x) => `${x.sheet}/${x.id}`),
      },
      null,
      2,
    ),
  );

  const accounts = loadAccounts();
  const acc = accounts[ACC_ALIAS] || accounts.host_admin;
  if (!acc) throw new Error("Missing host_admin");

  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({
    ignoreHTTPSErrors: true,
    viewport: { width: 1440, height: 900 },
  });
  const page = await ctx.newPage();
  const results = [];

  const ok = await login(page, acc.user, acc.pass);
  results.push({
    wave: "CONTINUE",
    sheet: "Auth",
    id: "LOGIN",
    status: ok ? "PASS" : "FAIL",
    note: `login → ${page.url()}`,
    evidence: "",
  });
  if (!ok) {
    await browser.close();
    writeResultMd({
      outDir: OUT,
      title: "P0 continue 2026-12-16",
      wave: "CONTINUE",
      results,
      scopeNote: "login failed",
    });
    process.exit(2);
  }

  // health ping
  const ping = await page.goto(`${BASE}/Admin/Merit/CongDuc/Dashboard`, {
    waitUntil: "domcontentloaded",
    timeout: 45000,
  }).catch((e) => ({ ok: false, err: e }));
  const st = page.url();
  console.log(`health Dashboard url=${st}`);

  console.log(`\\n=== RECHECK 500/network (${recheck.length}) ===`);
  for (const { sheet, id } of recheck) {
    await runOne(page, accounts, acc, wb, sheet, id, "RECHECK", results);
    await page.waitForTimeout(400);
  }

  console.log(`\\n=== UNRUN P0 (${unrunOnly.length}) ===`);
  for (const { sheet, id } of unrunOnly) {
    await runOne(page, accounts, acc, wb, sheet, id, "UNRUN", results);
    await page.waitForTimeout(400);
  }

  await browser.close();
  writeResultMd({
    outDir: OUT,
    title: "P0 continue — recheck 500 + unrun deep A–E 2026-12-16",
    wave: "CONTINUE",
    results,
    scopeNote: `BASE=${BASE}; recheck=${recheck.length}; unrun=${unrunOnly.length}`,
  });

  const pass = results.filter((r) => r.status === "PASS").length;
  const fail = results.filter((r) => r.status === "FAIL").length;
  const blocked = results.filter((r) => r.status === "BLOCKED").length;
  const still500 = results.filter((r) => isEnvFail(r.note)).length;
  console.log(JSON.stringify({ OUT, pass, fail, blocked, still500, total: results.length }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

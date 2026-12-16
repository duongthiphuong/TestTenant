/**
 * Chạy P1 deep A–E (2026-12-16) — QA «ok»
 */
import fs from "fs";
import path from "path";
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

const OUT = path.join(ROOT, "results", "run-deep-p1-2026-12-16");
const EV = path.join(OUT, "evidence");
const MARKER = "2026-12-16";

const FALLBACK = {
  "DT-Quan-ly-cong-duc": "/Admin/Merit/CongDuc/CongDuc",
  "Tiep-nhan-CTV": "/cong-duc",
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
  "DT-Kho-hien-vat": "/Admin/Merit/CongDuc/Kho",
  "DT-Loai-hien-vat": "/Admin/Merit/CongDuc/HienVat",
  "DT-Bang-vang-cong-duc": "/Admin/Merit/CongDuc/BangVang",
  "DT-Bao-cao-tai-chinh": "/Admin/Merit/CongDuc/BaoCao",
  "DT-Ky-tai-chinh": "/Admin/Merit/CongDuc/KyTaiChinh",
  "DT-Tai-khoan-nhan": "/Admin/Merit/CongDuc/TaiKhoan",
};

function listDeepByPri(wb, pri) {
  const out = [];
  for (const name of Object.keys(FALLBACK)) {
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
      if (String(r.getCell(4).value || "") === pri) out.push({ sheet: name, id });
    });
  }
  return out;
}

async function main() {
  fs.mkdirSync(EV, { recursive: true });
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  const jobs = listDeepByPri(wb, "P1");
  console.log(JSON.stringify({ BASE, p1Count: jobs.length, ids: jobs.map((j) => j.sheet + "/" + j.id) }, null, 2));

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
    wave: "P1",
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
      title: "P1 deep A–E 2026-12-16",
      wave: "P1",
      results,
      scopeNote: "login failed",
    });
    process.exit(2);
  }

  let i = 0;
  for (const { sheet, id } of jobs) {
    i++;
    // re-login mỗi 5 case hoặc khi đang ở Login
    if (i % 5 === 1 || /\/Login/i.test(page.url())) {
      await page.goto(`${BASE}/Admin`, { waitUntil: "domcontentloaded", timeout: 30000 }).catch(() => {});
      await login(page, acc.user, acc.pass);
    }

    const cases = loadCases(wb, sheet);
    const c = cases.find((x) => x.id === id);
    if (!c) {
      results.push({
        wave: "P1",
        sheet,
        id,
        status: "BLOCKED",
        note: "ID not in loadCases",
        evidence: "",
      });
      console.log(`[P1][BLOCKED ] ${sheet}/${id}`);
      continue;
    }

    try {
      const res = await runDeepCase(page, {
        sheet,
        c,
        fallback: FALLBACK[sheet] || "/Admin",
        evDir: EV,
        accounts,
        wave: "P1",
      });
      results.push({
        wave: "P1",
        sheet,
        id,
        status: res.status,
        note: res.note,
        evidence: res.evidence || "",
      });
      console.log(`[P1][${res.status.padEnd(8)}] ${sheet}/${id}: ${String(res.note).slice(0, 110)}`);
    } catch (e) {
      results.push({
        wave: "P1",
        sheet,
        id,
        status: "FAIL",
        note: String(e.message || e).slice(0, 160),
        evidence: "",
      });
      console.log(`[P1][FAIL    ] ${sheet}/${id}`);
    }
    await page.waitForTimeout(300);
  }

  await browser.close();
  writeResultMd({
    outDir: OUT,
    title: "P1 deep A–E 2026-12-16",
    wave: "P1",
    results,
    scopeNote: `BASE=${BASE}; alias=${ACC_ALIAS}; deep P1 smoke`,
  });

  const pass = results.filter((r) => r.status === "PASS").length;
  const fail = results.filter((r) => r.status === "FAIL").length;
  const blocked = results.filter((r) => r.status === "BLOCKED").length;
  const envFail = results.filter((r) => /HTTP 500|Network\/unreachable|Bị đá Login|URL 404/i.test(r.note || "")).length;
  console.log(JSON.stringify({ OUT, pass, fail, blocked, envFail, total: results.length }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

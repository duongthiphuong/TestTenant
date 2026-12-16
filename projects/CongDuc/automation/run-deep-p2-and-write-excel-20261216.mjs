/**
 * Chạy P2 deep A–E + ghi toàn bộ kết quả (P0/P1/P2) vào Excel
 * QA 2026-12-16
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
  writeExcelResults,
  chromium,
  ExcelJS,
} from "./lib/deep-common.mjs";

const OUT = path.join(ROOT, "results", "run-deep-p2-2026-12-16");
const EV = path.join(OUT, "evidence");
const MARKER = "2026-12-16";
const STAMP = "2026-12-16T deep-P0+P1+P2";

const PREV_JSON = [
  "run-deep-p0-smoke-2026-12-16",
  "run-deep-p0-continue-2026-12-16",
  "run-deep-p0-supplement-2026-12-16",
  "run-deep-p1-2026-12-16",
].map((d) => path.join(ROOT, "results", d, "results.json"));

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

function loadPrevResults() {
  const map = new Map();
  for (const f of PREV_JSON) {
    if (!fs.existsSync(f)) continue;
    const arr = JSON.parse(fs.readFileSync(f, "utf8"));
    for (const r of arr) {
      if (!r.id || r.id === "LOGIN" || r.sheet === "Auth") continue;
      map.set(`${r.sheet}|${r.id}`, {
        wave: r.wave || "PREV",
        sheet: r.sheet,
        id: r.id,
        status: r.status,
        note: r.note,
        evidence: r.evidence || "",
      });
    }
  }
  return map;
}

async function main() {
  fs.mkdirSync(EV, { recursive: true });
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  const jobs = listDeepByPri(wb, "P2");
  console.log(JSON.stringify({ BASE, p2Count: jobs.length, ids: jobs.map((j) => j.sheet + "/" + j.id) }, null, 2));

  const accounts = loadAccounts();
  const acc = accounts[ACC_ALIAS] || accounts.host_admin;
  if (!acc) throw new Error("Missing host_admin");

  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({
    ignoreHTTPSErrors: true,
    viewport: { width: 1440, height: 900 },
  });
  const page = await ctx.newPage();
  const p2Results = [];

  const ok = await login(page, acc.user, acc.pass);
  p2Results.push({
    wave: "P2",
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
      title: "P2 deep A–E 2026-12-16",
      wave: "P2",
      results: p2Results,
      scopeNote: "login failed",
    });
    process.exit(2);
  }

  let i = 0;
  for (const { sheet, id } of jobs) {
    i++;
    if (i % 5 === 1 || /\/Login/i.test(page.url())) {
      await page.goto(`${BASE}/Admin`, { waitUntil: "domcontentloaded", timeout: 30000 }).catch(() => {});
      await login(page, acc.user, acc.pass);
    }

    const cases = loadCases(wb, sheet);
    const c = cases.find((x) => x.id === id);
    if (!c) {
      p2Results.push({
        wave: "P2",
        sheet,
        id,
        status: "BLOCKED",
        note: "ID not in loadCases",
        evidence: "",
      });
      console.log(`[P2][BLOCKED ] ${sheet}/${id}`);
      continue;
    }

    try {
      const res = await runDeepCase(page, {
        sheet,
        c,
        fallback: FALLBACK[sheet] || "/Admin",
        evDir: EV,
        accounts,
        wave: "P2",
      });
      p2Results.push({
        wave: "P2",
        sheet,
        id,
        status: res.status,
        note: res.note,
        evidence: res.evidence || "",
      });
      console.log(`[P2][${res.status.padEnd(8)}] ${sheet}/${id}: ${String(res.note).slice(0, 110)}`);
    } catch (e) {
      p2Results.push({
        wave: "P2",
        sheet,
        id,
        status: "FAIL",
        note: String(e.message || e).slice(0, 160),
        evidence: "",
      });
      console.log(`[P2][FAIL    ] ${sheet}/${id}`);
    }
    await page.waitForTimeout(300);
  }

  await browser.close();

  writeResultMd({
    outDir: OUT,
    title: "P2 deep A–E 2026-12-16",
    wave: "P2",
    results: p2Results,
    scopeNote: `BASE=${BASE}; alias=${ACC_ALIAS}; deep P2 smoke`,
  });

  // Merge all runs → Excel (P2 wins over older for same id)
  const merged = loadPrevResults();
  for (const r of p2Results) {
    if (r.id === "LOGIN" || r.sheet === "Auth") continue;
    merged.set(`${r.sheet}|${r.id}`, r);
  }
  const all = [...merged.values()];
  console.log(`Writing Excel: ${all.length} case results → ${XLSX}`);
  const excelOut = await writeExcelResults(all, STAMP);
  console.log("Excel write:", excelOut);

  const pass = p2Results.filter((r) => r.status === "PASS").length;
  const fail = p2Results.filter((r) => r.status === "FAIL").length;
  const blocked = p2Results.filter((r) => r.status === "BLOCKED").length;
  console.log(
    JSON.stringify(
      {
        OUT,
        p2: { pass, fail, blocked, total: p2Results.length },
        excelCases: all.length,
        excel: excelOut,
      },
      null,
      2,
    ),
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

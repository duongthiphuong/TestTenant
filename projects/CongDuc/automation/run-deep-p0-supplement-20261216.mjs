/**
 * Bổ sung: TN_CTV_* (regex cũ bỏ sót) + recheck Login kick + Kho path mới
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

const OUT = path.join(ROOT, "results", "run-deep-p0-supplement-2026-12-16");
const EV = path.join(OUT, "evidence");

const JOBS = [
  // Login kick recheck
  ["DT-Quan-ly-cong-duc", "QT_57", "/Admin/Merit/CongDuc/CongDuc"],
  ["DT-Quan-ly-thu", "TCQ_75", "/Admin/Merit/CongDuc/Thu"],
  ["DT-Diem-tiep-nhan", "DTN_19", "/Admin/Merit/CongDuc/DiemTiepNhan"],
  // Kho — path đúng thường là KhoHienVat / HienVat (không /Kho)
  ["DT-Kho-hien-vat", "HVK_36", "/Admin/Merit/CongDuc/Kho"],
  ["DT-Kho-hien-vat", "HVK_37", "/Admin/Merit/CongDuc/Kho"],
  ["DT-Kho-hien-vat", "HVK_38", "/Admin/Merit/CongDuc/Kho"],
  // TN_CTV P0 missed
  ["Tiep-nhan-CTV", "TN_CTV_45", "/tiep-nhan"],
  ["Tiep-nhan-CTV", "TN_CTV_46", "/tiep-nhan"],
  ["Tiep-nhan-CTV", "TN_CTV_47", "/tiep-nhan"],
  ["Tiep-nhan-CTV", "TN_CTV_48", "/tiep-nhan"],
  ["Tiep-nhan-CTV", "TN_CTV_53", "/tiep-nhan"],
];

const ALT = {
  "/Admin/Merit/CongDuc/Kho": [
    "/Admin/Merit/CongDuc/HienVat",
    "/Admin/Merit/CongDuc/HienVat/Kho",
  ],
  "/tiep-nhan": [
    "/Admin/Merit/CongDuc/TiepNhan",
    "/cong-duc",
    "/",
  ],
};

async function main() {
  fs.mkdirSync(EV, { recursive: true });
  const accounts = loadAccounts();
  const acc = accounts[ACC_ALIAS] || accounts.host_admin;
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);

  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({
    ignoreHTTPSErrors: true,
    viewport: { width: 1440, height: 900 },
  });
  const page = await ctx.newPage();
  const results = [];

  const ok = await login(page, acc.user, acc.pass);
  results.push({
    wave: "SUPP",
    sheet: "Auth",
    id: "LOGIN",
    status: ok ? "PASS" : "FAIL",
    note: `login → ${page.url()}`,
    evidence: "",
  });
  if (!ok) {
    await browser.close();
    process.exit(2);
  }

  for (const [sheet, id, fallback] of JOBS) {
    // luôn re-login trước mỗi case dễ đá session
    await page.goto(`${BASE}/Admin`, { waitUntil: "domcontentloaded", timeout: 30000 }).catch(() => {});
    await login(page, acc.user, acc.pass);

    const cases = loadCases(wb, sheet);
    const c = cases.find((x) => x.id === id);
    if (!c) {
      results.push({
        wave: "SUPP",
        sheet,
        id,
        status: "BLOCKED",
        note: "ID not in loadCases",
        evidence: "",
      });
      console.log(`[SUPP][BLOCKED ] ${sheet}/${id}`);
      continue;
    }

    // try primary then alts manually if needed — runDeepCase already has some alts;
    // inject path into ref for extractPath
    const c2 = { ...c, ref: `${c.ref} ${fallback}` };
    try {
      const res = await runDeepCase(page, {
        sheet,
        c: c2,
        fallback,
        evDir: EV,
        accounts,
        wave: "SUPP",
      });
      let status = res.status;
      let note = res.note;
      let evidence = res.evidence || "";

      // if 404 on kho, try alts
      if (/404/.test(note) && ALT[fallback]) {
        for (const alt of ALT[fallback]) {
          await login(page, acc.user, acc.pass);
          const r2 = await runDeepCase(page, {
            sheet,
            c: { ...c, ref: alt },
            fallback: alt,
            evDir: EV,
            accounts,
            wave: "SUPP",
          });
          if (!/404|Login|500|Network/.test(r2.note)) {
            status = r2.status;
            note = `${r2.note} (alt=${alt})`;
            evidence = r2.evidence || evidence;
            break;
          }
          note = `${note} | tried ${alt}: ${r2.note}`;
        }
      }

      results.push({ wave: "SUPP", sheet, id, status, note, evidence });
      console.log(`[SUPP][${status.padEnd(8)}] ${sheet}/${id}: ${String(note).slice(0, 120)}`);
    } catch (e) {
      results.push({
        wave: "SUPP",
        sheet,
        id,
        status: "FAIL",
        note: String(e.message || e).slice(0, 160),
        evidence: "",
      });
      console.log(`[SUPP][FAIL    ] ${sheet}/${id}`);
    }
  }

  await browser.close();
  writeResultMd({
    outDir: OUT,
    title: "P0 supplement — TN_CTV + login kick + Kho 2026-12-16",
    wave: "SUPP",
    results,
    scopeNote: `BASE=${BASE}`,
  });
  const pass = results.filter((r) => r.status === "PASS").length;
  const fail = results.filter((r) => r.status === "FAIL").length;
  const blocked = results.filter((r) => r.status === "BLOCKED").length;
  console.log(JSON.stringify({ OUT, pass, fail, blocked, total: results.length }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

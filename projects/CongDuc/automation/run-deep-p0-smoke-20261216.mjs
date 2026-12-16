/**
 * Smoke P0 từ bộ deep A–E (sau Jordan) — ưu tiên case đọc/validate, ít phá quỹ.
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

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** sheet → fallback path */
const FALLBACK = {
  "DT-Quan-ly-cong-duc": "/Admin/Merit/CongDuc/CongDuc",
  "Tiep-nhan-CTV": "/tiep-nhan",
  "Man-hinh-khach": "/",
  "Tra-cuu-CD": "/tim-kiem",
  "DT-Quan-ly-thu": "/Admin/Merit/CongDuc/Thu",
  "DT-Quan-ly-chi": "/Admin/Merit/CongDuc/Chi",
  "DT-Quy": "/Admin/Merit/CongDuc/Quy",
  "DT-Doi-soat-ket": "/Admin/Merit/CongDuc/Quy/DoiSoatKet",
  "DT-Hom-cong-duc": "/Admin/Merit/CongDuc/HomCongDuc",
  "DT-Cau-hinh-QR-Thanh-toan": "/Admin/Merit/CongDuc/QrConfig",
  "Mock-VTB": process.env.CONGDUC_MOCK || "https://vietinbank-simulator.ddns.me/",
  "ARCHIVE_Cong-duc-QR": "/#dt-cong-duc",
  "DT-Diem-tiep-nhan": "/Admin/Merit/CongDuc/DiemTiepNhan",
  "DT-Cho-nhap-tu-cong-duc": "/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc",
  "DT-Kho-hien-vat": "/Admin/Merit/CongDuc/HienVat/Kho",
  "DT-Loai-hien-vat": "/Admin/Merit/CongDuc/HienVat",
  "DT-Bang-vang-cong-duc": "/Admin/Merit/CongDuc/BangVang",
  "DT-Bao-cao-tai-chinh": "/Admin/Merit/CongDuc/BaoCao",
  "DT-Ky-tai-chinh": "/Admin/Merit/CongDuc/KyTaiChinh",
  "DT-Tai-khoan-nhan": "/Admin/Merit/CongDuc/TaiKhoan",
};

/** P0 ưu tiên smoke (validate / mở màn / filter — hạn chế mutate quỹ) */
const P0_SMOKE = [
  ["DT-Cau-hinh-QR-Thanh-toan", "CHVH_25"],
  ["DT-Cau-hinh-QR-Thanh-toan", "CHVH_26"],
  ["DT-Bao-cao-tai-chinh", "BCR_01"],
  ["DT-Bao-cao-tai-chinh", "BCR_02"],
  ["DT-Bang-vang-cong-duc", "QT_68"],
  ["DT-Bang-vang-cong-duc", "QT_69"],
  ["DT-Quan-ly-cong-duc", "QT_54"],
  ["DT-Quan-ly-cong-duc", "QT_55"],
  ["DT-Quan-ly-cong-duc", "QT_56"],
  ["DT-Quan-ly-cong-duc", "QT_58"],
  ["Tra-cuu-CD", "TCU_18"],
  ["Tra-cuu-CD", "TCU_19"],
  ["DT-Quan-ly-thu", "TCQ_77"],
  ["DT-Quan-ly-thu", "TCQ_78"],
  ["DT-Quan-ly-chi", "TCQ_83"],
  ["DT-Quan-ly-chi", "TCQ_85"],
  ["DT-Doi-soat-ket", "DSK_18"],
  ["DT-Quy", "TCQ_90"],
  ["DT-Quy", "TCQ_93"],
  ["DT-Diem-tiep-nhan", "DTN_20"],
  ["DT-Diem-tiep-nhan", "DTN_22"],
  ["DT-Tai-khoan-nhan", "TKN_02"],
  ["DT-Loai-hien-vat", "LHV_02"],
  ["ARCHIVE_Cong-duc-QR", "CD_34"],
  ["ARCHIVE_Cong-duc-QR", "CD_37"],
];

async function main() {
  const outDir = path.join(ROOT, "results", "run-deep-p0-smoke-2026-12-16");
  const evDir = path.join(outDir, "evidence");
  fs.mkdirSync(evDir, { recursive: true });

  const accounts = loadAccounts();
  const acc = accounts[ACC_ALIAS] || accounts.host_admin;
  if (!acc) throw new Error(`Missing ${ACC_ALIAS}/host_admin`);

  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);

  const results = [];
  const record = (sheet, id, status, note, evidence = "") => {
    results.push({ wave: "P0-SMOKE", sheet, id, status, note, evidence });
    console.log(`[P0][${status.padEnd(8)}] ${sheet} / ${id}: ${String(note).slice(0, 120)}`);
  };

  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({
    ignoreHTTPSErrors: true,
    viewport: { width: 1440, height: 900 },
  });
  const page = await ctx.newPage();

  console.log(`BASE=${BASE} alias=${ACC_ALIAS}`);
  const okLogin = await login(page, acc.user, acc.pass);
  record("Auth", "LOGIN", okLogin ? "PASS" : "FAIL", `login → ${page.url()}`);

  if (!okLogin) {
    await browser.close();
    fs.writeFileSync(path.join(outDir, "results.json"), JSON.stringify(results, null, 2));
    writeResultMd(outDir, "P0-SMOKE deep 2026-12-16", results, { base: BASE, alias: ACC_ALIAS });
    process.exit(2);
  }

  for (const [sheet, id] of P0_SMOKE) {
    const cases = loadCases(wb, sheet);
    const c = cases.find((x) => x.id === id);
    if (!c) {
      record(sheet, id, "BLOCKED", "ID không có trên sheet sau Jordan");
      continue;
    }
    try {
      if (/\/Login/i.test(page.url())) await login(page, acc.user, acc.pass);
      const res = await runDeepCase(page, {
        sheet,
        c,
        fallback: FALLBACK[sheet] || "/Admin",
        evDir,
        accounts,
        wave: "P0",
      });
      record(sheet, id, res.status, res.note, res.evidence || "");
    } catch (e) {
      record(sheet, id, "FAIL", `exception: ${String(e.message || e).slice(0, 160)}`);
    }
  }

  await browser.close();
  writeResultMd({
    outDir,
    title: "P0-SMOKE deep A–E 2026-12-16",
    wave: "P0-SMOKE",
    results,
    scopeNote: `BASE=${BASE}; alias=${ACC_ALIAS}; Jordan-fixed deep P0 smoke`,
  });

  const pass = results.filter((r) => r.status === "PASS").length;
  const fail = results.filter((r) => r.status === "FAIL").length;
  const blocked = results.filter((r) => r.status === "BLOCKED").length;
  console.log(JSON.stringify({ outDir, pass, fail, blocked, total: results.length }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

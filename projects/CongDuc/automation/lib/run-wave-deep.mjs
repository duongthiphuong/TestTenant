/**
 * Core deep wave runner — used by run-wN-deep-uat-20261215.mjs
 */
import fs from "fs";
import path from "path";
import {
  ROOT,
  BASE,
  XLSX,
  WAVE_SHEETS,
  ACC_ALIAS,
  loadAccounts,
  loadCases,
  login,
  snap,
  runDeepCase,
  writeResultMd,
  writeExcelResults,
  chromium,
  ExcelJS,
} from "./deep-common.mjs";

export async function runWaveDeep(waveName, opts = {}) {
  const cfg = WAVE_SHEETS[waveName];
  if (!cfg) throw new Error(`Unknown wave ${waveName}`);

  const outDir =
    opts.outDir ||
    path.join(ROOT, "results", `run-${waveName.toLowerCase()}-deep-uat-2026-12-15`);
  const evDir = path.join(outDir, "evidence");
  fs.mkdirSync(evDir, { recursive: true });

  const accounts = loadAccounts();
  const acc = accounts[ACC_ALIAS] || accounts.host_admin;
  if (!acc) throw new Error(`Missing ${ACC_ALIAS}/host_admin in account.md`);

  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);

  const results = [];
  const record = (sheet, id, status, note, evidence = "") => {
    results.push({ wave: waveName, sheet, id, status, note, evidence });
    console.log(
      `[${waveName}][${status.padEnd(8)}] ${sheet} / ${id}: ${String(note).slice(0, 110)}`
    );
  };

  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({
    ignoreHTTPSErrors: true,
    viewport: { width: 1440, height: 900 },
  });
  const page = await ctx.newPage();

  // ----- W1 Auth specials (mobile + ordered AUTH) -----
  if (waveName === "W1" && cfg.sheets.includes("Auth-Dang-nhap")) {
    const sheet = "Auth-Dang-nhap";
    const cases = loadCases(wb, sheet);

    // AUTH_02 mobile
    const auth02 = cases.find((c) => c.id === "AUTH_02");
    if (auth02) {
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
        return {
          found: true,
          text: (heading.textContent || "").trim(),
          top: Math.round(rect.top),
        };
      });
      const evM = await snap(mp, evDir, "AUTH_02_mobile");
      record(
        sheet,
        "AUTH_02",
        mobInfo.found && mobInfo.top >= 0 ? "PASS" : "FAIL",
        `DEEP mobile title=${JSON.stringify(mobInfo)}`,
        evM
      );
      await mob.close();
    }

    // AUTH_01 good login FIRST (avoid lockout after bad-pw cluster)
    const c01 = cases.find((x) => x.id === "AUTH_01");
    if (c01) {
      const res = await runDeepCase(page, {
        sheet,
        c: c01,
        fallback: "/Login",
        evDir,
        accounts,
        wave: waveName,
      });
      record(sheet, c01.id, res.status, res.note, res.evidence);
    } else {
      await login(page, acc.user, acc.pass);
    }

    // Bad password on isolated context (do not poison main session)
    {
      const badCtx = await browser.newContext({
        ignoreHTTPSErrors: true,
        viewport: { width: 1440, height: 900 },
      });
      const badPage = await badCtx.newPage();
      for (const id of ["AUTH_03", "AUTH_04", "AUTH_05"]) {
        const c = cases.find((x) => x.id === id);
        if (!c) continue;
        const res = await runDeepCase(badPage, {
          sheet,
          c,
          fallback: "/Login",
          evDir,
          accounts,
          wave: waveName,
        });
        if (res.status === "SKIP_AUTH_SPECIAL") continue;
        record(sheet, c.id, res.status, res.note, res.evidence);
      }
      await badCtx.close();
    }

    // Ensure main page logged in before remaining AUTH
    if (/\/Login/i.test(page.url())) await login(page, acc.user, acc.pass);

    // Remaining AUTH including logout
    for (const c of cases) {
      if (["AUTH_01", "AUTH_02", "AUTH_03", "AUTH_04", "AUTH_05"].includes(c.id)) continue;
      try {
        const res = await runDeepCase(page, {
          sheet,
          c,
          fallback: "/Admin",
          evDir,
          accounts,
          wave: waveName,
        });
        if (res.status === "SKIP_AUTH_SPECIAL") continue;
        record(sheet, c.id, res.status, res.note, res.evidence);
      } catch (e) {
        record(
          sheet,
          c.id,
          "FAIL",
          `Exception: ${String(e.message || e).slice(0, 160)}`,
          ""
        );
        await login(page, acc.user, acc.pass);
      }
    }
  } else {
    const ok = await login(page, acc.user, acc.pass);
    const evL = await snap(page, evDir, `${waveName}_login`);
    record(
      "Auth-Dang-nhap",
      `${waveName}_GATE`,
      ok ? "PASS" : "FAIL",
      ok ? `Login OK → ${page.url()}` : "Login fail — wave may be degraded",
      evL
    );
    if (!ok) {
      await browser.close();
      writeResultMd({
        outDir,
        title: `Run ${waveName} DEEP UAT — CongDuc (2026-12-15)`,
        wave: waveName,
        results,
        scopeNote: "DEEP — login failed",
      });
      return { results, outDir, counts: { FAIL: results.length } };
    }
  }

  // Ensure logged in for admin sheets
  if (/\/Login/i.test(page.url())) await login(page, acc.user, acc.pass);

  for (const sheet of cfg.sheets) {
    if (waveName === "W1" && sheet === "Auth-Dang-nhap") continue;

    const cases = loadCases(wb, sheet);
    if (!cases.length) {
      record(sheet, "(sheet)", "BLOCKED", "0 case trên sheet", "");
      continue;
    }
    const fallback = cfg.defaults[sheet];

    for (const c of cases) {
      try {
        if (/chrome-error:|about:blank/i.test(page.url()) || /\/Login/i.test(page.url())) {
          await login(page, acc.user, acc.pass);
        }
        const res = await runDeepCase(page, {
          sheet,
          c,
          fallback,
          evDir,
          accounts,
          wave: waveName,
        });
        if (res.status === "SKIP_AUTH_SPECIAL") continue;
        record(sheet, c.id, res.status, res.note, res.evidence);
        if (/Network\/unreachable/i.test(res.note || "")) {
          await page.waitForTimeout(2000);
          await login(page, acc.user, acc.pass);
        }
      } catch (e) {
        const ev = await snap(page, evDir, `${c.id}_err`);
        record(sheet, c.id, "FAIL", `Exception: ${String(e.message || e).slice(0, 180)}`, ev);
        await login(page, acc.user, acc.pass).catch(() => {});
      }
    }
  }

  // W1 public UI subset (cong-duc)
  if (waveName === "W1") {
    await runPublicUiSubset(wb, page, results, record, evDir, accounts, waveName, /cong-duc|công đức|qr|bang-vang|bảng vàng|donation/i, "/cong-duc");
  }
  // W2 public thu-chi
  if (waveName === "W2") {
    await runPublicUiSubset(wb, page, results, record, evDir, accounts, waveName, /cong-khai-thu-chi|công khai thu/i, "/cong-khai-thu-chi");
  }
  // W4 public UI filter
  if (waveName === "W4") {
    await runPublicUiSubset(
      wb,
      page,
      results,
      record,
      evDir,
      accounts,
      waveName,
      /tin.?tức|giới thiệu|lien-he|liên hệ|#dt-|nav|hero|footer/i,
      "/",
      40
    );
  }

  await browser.close();

  const counts = writeResultMd({
    outDir,
    title: `Run ${waveName} DEEP UAT — CongDuc (2026-12-15)`,
    wave: waveName,
    results,
    scopeNote:
      "DEEP theo steps/expected; soft-mutate QA-AUTOTEST-B; Host/XóaDL = Not test; duyệt FAIL cuối",
  });

  try {
    await writeExcelResults(results, `2026-12-15-deep-${waveName}`);
  } catch (e) {
    console.warn(`${waveName} Excel write warning:`, String(e.message || e).slice(0, 160));
  }

  console.log(`\n${waveName} DONE`, counts);
  console.log("OUT", outDir);
  return { results, outDir, counts };
}

async function runPublicUiSubset(
  wb,
  page,
  results,
  record,
  evDir,
  accounts,
  waveName,
  filterRe,
  defaultPath,
  limit = 999
) {
  const sheet = "Cong-khai-va-UI";
  const list = [];
  const ws = wb.getWorksheet(sheet);
  if (!ws) return;
  ws.eachRow((row, i) => {
    if (i === 1) return;
    const id = String(row.getCell(1).value || "");
    if (!/^[A-Z][A-Z0-9]*_\d+$/.test(id)) return;
    const blob = `${row.getCell(2).value || ""} ${row.getCell(3).value || ""}`;
    if (filterRe.test(blob)) {
      list.push({
        id,
        ref: String(row.getCell(2).value || ""),
        name: String(row.getCell(3).value || ""),
        steps: String(row.getCell(7).value || ""),
        expected: String(row.getCell(8).value || ""),
        testData: String(row.getCell(6).value || ""),
        prerequisites: "",
        coverage: "",
      });
    }
  });
  for (const c of list.slice(0, limit)) {
    const res = await runDeepCase(page, {
      sheet,
      c,
      fallback: defaultPath,
      evDir,
      accounts,
      wave: waveName,
    });
    record(sheet, c.id, res.status, `${waveName} UI — ${res.note}`, res.evidence);
  }
}

// CLI: node run-wave-deep.mjs W1
const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]).includes("run-wave-deep");
if (isMain) {
  const wave = process.argv[2] || "W1";
  runWaveDeep(wave).catch((e) => {
    console.error(e);
    process.exit(1);
  });
}

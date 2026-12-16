/**
 * Gom toàn bộ results.json (deep W1–W7 + P0–P2 + hard mutate) → testcase_CongDuc.xlsx
 * Rule: cùng sheet+id → bản chạy sau ghi đè; Report sheet append stamp mới.
 */
import fs from "fs";
import path from "path";
import {
  ROOT,
  BASE,
  ACC_ALIAS,
  writeExcelResults,
  ExcelJS,
} from "./lib/deep-common.mjs";

const RESULTS = path.join(ROOT, "results");
const STAMP = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);

/** Thứ tự cũ → mới (sau đè trước) */
const RUN_DIRS = [
  "run-w1-uat-2026-12-15",
  "run-w2-uat-2026-12-15",
  "run-w3-w7-uat-2026-12-15",
  "run-w1-deep-uat-2026-12-15",
  "run-w2-deep-uat-2026-12-15",
  "run-w3-deep-uat-2026-12-15",
  "run-w4-deep-uat-2026-12-15",
  "run-w5-deep-uat-2026-12-15",
  "run-w6-deep-uat-2026-12-15",
  "run-w7-deep-uat-2026-12-15",
  "run-deep-p0-smoke-2026-12-16",
  "run-deep-p0-continue-2026-12-16",
  "run-deep-p0-supplement-2026-12-16",
  "run-deep-p1-2026-12-16",
  "run-deep-p2-2026-12-16",
  "run-hard-mutate-p0-2026-12-16",
];

function loadRun(dirName) {
  const p = path.join(RESULTS, dirName, "results.json");
  if (!fs.existsSync(p)) return [];
  const raw = JSON.parse(fs.readFileSync(p, "utf8"));
  return (Array.isArray(raw) ? raw : []).map((r) => ({
    ...r,
    _run: dirName,
    wave: r.wave || dirName,
  }));
}

function keyOf(r) {
  return `${r.sheet || ""}||${r.id || ""}`;
}

function countByStatus(rows) {
  const c = {};
  for (const r of rows) {
    const s = r.status || "?";
    c[s] = (c[s] || 0) + 1;
  }
  return c;
}

async function writeRollupWorkbook(merged, byRun) {
  const outPath = path.join(ROOT, "testcases", `CongDuc_ALL_RESULTS_ROLLUP_${STAMP.slice(0, 10)}.xlsx`);
  const wb = new ExcelJS.Workbook();

  const wsSum = wb.addWorksheet("Tong-hop");
  wsSum.addRow(["Stamp", STAMP]);
  wsSum.addRow(["Base", BASE]);
  wsSum.addRow(["Account", ACC_ALIAS]);
  wsSum.addRow(["Unique cases (sheet+id)", merged.length]);
  wsSum.addRow([]);
  wsSum.addRow(["Status", "Count"]);
  const counts = countByStatus(merged);
  for (const [k, v] of Object.entries(counts).sort((a, b) => b[1] - a[1])) {
    wsSum.addRow([k, v]);
  }
  wsSum.addRow([]);
  wsSum.addRow(["Run folder", "Rows", "PASS", "FAIL", "BLOCKED", "Other"]);
  for (const [run, rows] of Object.entries(byRun)) {
    const c = countByStatus(rows);
    const other =
      rows.length - (c.PASS || 0) - (c.FAIL || 0) - (c.BLOCKED || 0) - (c["Not test"] || 0);
    wsSum.addRow([
      run,
      rows.length,
      c.PASS || 0,
      c.FAIL || 0,
      c.BLOCKED || 0,
      (c["Not test"] || 0) + other,
    ]);
  }

  const wsAll = wb.addWorksheet("All-latest");
  wsAll.addRow(["Sheet", "ID", "Status", "Wave/Run", "Note", "Evidence"]);
  for (const r of merged.sort((a, b) =>
    `${a.sheet}|${a.id}`.localeCompare(`${b.sheet}|${b.id}`)
  )) {
    if (r.id === "(sheet)" || /_GATE$/.test(r.id || "")) continue;
    wsAll.addRow([
      r.sheet,
      r.id,
      r.status,
      r._run || r.wave || "",
      String(r.note || "").slice(0, 500),
      r.evidence || "",
    ]);
  }

  const wsFail = wb.addWorksheet("FAIL");
  wsFail.addRow(["Sheet", "ID", "Status", "Run", "Note"]);
  for (const r of merged.filter((x) => x.status === "FAIL")) {
    wsFail.addRow([r.sheet, r.id, r.status, r._run || r.wave, String(r.note || "").slice(0, 500)]);
  }

  const wsMut = wb.addWorksheet("Hard-mutate");
  wsMut.addRow(["Sheet", "ID", "Status", "Note"]);
  for (const r of (byRun["run-hard-mutate-p0-2026-12-16"] || []).filter(
    (x) => x.id !== "(sheet)"
  )) {
    wsMut.addRow([r.sheet, r.id, r.status, String(r.note || "").slice(0, 500)]);
  }

  await wb.xlsx.writeFile(outPath);
  return { path: outPath, counts };
}

async function main() {
  const byRun = {};
  const map = new Map();
  let totalRaw = 0;

  for (const dir of RUN_DIRS) {
    const rows = loadRun(dir);
    byRun[dir] = rows;
    totalRaw += rows.length;
    for (const r of rows) {
      if (!r.id || r.id === "(sheet)") continue;
      map.set(keyOf(r), r);
    }
  }

  const merged = [...map.values()];
  console.log(`Loaded ${totalRaw} raw rows from ${RUN_DIRS.length} runs → ${merged.length} unique`);

  // 1) Ghi vào testcase chính (col L + Report)
  const excelMain = await writeExcelResults(merged, `ALL-ROLLUP-${STAMP}`);
  console.log("Main Excel:", excelMain);

  // 2) File rollup riêng dễ đọc
  const rollup = await writeRollupWorkbook(merged, byRun);
  console.log("Rollup Excel:", rollup.path, rollup.counts);

  // 3) MD summary (commit được theo gitignore)
  const counts = countByStatus(merged);
  const fails = merged.filter((r) => r.status === "FAIL");
  const md = [
    `# CongDuc — tổng hợp kết quả ALL (${STAMP.slice(0, 10)})`,
    ``,
    `- **Base:** \`${BASE}\` · **Acc:** \`${ACC_ALIAS}\``,
    `- **Runs gộp:** ${RUN_DIRS.length} · raw ${totalRaw} → **unique ${merged.length}**`,
    `- **PASS** ${counts.PASS || 0} | **FAIL** ${counts.FAIL || 0} | **BLOCKED** ${counts.BLOCKED || 0} | **Not test** ${counts["Not test"] || 0}`,
    `- **Excel chính:** \`testcases/testcase_CongDuc.xlsx\` (cột kết quả + Report)`,
    `- **Excel rollup:** \`testcases/${path.basename(rollup.path)}\``,
    ``,
    `## Theo run`,
    `| Run | Rows | PASS | FAIL | BLOCKED |`,
    `|---|---:|---:|---:|---:|`,
    ...RUN_DIRS.map((d) => {
      const rows = byRun[d] || [];
      const c = countByStatus(rows);
      return `| ${d} | ${rows.length} | ${c.PASS || 0} | ${c.FAIL || 0} | ${c.BLOCKED || 0} |`;
    }),
    ``,
    `## FAIL unique (${fails.length})`,
    ...(fails.length
      ? fails
          .slice(0, 80)
          .map(
            (r) =>
              `- ${r.sheet} · **${r.id}** [${r._run || r.wave}]: ${String(r.note || "").replace(/\|/g, "/").slice(0, 160)}`
          )
      : ["- (none)"]),
    fails.length > 80 ? `\n… +${fails.length - 80} FAIL khác` : "",
    ``,
    `## Hard mutate P0`,
    ...((byRun["run-hard-mutate-p0-2026-12-16"] || [])
      .filter((r) => r.id !== "(sheet)")
      .map((r) => `- **${r.id}** ${r.status}: ${String(r.note || "").slice(0, 120)}`) || ["- (none)"]),
  ].join("\n");

  const mdPath = path.join(RESULTS, `ALL-RESULTS-ROLLUP-${STAMP.slice(0, 10)}.md`);
  fs.writeFileSync(mdPath, md, "utf8");
  fs.writeFileSync(
    path.join(RESULTS, `ALL-RESULTS-ROLLUP-${STAMP.slice(0, 10)}.json`),
    JSON.stringify(
      {
        stamp: STAMP,
        unique: merged.length,
        counts,
        runs: Object.fromEntries(
          Object.entries(byRun).map(([k, v]) => [k, { n: v.length, ...countByStatus(v) }])
        ),
      },
      null,
      2
    ),
    "utf8"
  );
  console.log("Wrote", mdPath);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

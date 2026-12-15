/**
 * Orchestrate W1→W7 deep UAT, then write SUMMARY.md
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { runWaveDeep } from "./lib/run-wave-deep.mjs";
import { ROOT, BASE, MOCK, ACC_ALIAS, countResults } from "./lib/deep-common.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ALL_WAVES = ["W1", "W2", "W3", "W4", "W5", "W6", "W7"];
const startAt = (process.env.START_WAVE || "W1").toUpperCase();
const startIdx = Math.max(0, ALL_WAVES.indexOf(startAt));
const WAVES = ALL_WAVES.slice(startIdx);
const SUM_DIR = path.join(ROOT, "results", "run-all-deep-uat-2026-12-15");

(async () => {
  const all = [];
  const perWave = {};
  const envNote = process.env.CONGDUC_BASE
    ? `Fallback env CONGDUC_BASE (UAT ddns unreachable at start)`
    : `Primary UAT denkycung`;

  // Merge prior wave results if resuming
  for (const w of ALL_WAVES.slice(0, startIdx)) {
    const prev = path.join(
      ROOT,
      "results",
      `run-${w.toLowerCase()}-deep-uat-2026-12-15`,
      "results.json"
    );
    if (fs.existsSync(prev)) {
      const rows = JSON.parse(fs.readFileSync(prev, "utf8"));
      all.push(...rows);
      perWave[w] = countResults(rows);
      console.log(`Merged prior ${w}: ${rows.length} rows`);
    }
  }

  for (const w of WAVES) {
    console.log(`\n========== START ${w} DEEP ==========`);
    try {
      const { results, counts } = await runWaveDeep(w);
      perWave[w] = counts;
      all.push(...results);
    } catch (e) {
      console.error(`${w} FAILED:`, e);
      perWave[w] = { FAIL: 1 };
      all.push({
        wave: w,
        sheet: "_runner",
        id: `${w}_ABORT`,
        status: "FAIL",
        note: String(e.message || e).slice(0, 300),
        evidence: "",
      });
    }
  }

  const total = countResults(all);
  const fails = all.filter((r) => r.status === "FAIL");
  fs.mkdirSync(SUM_DIR, { recursive: true });

  const md = [
    `# SUMMARY Deep UAT CongDuc W1→W7 (2026-12-15)`,
    ``,
    `- **Môi trường:** \`${BASE}\` (mock \`${MOCK}\`)`,
    `- **Tài khoản:** \`${ACC_ALIAS}\``,
    `- **Ghi chú env:** ${envNote}`,
    `- **Phạm vi:** DEEP (steps/expected + soft-mutate QA-AUTOTEST-B); Host/XóaDL = Not test`,
    `- **Tổng:** **${all.length}** | PASS ${total.PASS || 0} | FAIL ${total.FAIL || 0} | BLOCKED ${total.BLOCKED || 0} | Not test ${total["Not test"] || 0}`,
    ``,
    `## Theo wave`,
    ...ALL_WAVES.map((w) => {
      const c = perWave[w] || {};
      return `- **${w}:** PASS ${c.PASS || 0} · FAIL ${c.FAIL || 0} · BLOCKED ${c.BLOCKED || 0} · Not test ${c["Not test"] || 0}`;
    }),
    ``,
    `## FAIL để duyệt cuối (${fails.length})`,
    ...(fails.length
      ? fails.map(
          (r) =>
            `- ${r.wave} · ${r.sheet} · **${r.id}**: ${String(r.note).replace(/\|/g, "/")}`
        )
      : ["- (none)"]),
    ``,
    `## RESULT files`,
    ...ALL_WAVES.map(
      (w) =>
        `- \`results/run-${w.toLowerCase()}-deep-uat-2026-12-15/RESULT.md\``
    ),
  ].join("\n");

  fs.writeFileSync(path.join(SUM_DIR, "SUMMARY.md"), md, "utf8");
  fs.writeFileSync(path.join(SUM_DIR, "all-results.json"), JSON.stringify(all, null, 2), "utf8");
  console.log("\n========== ALL DEEP DONE ==========");
  console.log(total);
  console.log("SUMMARY", path.join(SUM_DIR, "SUMMARY.md"));
  console.log("FAIL_COUNT", fails.length);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'results');
const dirs = fs.readdirSync(ROOT).filter((d) => d.startsWith('satui-waves-')).sort();

// Ưu tiên run --wave=all mới nhất (đủ 263 + có đủ W1..W7 trong results)
let allRun = null;
for (const d of dirs) {
  const p = path.join(ROOT, d, 'BATCH-REPORT.json');
  if (!fs.existsSync(p)) continue;
  const j = JSON.parse(fs.readFileSync(p, 'utf8'));
  const rs = j.results || [];
  const waves = new Set(rs.map((r) => r.wave).filter(Boolean));
  if (rs.length >= 200 && waves.size >= 5) {
    if (!allRun || d > allRun.dir) allRun = { dir: d, results: rs, vt: j.vt };
  }
}

const order = ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7'];
const byWave = new Map();

if (allRun) {
  for (const wid of order) {
    byWave.set(wid, {
      dir: allRun.dir,
      results: allRun.results.filter((r) => r.wave === wid),
    });
  }
} else {
  // fallback: latest run từng wave (khi chưa có run all)
  for (const d of dirs) {
    const p = path.join(ROOT, d, 'BATCH-REPORT.json');
    if (!fs.existsSync(p)) continue;
    const j = JSON.parse(fs.readFileSync(p, 'utf8'));
    const rs = j.results || [];
    if (!rs.length) continue;
    const wave = rs[0].wave || 'UNK';
    const prev = byWave.get(wave);
    if (!prev || d > prev.dir) byWave.set(wave, { dir: d, results: rs });
  }
}

const lines = [];
const tot = { PASS: 0, FAIL: 0, BLOCKED: 0, NOT_TEST: 0, n: 0 };
lines.push('# SmartAttend SATUI — tổng hợp waves');
if (allRun) lines.push(`> Nguồn: run \`all\` \`${allRun.dir}\``);
lines.push('');
lines.push('| Wave | Run | N | PASS | FAIL | BLOCKED | NOT_TEST |');
lines.push('|---|---|---:|---:|---:|---:|---:|');

for (const wid of order) {
  const w = byWave.get(wid);
  if (!w || !w.results.length) {
    lines.push(`| ${wid} | — | 0 | 0 | 0 | 0 | 0 |`);
    continue;
  }
  const c = { PASS: 0, FAIL: 0, BLOCKED: 0, NOT_TEST: 0 };
  for (const r of w.results) c[r.status] = (c[r.status] || 0) + 1;
  tot.n += w.results.length;
  for (const k of Object.keys(c)) tot[k] += c[k];
  lines.push(`| ${wid} | \`${w.dir}\` | ${w.results.length} | ${c.PASS} | ${c.FAIL} | ${c.BLOCKED} | ${c.NOT_TEST} |`);
}

lines.push('');
lines.push('## Tổng');
lines.push(`- Case: **${tot.n}/263**`);
lines.push(`- PASS **${tot.PASS}** · FAIL **${tot.FAIL}** · BLOCKED **${tot.BLOCKED}** · NOT_TEST **${tot.NOT_TEST}**`);
lines.push('');

lines.push('## FAIL');
for (const wid of order) {
  const w = byWave.get(wid);
  if (!w) continue;
  const fails = w.results.filter((r) => r.status === 'FAIL');
  if (!fails.length) continue;
  lines.push(`### ${wid}`);
  for (const r of fails) lines.push(`- ${r.id}: ${(r.actual || '').replace(/\n/g, ' ').slice(0, 160)}`);
  lines.push('');
}

lines.push('## BLOCKED gom nguyên nhân');
const causes = {};
for (const wid of order) {
  const w = byWave.get(wid);
  if (!w) continue;
  for (const r of w.results.filter((x) => x.status === 'BLOCKED')) {
    const k = `${r.blockedCause || '?'} · ${(r.actual || '').slice(0, 70)}`;
    causes[k] = (causes[k] || 0) + 1;
  }
}
for (const [k, n] of Object.entries(causes).sort((a, b) => b[1] - a[1])) {
  lines.push(`- ${n}× ${k}`);
}

const out = path.join(ROOT, 'SATUI-WAVES-INDEX.md');
fs.writeFileSync(out, lines.join('\n'), 'utf8');
console.log(JSON.stringify(tot));
console.log('→', out);

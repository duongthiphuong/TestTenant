/**
 * Đồng bộ results.json batch → ais-img-cases.json (actualResult)
 * rồi rebuild Excel 2 sheet bằng _rebuild-ais-img-2sheets.mjs
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { spawnSync } from 'child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CASES = path.join(__dirname, 'ais-img-cases.json');
const DEFAULT_BATCH = path.join(
  __dirname,
  '..',
  '..',
  '..',
  'results',
  'ais-img-2026-12-08T09-53-47',
  'results.json'
);

const batchPath = process.argv[2] ? path.resolve(process.argv[2]) : DEFAULT_BATCH;
const results = JSON.parse(fs.readFileSync(batchPath, 'utf8'));
const pack = JSON.parse(fs.readFileSync(CASES, 'utf8'));
const byId = Object.fromEntries((results.results || []).map((r) => [r.id, r]));

let updated = 0;
let missing = 0;
for (const g of pack.groups) {
  for (const c of g.cases) {
    const r = byId[c.id];
    if (!r) {
      missing += 1;
      continue;
    }
    const detail = String(r.detail || '')
      .replace(/\s+/g, ' ')
      .trim();
    let ev = r.evidence ? String(r.evidence).replace(/\\/g, '/') : '';
    const m = ev.match(/results\/.*/);
    if (m) ev = m[0];
    let line = String(r.status || '');
    if (detail) line += ' — ' + detail.slice(0, 400);
    if (r.recheck) {
      line +=
        ' | Recheck ' +
        (r.recheck.at || '') +
        ': ' +
        (r.recheck.classification || '') +
        ' → ' +
        r.status;
    }
    if (ev) line += ' | ' + ev;
    c.actualResult = line;
    if (!('resultDev' in c)) c.resultDev = '';
    updated += 1;
  }
}

fs.writeFileSync(CASES, JSON.stringify(pack, null, 2), 'utf8');
console.log(
  JSON.stringify(
    {
      batch: batchPath,
      updated,
      missingInBatch: missing,
      batchN: (results.results || []).length,
    },
    null,
    2
  )
);

const rebuild = spawnSync(process.execPath, [path.join(__dirname, '_rebuild-ais-img-2sheets.mjs')], {
  encoding: 'utf8',
  cwd: path.join(__dirname, '..', '..', '..', '..'),
});
if (rebuild.stdout) process.stdout.write(rebuild.stdout);
if (rebuild.stderr) process.stderr.write(rebuild.stderr);
process.exit(rebuild.status ?? 1);

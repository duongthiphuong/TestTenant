/**
 * Gộp nhiều results.json AIS-VID (lượt sau ghi đè lượt trước cùng ID)
 * → ais-vid-cases.json.actualResult → rebuild Excel 2 sheet.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { spawnSync } from 'child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CASES = path.join(__dirname, 'ais-vid-cases.json');
const RESULTS_ROOT = path.join(__dirname, '..', '..', '..', 'results');

const DEFAULT_BATCHES = [
  'ais-vid-2026-12-08T11-42-33',
  'ais-vid-2026-12-09T02-39-27',
  'ais-vid-2026-12-09T02-40-16',
  'ais-vid-2026-12-09T10-24-18',
  'ais-vid-2026-12-09T10-30-55',
  'ais-vid-2026-12-09T10-53-43',
];

const batchIds = process.argv.slice(2).length ? process.argv.slice(2) : DEFAULT_BATCHES;
const byId = {};
const used = [];

for (const id of batchIds) {
  const p = path.join(RESULTS_ROOT, id, 'results.json');
  if (!fs.existsSync(p)) {
    console.warn('skip missing', p);
    continue;
  }
  const j = JSON.parse(fs.readFileSync(p, 'utf8'));
  used.push(id);
  for (const r of j.results || []) {
    byId[r.id] = { ...r, _batch: id };
  }
}

const pack = JSON.parse(fs.readFileSync(CASES, 'utf8'));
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
    if (r._batch) line += ' | batch=' + r._batch;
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
      batches: used,
      updated,
      missingInMerged: missing,
      uniqueIds: Object.keys(byId).length,
    },
    null,
    2
  )
);

const rebuild = spawnSync(process.execPath, [path.join(__dirname, '_rebuild-ais-vid-2sheets.mjs')], {
  encoding: 'utf8',
  cwd: path.join(__dirname, '..', '..', '..', '..'),
});
if (rebuild.stdout) process.stdout.write(rebuild.stdout);
if (rebuild.stderr) process.stderr.write(rebuild.stderr);
process.exit(rebuild.status ?? 1);

/**
 * Force-rerun BLOCKED TOOL → Pass/Fail.
 *   node --use-system-ca projects/HKG/run-tool-rerun-queue.js
 *   node --use-system-ca projects/HKG/run-tool-rerun-queue.js SDC,GME,UQ
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = __dirname;
const queue = JSON.parse(fs.readFileSync(path.join(ROOT, 'results/_TOOL-RERUN-QUEUE.json'), 'utf8'));
const onlyGroups = (process.argv[2] || '').split(',').map((s) => s.trim()).filter(Boolean);

/** prefix → runner + how to pass ONLY */
const MAP = {
  SDC: { runner: 'run-w6-sdc-rest.js', mode: 'argv' },
  GME: [
    { runner: 'run-wave6-gme-p2.js', mode: 'argv', pick: (ids) => ids.filter((id) => /GME_(10|20|80|81)$/.test(id)) },
    { runner: 'run-wave6-gme-p2b.js', mode: 'argv', pick: (ids) => ids.filter((id) => !/GME_(10|20|80|81)$/.test(id)) },
  ],
  UQ: { runner: 'run-wave3-uq.js', mode: 'env' },
  PLB: { runner: 'run-w5-plb.js', mode: 'argv' },
  QTP: [
    { runner: 'run-w4-qtp-a.js', mode: 'argv', pick: (ids) => ids.filter((id) => /QTP_(07|29|37|43)$/.test(id)) },
    // qtp-b đọc ONLY từ env, không đọc argv
    { runner: 'run-w4-qtp-b.js', mode: 'env', pick: (ids) => ids.filter((id) => /QTP_(70|71)$/.test(id)) },
  ],
  TLP: { runner: 'run-w4-tlp-b.js', mode: 'argv' },
  PLQ: [
    { runner: 'run-w5-plq-a.js', mode: 'argv', pick: (ids) => ids.filter((id) => /PLQ_28$/.test(id)) },
    { runner: 'run-w5-plq-b.js', mode: 'argv', pick: (ids) => ids.filter((id) => /PLQ_(82|83|87)$/.test(id)) },
  ],
  PLP: { runner: 'run-w5-plp.js', mode: 'argv' },
  GCN: { runner: 'run-w4-gcn-b.js', mode: 'argv' },
  TLC: { runner: 'run-w4-tlc-rest.js', mode: 'argv' },
  TVT: { runner: 'run-wave6-tvt-p2.js', mode: 'argv' },
  KL: [
    { runner: 'run-wave6-kl-p2.js', mode: 'argv', pick: (ids) => ids.filter((id) => /KL_(06|51)$/.test(id)) },
    { runner: 'run-w6-kl-rest.js', mode: 'argv', pick: (ids) => ids.filter((id) => !/KL_(06|51)$/.test(id)) },
  ],
  VDP: { runner: 'run-w2-vdp-rest.js', mode: 'argv' },
  DSP: { runner: 'run-w2-dsp-rest.js', mode: 'argv' },
  DN: { runner: 'run-w7-dn2.js', mode: 'argv' },
  TCH: { runner: 'run-w7-tch-rest.js', mode: 'argv' },
  PQ: { runner: 'run-w7-pq2.js', mode: 'argv' },
  DHP: { runner: 'run-wave3-dh.js', mode: 'env' },
  DBP: { runner: 'run-wave3-db.js', mode: 'env' },
  PH: { runner: 'run-w1-p3-ph.js', mode: 'argv' },
  KM: { runner: 'run-w1-p3-km.js', mode: 'argv' },
  MOI: [
    { runner: 'run-d105-full.js', mode: 'env', pick: (ids) => ids.filter((id) => !/MOI_(48|49|50|51|52|53|54|55|56)$/.test(id)) },
    { runner: 'run-d105-moi-gap-p1.js', mode: 'env', pick: (ids) => ids.filter((id) => /MOI_(48|49|50|51|52|53|54|55|56|24|26|35|38|40|41|42)$/.test(id)) },
  ],
  DV: { runner: 'run-d105-full.js', mode: 'env' },
  NTG: { runner: 'run-d105-full.js', mode: 'env' },
};

function byPrefix(ids) {
  const m = {};
  for (const id of ids) {
    const p = id.replace(/^HKG_/, '').split('_')[0];
    (m[p] = m[p] || []).push(id);
  }
  return m;
}

function runJob(job, ids) {
  if (!ids.length) return { skipped: true };
  const script = path.join(ROOT, job.runner);
  if (!fs.existsSync(script)) {
    console.log('[SKIP] thiếu runner', job.runner, ids.join(','));
    return { skipped: true, missing: job.runner };
  }
  const env = { ...process.env };
  // Tránh ONLY môi trường sót (vd VDP) làm runner argv bỏ qua ID
  delete env.ONLY;
  const args = ['--use-system-ca', script];
  if (job.mode === 'argv') args.push(ids.join(','));
  else env.ONLY = ids.join(',');
  console.log('\n==========', job.runner, '·', ids.length, 'ID ==========');
  console.log(ids.join(','));
  const t0 = Date.now();
  const r = spawnSync(process.execPath, args, { cwd: path.join(ROOT, '..', '..'), env, stdio: 'inherit', timeout: 0 });
  const ms = Date.now() - t0;
  console.log('[DONE]', job.runner, 'exit', r.status, Math.round(ms / 1000) + 's');
  return { exit: r.status, ms, ids };
}

const grouped = byPrefix(queue.ids);
const order = ['SDC', 'GME', 'UQ', 'PLB', 'QTP', 'TLP', 'PLQ', 'PLP', 'GCN', 'TLC', 'TVT', 'KL', 'VDP', 'DSP', 'DN', 'TCH', 'PQ', 'DHP', 'DBP', 'PH', 'KM', 'MOI', 'DV', 'NTG'];
const log = [];

(async () => {
  for (const pref of order) {
    if (onlyGroups.length && !onlyGroups.includes(pref)) continue;
    const ids = grouped[pref] || [];
    if (!ids.length) continue;
    const spec = MAP[pref];
    if (!spec) {
      console.log('[SKIP] chưa map runner', pref, ids.join(','));
      log.push({ pref, skipped: true, ids });
      continue;
    }
    const jobs = Array.isArray(spec) ? spec : [spec];
    for (const job of jobs) {
      const subset = job.pick ? job.pick(ids) : ids;
      log.push({ pref, runner: job.runner, ...runJob(job, subset) });
    }
  }
  // sync
  console.log('\n========== sync-run-status ==========');
  spawnSync(process.execPath, [path.join(ROOT, 'sync-run-status.js')], { cwd: path.join(ROOT, '..', '..'), stdio: 'inherit' });
  fs.writeFileSync(path.join(ROOT, 'results/_TOOL-RERUN-LOG.json'), JSON.stringify({ finished: new Date().toISOString(), log }, null, 2));
  console.log('Log → results/_TOOL-RERUN-LOG.json');
})();

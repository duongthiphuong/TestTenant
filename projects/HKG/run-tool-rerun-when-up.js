/**
 * Đợi imeeting:443 rồi chạy lại các cụm TOOL còn sót (MOI/DV/NTG + GME-p2b/QTP-b/TLP/KL).
 *   node --use-system-ca projects/HKG/run-tool-rerun-when-up.js
 */
'use strict';
const net = require('net');
const { spawnSync } = require('child_process');
const path = require('path');

const ROOT = __dirname;
const HOST = '138.91.36.38';
const PORT = 443;
const POLL_MS = 20000;
const MAX_WAIT_MS = 3 * 60 * 60 * 1000; // 3h

function tcpUp() {
  return new Promise((resolve) => {
    const s = net.connect({ host: HOST, port: PORT }, () => {
      s.destroy();
      resolve(true);
    });
    s.setTimeout(10000, () => {
      s.destroy();
      resolve(false);
    });
    s.on('error', () => resolve(false));
  });
}

async function waitUp() {
  const t0 = Date.now();
  let n = 0;
  while (Date.now() - t0 < MAX_WAIT_MS) {
    n++;
    const ok = await tcpUp();
    const ts = new Date().toISOString().slice(11, 19);
    if (ok) {
      console.log(`[UP] try${n} ${ts}`);
      return true;
    }
    console.log(`[down] try${n} ${ts}`);
    await new Promise((r) => setTimeout(r, POLL_MS));
  }
  return false;
}

function run(args, envExtra = {}) {
  const env = { ...process.env, ...envExtra };
  delete env.ONLY;
  if (envExtra.ONLY) env.ONLY = envExtra.ONLY;
  console.log('\n>>> node', args.join(' '));
  const r = spawnSync(process.execPath, ['--use-system-ca', ...args], {
    cwd: path.join(ROOT, '..', '..'),
    env,
    stdio: 'inherit',
  });
  console.log('<<< exit', r.status);
  return r.status;
}

(async () => {
  console.log('Đợi', HOST + ':' + PORT, 'tới', Math.round(MAX_WAIT_MS / 3600000) + 'h…');
  if (!(await waitUp())) {
    console.error('STILL_DOWN — hết thời gian chờ');
    process.exit(2);
  }
  // smoke HTTPS
  await new Promise((r) => setTimeout(r, 3000));

  // 1) cụm chưa chạy được vì timeout
  run([path.join(ROOT, 'run-tool-rerun-queue.js'), 'MOI,DV,NTG']);

  // 2) lô sót / hỏng trong batch 1
  run([path.join(ROOT, 'run-wave6-gme-p2b.js'), 'HKG_GME_105,HKG_GME_108,HKG_GME_130,HKG_GME_131,HKG_GME_134,HKG_GME_139,HKG_GME_140,HKG_GME_152,HKG_GME_153,HKG_GME_154']);
  run([path.join(ROOT, 'run-w4-qtp-b.js'), 'HKG_QTP_70,HKG_QTP_71']);
  run([path.join(ROOT, 'run-w4-tlp-b.js'), 'HKG_TLP_146,HKG_TLP_147,HKG_TLP_151,HKG_TLP_152,HKG_TLP_153,HKG_TLP_156,HKG_TLP_158,HKG_TLP_159,HKG_TLP_161']);
  run([path.join(ROOT, 'run-wave6-kl-p2.js'), 'HKG_KL_06,HKG_KL_51']);

  console.log('\n========== sync-run-status ==========');
  run([path.join(ROOT, 'sync-run-status.js')]);
  console.log('XONG watcher TOOL retry');
})();

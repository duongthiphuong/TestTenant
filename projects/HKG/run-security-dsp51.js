/** Lane security · chỉ HKG_DSP_51 (XSS ô tìm danh sách phiên). */
'use strict';
const fs = require('fs');
const path = require('path');
const W = require('./run-w2-lib.js');
const OUT = W.startRun('security-dsp51');
const R = [];
let sha = 'unknown';
try {
  sha = require('child_process')
    .execSync('git rev-parse --short HEAD', { cwd: path.join(__dirname, '../..'), stdio: ['ignore', 'pipe', 'ignore'] })
    .toString()
    .trim();
} catch (_) {}
const FP = {
  url: W.BASE,
  commit: sha,
  runId: W.RUN_ID,
  start: new Date().toISOString(),
  accounts: ['admin_A'],
  lane: 'security',
  case: 'HKG_DSP_51',
};

(async () => {
  const st = W.SELFTEST();
  FP.selfTest = st;
  if (st !== '2/2 · lọc mẫu 4/4') {
    FP.envGate = 'KHÔNG ĐẠT selftest';
    fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ fingerprint: FP, results: R }, null, 2));
    process.exit(2);
  }
  const browser = await W.chromium.launch({ headless: true, args: ['--disable-gpu', '--disable-dev-shm-usage'] });
  const admin = await W.session(browser, 'admin_A');
  const p = admin.page;
  FP.urlHit = p.url();
  FP.envGate = /\/admin\/meetings/.test(p.url()) && admin.bearer ? 'ĐẠT' : 'KHÔNG ĐẠT';
  if (!/ĐẠT/.test(FP.envGate)) {
    R.push({ id: 'HKG_DSP_51', status: 'BLOCKED', blockedCause: 'ENV', actual: FP.envGate, evidence: [] });
  } else {
    const errs = [];
    p.on('pageerror', (e) => errs.push(String(e).slice(0, 120)));
    await W.searchTitle(p, '<b>x</b><img src=x onerror=alert(1)>');
    await p.waitForTimeout(1500);
    const rows = await p.locator('.ant-table-tbody tr.ant-table-row').count();
    const injected = await p.evaluate(() => !!document.querySelector('img[src="x"]'));
    const evDir = path.join(OUT, 'evidence', 'HKG_DSP_51');
    fs.mkdirSync(evDir, { recursive: true });
    const shot = path.join(evDir, 'HKG_DSP_51__xss-search.png');
    await p.screenshot({ path: shot, fullPage: true }).catch(() => null);
    const ok = !injected && !errs.length;
    R.push({
      id: 'HKG_DSP_51',
      status: ok ? 'PASS' : 'FAIL',
      actual: `lane security · tìm thẻ HTML → ${rows} dòng · <img src=x> DOM=${injected} · pageerror=${errs.length}${errs[0] ? ' (' + errs[0] + ')' : ''}`,
      evidence: fs.existsSync(shot) ? ['evidence/HKG_DSP_51/HKG_DSP_51__xss-search.png'] : [],
    });
  }
  FP.finished = new Date().toISOString();
  FP.end = FP.finished;
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ fingerprint: FP, cleanup: [], results: R }, null, 2));
  fs.writeFileSync(
    path.join(OUT, 'BATCH-REPORT.md'),
    [
      '# Báo cáo — security HKG_DSP_51',
      '',
      `URL: ${FP.urlHit || FP.url}`,
      `Commit: ${FP.commit} · Lane: security · ${FP.start} → ${FP.finished}`,
      `Self-test: ${FP.selfTest} · Env: ${FP.envGate}`,
      '',
      ...R.map((r) => `## ${r.id} · ${r.status}\n${r.actual}`),
      '',
      '## Dọn dẹp',
      '- Không tạo phiên QA-AUTOTEST trong case này.',
      '',
    ].join('\n')
  );
  console.log(R[0] && R[0].id, R[0] && R[0].status, R[0] && R[0].actual);
  console.log('OUT', OUT);
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

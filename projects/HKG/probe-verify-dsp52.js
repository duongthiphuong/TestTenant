/**
 * Lean verify probe for #8364 HKG_DSP_52 (+ witness HKG_DSP_45).
 * node --use-system-ca projects/HKG/probe-verify-dsp52.js [runLabel]
 */
const fs = require('fs');
const path = require('path');
const W = require('./run-w2-lib.js');
const L = require('./run-p0-lib.js');

const LABEL = process.argv[2] || '';
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `probe-verify-dsp52-${STAMP}${LABEL ? '-' + LABEL : ''}`);
fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });
const R = [];
const TOKEN = `${L.RUN_ID}-P${process.pid}`;
const PRE = `QA-AUTOTEST ${TOKEN}`;

function rec(id, status, actual, evidence, extra = {}) {
  const row = { id, status, actual, evidence, ...extra };
  R.push(row);
  console.log(id, status, '|', String(actual).slice(0, 280));
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ out: OUT, token: TOKEN, url: L.BASE, results: R }, null, 2));
  return row;
}

async function shot(p, id, n) {
  const dir = path.join(OUT, 'evidence', id);
  fs.mkdirSync(dir, { recursive: true });
  const f = path.join(dir, `${id}__${n}.png`);
  await p.screenshot({ path: f }).catch(() => null);
  return path.relative(OUT, f);
}

const searchBox = (p) => p.locator('input[type=search], input[placeholder*="Tìm kiếm theo tiêu đề" i], input[placeholder*="Tìm" i]').first();

async function openList(p) {
  await p.goto(L.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(2500);
  if (W.closeOverlays) await W.closeOverlays(p).catch(() => null);
  await searchBox(p).waitFor({ state: 'visible', timeout: 20000 });
}

async function typeSearch(p, kw) {
  await openList(p);
  const i = searchBox(p);
  await i.click({ force: true }).catch(() => null);
  await i.fill('');
  await i.fill(kw, { timeout: 15000 }).catch(async () => {
    await i.fill(kw, { force: true, timeout: 8000 });
  });
  await i.press('Enter');
  await p.waitForTimeout(2500);
  await p.locator('.ant-spin-spinning').first().waitFor({ state: 'hidden', timeout: 15000 }).catch(() => null);
}

async function listState(p) {
  const pag = (await p.locator('.ant-pagination').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  const rows = (await p.locator('.ant-table-tbody tr.ant-table-row').allInnerTexts()).map((t) => t.replace(/\s+/g, ' '));
  const m = pag.match(/\/\s*(\d+)/);
  return { pag, n: rows.length, rows, total: m ? Number(m[1]) : null };
}

(async () => {
  const browser = await L.chromium.launch({ headless: true });
  let admin;
  try {
    admin = await W.session(browser, 'admin_A');
    const p = admin.page;
    const title = `${PRE} DSP_45`;

    // Witness HKG_DSP_45 (cùng module DSP — happy path tìm kiếm Enter):
    // Tìm chuỗi nền «QA-AUTOTEST» phải ra ≥1 dòng (môi trường có dữ liệu QA).
    await typeSearch(p, 'QA-AUTOTEST');
    const st45 = await listState(p);
    const ev45 = await shot(p, 'HKG_DSP_45', 'ket-qua');
    const ok45 = st45.n >= 1 && st45.rows.every((r) => /QA-AUTOTEST|QA - AUTOTEST/i.test(r));
    rec('HKG_DSP_45', ok45 ? 'PASS' : 'FAIL', `Enter «QA-AUTOTEST» → ${st45.n} dòng · mọi dòng chứa QA-AUTOTEST=${ok45} · pag=${st45.pag}`, ev45);

    // Case gốc HKG_DSP_52: gõ từ khóa rồi F5 → phải mất từ khóa (D-31 R-3)
    const probeKw = `${PRE} DSP_52_PROBE`;
    await typeSearch(p, probeKw);
    const kwBefore = await searchBox(p).inputValue().catch(() => '');
    await p.reload({ waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(2500);
    if (W.closeOverlays) await W.closeOverlays(p).catch(() => null);
    const kw = await searchBox(p).inputValue().catch(() => '(no-box)');
    const st52 = await listState(p);
    const ev52 = await shot(p, 'HKG_DSP_52', 'ket-qua');
    const ok52 = kw === '';
    rec('HKG_DSP_52', ok52 ? 'PASS' : 'FAIL', `trước F5 kw="${kwBefore}" · sau F5 từ khóa="${kw}" · N=${st52.total} (R-3: F5 về mặc định, mất từ khóa)`, ev52);
  } catch (e) {
    console.error(e);
    process.exitCode = 1;
  } finally {
    try {
      if (admin) {
        const left = await W.sweepApi(admin, PRE);
        console.log('cleanup left=', left);
      }
    } catch (_) {}
    await browser.close();
    console.log(OUT);
  }
})();

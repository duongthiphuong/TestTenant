/**
 * ADMS quanh các lượt PIN 1001 ngày tương lai.
 * node --use-system-ca projects/SmartAttend/automation/probe-hth-adms-pin1001.mjs
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const TERM = 'https://qc-gialap.ddns.net/Terminals';
const SERIAL = '8465561899';
const RUN_ID = `probe-hth-adms-pin1001-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);

function loadCred() {
  const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const term = txt.split(/\r?\n/).find((l) => l.includes('terminal_sim_A') && l.includes('|'));
  const t = term.split('|').map((s) => s.trim()).filter(Boolean);
  return { termKey: t[2] };
}
function mask(s) {
  return String(s || '').replace(/Mai Ngọc Hiếu/g, 'PIN-1001').replace(/Bùi Hữu Hải/g, 'HS-00-70');
}

fs.mkdirSync(OUT, { recursive: true });
const cred = loadCred();
const browser = await chromium.launch({ headless: true });
const term = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const out = { runId: RUN_ID };
try {
  await term.goto(TERM, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (/Account\/Login/i.test(term.url())) {
    await term.locator('#Key').fill(cred.termKey);
    await term.locator('button[type="submit"]').click();
    await term.waitForURL(/Terminals/i, { timeout: 30000 });
  }
  await term.goto(TERM, { waitUntil: 'domcontentloaded' });
  const q = term.locator('input[placeholder*="Tìm"]').first();
  if (await q.isVisible().catch(() => false)) { await q.fill(SERIAL); await term.waitForTimeout(400); }
  await term.locator('a').filter({ hasText: /SenseFace 6/ }).first().click();
  await term.waitForTimeout(800);
  await term.getByRole('tab', { name: 'Nhật ký ADMS' }).click();
  await term.waitForTimeout(900);
  const text = mask((await term.locator('body').innerText()).replace(/\s+/g, ' '));
  out.attlog = (text.match(/15:4[6-9]:\d{2}.{0,40}ATTLOG.{0,40}|15:5[0-1]:\d{2}.{0,40}ATTLOG.{0,40}/g) || []).slice(0, 20);
  out.slice = text.slice(text.indexOf('GIỜ LOẠI'), text.indexOf('GIỜ LOẠI') + 1800);
  await term.screenshot({ path: path.join(OUT, 'adms.png'), fullPage: true });
} catch (e) {
  out.error = String(e && e.stack ? e.stack : e);
} finally {
  fs.writeFileSync(path.join(OUT, 'PROBE.json'), JSON.stringify(out, null, 2));
  await browser.close();
  console.log(JSON.stringify(out, null, 2));
}

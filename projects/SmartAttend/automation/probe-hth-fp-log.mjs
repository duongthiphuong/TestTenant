/**
 * Đọc ô vân tay/mật khẩu PIN 1001 + log lượt 14:46:16.
 * node --use-system-ca projects/SmartAttend/automation/probe-hth-fp-log.mjs
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const TERM = 'https://qc-gialap.ddns.net/Terminals';
const SERIAL = '8465561899';
const RUN_ID = `probe-hth-fp-log-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);

function loadCred() {
  const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const term = txt.split(/\r?\n/).find((l) => l.includes('terminal_sim_A') && l.includes('|'));
  const t = term.split('|').map((s) => s.trim()).filter(Boolean);
  return { termKey: t[2] };
}
function mask(s) {
  return String(s || '')
    .replace(/Bùi Hữu Hải/g, 'HS-00-70')
    .replace(/Mai Ngọc Hiếu/g, 'PIN-1001')
    .replace(/\bTrang\b/g, 'HS-618');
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

  await term.getByRole('tab', { name: 'Người dùng' }).click();
  await term.waitForTimeout(700);
  const row = term.locator('#u-1001, tr').filter({ hasText: '1001' }).first();
  out.row1001 = mask(await row.innerText());
  const fpCell = row.locator('td').nth(6);
  out.fpHtml = mask(await fpCell.innerHTML().catch(() => ''));
  await fpCell.locator('button, a, span, .badge').first().click({ force: true }).catch(() => {});
  await term.waitForTimeout(800);
  const modal = term.locator('.modal.show, .modal-dialog').first();
  out.fpModal = (await modal.isVisible().catch(() => false))
    ? mask(await modal.innerText())
    : '';
  await term.screenshot({ path: path.join(OUT, 'fp-1001.png') });
  await term.keyboard.press('Escape').catch(() => {});
  await term.waitForTimeout(300);

  const pwdCell = row.locator('td').nth(5);
  out.pwdHtml = mask(await pwdCell.innerHTML().catch(() => ''));
  await pwdCell.locator('button, a, span, i, svg').first().click({ force: true }).catch(() => {});
  await term.waitForTimeout(800);
  out.pwdModal = (await modal.isVisible().catch(() => false))
    ? mask((await modal.innerText()).replace(/\d{4,}/g, '****'))
    : mask(await term.locator('body').innerText().then((t) => t.slice(0, 200)));
  await term.screenshot({ path: path.join(OUT, 'pwd-1001.png') });
  await term.keyboard.press('Escape').catch(() => {});

  await term.getByRole('tab', { name: 'Lượt điểm danh' }).click();
  await term.waitForTimeout(900);
  const logRows = (await term.locator('table tbody tr').allInnerTexts().catch(() => []))
    .map((t) => mask(t.replace(/\s+/g, ' ').trim()));
  out.logN = logRows.length;
  out.logHit = logRows.filter((t) => /14:46:16|Vân tay|1001|61840204/.test(t)).slice(0, 20);
  out.logHead = logRows.slice(0, 8);
  await term.screenshot({ path: path.join(OUT, 'logs.png'), fullPage: true });

  await term.getByRole('tab', { name: 'Nhật ký ADMS' }).click().catch(() => {});
  await term.waitForTimeout(700);
  const adms = mask((await term.locator('body').innerText()).replace(/\s+/g, ' '));
  out.admsHit = (adms.match(/.{0,80}(14:46:16|Vân tay|1001).{0,80}/g) || []).slice(0, 10);
  await term.screenshot({ path: path.join(OUT, 'adms.png') });
} catch (e) {
  out.error = String(e && e.stack ? e.stack : e);
} finally {
  fs.writeFileSync(path.join(OUT, 'PROBE.json'), JSON.stringify(out, null, 2));
  await browser.close();
  console.log(JSON.stringify(out, null, 2));
}

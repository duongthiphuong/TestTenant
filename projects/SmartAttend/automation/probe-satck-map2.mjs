/** Punch PIN trên máy QA còn sót → mở modal gán → dump field. Không Lưu gán. */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const TERM = 'https://qc-gialap.ddns.net/Terminals';
const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
const admin = txt.split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|')).split('|').map((s) => s.trim()).filter(Boolean);
const key = txt.split(/\r?\n/).find((l) => l.includes('terminal_sim_A') && l.includes('|')).split('|').map((s) => s.trim()).filter(Boolean)[2];
const OUT = path.join(ROOT, 'results', `probe-satck-map2-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`);
fs.mkdirSync(OUT, { recursive: true });
const PIN = `8${String(Date.now()).slice(-8)}`;

async function loginWeb(page) {
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 90000 }).catch(() => {});
  await page.waitForTimeout(600);
  if (!(/dashboard/i.test(page.url()) && await page.getByText('TỔNG QUAN').first().isVisible().catch(() => false))) {
    await page.goto(BASE, { waitUntil: 'domcontentloaded' });
    if (!/authserver-qctech|Account\/Login/i.test(page.url())) {
      const btn = page.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first();
      await btn.waitFor({ state: 'visible', timeout: 25000 });
      await btn.click();
    }
    await page.waitForURL(/authserver-qctech|Account\/Login/i, { timeout: 60000 });
    await page.locator('#LoginInput_UserNameOrEmailAddress').fill(admin[1]);
    await page.locator('#AuthLoginPassword').fill(admin[2]);
    await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
    await page.waitForURL(/i-attendance/i, { timeout: 90000 });
    await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
    await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 25000 });
  }
  const top = page.locator('.ant-layout-header .ant-select, header .ant-select').first();
  await top.click();
  await page.waitForTimeout(300);
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: '00000000' }).first().click({ force: true });
  await page.waitForTimeout(800);
}

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
const web = await ctx.newPage();
const term = await ctx.newPage();
const report = { pin: PIN };

await loginWeb(web);

await term.goto(TERM, { waitUntil: 'domcontentloaded' });
if (/Account\/Login/i.test(term.url())) {
  await term.locator('#Key').fill(key);
  await term.locator('button[type="submit"]').click();
  await term.waitForURL(/Terminals/i, { timeout: 30000 });
}
await term.waitForTimeout(1200);
const qa = term.locator('a').filter({ hasText: /QA-AUTOTEST-CK/ }).first();
report.qaVisible = await qa.isVisible().catch(() => false);
if (report.qaVisible) {
  await qa.click();
  await term.waitForTimeout(1000);
  await term.locator('button, a').filter({ hasText: /^Giả lập$/ }).first().click();
  await term.waitForTimeout(600);
  await term.locator('input[name="pin"][list="pinList"]').fill(PIN);
  await term.locator('select[name="verifyMode"]').selectOption({ label: 'Vân tay' });
  await term.locator('select[name="state"]').selectOption({ label: 'Vào' });
  const unk = term.locator('#pfUnknown');
  if (!(await unk.isChecked().catch(() => false))) await unk.check();
  await term.locator('button').filter({ hasText: /^Điểm danh$/ }).first().click();
  await term.waitForTimeout(1500);
  await term.locator('#btnFlush').click().catch(() => {});
  await term.waitForTimeout(2000);
}

let found = false;
for (let i = 0; i < 16; i++) {
  await web.goto(`${BASE}/khai-bao/chua-anh-xa`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1500);
  const top = web.locator('.ant-layout-header .ant-select, header .ant-select').first();
  const cur = (await top.innerText().catch(() => '')).replace(/\s+/g, ' ');
  if (!cur.includes('00000000')) {
    await top.click();
    await web.waitForTimeout(300);
    await web.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: '00000000' }).first().click({ force: true });
    await web.waitForTimeout(800);
  }
  const body = await web.evaluate(() => document.body.innerText);
  report[`try${i}`] = body.includes(PIN);
  if (body.includes(PIN)) { found = true; break; }
  await web.waitForTimeout(3000);
}
report.found = found;
await web.screenshot({ path: path.join(OUT, 'unmap.png'), fullPage: true });
report.rows = await web.evaluate(() => [...document.querySelectorAll('.ant-table-tbody .ant-table-row')].map((tr) => ({
  text: tr.innerText.replace(/\s+/g, ' ').trim(),
  buttons: [...tr.querySelectorAll('button')].map((b) => ({ aria: b.getAttribute('aria-label'), title: b.getAttribute('title'), cls: b.className })),
})));

if (found) {
  const row = web.locator('.ant-table-tbody .ant-table-row').filter({ hasText: PIN }).first();
  await row.locator('button').first().click();
  await web.waitForTimeout(1000);
  const modal = web.locator('.ant-modal:visible').last();
  report.modalText = await modal.innerText().catch(() => '');
  report.modalHtmlIds = await modal.evaluate((root) => [...root.querySelectorAll('input,textarea,select,[id]')].map((el) => ({
    tag: el.tagName, id: el.id, name: el.getAttribute('name'), ph: el.getAttribute('placeholder'), type: el.getAttribute('type'),
  }))).catch(() => []);
  await web.screenshot({ path: path.join(OUT, 'modal.png') });
  // mở select HS nếu có
  const sel = modal.locator('.ant-select').first();
  if (await sel.isVisible().catch(() => false)) {
    await sel.click();
    await web.waitForTimeout(600);
    report.hsOpts = await web.locator('.ant-select-dropdown:visible .ant-select-item-option').allTextContents();
    await web.screenshot({ path: path.join(OUT, 'modal-hs.png') });
  }
}

fs.writeFileSync(path.join(OUT, 'DUMP.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify({ out: OUT, found: report.found, rows: report.rows, modalText: report.modalText, modalHtmlIds: report.modalHtmlIds, hsOpts: report.hsOpts }, null, 2));
await browser.close();

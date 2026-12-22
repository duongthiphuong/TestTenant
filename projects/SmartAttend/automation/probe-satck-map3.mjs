/** Tạo lại TB web cho máy QA còn sót → punch → mở modal gán. */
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
const OUT = path.join(ROOT, 'results', `probe-satck-map3-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`);
fs.mkdirSync(OUT, { recursive: true });
const PIN = `7${String(Date.now()).slice(-8)}`;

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
}

async function pickSchool(page) {
  const top = page.locator('.ant-layout-header .ant-select, header .ant-select').first();
  const cur = (await top.innerText().catch(() => '')).replace(/\s+/g, ' ');
  if (cur.includes('00000000')) return;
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
await pickSchool(web);

await term.goto(TERM, { waitUntil: 'domcontentloaded' });
if (/Account\/Login/i.test(term.url())) {
  await term.locator('#Key').fill(key);
  await term.locator('button[type="submit"]').click();
  await term.waitForURL(/Terminals/i, { timeout: 30000 });
}
await term.waitForTimeout(1200);
const qaRow = term.locator('table tbody tr').filter({ hasText: /QA-AUTOTEST-CK/ }).first();
report.qaRow = (await qaRow.innerText().catch(() => '')).replace(/\s+/g, ' ');
const serial = (report.qaRow.match(/CK\d+/) || [])[0];
report.serial = serial;
if (!serial) throw new Error('Không còn máy QA trên giả lập');

await web.goto(`${BASE}/thiet-lap/thiet-bi`, { waitUntil: 'domcontentloaded' });
await web.waitForTimeout(1200);
await pickSchool(web);
const hasTb = (await web.evaluate(() => document.body.innerText)).includes(serial);
report.tbAlready = hasTb;
if (!hasTb) {
  await web.locator('button').filter({ hasText: /Thêm mới/i }).first().click();
  const modal = web.locator('.ant-modal:visible');
  await modal.waitFor({ timeout: 10000 });
  await modal.locator('#serialNumber').fill(serial);
  await modal.locator('#name').fill(`QA-AUTOTEST-CK-TB-REMAP-${serial}`);
  await modal.locator('#secret').fill(`qa-ck-${serial}`);
  await modal.locator('button').filter({ hasText: /^Lưu$/ }).click();
  await web.waitForTimeout(2000);
}

await term.goto(TERM, { waitUntil: 'domcontentloaded' });
await term.waitForTimeout(800);
await term.locator('a').filter({ hasText: /QA-AUTOTEST-CK/ }).first().click();
await term.waitForTimeout(1000);
await term.locator('button, a').filter({ hasText: /^Giả lập$/ }).first().click();
await term.waitForTimeout(500);
await term.locator('input[name="pin"][list="pinList"]').fill(PIN);
await term.locator('select[name="verifyMode"]').selectOption({ label: 'Vân tay' });
await term.locator('select[name="state"]').selectOption({ label: 'Vào' });
const unk = term.locator('#pfUnknown');
if (!(await unk.isChecked().catch(() => false))) await unk.check();
await term.locator('button').filter({ hasText: /^Điểm danh$/ }).first().click();
await term.waitForTimeout(1500);
await term.locator('#btnFlush').click().catch(() => {});
await term.waitForTimeout(2500);
await term.screenshot({ path: path.join(OUT, 'punch.png') });
report.punchText = (await term.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ').slice(0, 400);

let found = false;
for (let i = 0; i < 16; i++) {
  await web.goto(`${BASE}/khai-bao/chua-anh-xa`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1500);
  await pickSchool(web);
  if ((await web.evaluate(() => document.body.innerText)).includes(PIN)) { found = true; break; }
  await web.waitForTimeout(3000);
}
report.found = found;
await web.screenshot({ path: path.join(OUT, 'unmap.png'), fullPage: true });

if (found) {
  const row = web.locator('.ant-table-tbody .ant-table-row').filter({ hasText: PIN }).first();
  report.rowButtons = await row.locator('button').evaluateAll((bs) => bs.map((b) => ({
    aria: b.getAttribute('aria-label'), title: b.getAttribute('title'), cls: b.className,
  })));
  await row.locator('button').first().click();
  await web.waitForTimeout(1000);
  const modal = web.locator('.ant-modal:visible').last();
  report.modalText = await modal.innerText().catch(() => '');
  report.ids = await modal.evaluate((root) => [...root.querySelectorAll('[id], input, textarea, .ant-select')].map((el) => ({
    tag: el.tagName, id: el.id, ph: el.getAttribute('placeholder'),
  }))).catch(() => []);
  await web.screenshot({ path: path.join(OUT, 'modal.png') });
  const sel = modal.locator('.ant-select').first();
  if (await sel.isVisible().catch(() => false)) {
    await sel.click();
    await web.waitForTimeout(700);
    report.hsOpts = await web.locator('.ant-select-dropdown:visible .ant-select-item-option').allTextContents();
    await web.screenshot({ path: path.join(OUT, 'modal-hs.png') });
  }
}

fs.writeFileSync(path.join(OUT, 'DUMP.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
await browser.close();

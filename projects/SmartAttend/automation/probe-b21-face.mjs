/** Dò DOM ô lọc Lớp trên lịch sử điểm danh. Không mutate. */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const OUT = path.join(ROOT, 'results', `fn-probe-b21-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`);
fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });

function loadCred() {
  const line = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8')
    .split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const p = line.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: p[1], pass: p[2] };
}
async function gotoSafe(page, url) {
  for (let i = 0; i < 4; i++) {
    try { await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 }); return; }
    catch (e) { if (i === 3) throw e; await page.waitForTimeout(800); }
  }
}

const cred = loadCred();
const browser = await chromium.launch({ headless: true });
const page = await (await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } })).newPage();
await gotoSafe(page, `${BASE}/dashboard`).catch(() => {});
if (!(await page.getByText('TỔNG QUAN').first().isVisible().catch(() => false))) {
  await gotoSafe(page, BASE);
  if (!/authserver-qctech|Account\/Login/i.test(page.url())) {
    await page.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first().click();
  }
  await page.waitForURL(/authserver-qctech|Account\/Login/i, { timeout: 60000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(cred.user);
  await page.locator('#AuthLoginPassword').fill(cred.pass);
  await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance/i, { timeout: 90000 });
  for (let i = 0; i < 20; i++) {
    const t = await page.evaluate(() => document.body?.innerText || '');
    if (/Đang hoàn tất đăng nhập/i.test(t) || /auth\/callback/i.test(page.url())) { await page.waitForTimeout(1000); continue; }
    break;
  }
  await gotoSafe(page, `${BASE}/dashboard`);
  await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 40000 });
}
await gotoSafe(page, `${BASE}/bao-cao/diem-danh`);
await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 25000 });
await page.getByText('Lịch sử điểm danh').first().waitFor({ timeout: 25000 });
await page.waitForTimeout(2000);
const dump = await page.evaluate(() => {
  const nodes = [...document.querySelectorAll('input, .ant-select, [placeholder], .ant-select-selection-placeholder')];
  return nodes.slice(0, 80).map((el) => ({
    tag: el.tagName,
    cls: (el.className || '').toString().slice(0, 80),
    ph: el.getAttribute('placeholder'),
    text: (el.innerText || el.value || '').replace(/\s+/g, ' ').trim().slice(0, 60),
    visible: !!(el.offsetWidth || el.offsetHeight),
  }));
});
await page.screenshot({ path: path.join(OUT, 'evidence', 'b21.png') });
fs.writeFileSync(path.join(OUT, 'dump.json'), JSON.stringify(dump, null, 2));
console.log(JSON.stringify({ out: OUT, dump }, null, 2));
await browser.close();

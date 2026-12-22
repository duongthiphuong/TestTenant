import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const SCHOOL = '00000000';
const OUT = path.join(ROOT, 'results', `probe-unmap-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`);
fs.mkdirSync(OUT, { recursive: true });

function loadCred() {
  const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const admin = txt.split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const a = admin.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: a[1], pass: a[2] };
}

const cred = loadCred();
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 90000 }).catch(() => {});
await page.waitForTimeout(800);
if (!/dashboard/i.test(page.url()) || !(await page.getByText('TỔNG QUAN').first().isVisible().catch(() => false))) {
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (!/authserver-qctech|Account\/Login/i.test(page.url())) {
    const btn = page.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first();
    await btn.waitFor({ state: 'visible', timeout: 25000 });
    for (let i = 0; i < 25 && await btn.isDisabled().catch(() => false); i++) await page.waitForTimeout(400);
    await btn.click();
  }
  await page.waitForURL(/authserver-qctech|Account\/Login/i, { timeout: 60000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(cred.user);
  await page.locator('#AuthLoginPassword').fill(cred.pass);
  await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance/i, { timeout: 90000 });
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
  await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 25000 });
}
await page.goto(`${BASE}/khai-bao/chua-anh-xa`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
const top = page.locator('.ant-layout-header .ant-select, header .ant-select').first();
if (await top.isVisible().catch(() => false)) {
  const cur = (await top.innerText().catch(() => '')).replace(/\s+/g, ' ');
  if (!cur.includes(SCHOOL)) {
    await top.click();
    await page.waitForTimeout(350);
    await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: SCHOOL }).first().click({ force: true });
    await page.waitForTimeout(800);
  }
}
await page.screenshot({ path: path.join(OUT, 'unmap.png') });
const dump = await page.evaluate(() => {
  const rows = [...document.querySelectorAll('.ant-table-tbody .ant-table-row')].map((r) => ({
    text: (r.innerText || '').replace(/\s+/g, ' ').trim(),
    btns: [...r.querySelectorAll('button, a, [aria-label]')].map((b) => ({
      aria: b.getAttribute('aria-label'),
      title: b.getAttribute('title'),
      text: (b.innerText || '').replace(/\s+/g, ' ').trim(),
    })),
  }));
  return { url: location.href, body: document.body.innerText.replace(/\s+/g, ' ').slice(0, 800), rows };
});
fs.writeFileSync(path.join(OUT, 'PROBE.json'), JSON.stringify(dump, null, 2));
console.log(JSON.stringify(dump, null, 2));
await browser.close();

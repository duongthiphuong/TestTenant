/** Mở modal Gán học sinh cho PIN còn trên chưa ánh xạ. */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
const admin = txt.split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|')).split('|').map((s) => s.trim()).filter(Boolean);
const OUT = path.join(ROOT, 'results', `probe-satck-map4-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`);
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 90000 }).catch(() => {});
await page.waitForTimeout(500);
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
await page.goto(`${BASE}/khai-bao/chua-anh-xa`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
const row = page.locator('.ant-table-tbody .ant-table-row').first();
const report = { row: (await row.innerText().catch(() => '')).replace(/\s+/g, ' ') };
await row.locator('button[aria-label="Gán học sinh"]').click();
await page.waitForTimeout(1000);
const modal = page.locator('.ant-modal:visible').last();
report.modalText = await modal.innerText().catch(() => '');
report.ids = await modal.evaluate((root) => [...root.querySelectorAll('[id], input, textarea, .ant-select, button')].map((el) => ({
  tag: el.tagName, id: el.id, ph: el.getAttribute('placeholder'), text: (el.innerText || '').trim().slice(0, 60),
}))).catch(() => []);
await page.screenshot({ path: path.join(OUT, 'assign.png') });
const sel = modal.locator('.ant-select, input').first();
if (await modal.locator('.ant-select').first().isVisible().catch(() => false)) {
  await modal.locator('.ant-select').first().click();
  await page.waitForTimeout(700);
  report.opts = await page.locator('.ant-select-dropdown:visible .ant-select-item-option').allTextContents();
  await page.screenshot({ path: path.join(OUT, 'assign-opts.png') });
}
fs.writeFileSync(path.join(OUT, 'DUMP.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
await browser.close();

/** Probe form Thời gian điểm danh /thiet-lap/ca */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const OUT = path.join(ROOT, 'results', 'probe-ca-form');
fs.mkdirSync(OUT, { recursive: true });

const line = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8')
  .split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
const cred = line.split('|').map((s) => s.trim()).filter(Boolean);

const browser = await chromium.launch({ headless: true });
const page = await (await browser.newContext({
  ignoreHTTPSErrors: true,
  viewport: { width: 1440, height: 900 },
})).newPage();

await page.goto(BASE, { waitUntil: 'domcontentloaded' });
await page.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first().click();
await page.waitForURL(/authserver-qctech/i, { timeout: 45000 });
await page.locator('#LoginInput_UserNameOrEmailAddress').fill(cred[1]);
await page.locator('#AuthLoginPassword').fill(cred[2]);
await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
await page.waitForURL(/i-attendance/i, { timeout: 60000 });
await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 25000 });

await page.goto(`${BASE}/thiet-lap/ca`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);

// scope
await page.locator('.ant-select').first().click().catch(() => {});
await page.waitForTimeout(400);
await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: /QA-AUTOTEST-TRUONG/ }).first().click({ force: true }).catch(async () => {
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').nth(1).click({ force: true }).catch(() => {});
});
await page.waitForTimeout(1000);

const pageInfo = await page.evaluate(() => {
  const cols = [...document.querySelectorAll('table thead th, .ant-table-thead th')]
    .map((th) => th.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean);
  const btns = [...document.querySelectorAll('button')]
    .map((b) => b.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean);
  const filters = [...document.querySelectorAll('.ant-pro-table-search label, .ant-form-item-label, [class*=search] label')]
    .map((l) => l.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean);
  return {
    h1: (document.querySelector('h1,h2,.ant-page-header-heading-title')?.innerText || '').trim(),
    cols,
    btns: [...new Set(btns)].slice(0, 25),
    filters: [...new Set(filters)].slice(0, 20),
    rowCount: document.querySelectorAll('table tbody tr, .ant-table-row').length,
    sample: (document.body.innerText || '').replace(/\s+/g, ' ').slice(0, 500),
  };
});
await page.screenshot({ path: path.join(OUT, 'list.png') });

await page.locator('button').filter({ hasText: /Thêm mới/i }).first().click();
await page.waitForTimeout(1000);
const modal = page.locator('.ant-modal:visible').last();
await modal.waitFor({ state: 'visible', timeout: 10000 });

const form = await modal.evaluate((el) => {
  return [...el.querySelectorAll('.ant-form-item')].map((it) => {
    const lab = (it.querySelector('.ant-form-item-label')?.innerText || '').replace(/\s+/g, ' ').trim();
    const req = !!(it.querySelector('.ant-form-item-required') || /\*/.test(lab));
    const input = it.querySelector('input:not([type=hidden]), textarea');
    const sel = it.querySelector('.ant-select');
    const picker = it.querySelector('.ant-picker');
    const radio = it.querySelector('.ant-radio-group, .ant-radio-wrapper');
    const switchEl = it.querySelector('.ant-switch');
    return {
      lab,
      req,
      id: input?.id || '',
      type: input?.type || '',
      placeholder: input?.placeholder || '',
      readonly: input?.readOnly || false,
      disabled: input?.disabled || false,
      hasSelect: !!sel,
      hasPicker: !!picker,
      hasRadio: !!radio,
      hasSwitch: !!switchEl,
      text: it.innerText.replace(/\s+/g, ' ').trim().slice(0, 140),
    };
  });
});

const selects = [];
const selItems = modal.locator('.ant-form-item').filter({ has: page.locator('.ant-select') });
for (let i = 0; i < await selItems.count(); i++) {
  const lab = (await selItems.nth(i).locator('.ant-form-item-label').innerText().catch(() => '')).trim();
  await selItems.nth(i).locator('.ant-select').click();
  await page.waitForTimeout(350);
  const opts = (await page.locator('.ant-select-dropdown:visible .ant-select-item-option').allTextContents())
    .map((o) => o.replace(/\s+/g, ' ').trim()).slice(0, 15);
  selects.push({ lab, opts });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);
}

await page.screenshot({ path: path.join(OUT, 'form-add.png') });
await page.keyboard.press('Escape');

const out = { pageInfo, form, selects };
fs.writeFileSync(path.join(OUT, 'PROBE.json'), JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
await browser.close();

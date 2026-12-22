import { chromium } from 'playwright';
import path from 'path';
import { fileURLToPath } from 'url';
import { login, searchList, clearSearch, waitTableIdle, BASE } from './sat-lib.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const EVID = path.join(__dirname, '../../results/export-satexp-20261222/evidence');
const KEY = 'QA-AUTOTEST-TRUONG';

const browser = await chromium.launch({ headless: true });
const page = await (await browser.newContext({ viewport: { width: 1600, height: 900 } })).newPage();
page.setDefaultTimeout(25000);
const apiLog = [];
page.on('response', async (r) => {
  if (['DELETE', 'POST', 'PUT'].includes(r.request().method()) && /api/i.test(r.url())) {
    let body = '';
    try { body = (await r.text()).slice(0, 300); } catch {}
    apiLog.push({ m: r.request().method(), url: r.url().replace(/\?.*/, ''), s: r.status(), body });
  }
});
await login(page);
await page.goto(BASE + '/thiet-lap/truong', { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(900);
const scope = page.locator('.ant-select:visible').first();
if (!/Tất cả các trường/.test(await scope.innerText())) {
  await scope.click();
  await page.waitForTimeout(400);
  await page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option').filter({ hasText: /Tất cả/ }).first().click();
  await page.waitForTimeout(900);
}
await waitTableIdle(page);
await searchList(page, KEY);
const row = page.locator('.ant-table-tbody tr').filter({ hasText: KEY }).first();
await row.locator('button').last().click();
await page.waitForTimeout(800);
await page.screenshot({ path: path.join(EVID, 'legacy-truong-delete-confirm.png') });
const ok = page.locator('.ant-modal:visible button, .ant-popover:visible button, .ant-popconfirm:visible button').filter({ hasText: /Xóa|Đồng ý|OK|Xác nhận/ }).last();
await ok.click();
await page.waitForTimeout(2500);
const msgs = await page.locator('.ant-message, .ant-notification').allInnerTexts();
await page.screenshot({ path: path.join(EVID, 'legacy-truong-delete-result.png') });
await waitTableIdle(page);
const v = await searchList(page, KEY);
const left = v.rows.filter((r) => r.join(' ').includes(KEY)).length;
await page.screenshot({ path: path.join(EVID, 'after-cleanup-legacy-truong.png'), fullPage: true });
await clearSearch(page);
await browser.close();
console.log(JSON.stringify({ msgs, apiLog, left }, null, 2));

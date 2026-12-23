// W2 bước 0 (chỉ đọc): đối chiếu máy của trường Trang trên web với danh sách máy giả lập
import fs from 'fs';
import path from 'path';
import { open, login, loadCred, BASE, ROOT } from './checklai-lib.mjs';

const s = await open('cl-w2-may');
const { page, shot, text, browser } = s;
await page.setViewportSize({ width: 1600, height: 1000 });
await login(page, loadCred());
await page.waitForTimeout(4000);
await page.locator('.ant-layout-header .ant-select, header .ant-select').first().click();
await page.keyboard.type('00000000'); await page.waitForTimeout(800); await page.keyboard.press('Enter');
await page.waitForTimeout(3000);
await shot('truoc-menu'); await page.getByRole('button', { name: 'THIẾT BỊ' }).click();
await page.waitForTimeout(1000);
await page.getByText(/Khai báo, cấu hình/).first().click();
await page.waitForTimeout(6000);
console.log('WEB', page.url());
console.log((await text()).split('UTC+07:00')[1]);
await shot('web-thiet-bi');

const key = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8').split(/\r?\n/)
  .find((l) => l.includes('terminal_sim_A') && l.includes('|')).split('|').map((x) => x.trim()).filter(Boolean)[2];
const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1600, height: 1000 } });
const t = await ctx.newPage();
await t.goto('https://qc-gialap.ddns.net/Terminals', { waitUntil: 'domcontentloaded' });
await t.locator('#Key').fill(key);
await t.locator('button[type=submit]').click();
await t.waitForURL(/Terminals/i, { timeout: 30000 });
await t.waitForTimeout(3000);
console.log('SIM', t.url());
console.log(await t.locator('body').innerText());
await t.screenshot({ path: path.join(s.evid, 'sim.png'), fullPage: true });
console.log('OUT', s.out);
await browser.close();

// W2 bước 0b (chỉ đọc): tab Người dùng của máy giả lập serial 123 + form học sinh trên web
import fs from 'fs';
import path from 'path';
import { open, login, loadCred, BASE, ROOT } from './checklai-lib.mjs';

const s = await open('cl-w2-sim');
const { page, shot, text, browser } = s;
const key = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8').split(/\r?\n/)
  .find((l) => l.includes('terminal_sim_A') && l.includes('|')).split('|').map((x) => x.trim()).filter(Boolean)[2];
const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1600, height: 1000 } });
const t = await ctx.newPage();
await t.goto('https://qc-gialap.ddns.net/Terminals', { waitUntil: 'domcontentloaded' });
await t.locator('#Key').fill(key);
await t.locator('button[type=submit]').click();
await t.waitForURL(/Terminals/i);
await t.waitForTimeout(2000);
await t.locator('a').filter({ hasText: /Chấm công 1/ }).first().click();
await t.waitForTimeout(2500);
console.log('SIM URL', t.url());
await t.locator('a, button, .nav-link').filter({ hasText: /^Người dùng$/ }).first().click();
await t.waitForTimeout(2000);
console.log(await t.locator('body').innerText());
console.log(await t.locator('input,select,button,a.btn').evaluateAll((e) => e.filter((x) => x.offsetParent).map((x) => [x.tagName, x.id, x.name, x.type, (x.innerText || x.title || x.placeholder || '').trim().slice(0, 40)].join('|'))));
await t.screenshot({ path: path.join(s.evid, 'sim-123-nguoi-dung.png'), fullPage: true });

await page.setViewportSize({ width: 1600, height: 1000 });
await login(page, loadCred());
await page.waitForTimeout(3000);
await page.goto(`${BASE}/khai-bao/khuon-mat`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(6000);
await shot('web-hoc-sinh');
await page.getByRole('button', { name: /Thêm mới/ }).click();
await page.waitForTimeout(2000);
console.log('FORM\n', await page.locator('.ant-modal-content, .ant-drawer-content').last().innerText());
await shot('web-form-them');
console.log('OUT', s.out);
await browser.close();

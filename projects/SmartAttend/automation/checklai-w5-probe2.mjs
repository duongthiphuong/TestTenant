import { open, login, loadCred, BASE } from './checklai-lib.mjs';
import { pickSchool } from './checklai-w2-lib.mjs';
const s = await open('cl-w5-probe2');
const { page, shot, api } = s;
await page.setViewportSize({width:1900,height:1100});
await login(page, loadCred()); await pickSchool(page);
for (const p of ['ket-noi','bao-cao/theo-buoi','thiet-lap/ca']) {
  await page.goto(`${BASE}/${p}`); await page.waitForTimeout(12000);
  console.log('=== '+p, (await page.locator('body').innerText()).split('@gmail.com')[1]?.replace(/\n+/g,' | ').slice(0,1500)); await shot(p.replace(/\W/g,'-'));
  console.log('BTN', (await page.locator('button:visible').allInnerTexts()).filter(Boolean), await page.locator('button[aria-label]:visible').evaluateAll(e=>[...new Set(e.map(x=>x.getAttribute('aria-label')))]));
}
console.log(s.evid); await s.browser.close();

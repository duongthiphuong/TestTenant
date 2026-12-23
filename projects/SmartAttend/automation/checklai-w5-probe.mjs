import { open, login, loadCred, BASE } from './checklai-lib.mjs';
import { pickSchool } from './checklai-w2-lib.mjs';
const s = await open('cl-w5-probe');
const { page, shot, api } = s;
await page.setViewportSize({width:1900,height:1100});
await login(page, loadCred()); await pickSchool(page);
for (const p of ['ket-noi/nhat-ky','ket-noi/nhat-ky?tab=hoc-sinh']) {
  const f = api.length; await page.goto(`${BASE}/${p}`); await page.waitForTimeout(12000);
  console.log('=== '+p, (await page.locator('body').innerText()).split('@gmail.com')[1]?.replace(/\n+/g,' | ').slice(0,2200)); await shot(p.replace(/\W/g,'-'));
  console.log(await page.locator('.ant-tabs-tab').allInnerTexts());
  console.log(api.slice(f).filter(a=>/sync|log|batch|import/i.test(a.url)).map(a=>`${a.status} ${a.url.split('/api/')[1]} ${a.body.slice(0,400)}`).join('\n'));
}
console.log(s.evid); await s.browser.close();

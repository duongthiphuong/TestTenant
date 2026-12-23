import { open, login, loadCred, BASE } from './checklai-lib.mjs';
import { pickSchool } from './checklai-w2-lib.mjs';
const s = await open('cl-w6-probe');
const { page, shot, api } = s;
await page.setViewportSize({width:1900,height:1100});
await login(page, loadCred()); await pickSchool(page);
for (const p of ['giam-sat','ket-noi','quan-tri/cau-hinh-diem-danh']) {
  await page.goto(`${BASE}/${p}`); await page.waitForTimeout(10000);
  console.log('=== '+p, (await page.locator('body').innerText()).split('@gmail.com')[1]?.replace(/\n+/g,' | ').slice(0,1800)); await shot(p.replace(/\W/g,'-'));
  console.log((await page.locator('button:visible').allInnerTexts()).filter(Boolean).slice(10), await page.locator('a:visible').filter({hasText:/cảnh báo|webhook/i}).evaluateAll(e=>e.map(x=>x.getAttribute('href')+' '+x.innerText)));
}
await page.goto(`${BASE}/giam-sat`); await page.waitForTimeout(8000);
const b = page.getByRole('button',{name:/cảnh báo|webhook|thông báo/i}).filter({hasNotText:/^\d+$/});
console.log('nut', await b.evaluateAll(e=>e.map(x=>(x.getAttribute('aria-label')||'')+'|'+x.innerText)));
console.log(s.evid); await s.browser.close();

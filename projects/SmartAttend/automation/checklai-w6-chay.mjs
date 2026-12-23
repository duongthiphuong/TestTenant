import fs from 'fs';
import { open, login, loadCred, BASE } from './checklai-lib.mjs';
import { pickSchool, openSim, deviceTab } from './checklai-w2-lib.mjs';
import { now } from './checklai-w3-lib.mjs';
const s = await open('cl-w6-chay');
const { page, shot, api } = s;
await page.setViewportSize({width:1900,height:1100});
const tok = (await (await fetch('https://webhook.site/token',{method:'POST',headers:{Accept:'application/json'}})).json()).uuid;
const hook = `https://webhook.site/${tok}`;
const got = []; 
const poll = async () => { const j = await (await fetch(`https://webhook.site/token/${tok}/requests?sorting=oldest`,{headers:{Accept:'application/json'}})).json();
  for (const r of j.data.slice(got.length)) { const h = Object.keys(r.headers??{}).filter(k=>/signature|timestamp|content-type|user-agent/i.test(k));
    got.push({at:r.created_at, method:r.method, headers:h, body:r.content}); console.log(now(),'NHAN',r.created_at,'UTC',r.method,h.join(','),String(r.content).slice(0,500)); } };
const save = async (url) => { await page.goto(`${BASE}/giam-sat/canh-bao-webhook`); const i = page.locator('input[placeholder="https://..."]'); await i.waitFor({timeout:40000}); await page.waitForTimeout(3000);
  await i.fill(url); const f = api.length; await page.getByRole('button',{name:'Lưu'}).click(); await page.waitForTimeout(3000);
  console.log(now(),'LUU', api.slice(f).filter(a=>a.method!=='GET').map(a=>`${a.status} ${a.body.replace(tok,'***').slice(0,200)}`).join(';'), (await page.locator('.ant-message, .ant-notification').allInnerTexts()).join(' '));
  await page.reload(); await i.waitFor({timeout:40000}); await page.waitForTimeout(3000); console.log('doc lai: khop =', (await i.inputValue())===url, 'do dai', (await i.inputValue()).length); };
const monitor = async (tag) => { await page.goto(`${BASE}/giam-sat`); await page.waitForTimeout(7000);
  console.log(now(),'GS',tag,(await page.locator('.ant-table-tbody tr').filter({hasText:'cổng phía Đông'}).innerText()).replace(/\s+/g,' ')); await shot('gs-'+tag); };
await login(page, loadCred()); await pickSchool(page);
const t = await openSim(s.browser); t.on('dialog', d=>d.accept());
let off = false;
try {
  await save(hook); await shot('da-luu');
  await page.waitForTimeout(20000); await poll();
  await monitor('truoc');
  await deviceTab(t,'Chấm công 1','Giả lập');
  await t.getByRole('button',{name:'Tắt máy'}).first().click(); off = true; await t.waitForTimeout(3000);
  const t0 = Date.now(); console.log(now(),'TAT MAY', new Date().toISOString()); await t.screenshot({path:`${s.evid}/sim-tat.png`});
  const marks = [1,3,6,32,35]; let firstAt = null;
  while (Date.now()-t0 < 35*60000) {
    await new Promise(r=>setTimeout(r,20000)); await poll();
    const min = (Date.now()-t0)/60000;
    if (marks.length && min >= marks[0]) { await monitor('phut'+marks.shift()); }
    if (got.length && !firstAt) firstAt = Date.now();
    if (firstAt && Date.now()-firstAt > 3*60000) break;
  }
  console.log(now(),'sau', Math.round((Date.now()-t0)/1000),'s, so lan nhan', got.length);
} finally {
  if (off) { await deviceTab(t,'Chấm công 1','Giả lập'); await t.getByRole('button',{name:'Bật máy'}).first().click(); console.log(now(),'BAT MAY', new Date().toISOString()); }
  for (let i=0;i<9;i++) { await new Promise(r=>setTimeout(r,20000)); await poll(); }
  await monitor('sau-bat');
  await save(''); await shot('tra-lai');
  console.log('API sau tra', (await page.evaluate(()=>1)) && api.filter(a=>/school-alert-channel/.test(a.url)).pop()?.body.slice(0,200));
  fs.writeFileSync(`${s.evid}/webhook-nhan.json`, JSON.stringify(got,null,1));
  console.log('tong nhan', got.length);
  console.log('xoa token', (await fetch(`https://webhook.site/token/${tok}`,{method:'DELETE'})).status);
  console.log(s.evid); await s.browser.close();
}

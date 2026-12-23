import fs from 'fs';
import { open, login, loadCred, BASE } from './checklai-lib.mjs';
import { pickSchool, openSim, deviceTab } from './checklai-w2-lib.mjs';
const now = () => new Date().toLocaleTimeString('vi-VN',{hour12:false});
const s = await open('cl-w6-trongweb');
const { page, shot, api } = s;
await page.setViewportSize({width:1900,height:1100});
const log = []; const say = (...a) => { const l = `${now()} ${a.join(' ')}`; log.push(l); console.log(l); fs.writeFileSync(`${s.evid}/do.txt`, log.join('\n')); };
await login(page, loadCred()); await pickSchool(page);
const t = await openSim(s.browser); t.on('dialog', d=>d.accept());
const read = async (tag, bell) => {
  await page.goto(`${BASE}/giam-sat`); await page.locator('.ant-table-tbody tr').filter({hasText:'cổng phía Đông'}).waitFor({timeout:40000}); await page.waitForTimeout(1500);
  const row = (await page.locator('.ant-table-tbody tr').filter({hasText:'cổng phía Đông'}).innerText()).replace(/\s+/g,' ');
  const badge = (await page.locator('button[aria-label="Thông báo hệ thống"]').innerText().catch(()=>'' )).trim();
  say(tag,'GS:',row,'| chuông:',badge); 
  if (bell) { await shot(`gs-${tag}`); const f = api.length; await page.locator('button[aria-label="Thông báo hệ thống"]').click(); await page.waitForTimeout(3500);
    const d = page.locator('.ant-drawer-content:visible, .ant-popover:visible, .ant-dropdown:visible');
    say(tag,'TB:', (await d.count()) ? (await d.last().innerText()).replace(/\s+/g,' ').slice(0,600) : '(không mở được khung) '+api.slice(f).filter(a=>/notification/.test(a.url)).map(a=>a.body).join(' ').slice(0,600));
    await shot(`tb-${tag}`); await page.keyboard.press('Escape'); }
};
let off = false;
try {
  await read('truoc', true);
  await deviceTab(t,'Chấm công 1','Giả lập');
  await t.getByRole('button',{name:'Tắt máy'}).first().click(); off = true; await t.waitForTimeout(2000); await t.screenshot({path:`${s.evid}/sim-tat.png`});
  const t0 = Date.now(); say('TAT MAY', new Date().toISOString());
  const el = () => (Date.now()-t0)/1000; const tag = () => `+${Math.round(el())}s`;
  while (el() < 180) { await read(tag(), false); await page.waitForTimeout(8000); }
  await read(tag(), true);
  for (const m of [10,20,28]) { await page.waitForTimeout(Math.max(0,m*60000-(Date.now()-t0))); await read(tag(), true); }
  while (el() < 33*60) { await read(tag(), false); await page.waitForTimeout(25000); }
  await read(tag(), true);
} finally {
  if (off) { await deviceTab(t,'Chấm công 1','Giả lập'); await t.getByRole('button',{name:'Bật máy'}).first().click(); say('BAT MAY', new Date().toISOString()); await t.waitForTimeout(2000); await t.screenshot({path:`${s.evid}/sim-bat.png`}); }
  const t1 = Date.now();
  for (let i=0;i<6;i++) { await read(`bat+${Math.round((Date.now()-t1)/1000)}s`, false); await page.waitForTimeout(10000); }
  await read('cuoi', true);
  console.log(s.evid); await s.browser.close();
}

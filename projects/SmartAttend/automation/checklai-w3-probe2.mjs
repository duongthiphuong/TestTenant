import { open, login, loadCred, BASE } from './checklai-lib.mjs';
import { openSim, deviceTab, pickSchool } from './checklai-w2-lib.mjs';
const s = await open('cl-w3-probe2');
const { page, shot } = s;
await page.setViewportSize({width:1600,height:1000});
await login(page, loadCred()); await pickSchool(page);
for (const p of ['thiet-lap/khu-vuc','quan-tri/cau-hinh-diem-danh','bao-cao/diem-danh']) {
  await page.goto(`${BASE}/${p}`); await page.waitForTimeout(12000);
  console.log('=== '+p, (await page.locator('body').innerText()).split('@gmail.com')[1]?.replace(/\n+/g,' | ').slice(0,1500)); await shot(p.replace(/\//g,'-'));
}
const t = await openSim(s.browser);
for (const tab of ['Giả lập','Người dùng','Lượt điểm danh']) {
  await deviceTab(t,'Chấm công 1',tab);
  console.log('=== SIM '+tab, (await t.locator('body').innerText()).replace(/\n+/g,' | ').slice(0,1200));
  console.log(await t.locator('input,select').evaluateAll(e=>e.filter(x=>x.offsetParent).map(x=>[x.id,x.name,x.type,x.type==='checkbox'?x.checked:x.value].join(':'))));
  await t.screenshot({path:`${s.evid}/sim-${tab}.png`,fullPage:true});
}
console.log(s.out); await s.browser.close();

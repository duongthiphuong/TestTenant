import { open } from './checklai-lib.mjs';
import { DEVICES, openSim, deviceTab } from './checklai-w2-lib.mjs';
const s = await open('cl-w2-docmay');
const t = await openSim(s.browser);
console.log(new Date().toISOString());
for (const [sn, name] of DEVICES) {
  await deviceTab(t, name);
  await t.locator('select[name="dt-length-0"], #dt-length-0').first().selectOption('100').catch(()=>{});
  await t.waitForTimeout(1200);
  const body = await t.locator('body').innerText();
  console.log(`== ${sn}`, body.match(/NGƯỜI DÙNG\s+\d+\s+[^\n]+/)?.[0].replace(/\s+/g,' '));
  console.log((await t.locator('table tbody tr').filter({visible:true}).allInnerTexts()).map(r=>r.replace(/\s+/g,' ').trim()).join('\n'));
  await t.screenshot({ path: `${s.evid}/may-${sn}.png`, fullPage: true });
  await deviceTab(t, name, 'Nhật ký ADMS');
  console.log('--- ADMS', (await t.locator('body').innerText()).split('Nhật ký ADMS').slice(-1)[0].slice(0, 1800));
}
console.log(s.out);
await s.browser.close();

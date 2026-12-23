import { open, login, loadCred, BASE } from './checklai-lib.mjs';
import { DEVICES, openSim, deviceTab, pickSchool } from './checklai-w2-lib.mjs';
const s = await open('cl-w2-docmay2');
const t = await openSim(s.browser);
await s.page.waitForTimeout(200000);
console.log(new Date().toISOString());
for (const [sn, name] of DEVICES) {
  await deviceTab(t, name, 'Nhật ký ADMS');
  const rows = (await t.locator('table tbody tr').filter({visible:true}).allInnerTexts()).map(r=>r.replace(/\s+/g,' ').replace(/Content=\S+/,'Content=…').slice(0,200));
  console.log('==', sn, rows.filter(r=>/DATA|BIO|USER|Lỗi/.test(r)).slice(0,8).join('\n'));
  await deviceTab(t, name);
  console.log((await t.locator('body').innerText()).match(/NGƯỜI DÙNG\s+\d+\s+[^\n]+/)?.[0].replace(/\s+/g,' '));
}
await login(s.page, loadCred()); await pickSchool(s.page);
await s.page.goto(`${BASE}/quan-ly/giam-sat-nhap-lieu`); await s.page.waitForTimeout(8000);
console.log([...s.api].reverse().find(a=>/data-entry-monitor/.test(a.url))?.body);
await s.shot('giam-sat');
await s.browser.close();

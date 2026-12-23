import { open } from './checklai-lib.mjs';
import { openSim, deviceTab } from './checklai-w2-lib.mjs';
const s = await open('cl-w2-adms');
const t = await openSim(s.browser);
await deviceTab(t,'Chấm công 2','Nhật ký ADMS');
const rows = t.locator('table tbody tr').filter({visible:true});
console.log((await rows.allInnerTexts()).map(r=>r.replace(/\s+/g,' ').slice(0,200)).slice(0,14).join('\n'));
for (let i=0;i<await rows.count();i++){ const x=rows.nth(i); if(/OPERLOG|cdata(?! options)|operlog/i.test(await x.innerText())){ await x.getByText('chi tiết').click(); await t.waitForTimeout(600); console.log('DETAIL', (await t.locator('table tbody').innerText()).slice(0,1500)); break; } }
await s.browser.close();

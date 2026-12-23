import { open, login, loadCred, BASE } from './checklai-lib.mjs';
import { DEVICES, openSim, deviceTab, deviceUsers, pickSchool } from './checklai-w2-lib.mjs';
const s = await open('cl-w2-cuoi2');
const { page, shot, api } = s;
await page.setViewportSize({width:1600,height:1000});
const t = await openSim(s.browser); t.on('dialog', d=>d.accept());
await deviceTab(t,'Chấm công 2'); await t.locator('#userFilter').fill('9902'); await t.waitForTimeout(1000);
const row = t.locator('table tbody tr').filter({visible:true, hasText:'QA-AUTOTEST-CL1223-TAM'});
console.log('match', await row.count());
await row.locator('button.dropdown-toggle').click(); await t.getByText('Xóa người dùng').filter({visible:true}).click(); await t.waitForTimeout(2000);
const ok = t.locator('.modal:visible button.btn-danger, .swal2-confirm:visible'); if (await ok.count()) await ok.first().click(); await t.waitForTimeout(3000);
for (const [sn,n] of DEVICES) { const a = await deviceUsers(t,n,'CL1223',`${s.evid}/sach-${sn}.png`); console.log('SACH', n, a.total, JSON.stringify(a.rows)); }
await login(page, loadCred()); await pickSchool(page);
const f = api.length;
await page.goto(`${BASE}/quan-ly/giam-sat-nhap-lieu`); await page.waitForTimeout(15000); await shot('giam-sat');
console.log(api.slice(f).filter(a=>/monitor|import|sync/i.test(a.url)).map(a=>a.url.split('/api/')[1]+' '+a.body.slice(0,600)).join('\n'));
console.log(s.out); await s.browser.close();

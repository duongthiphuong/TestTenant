import fs from 'fs';
import { open, login, loadCred, BASE } from './checklai-lib.mjs';
import { DEVICES, openSim, deviceTab, deviceUsers, studentList, pickSchool } from './checklai-w2-lib.mjs';
import { STATE3, now } from './checklai-w3-lib.mjs';
const hs = JSON.parse(fs.readFileSync(STATE3,'utf8'));
const s = await open('cl-w3-don');
const { page, shot, api } = s;
await page.setViewportSize({width:1900,height:1000});
await login(page, loadCred()); await pickSchool(page);
const t = await openSim(s.browser); t.on('dialog', d=>d.accept());
const read = async (tag) => { for (const [sn,n] of DEVICES) { const a = await deviceUsers(t,n,'990',`${s.evid}/${tag}-${sn}.png`); await deviceTab(t,n,'Nhật ký ADMS');
  const l=(await t.locator('table tbody tr').filter({visible:true}).allInnerTexts()).map(x=>x.replace(/\s+/g,' ').replace(/Content=\S+/,'…').slice(0,160)).filter(x=>/^1[5-9]:/.test(x) && /Lệnh /.test(x));
  console.log(now(),tag,n,JSON.stringify(a.rows),JSON.stringify(l)); } };
await read('TRUOCXOA');
await page.goto(`${BASE}/quan-ly/giam-sat-nhap-lieu`); await page.waitForTimeout(15000); console.log('GIAMSAT', (await page.locator('.ant-table-tbody').innerText()).replace(/\s+/g,' ')); await shot('giam-sat');
for (const k of ['D','E']) {
  await studentList(page, hs[k].code);
  await page.locator('.ant-table-tbody tr').filter({hasText:hs[k].code}).locator('button[aria-label="Xóa học sinh"]').click(); await page.waitForTimeout(1500);
  const f = api.length; await page.locator('.ant-popover:visible, .ant-modal-content:visible').last().locator('button').last().click(); await page.waitForTimeout(4000);
  console.log(now(),'XOA',k,api.slice(f).filter(a=>a.method!=='GET').map(a=>`${a.status} ${a.body.slice(0,100)}`).join(';'));
}
console.log('web con', await studentList(page,'CL1223'));
await page.waitForTimeout(150000);
await read('SAUXOA');
for (const [dev,pin] of [['Chấm công 2','9903'],['Chấm công 2','9904'],['Chấm công 1','9903']]) {
  await deviceTab(t,dev); await t.locator('#userFilter').fill(pin); await t.waitForTimeout(1000);
  const row = t.locator('table tbody tr').filter({visible:true, hasText:'QA-AUTOTEST-CL1223'});
  if (await row.count()===1) { await row.locator('button.dropdown-toggle').click(); await t.getByText('Xóa người dùng').filter({visible:true}).click(); await t.waitForTimeout(3000); }
}
for (const [sn,n] of DEVICES) { const a = await deviceUsers(t,n,'CL1223',`${s.evid}/sach-${sn}.png`); console.log('SACH',n,a.total,JSON.stringify(a.rows)); }
console.log(s.out); await s.browser.close();

import fs from 'fs';
import path from 'path';
import { open, login, loadCred, BASE, ROOT } from './checklai-lib.mjs';
import { DEVICES, openSim, deviceTab, deviceUsers, studentList, pickSchool } from './checklai-w2-lib.mjs';
import { now } from './checklai-w3-lib.mjs';
const F = JSON.parse(fs.readFileSync(path.join(ROOT,'results','checklai-20261223','data','w4-state.json'),'utf8'));
const s = await open('cl-w4-don');
const { page, shot, api } = s;
await page.setViewportSize({width:1900,height:1100});
await login(page, loadCred()); await pickSchool(page);
const hist = async (tag) => { await page.goto(`${BASE}/ket-noi/nhat-ky?tab=hoc-sinh`); await page.locator('.ant-table-tbody tr').filter({hasText:'Chuyển dữ liệu'}).first().waitFor({timeout:40000});
  console.log(now(),tag,(await page.locator('.ant-table-tbody tr').allInnerTexts()).slice(0,4).map(x=>x.replace(/\s+/g,' '))); await shot('ls-'+tag); };
await hist('truoc-xoa');
await studentList(page, F.code);
await page.locator('.ant-table-tbody tr').filter({hasText:F.code}).locator('button[aria-label="Xóa học sinh"]').click(); await page.waitForTimeout(1500);
await page.locator('.ant-popover:visible, .ant-modal-content:visible').last().locator('button').last().click(); await page.waitForTimeout(4000);
console.log(now(),'XOA F; web con', await studentList(page,'CL1223'));
await page.waitForTimeout(150000);
const t = await openSim(s.browser); t.on('dialog', d=>d.accept());
for (const [sn,n] of DEVICES) { await deviceTab(t,n); await t.locator('#userFilter').fill('9905'); await t.waitForTimeout(1500);
  const row = t.locator('table tbody tr').filter({visible:true, hasText:'QA-AUTOTEST-CL1223'});
  console.log(now(), n, 'con 9905:', await row.count());
  if (await row.count()===1) { await row.locator('button.dropdown-toggle').click(); await t.getByText('Xóa người dùng').filter({visible:true}).click(); await t.waitForTimeout(2000);
    const ok = t.locator('.modal:visible button.btn-danger, .swal2-confirm:visible'); if (await ok.count()) await ok.first().click(); await t.waitForTimeout(3000); } }
for (const [sn,n] of DEVICES) { const a = await deviceUsers(t,n,'CL1223',`${s.evid}/sach-${sn}.png`); console.log('SACH',n,a.total,a.summary,JSON.stringify(a.rows)); }
await hist('cuoi');
console.log(s.evid); await s.browser.close();

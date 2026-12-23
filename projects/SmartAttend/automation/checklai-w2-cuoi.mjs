import { open, login, loadCred, BASE } from './checklai-lib.mjs';
import { DEVICES, openSim, deviceTab, deviceUsers, studentList, pickSchool } from './checklai-w2-lib.mjs';
const s = await open('cl-w2-cuoi');
const { page, shot } = s;
await page.setViewportSize({width:1600,height:1000});
const t = await openSim(s.browser); t.on('dialog', d=>d.accept());
for (const [sn,n] of DEVICES) { await deviceTab(t,n,'Nhật ký ADMS');
  const l = (await t.locator('table tbody tr').filter({visible:true}).allInnerTexts()).map(x=>x.replace(/\s+/g,' ').replace(/Content=\S+/,'Content=…').slice(0,200)).filter(x=>/Lệnh /.test(x) && /^1[23]:/.test(x));
  console.log(new Date().toLocaleTimeString('vi-VN'), n, l.slice(0,5)); await t.screenshot({path:`${s.evid}/adms-${sn}.png`,fullPage:true}); }
await deviceTab(t,'Chấm công 2'); await t.locator('#userFilter').fill('9902'); await t.waitForTimeout(1000);
const row = t.locator('table tbody tr').filter({visible:true, hasText:'QA-AUTOTEST-CL1223-TAM'});
if (await row.count()===1) { await row.locator('button.dropdown-toggle').click(); await t.getByText('Xóa người dùng').filter({visible:true}).click(); await t.waitForTimeout(3000); }
for (const [sn,n] of DEVICES) { const a = await deviceUsers(t,n,'CL1223',`${s.evid}/sach-${sn}.png`); console.log('SACH', n, a.total, JSON.stringify(a.rows)); }
await login(page, loadCred()); await pickSchool(page);
console.log('web HS', await studentList(page,'CL1223')); await shot('web-hs');
await page.goto(`${BASE}/khai-bao/chua-anh-xa`); await page.waitForTimeout(12000); console.log((await page.locator('.ant-table-tbody').innerText()).trim()); await shot('ax');
console.log(s.out); await s.browser.close();

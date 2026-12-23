import fs from 'fs';
import path from 'path';
import { open, login, loadCred, BASE, ROOT } from './checklai-lib.mjs';
import { DEVICES, openSim, deviceTab, deviceUsers, studentList, pickSchool } from './checklai-w2-lib.mjs';
import { STATE3, now } from './checklai-w3-lib.mjs';
const hs = JSON.parse(fs.readFileSync(STATE3,'utf8'));
const s = await open('cl-w3-mat');
const { page, shot, api } = s;
await page.setViewportSize({width:1900,height:1000});
await login(page, loadCred()); await pickSchool(page);
const t = await openSim(s.browser);
for (const [k,img] of [['D','face-synth-1.jpg'],['E','face-synth-2.jpg']]) {
  await studentList(page, hs[k].code);
  await page.locator('.ant-table-tbody tr').filter({hasText:hs[k].code}).locator('button[aria-label="Khai báo khuôn mặt"]').click();
  const fm = page.locator('.ant-modal:visible').filter({hasText:/Khuôn mặt/}).last();
  await fm.locator('input[type=file]').first().setInputFiles(path.join(ROOT,'results','checklai-20261223','data',img));
  await page.locator('.ant-modal:visible button').filter({hasText:/Dùng ảnh này/}).last().click({timeout:20000}); await page.waitForTimeout(3000);
  const resp = page.waitForResponse(x=>x.url().includes('student-face/enroll'),{timeout:180000});
  const t0 = Date.now(); await fm.getByRole('button',{name:/^Lưu$/}).click(); const x = await resp;
  console.log(now(),'MAT',k,x.status(),(Date.now()-t0)/1000,(await x.text()).slice(0,200)); await page.waitForTimeout(2000);
}
await page.waitForTimeout(300000);
for (const [sn,n] of DEVICES) { const a = await deviceUsers(t,n,'990',`${s.evid}/may-${sn}.png`); await deviceTab(t,n,'Nhật ký ADMS');
  console.log(now(), n, JSON.stringify(a.rows));
  console.log((await t.locator('table tbody tr').filter({visible:true}).allInnerTexts()).map(x=>x.replace(/\s+/g,' ').replace(/Content=\S+/,'…').slice(0,180)).filter(x=>/^15:[2-5]/.test(x) && /Lệnh /.test(x))); }
console.log('WEB', await studentList(page,'CL1223')); await shot('web');
await page.goto(`${BASE}/thiet-lap/thiet-bi`); await page.locator('.ant-table-tbody tr').filter({hasText:'cổng phía'}).first().waitFor({timeout:40000});
console.log('MAY', (await page.locator('.ant-table-tbody tr').allInnerTexts()).map(x=>x.replace(/\s+/g,' '))); await shot('thiet-bi');
console.log((await page.locator('body').innerText()).match(/Phiên bản \S+/)?.[0]);
console.log(s.out); await s.browser.close();

import fs from 'fs';
import { open, login, loadCred, BASE } from './checklai-lib.mjs';
import { openSim, studentList, pickSchool } from './checklai-w2-lib.mjs';
import { STATE3, now, addUser, punch } from './checklai-w3-lib.mjs';
const ts = String(Date.now()).slice(-6);
const hs = { D:{code:`CL1223D${ts}`,name:`QA-AUTOTEST-CL1223-D-${ts}`,pin:'9903'}, E:{code:`CL1223E${ts}`,name:`QA-AUTOTEST-CL1223-E-${ts}`,pin:'9904'} };
fs.writeFileSync(STATE3, JSON.stringify(hs,null,2));
const s = await open('cl-w3-seed');
const { page, shot, api } = s;
await page.setViewportSize({width:1600,height:1000});
await login(page, loadCred()); await pickSchool(page);
for (const k of ['D','E']) {
  await studentList(page, hs[k].code); await pickSchool(page);
  await page.getByRole('button',{name:/Thêm mới/}).click();
  const m = page.locator('.ant-modal:visible').first();
  await m.locator('#code').fill(hs[k].code); await m.locator('#fullName').fill(hs[k].name); await m.locator('#birthYear').fill('2015');
  await page.waitForTimeout(800); await m.locator('#classRoomId').click({force:true}); await page.waitForTimeout(800);
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({hasText:'Lớp học của Trang'}).first().click();
  await m.getByRole('button',{name:'Lưu'}).click(); await page.waitForTimeout(4000);
  console.log(now(),'TAO', hs[k].code, (await studentList(page,hs[k].code)).length);
}
const t = await openSim(s.browser); t.on('dialog', d=>d.accept());
for (const k of ['D','E']) { await addUser(t,'Chấm công 2',hs[k].pin,`QA-AUTOTEST-CL1223-${k}`); await punch(t,'Chấm công 2',hs[k].pin,'2026-12-22T07:00'); }
for (const k of ['D','E']) {
  const r = page.locator('.ant-table-tbody tr').filter({hasText:hs[k].pin});
  const t0 = Date.now(); let ok = false;
  while (!ok && Date.now()-t0 < 600000) { await page.goto(`${BASE}/khai-bao/chua-anh-xa`); await page.waitForTimeout(12000); ok = await r.count() > 0; }
  console.log(now(),'chua-anh-xa', k, ok, 'sau', Math.round((Date.now()-t0)/1000),'s');
  await r.locator('button[aria-label="Gán người"]').click(); await page.waitForTimeout(2000);
  const m = page.locator('.ant-modal-content:visible').last();
  await m.locator('.ant-select').last().click(); await page.keyboard.type(hs[k].code); await page.waitForTimeout(2500);
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({hasText:ts}).filter({hasText:`-${k}-`}).first().click();
  const f = api.length; await m.getByRole('button',{name:/^(Lưu|Gán|Gán người|Xác nhận)$/}).click(); await page.waitForTimeout(4000);
  console.log(now(),'GAN',k, api.slice(f).filter(a=>a.method!=='GET').map(a=>`${a.status} ${a.body.slice(0,120)}`).join(';'));
}
await page.goto(`${BASE}/khai-bao/hoc-sinh-the`);
const row = page.locator('.ant-table-tbody tr').filter({hasText:hs.D.code}); await row.waitFor({timeout:40000});
await row.locator('button').last().click(); await page.waitForTimeout(2000);
const m = page.locator('.ant-modal-content:visible').last();
await m.locator('.ant-select').last().click(); await page.waitForTimeout(800);
await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({hasText:'Cổng phía Đông'}).click();
await m.getByText('Để trống nếu được mọi khu vực').click(); await page.waitForTimeout(500); await shot('khu-vuc-D');
const f = api.length; await m.getByRole('button',{name:'Lưu'}).click(); await page.waitForTimeout(4000);
console.log(now(),'KHUVUC', api.slice(f).filter(a=>a.method!=='GET').map(a=>`${a.method} ${a.status} ${a.url.split('/api/')[1]}`).join(';'));
await page.reload(); await row.waitFor({timeout:40000}); await page.waitForTimeout(2000);
console.log((await page.locator('.ant-table-tbody tr').filter({hasText:'CL1223'}).allInnerTexts())); await shot('the');
console.log(s.out); await s.browser.close();

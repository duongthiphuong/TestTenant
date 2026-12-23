import fs from 'fs';
import path from 'path';
import { open, login, loadCred, BASE, ROOT } from './checklai-lib.mjs';
import { openSim, deviceTab, pickSchool } from './checklai-w2-lib.mjs';
import { now, punch } from './checklai-w3-lib.mjs';
const F = JSON.parse(fs.readFileSync(path.join(ROOT,'results','checklai-20261223','data','w4-state.json'),'utf8'));
const s = await open('cl-w4-chuyen');
const { page, shot, api } = s;
await page.setViewportSize({width:1900,height:1100});
await login(page, loadCred()); await pickSchool(page);
const t = await openSim(s.browser); t.on('dialog', d=>d.accept());
const users = async (dev, tag) => { await deviceTab(t,dev); await t.locator('#dt-length-0').selectOption('100').catch(()=>{}); await t.waitForTimeout(1000);
  const rows=(await t.locator('table tbody tr').filter({visible:true}).allInnerTexts()).map(x=>x.replace(/\s+/g,' ').trim());
  const sum=(await t.locator('body').innerText()).match(/NGƯỜI DÙNG\s+(\d+)\s+([^\n]+)/); await t.screenshot({path:`${s.evid}/${tag}.png`,fullPage:true});
  console.log(now(),tag,dev,sum?.[1],sum?.[2],JSON.stringify(rows)); };
await users('Chấm công 2','nguon'); await users('Chấm công 1','dich-truoc');
await page.goto(`${BASE}/quan-ly/dong-bo-thiet-bi`); await page.waitForTimeout(8000);
await page.locator('.ant-select').filter({hasText:'Chọn thiết bị'}).click(); await page.waitForTimeout(800);
await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({hasText:'cổng phía Bắc'}).click(); await page.waitForTimeout(5000);
await page.waitForTimeout(4000); const lb = page.locator('label').filter({hasText:'cổng phía Đông'}); await lb.click(); await page.waitForTimeout(1500); if (!(await lb.locator('input').isChecked())) { await shot('chua-tick'); console.log(await lb.evaluate(e=>e.outerHTML)); await lb.locator('.ant-checkbox').click(); await page.waitForTimeout(1500); } if (!(await lb.locator('input').isChecked())) { await shot('chua-tick2'); console.log('EVID', s.evid); process.exit(2); } await page.waitForTimeout(1000); await shot('truoc-chuyen');
console.log(await page.locator('input[type=checkbox]').evaluateAll(e=>e.map(x=>x.checked)));
const f = api.length; await page.getByRole('button',{name:'Chuyển dữ liệu'}).click(); await page.waitForTimeout(2000);
const box = page.locator('.ant-popover:visible, .ant-modal-content:visible');
if (await box.count()) { console.log('XACNHAN', await box.last().innerText()); await shot('xac-nhan'); await box.last().locator('button').last().click(); await page.waitForTimeout(3000); }
console.log(now(),'CHUYEN', api.slice(f).filter(a=>a.method!=='GET').map(a=>`${a.status} ${a.url.split('/api/')[1]} ${a.body.slice(0,400)}`).join(';'));
console.log('toast', (await page.locator('.ant-message, .ant-notification').allInnerTexts()).join(' '));
await page.waitForTimeout(200000);
console.log((await page.locator('.ant-layout-content').last().innerText().catch(async()=>await page.locator('body').innerText())).slice(-700)); await shot('sau-chuyen');
await users('Chấm công 1','dich-sau');
await deviceTab(t,'Chấm công 1','Nhật ký ADMS');
console.log((await t.locator('table tbody tr').filter({visible:true}).allInnerTexts()).map(x=>x.replace(/\s+/g,' ').replace(/(Content|TMP|Template)=\S+/i,'…').slice(0,170)).filter(x=>/^1[5-9]:[45]/.test(x) && /Lệnh /.test(x)));
await punch(t,'Chấm công 1',F.pin);
await page.waitForTimeout(100000);
await page.goto(`${BASE}/bao-cao/diem-danh`); await page.waitForTimeout(12000);
console.log(now(),'BC', (await page.locator('.ant-table-tbody tr').filter({hasText:F.code}).allInnerTexts()).map(x=>x.replace(/\s+/g,' '))); await shot('bc');
console.log(s.evid); await s.browser.close();



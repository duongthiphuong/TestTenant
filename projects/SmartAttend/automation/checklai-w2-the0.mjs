import fs from 'fs';
import { open, login, loadCred, BASE } from './checklai-lib.mjs';
import { STATE, pickSchool } from './checklai-w2-lib.mjs';
const hs = JSON.parse(fs.readFileSync(STATE,'utf8'));
const s = await open('cl-w2-the0');
const { page, api, shot, text } = s;
await page.setViewportSize({width:1600,height:1000});
await login(page, loadCred()); await pickSchool(page);
await page.getByRole('button',{name:'HỌC SINH'}).click(); await page.getByText('Thẻ RFID',{exact:true}).click();
await page.waitForTimeout(6000);
console.log(page.url(), (await text()).split('UTC+07:00')[1].slice(0,1500));
const row = page.locator('.ant-table-tbody tr').filter({ hasText: hs.A.code });
console.log('ROW', await row.allInnerTexts(), await row.locator('button').evaluateAll(b=>b.map(x=>x.getAttribute('aria-label')||x.title||x.innerText)));
if (await row.count()) { await row.locator('button').first().click(); await page.waitForTimeout(2500); console.log('FORM', await page.locator('.ant-modal-content:visible, .ant-drawer-content:visible').last().innerText()); await shot('form-the'); }
const a = api.filter(a=>/area|device\?/.test(a.url)).map(a=>a.url.split('/api/')[1]+' '+a.body); console.log([...new Set(a)].join('\n').slice(0,1500));
console.log(s.out); await s.browser.close();

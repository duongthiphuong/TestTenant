import { open, login, loadCred, BASE } from './checklai-lib.mjs';
import { pickSchool } from './checklai-w2-lib.mjs';
const s = await open('cl-w2-giamsat');
const { page, shot, text, api } = s;
await page.setViewportSize({width:1600,height:1000});
await login(page, loadCred()); await pickSchool(page);
await page.goto(`${BASE}/quan-ly/giam-sat-nhap-lieu`); await page.waitForTimeout(7000); await pickSchool(page); await page.waitForTimeout(3000);
console.log('GIAMSAT', (await text()).split('UTC+07:00')[1]); await shot('giam-sat');
await page.goto(`${BASE}/thiet-lap/thiet-bi`); await page.waitForTimeout(7000);
const row = page.locator('.ant-table-tbody tr').filter({ hasText: '123' }).first();
console.log('ICONS', await row.locator('button').evaluateAll(b=>b.map(x=>x.getAttribute('aria-label')||x.title||x.innerText)));
const ctl = row.locator('button[aria-label="Điều khiển"]');
if (await ctl.count()) { await ctl.click(); await page.waitForTimeout(3000); console.log('DIEUKHIEN\n', await page.locator('.ant-modal-content:visible, .ant-drawer-content:visible, .ant-dropdown:visible').last().innerText()); await shot('dieu-khien'); }
console.log([...new Set(api.filter(a=>/sync|monitor|device|enroll|push/i.test(a.url)).map(a=>a.url.split('/api/')[1]+' '+a.body.slice(0,300)))].join('\n'));
console.log(s.out); await s.browser.close();

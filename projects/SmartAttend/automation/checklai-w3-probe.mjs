import { open, login, loadCred, BASE } from './checklai-lib.mjs';
import { pickSchool } from './checklai-w2-lib.mjs';
const s = await open('cl-w3-probe');
const { page, shot } = s;
await page.setViewportSize({width:1600,height:1000});
await login(page, loadCred()); await pickSchool(page);
const dlg = () => page.locator('.ant-drawer-content:visible, .ant-modal-content:visible').last();
await page.goto(`${BASE}/thiet-lap/thiet-bi`); await page.locator('.ant-table-tbody tr').filter({hasText:'cổng phía'}).first().waitFor({timeout:40000});
console.log((await page.locator('.ant-table').innerText()).replace(/\n+/g,' ').slice(0,900));
await page.locator('.ant-table-tbody tr').filter({hasText:'cổng phía Bắc'}).locator('button[aria-label="Sửa"]').click(); await page.waitForTimeout(2500);
console.log('FORM MAY', (await dlg().innerText())); await shot('form-may');
await page.goto(`${BASE}/khai-bao/hoc-sinh-the`); await page.locator('.ant-table-tbody tr').filter({hasText:'HS'}).first().waitFor({timeout:40000});
await page.locator('.ant-table-tbody tr').first().locator('button').last().click(); await page.waitForTimeout(2500);
console.log('FORM THE', await dlg().innerText()); await shot('form-the');
console.log('MENU', await page.locator('.ant-layout-sider a').evaluateAll(e=>e.map(x=>x.getAttribute('href'))));
for (const g of ['THIẾT BỊ','DANH MỤC NHÀ TRƯỜNG','QUẢN TRỊ','KẾT NỐI VÀ ĐỒNG BỘ']) { await page.keyboard.press('Escape'); await page.goto(`${BASE}/thiet-lap/thiet-bi`); await page.waitForTimeout(3000); await page.getByRole('button',{name:g}).click().catch(()=>{}); await page.waitForTimeout(800); console.log(g, await page.locator('a[href]').evaluateAll(e=>e.map(x=>x.getAttribute('href')+' '+x.innerText.trim()).filter(x=>x.length>3))); }
console.log(s.out); await s.browser.close();

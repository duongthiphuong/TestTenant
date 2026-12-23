import { open, login, loadCred, BASE } from './checklai-lib.mjs';
import { pickSchool } from './checklai-w2-lib.mjs';
const s = await open('cl-w4-ls');
const { page, shot } = s;
await page.setViewportSize({width:1900,height:1100});
await login(page, loadCred()); await pickSchool(page);
await page.goto(`${BASE}/thiet-lap/thiet-bi`); const r = page.locator('.ant-table-tbody tr').filter({hasText:'cổng phía Đông'}).first(); await r.waitFor({timeout:40000});
await r.locator('button[aria-label="Chi tiết"]').click(); await page.waitForTimeout(6000);
console.log((await page.locator('.ant-drawer-content:visible, .ant-modal-content:visible').last().innerText()).split('LỆNH')[1]?.slice(0,900)); await shot('lenh-dong');
await page.goto(`${BASE}/bao-cao/diem-danh`); await page.waitForTimeout(5000);
await page.getByRole('button',{name:'BÁO CÁO'}).click().catch(()=>{}); await page.waitForTimeout(800);
const links = await page.locator('a[href]').evaluateAll(e=>e.map(x=>x.getAttribute('href')+' '+x.innerText.trim()).filter(x=>/đồng bộ|bao-cao/i.test(x)));
console.log(links);
for (const l of links.filter(x=>/Lịch sử đồng bộ/.test(x))) { await page.goto(`https://i-attendance.ddns.net${l.split(' ')[0]}`); await page.waitForTimeout(12000);
  console.log(l, (await page.locator('body').innerText()).split('@gmail.com')[1]?.replace(/\n+/g,' | ').slice(0,1500)); await shot('ls-'+l.split(' ')[0].split('/').pop()); }
console.log(s.evid); await s.browser.close();

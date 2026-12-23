import fs from 'fs';
import { open, login, loadCred, BASE } from './checklai-lib.mjs';
import { pickSchool } from './checklai-w2-lib.mjs';
const s = await open('cl-w5-hd');
const { page, shot } = s;
await page.setViewportSize({width:1900,height:1100});
await login(page, loadCred()); await pickSchool(page);
await page.goto(`${BASE}/ket-noi`); await page.getByRole('button',{name:'Hướng dẫn cho bên kết nối'}).click({timeout:40000});
await page.waitForTimeout(5000);
const d = page.locator('.ant-drawer-content:visible, .ant-modal-content:visible');
const txt = (await d.count()) ? await d.last().innerText() : await page.locator('body').innerText();
fs.writeFileSync(`${s.evid}/huong-dan.txt`, txt); console.log(page.url()); console.log(txt); await shot('hd');
await page.getByText('Xem hướng dẫn cũ').click(); await page.waitForTimeout(5000);
console.log('=== CU', page.url(), (await ((await d.count()) ? d.last() : page.locator('body')).innerText()));
console.log(s.evid); await s.browser.close();


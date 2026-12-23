import { open, login, loadCred, BASE } from './checklai-lib.mjs';
import { pickSchool } from './checklai-w2-lib.mjs';
const s = await open('cl-w5-khoa0');
const { page, shot } = s;
await page.setViewportSize({width:1900,height:1100});
await login(page, loadCred()); await pickSchool(page);
await page.goto(`${BASE}/ket-noi/phan-mem-truong`); await page.getByRole('button',{name:'Tạo khóa'}).click({timeout:40000}); await page.waitForTimeout(2500);
await shot('form-khoa'); console.log((await page.locator('.ant-layout-content').first().innerText().catch(async()=>page.locator('body').innerText())).slice(-600)); console.log(await page.locator('input:visible,textarea:visible').evaluateAll(e=>e.map(x=>x.id+'|'+x.type+'|'+x.placeholder)));
await page.goto(`${BASE}/ket-noi/nhat-ky`); await page.waitForTimeout(10000);
console.log('FILTER', await page.locator('.ant-picker input, .ant-select-selection-item').evaluateAll(e=>e.map(x=>(x.value??x.innerText)+'|'+(x.placeholder||''))));
console.log(s.evid); await s.browser.close();


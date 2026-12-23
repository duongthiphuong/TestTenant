import { open, login, loadCred, BASE } from './checklai-lib.mjs';
import { pickSchool } from './checklai-w2-lib.mjs';
const s = await open('cl-w4-lai');
const { page, shot } = s;
await page.setViewportSize({width:1600,height:1000});
await login(page, loadCred()); await pickSchool(page);
await page.goto(`${BASE}/ket-noi/nhat-ky?tab=hoc-sinh`); const r = page.locator('.ant-table-tbody tr').filter({hasText:'Chuyển dữ liệu'}); await r.first().waitFor({timeout:40000});
console.log(new Date().toLocaleTimeString('vi-VN'), (await r.allInnerTexts()).slice(0,2).map(x=>x.replace(/\s+/g,' '))); await shot('lich-su-chuyen');
console.log(s.evid); await s.browser.close();

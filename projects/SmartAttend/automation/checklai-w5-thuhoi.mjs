import { open, login, loadCred, BASE } from './checklai-lib.mjs';
import { pickSchool } from './checklai-w2-lib.mjs';
const s = await open('cl-w5-thuhoi');
const { page, shot } = s;
await page.setViewportSize({width:1900,height:1100});
await login(page, loadCred()); await pickSchool(page);
await page.goto(`${BASE}/ket-noi/phan-mem-truong`);
const rows = page.locator('.ant-table-tbody tr').filter({hasText:'QA-AUTOTEST-CL1223-KEY'}); await rows.first().waitFor({timeout:40000});
for (let n=0;n<5;n++) { const a = rows.filter({hasText:'Đang dùng'}); if (!(await a.count())) break;
  await a.first().getByRole('button').last().click(); await page.waitForTimeout(1500);
  await page.locator('.ant-popover:visible, .ant-modal-content:visible').last().locator('button').last().click(); await page.waitForTimeout(4000); await page.reload(); await rows.first().waitFor({timeout:40000}); }
console.log((await rows.allInnerTexts()).map(x=>x.replace(/\s+/g,' '))); await shot('khoa');
await s.browser.close();

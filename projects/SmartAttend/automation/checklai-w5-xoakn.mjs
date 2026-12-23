import { open, login, loadCred, BASE } from './checklai-lib.mjs';
import { pickSchool } from './checklai-w2-lib.mjs';
const s = await open('cl-w5-xoakn');
const { page, shot, api } = s;
await page.setViewportSize({width:1900,height:1100});
await login(page, loadCred()); await pickSchool(page);
const rows = page.locator('.ant-table-tbody tr').filter({hasText:'QA-AUTOTEST-CL1223-KEY'});
const load = async () => { await page.goto(`${BASE}/ket-noi`); await page.locator('.ant-table-tbody tr').filter({hasText:'SMAS'}).waitFor({timeout:40000}); await page.waitForTimeout(2000); };
await load(); console.log('truoc', await rows.count(), await rows.first().locator('button').evaluateAll(e=>e.map(x=>x.getAttribute('aria-label')||x.innerText)));
for (let n=0;n<10 && await rows.count();n++) {
  const del = rows.first().locator('button[aria-label*="Xóa"]'); if (!(await del.count())) break;
  await del.click(); await page.waitForTimeout(1200);
  const box = page.locator('.ant-popover:visible, .ant-modal-content:visible').last(); if (!n) console.log('XACNHAN', await box.innerText());
  await box.locator('button').last().click(); await page.waitForTimeout(3000); await load(); }
console.log('sau', await rows.count(), (await page.locator('.ant-table-tbody').first().innerText()).replace(/\s+/g,' ')); await shot('ket-noi');
await s.browser.close();

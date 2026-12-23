import { open, login, loadCred, BASE } from './checklai-lib.mjs';
import { DEVICES, openSim, deviceTab, deviceUsers, pickSchool } from './checklai-w2-lib.mjs';
const s = await open('cl-w2-don2');
const { page, shot } = s;
await page.setViewportSize({width:1600,height:1000});
await login(page, loadCred()); await pickSchool(page);
await page.goto(`${BASE}/thiet-lap/thiet-bi`); const r = page.locator('.ant-table-tbody tr').filter({hasText:'cổng phía Bắc'}).first(); await r.waitFor({timeout:40000});
await r.locator('button[aria-label="Chi tiết"]').click(); await page.waitForTimeout(5000);
console.log((await page.locator('.ant-drawer-content:visible, .ant-modal-content:visible').last().innerText()).split('LỆNH')[1]?.slice(0,800)); await shot('lenh-sau-xoa');
const t = await openSim(s.browser); t.on('dialog', d => d.accept());
await deviceTab(t,'Chấm công 2');
await t.locator('#userFilter').fill('9901'); await t.waitForTimeout(1500);
const row = t.locator('table tbody tr').filter({visible:true, hasText:'QA-AUTOTEST-CL1223-FP'});
console.log('match', await row.count());
if (await row.count() === 1) {
  await row.locator('button.dropdown-toggle').click(); await t.getByText('Xóa người dùng').filter({visible:true}).click(); await t.waitForTimeout(2000);
  const ok = t.locator('.modal:visible button.btn-danger, .swal2-confirm:visible'); if (await ok.count()) await ok.first().click();
  await t.waitForTimeout(3000);
}
for (const [sn,n] of DEVICES) { const a = await deviceUsers(t,n,'CL1223',`${s.evid}/sach-${sn}.png`); console.log('SACH', n, a.total, JSON.stringify(a.rows)); }
await page.waitForTimeout(70000);
for (const path of ['chua-anh-xa']) { await page.goto(`${BASE}/khai-bao/${path}`); await page.waitForTimeout(7000); console.log(path, (await page.locator('.ant-table-tbody').innerText()).slice(0,300)); }
await page.goto(`${BASE}/khai-bao/hoc-sinh-the`); await page.waitForTimeout(8000); console.log('the', (await page.locator('.ant-table-tbody').innerText()).includes('CL1223'));
await page.goto(`${BASE}/quan-ly/giam-sat-nhap-lieu`); await page.waitForTimeout(8000); console.log((await page.locator('.ant-layout-content').last().innerText()).slice(0,700)); await shot('giam-sat');
console.log(s.out); await s.browser.close();

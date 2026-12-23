import { open } from './checklai-lib.mjs';
import { DEVICES, openSim, deviceTab, deviceUsers } from './checklai-w2-lib.mjs';
const s = await open('cl-w3-don2');
const t = await openSim(s.browser); t.on('dialog', d=>d.accept());
for (const [dev,pin] of [['Chấm công 2','9904'],['Chấm công 1','9903']]) {
  await deviceTab(t,dev); await t.locator('#userFilter').fill(pin); await t.waitForTimeout(1000);
  const row = t.locator('table tbody tr').filter({visible:true, hasText:'QA-AUTOTEST-CL1223'});
  console.log(dev,pin,await row.count());
  if (await row.count()===1) { await row.locator('button.dropdown-toggle').click(); await t.getByText('Xóa người dùng').filter({visible:true}).click(); await t.waitForTimeout(2000);
    const ok = t.locator('.modal:visible button.btn-danger, .swal2-confirm:visible'); if (await ok.count()) await ok.first().click(); await t.waitForTimeout(3000); }
}
for (const [sn,n] of DEVICES) { const a = await deviceUsers(t,n,'CL1223',`${s.evid}/sach-${sn}.png`); console.log('SACH',n,a.total,JSON.stringify(a.rows)); }
console.log(s.out); await s.browser.close();

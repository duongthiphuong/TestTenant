import path from 'path';
import { ROOT } from './checklai-lib.mjs';
import { deviceTab } from './checklai-w2-lib.mjs';
export const STATE3 = path.join(ROOT,'results','checklai-20261223','data','w3-state.json');
export const now = () => new Date().toLocaleTimeString('vi-VN');
export async function addUser(t, dev, pin, name) {
  await deviceTab(t,dev);
  await t.locator('#btnAddUser').click(); await t.waitForTimeout(1000);
  await t.locator('#Input_Pin').fill(pin); await t.locator('#Input_Name').fill(name);
  await t.locator('.modal.show button[type=submit]').click(); await t.waitForTimeout(2500);
  await t.locator('#userFilter').fill(pin); await t.waitForTimeout(1000);
  const u = t.locator('table tbody tr').filter({visible:true, hasText:pin});
  await u.locator('button.dropdown-toggle').click(); await t.getByText('Đăng ký ngón 1',{exact:true}).filter({visible:true}).click(); await t.waitForTimeout(3000);
  console.log(now(), dev, 'user', (await u.innerText()).replace(/\s+/g,' '));
}
export async function punch(t, dev, pin, at) {
  await deviceTab(t,dev,'Giả lập');
  await t.locator('input[name=pin]:visible').fill(pin);
  await t.locator('select[name=verifyMode]:visible').selectOption({label:'Vân tay'});
  if (at) await t.locator('input[name=at]:visible').fill(at);
  await t.getByRole('button',{name:'Điểm danh',exact:true}).click(); await t.waitForTimeout(2000);
  const msg = (await t.locator('.alert:visible, .toast:visible').allInnerTexts()).join(' ').replace(/\s+/g,' ');
  console.log(now(), 'CHAM', dev, pin, at||'(giờ máy)', msg);
  await t.locator('#btnFlush').click(); await t.waitForTimeout(2000);
}

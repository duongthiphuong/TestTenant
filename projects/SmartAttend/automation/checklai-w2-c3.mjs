// W2 bước bổ sung: HS C có PIN (ánh xạ từ máy) -> khai mặt -> đo đẩy xuống 3 máy -> xóa -> đo lại
import fs from 'fs';
import path from 'path';
import { open, login, loadCred, BASE, ROOT } from './checklai-lib.mjs';
import { DEVICES, openSim, deviceTab, deviceUsers, studentList, pickSchool } from './checklai-w2-lib.mjs';
const C = { code: 'CL1223C594759' }, ts = '594759', PIN = '9902';
const s = await open('cl-w2-c');
const { page, shot, api } = s;
await page.setViewportSize({width:1600,height:1000});
const now = () => new Date().toLocaleTimeString('vi-VN');
const writes = (f) => api.slice(f).filter(a=>a.method!=='GET').map(a=>`${a.status} ${a.url.split('/api/')[1]} ${a.body.slice(0,150)}`).join(' ; ');
await login(page, loadCred()); await pickSchool(page);
const t = await openSim(s.browser); t.on('dialog', d=>d.accept());
const read = async (tag) => {
  for (const [sn,n] of DEVICES) { const a = await deviceUsers(t,n,PIN,`${s.evid}/${tag}-${sn}.png`);
    await deviceTab(t,n,'Nhật ký ADMS');
    const l = (await t.locator('table tbody tr').filter({visible:true}).allInnerTexts()).map(x=>x.replace(/\s+/g,' ').replace(/Content=\S+/,'Content=…').slice(0,220)).filter(x=>x.includes(`PIN=${PIN}`));
    console.log(now(), tag, n, JSON.stringify(a.rows), JSON.stringify(l.slice(0,8))); }
};
await deviceTab(t,'Chấm công 2'); await t.locator('#userFilter').fill(PIN); await t.waitForTimeout(1000);
const u = t.locator('table tbody tr').filter({visible:true, hasText:PIN});
await u.locator('button.dropdown-toggle').click(); await t.getByText('Đăng ký ngón 1',{exact:true}).filter({visible:true}).click(); await t.waitForTimeout(3000);
console.log(now(),'dang ky ngon', await u.innerText());
const r = page.locator('.ant-table-tbody tr').filter({hasText:PIN});
for (let i=0;i<20;i++) { await page.goto(`${BASE}/khai-bao/chua-anh-xa`); await page.waitForTimeout(8000); if (await r.count()) break; }
await r.locator('button[aria-label="Gán người"]').click(); await page.waitForTimeout(2000);
m = page.locator('.ant-modal-content:visible').last();
await m.locator('.ant-select').last().click(); await page.keyboard.type(C.code); await page.waitForTimeout(2500);
await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({hasText:ts}).first().click();
f = api.length; await m.getByRole('button',{name:/^(Lưu|Gán|Gán người|Xác nhận)$/}).click(); await page.waitForTimeout(4000); console.log(now(),'GAN', writes(f));
await page.waitForTimeout(90000);
console.log('WEB sau gan', await studentList(page, C.code));
await read('SAUGAN');
await studentList(page, C.code);
await page.locator('.ant-table-tbody tr').filter({hasText:C.code}).locator('button[aria-label="Khai báo khuôn mặt"]').click();
const fm = page.locator('.ant-modal:visible').filter({hasText:/Khuôn mặt/}).last();
await fm.locator('input[type=file]').first().setInputFiles(path.join(ROOT,'results','checklai-20261223','data','face-synth-1.jpg'));
await page.locator('.ant-modal:visible button').filter({hasText:/Dùng ảnh này/}).last().click({timeout:20000}); await page.waitForTimeout(3000);
const resp = page.waitForResponse(x=>x.url().includes('student-face/enroll'),{timeout:120000});
f = api.length; const t0 = Date.now(); await fm.getByRole('button',{name:/^Lưu$/}).click(); const x = await resp; await page.waitForTimeout(1500);
console.log(now(),'MAT', x.status(), (Date.now()-t0)/1000, (await page.locator('.ant-message, .ant-notification').allInnerTexts()).join(' '), writes(f));
await shot('mat');
await page.waitForTimeout(150000);
console.log('WEB sau mat', await studentList(page, C.code)); await shot('web-C');
await read('SAUMAT');
await studentList(page, C.code);
await page.locator('.ant-table-tbody tr').filter({hasText:C.code}).locator('button[aria-label="Xóa học sinh"]').click(); await page.waitForTimeout(1500);
f = api.length; await page.locator('.ant-popover:visible, .ant-modal-content:visible').last().locator('button').last().click(); await page.waitForTimeout(4000); console.log(now(),'XOA', writes(f));
console.log('WEB sau xoa', await studentList(page, C.code));
await page.waitForTimeout(150000);
await read('SAUXOA');
console.log('C', C.code, s.out); await s.browser.close();


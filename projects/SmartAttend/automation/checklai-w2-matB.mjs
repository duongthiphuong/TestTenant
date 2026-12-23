// W2 bước 2: đối chứng cảnh báo trùng: khai ảnh tổng hợp thứ 2 cho HS B, rồi đọc 3 máy, chờ tối đa 60s, bắt request + console
import fs from 'fs';
import path from 'path';
import { open, login, loadCred, dauVanTay, BASE, ROOT } from './checklai-lib.mjs';
import { STATE, DEVICES, openSim, deviceUsers, studentList, pickSchool } from './checklai-w2-lib.mjs';

const hs = JSON.parse(fs.readFileSync(STATE, 'utf8'));
const s = await open('cl-w2-matB');
const { page, shot, browser, api } = s;
const R = { vt: dauVanTay({ baseUrl: BASE, taiKhoan: 'admin_A', runId: s.runId, ghiChu: 'W2 khai mặt' }), lan: [] };
await page.setViewportSize({ width: 1600, height: 1000 });
const log = [];
page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) log.push(`console ${m.type()}: ${m.text().slice(0, 250)}`); });
page.on('pageerror', (e) => log.push(`pageerror: ${e.message.slice(0, 250)}`));
page.on('requestfailed', (r) => log.push(`requestfailed: ${r.url().slice(0, 200)} ${r.failure()?.errorText}`));
page.on('response', (r) => { if (r.status() >= 400) log.push(`HTTP ${r.status()} ${r.url().slice(0, 200)}`); });
page.on('request', (r) => { if (r.method() !== 'GET') log.push(`REQ ${r.method()} ${r.url().slice(0, 200)}`); });

try {
  await login(page, loadCred());
  await pickSchool(page);
  for (const img of ['face-synth-2.jpg']) {
    await studentList(page, hs.B.code);
    await page.locator('.ant-table-tbody tr').filter({ hasText: hs.B.code }).locator('button[aria-label="Khai báo khuôn mặt"]').click();
    const fm = page.locator('.ant-modal:visible').filter({ hasText: /Khuôn mặt/ }).last();
    await fm.locator('input[type=file]').first().setInputFiles(path.join(ROOT, 'results', 'checklai-20261223', 'data', img));
    await page.locator('.ant-modal:visible button').filter({ hasText: /Dùng ảnh này/ }).last().click({ timeout: 20000 });
    await page.waitForTimeout(3000);
    const from = log.length, a0 = api.length, t0 = Date.now();
    await fm.getByRole('button', { name: /^Lưu$/ }).click();
    let msg = '';
    while (Date.now() - t0 < 60000) {
      msg ||= (await page.locator('.ant-message, .ant-notification, .ant-form-item-explain, .ant-alert').allInnerTexts()).join(' ').trim();
      if (!(await fm.isVisible())) break;
      await page.waitForTimeout(500);
    }
    await page.waitForTimeout(1500);
    const open_ = await fm.isVisible();
    await shot(`mat-${img.slice(0, -4)}`);
    const r = { img, giay: (Date.now() - t0) / 1000, modalOpen: open_, msg, modalText: open_ ? await fm.innerText() : '', log: log.slice(from),
      enroll: api.slice(a0).filter((a) => a.method !== 'GET').map((a) => `${a.status} ${a.url.split('/api/')[1]} ${a.body.slice(0, 200)}`) };
    R.lan.push(r);
    r.row = await studentList(page, hs.B.code);
    if (/ Có /.test(r.row.join(' ').replace(/\|/g, ' ').replace(/\s+/g, ' '))) break;
  }
  await page.waitForTimeout(150000);
  const t = await openSim(browser);
  R.may = {};
  for (const [sn, name] of DEVICES) R.may[sn] = await deviceUsers(t, name, 'QA-AUTOTEST-CL1223', path.join(s.evid, `may-${sn}.png`));
  R.web = { A: await studentList(page, hs.A.code) };
  await shot('web-A');
  R.web.B = await studentList(page, hs.B.code);
  await shot('web-B');
} catch (e) {
  R.error = e.message;
  await shot('loi');
}
fs.writeFileSync(path.join(s.out, 'RESULT.json'), JSON.stringify(R, null, 2));
console.log(JSON.stringify(R, null, 1));
console.log('OUT', s.out);
await browser.close();

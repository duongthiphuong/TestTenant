// W2 bước 1: tạo HS A (khai mặt) + HS B trên web, đọc lại web và 3 máy giả lập
import fs from 'fs';
import path from 'path';
import { open, login, loadCred, dauVanTay, BASE, ROOT } from './checklai-lib.mjs';
import { STATE, DEVICES, openSim, deviceUsers, studentList, pickSchool } from './checklai-w2-lib.mjs';

const ts = String(Date.now()).slice(-6);
const hs = {
  A: { code: `CL1223A${ts}`, name: `QA-AUTOTEST-CL1223-A-${ts}` },
  B: { code: `CL1223B${ts}`, name: `QA-AUTOTEST-CL1223-B-${ts}` },
};
fs.writeFileSync(STATE, JSON.stringify(hs, null, 2));

const s = await open('cl-w2-seed');
const { page, shot, browser, api } = s;
const R = { vt: dauVanTay({ baseUrl: BASE, taiKhoan: 'admin_A', runId: s.runId, ghiChu: 'W2 a.8 seed + khai mặt' }), hs, steps: {} };
await page.setViewportSize({ width: 1600, height: 1000 });
const writes = (from) => api.slice(from).filter((a) => a.method !== 'GET').map((a) => ({ m: a.method, s: a.status, u: a.url.split('/api/')[1], b: a.body.slice(0, 200) }));
const toast = async () => (await page.locator('.ant-message, .ant-notification').allInnerTexts()).join(' ').trim();

try {
  await login(page, loadCred());
  await pickSchool(page);
  const t = await openSim(browser);
  R.steps.may_truoc = {};
  for (const [sn, name] of DEVICES) R.steps.may_truoc[sn] = (await deviceUsers(t, name, 'QA-AUTOTEST', path.join(s.evid, `may-${sn}-truoc.png`)));

  for (const k of ['A', 'B']) {
    await studentList(page, hs[k].code);
    await pickSchool(page);
    await page.getByRole('button', { name: /Thêm mới/ }).click();
    const m = page.locator('.ant-modal:visible').first();
    await m.locator('#code').fill(hs[k].code);
    await m.locator('#fullName').fill(hs[k].name);
    await m.locator('#birthYear').fill('2015');
    await page.waitForTimeout(800);
    await m.locator('#classRoomId').click({ force: true });
    await page.waitForTimeout(800);
    await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: 'Lớp học của Trang' }).first().click();
    await shot(`${k}-form`);
    const from = api.length;
    await m.getByRole('button', { name: 'Lưu' }).click();
    await page.waitForTimeout(1500);
    const msg = await toast();
    await page.waitForTimeout(2000);
    R.steps[`${k}_tao`] = { toast: msg, calls: writes(from), row: await studentList(page, hs[k].code) };
    await shot(`${k}-danh-sach`);
  }

  await page.locator('.ant-table-tbody tr').filter({ hasText: hs.B.code }).count();
  await studentList(page, hs.A.code);
  await page.locator('.ant-table-tbody tr').filter({ hasText: hs.A.code }).locator('button[aria-label="Khai báo khuôn mặt"]').click();
  const fm = page.locator('.ant-modal:visible').filter({ hasText: /Khuôn mặt/ }).last();
  await fm.locator('input[type=file]').first().setInputFiles(path.join(ROOT, 'results', 'checklai-20261223', 'data', 'face-synth-1.jpg'));
  await page.waitForTimeout(2000);
  await page.locator('.ant-modal:visible button').filter({ hasText: /Dùng ảnh này/ }).last().click();
  await page.waitForTimeout(1500);
  await shot('A-mat-truoc-luu');
  const from = api.length;
  await fm.getByRole('button', { name: /^Lưu$/ }).click();
  await page.waitForTimeout(2500);
  const msg = await toast();
  await shot('A-mat-sau-luu');
  await page.waitForTimeout(4000);
  R.steps.A_mat = { toast: msg, calls: writes(from), row: await studentList(page, hs.A.code) };

  await page.waitForTimeout(100000); // máy gom lệnh mỗi 1 phút
  R.steps.may_sau = {};
  for (const [sn, name] of DEVICES) R.steps.may_sau[sn] = (await deviceUsers(t, name, 'QA-AUTOTEST', path.join(s.evid, `may-${sn}-sau.png`)));
  R.steps.web_sau = { A: await studentList(page, hs.A.code) };
  await shot('A-web-sau');
  R.steps.web_sau.B = await studentList(page, hs.B.code);
  await shot('B-web-sau');
} catch (e) {
  R.error = e.message;
  await shot('loi');
}
fs.writeFileSync(path.join(s.out, 'RESULT.json'), JSON.stringify(R, null, 2));
console.log(JSON.stringify(R, null, 1));
console.log('OUT', s.out);
await browser.close();

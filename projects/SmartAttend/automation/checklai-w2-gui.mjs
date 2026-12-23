// W2 bước 3: «Gửi xuống máy» cho máy 123 rồi đọc lại máy + web
import fs from 'fs';
import path from 'path';
import { open, login, loadCred, dauVanTay, BASE } from './checklai-lib.mjs';
import { STATE, openSim, deviceTab, studentList, pickSchool } from './checklai-w2-lib.mjs';

const hs = JSON.parse(fs.readFileSync(STATE, 'utf8'));
const s = await open('cl-w2-gui');
const { page, shot, browser, api } = s;
const R = { vt: dauVanTay({ baseUrl: BASE, taiKhoan: 'admin_A', runId: s.runId, ghiChu: 'W2 gửi xuống máy 123' }), steps: {} };
await page.setViewportSize({ width: 1600, height: 1000 });
const readDev = async (t, name, tag) => {
  await deviceTab(t, name);
  await t.locator('#dt-length-0').selectOption('100').catch(() => {});
  await t.waitForTimeout(1200);
  const body = await t.locator('body').innerText();
  await t.screenshot({ path: path.join(s.evid, `may-${tag}.png`), fullPage: true });
  return { summary: body.match(/NGƯỜI DÙNG\s+\d+\s+[^\n]+/)?.[0].replace(/\s+/g, ' '), rows: (await t.locator('table tbody tr').filter({ visible: true }).allInnerTexts()).map((r) => r.replace(/\s+/g, ' ').trim()) };
};

try {
  await login(page, loadCred());
  await pickSchool(page);
  await page.goto(`${BASE}/thiet-lap/thiet-bi`);
  await page.locator('.ant-table-tbody tr').filter({ hasText: 'cổng phía Đông' }).first().locator('button[aria-label="Điều khiển"]').click({ timeout: 40000 });
  await page.waitForTimeout(2500);
  const from = api.length;
  await page.getByRole('button', { name: 'Gửi xuống', exact: true }).click();
  await page.waitForTimeout(1500);
  await shot('gui-confirm');
  const ok = page.locator('.ant-popover:visible, .ant-popconfirm:visible, .ant-modal-confirm:visible').getByRole('button', { name: /Gửi|Đồng ý|OK|Xác nhận/ });
  R.steps.confirm = await page.locator('.ant-popover:visible, .ant-modal-confirm:visible').allInnerTexts();
  if (await ok.count()) await ok.last().click();
  await page.waitForTimeout(3000);
  R.steps.toast = (await page.locator('.ant-message, .ant-notification').allInnerTexts()).join(' ').trim();
  await shot('gui-sau');
  R.steps.calls = api.slice(from).filter((a) => a.method !== 'GET').map((a) => `${a.method} ${a.status} ${a.url.split('/api/')[1]} ${a.body.slice(0, 300)}`);
  await page.waitForTimeout(150000);
  const t = await openSim(browser);
  R.steps.may123 = await readDev(t, 'Chấm công 1', '123');
  await deviceTab(t, 'Chấm công 1', 'Nhật ký ADMS');
  R.steps.adms = (await t.locator('table tbody tr').filter({ visible: true }).allInnerTexts()).filter((x) => /Lệnh/.test(x) && /PIN/.test(x)).map((x) => x.replace(/\s+/g, ' ').replace(/Content=\S+/, 'Content=…').slice(0, 220));
  R.steps.web = [...await studentList(page, hs.A.code)];
  await shot('web-A');
  R.steps.web.push(...await studentList(page, hs.B.code));
  await shot('web-B');
} catch (e) {
  R.error = e.message;
  await shot('loi');
}
fs.writeFileSync(path.join(s.out, 'RESULT.json'), JSON.stringify(R, null, 2));
console.log(JSON.stringify(R, null, 1));
console.log('OUT', s.out);
await browser.close();

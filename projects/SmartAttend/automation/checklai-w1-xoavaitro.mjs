// Đo lại b.4 điểm 2: «Xóa» ở tab Vai trò và phạm vi trường
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { open, login, loadCred, dauVanTay, BASE, ROOT } from './checklai-lib.mjs';

const user = `qa-autotest-cl1223-${Date.now().toString().slice(-5)}`;
const email = `${user}@example.invalid`;
const pass = `Qa!${crypto.randomBytes(6).toString('base64url')}9a`;
fs.appendFileSync(path.join(ROOT, 'account.auto-created.local.md'), `| cl1223_W1b | ${user} | ${pass} | ${email} |\n`);

const s = await open('cl-w1-xoavaitro');
const { page, shot, browser, api } = s;
const R = { vt: dauVanTay({ baseUrl: BASE, taiKhoan: 'admin_A', runId: s.runId, ghiChu: 'W1 b.4 đo lại xóa ở tab vai trò' }), account: user, steps: {} };
await page.setViewportSize({ width: 1600, height: 1000 });
await login(page, loadCred());

const writes = (from) => api.slice(from).filter((a) => a.method !== 'GET').map((a) => `${a.method} ${a.status} ${a.url}`);
const iframeTab = async () => {
  await page.goto(`${BASE}/quan-tri/tai-khoan`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(7000);
  const f = page.frameLocator('#authUsersIframe');
  await f.getByRole('button', { name: /Tạo người dùng/ }).waitFor({ timeout: 30000 });
  return f;
};
const searchUser = async () => {
  const f = await iframeTab();
  await f.locator('input[type=search]').fill(user);
  await page.waitForTimeout(3000);
  return f;
};
const roleTab = async () => {
  await page.goto(`${BASE}/quan-tri/tai-khoan`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(4000);
  await page.getByText('Vai trò và phạm vi trường', { exact: true }).first().click();
  await page.waitForTimeout(4000);
};
const roleRow = () => page.locator('tr').filter({ hasText: email });

async function tryLogin(name) {
  const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  await p.goto(BASE, { waitUntil: 'domcontentloaded' });
  await p.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first().click();
  await p.waitForURL(/Account\/Login/i, { timeout: 60000 });
  await p.locator('#LoginInput_UserNameOrEmailAddress').fill(user);
  await p.locator('#AuthLoginPassword').fill(pass);
  await p.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await p.waitForTimeout(12000);
  const out = { url: p.url().split('?')[0], text: (await p.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 350) };
  await p.screenshot({ path: path.join(s.evid, `${name}.png`) });
  await ctx.close();
  return out;
}

try {
  // 1. Tạo tài khoản
  let f = await iframeTab();
  await f.getByRole('button', { name: /Tạo người dùng/ }).click();
  await f.locator('input[name=userName]').fill(user);
  await f.locator('input[name=password]').fill(pass);
  await f.locator('input[name=email]').fill(email);
  await f.locator('input[name=name]').fill('QA-AUTOTEST-CL1223');
  await f.locator('input[name=surname]').fill('W1');
  let from = api.length;
  await f.getByRole('button', { name: 'Lưu' }).click();
  await page.waitForTimeout(4000);
  R.steps.B1_tao = { calls: writes(from) };

  // 2. Gán trường bằng «Sửa»
  await roleTab();
  await roleRow().getByRole('button', { name: 'Sửa' }).click();
  await page.waitForTimeout(2000);
  const modal = page.locator('.ant-modal-content, .ant-drawer-content').last();
  await modal.locator('.ant-select').nth(1).click();
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ has: page.getByText('Trường học của Trang', { exact: true }) }).first().click();
  await modal.locator('.ant-modal-title, .ant-drawer-title').first().click().catch(() => {});
  from = api.length;
  await modal.getByRole('button', { name: 'Lưu' }).click();
  await page.waitForTimeout(3000);
  await roleTab();
  R.steps.B2_gan = { calls: writes(from), row: await roleRow().allInnerTexts() };
  await shot('B2-da-gan');

  // 3. Mốc đối chứng: đăng nhập trước khi xóa
  R.steps.B3_truocXoa = await tryLogin('B3-login-truoc-xoa');

  // 4. Xóa ở tab vai trò
  await roleTab();
  await roleRow().getByRole('button', { name: 'Xóa' }).click();
  await page.waitForTimeout(1500);
  await shot('B4-confirm');
  const confirmText = await page.locator('.ant-popover:visible, .ant-modal-content:visible').allInnerTexts();
  from = api.length;
  await page.locator('.ant-popover:visible, .ant-modal-content:visible').getByRole('button', { name: 'Xóa' }).click();
  await page.waitForTimeout(3000);
  const calls = writes(from);
  await roleTab();
  R.steps.B4_xoa = { confirmText, calls, rowsConLai: await roleRow().count() };
  await shot('B4-sau-xoa');

  // 5. Tài khoản đăng nhập còn không, đăng nhập lại
  f = await searchUser();
  R.steps.B5_tabDangNhap = await f.locator('tr').filter({ hasText: user }).count();
  await shot('B5-tab-dang-nhap');
  R.steps.B6_sauXoa = await tryLogin('B6-login-sau-xoa');

  // 6. Sau khi đăng nhập lại, dòng có tự hiện lại ở tab vai trò không
  await roleTab();
  R.steps.B7_vaiTroSauDangNhap = await roleRow().allInnerTexts();
  await shot('B7-vai-tro-sau-dang-nhap');
} catch (e) {
  R.error = e.message;
  await shot('loi');
}

// Dọn: xóa tài khoản đăng nhập, đọc lại cả hai tab
try {
  page.on('dialog', (d) => d.accept());
  let f = await searchUser();
  if (await f.locator('tr').filter({ hasText: user }).count()) {
    await f.locator('tr').filter({ hasText: user }).getByRole('button', { name: 'Thao tác' }).click();
    await page.waitForTimeout(800);
    await f.getByRole('button', { name: 'Xóa', exact: true }).filter({ visible: true }).first().click();
    await page.waitForTimeout(2000);
    const ok = f.getByRole('button', { name: /^(Đồng ý|Xác nhận|Có|OK|Yes)$/ }).filter({ visible: true });
    if (await ok.count()) await ok.first().click();
    await page.waitForTimeout(3000);
  }
  f = await searchUser();
  R.cleanup = { tabDangNhap: await f.locator('tr').filter({ hasText: user }).count() };
  await roleTab();
  if (await roleRow().count()) {
    await roleRow().getByRole('button', { name: 'Xóa' }).click();
    await page.waitForTimeout(1500);
    await page.locator('.ant-popover:visible, .ant-modal-content:visible').getByRole('button', { name: 'Xóa' }).click();
    await page.waitForTimeout(3000);
    await roleTab();
  }
  R.cleanup.tabVaiTro = await roleRow().count();
} catch (e) {
  R.cleanupError = e.message;
  await shot('loi-don');
}
fs.writeFileSync(path.join(s.out, 'RESULT.json'), JSON.stringify(R, null, 2));
console.log(JSON.stringify({ steps: R.steps, cleanup: R.cleanup, error: R.error, cleanupError: R.cleanupError }, null, 1));
console.log('OUT', s.out);
await browser.close();

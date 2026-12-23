// W1 bước 4: đo lại phạm vi màn Học sinh, khóa/mở khóa, xóa hẳn tài khoản đăng nhập
import fs from 'fs';
import path from 'path';
import { open, login, loadCred, dauVanTay, BASE, ROOT } from './checklai-lib.mjs';

const lines = fs.readFileSync(path.join(ROOT, 'account.auto-created.local.md'), 'utf8').split(/\r?\n/).filter((l) => l.includes('cl1223_W1'));
const [, user, pass, email] = lines.at(-1).split('|').map((x) => x.trim()).filter(Boolean);

const s = await open('cl-w1-khoa');
const { page, shot, browser, api } = s;
const R = { vt: dauVanTay({ baseUrl: BASE, taiKhoan: 'admin_A', runId: s.runId, ghiChu: 'W1 b.4 đo lại' }), account: user, steps: {} };
const dialogs = [];
page.on('dialog', async (d) => { dialogs.push(d.message()); await d.accept(); });
await page.setViewportSize({ width: 1600, height: 1000 });
await login(page, loadCred());
const flat = async (p) => (await p.locator('body').innerText()).replace(/\s+/g, ' ');

async function tryLogin(name) {
  const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1600, height: 900 } });
  const p = await ctx.newPage();
  await p.goto(BASE, { waitUntil: 'domcontentloaded' });
  await p.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first().click();
  await p.waitForURL(/Account\/Login/i, { timeout: 60000 });
  await p.locator('#LoginInput_UserNameOrEmailAddress').fill(user);
  await p.locator('#AuthLoginPassword').fill(pass);
  await p.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await p.waitForTimeout(10000);
  const out = { url: p.url().split('?')[0], text: (await flat(p)).slice(0, 350) };
  await p.screenshot({ path: path.join(s.evid, `${name}.png`) });
  return { ctx, p, out };
}
const iframeTab = async () => {
  await page.goto(`${BASE}/quan-tri/tai-khoan`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(7000);
  const f = page.frameLocator('#authUsersIframe');
  await f.getByRole('button', { name: /Tạo người dùng/ }).waitFor({ timeout: 30000 });
  await f.locator('input[type=search]').fill(user);
  await page.waitForTimeout(3000);
  return f;
};
const rowOf = (f) => f.locator('tr').filter({ hasText: user });
async function menu(f, action) {
  await rowOf(f).getByRole('button', { name: 'Thao tác' }).click();
  await page.waitForTimeout(800);
  await f.getByRole('button', { name: action, exact: true }).filter({ visible: true }).first().click();
  await page.waitForTimeout(2000);
}
const writes = (from) => api.slice(from).filter((a) => a.method !== 'GET').map((a) => `${a.method} ${a.status} ${a.url}`);

try {
  let f = await iframeTab();
  R.steps.K0_row = await rowOf(f).allInnerTexts();
  await shot('K0-iframe');
  console.log((await f.locator('body').innerText()).slice(0, 600));

  await menu(f, 'Khóa');
  const box = f.locator('input[type=datetime-local], input[type=date]').filter({ visible: true }).first();
  const type = await box.getAttribute('type');
  await box.fill(type === 'date' ? '2027-12-31' : '2027-12-31T23:59');
  await shot('K1-form-khoa');
  let from = api.length;
  await f.getByRole('button', { name: 'Lưu' }).filter({ visible: true }).first().click();
  await page.waitForTimeout(3000);
  await shot('K2-sau-khoa');
  R.steps.K2_khoa = { inputType: type, calls: writes(from), after: (await f.locator('body').innerText()).slice(-300) };
  { const { ctx, out } = await tryLogin('K3-login-khi-khoa'); R.steps.K3_dangNhapKhiKhoa = out; await ctx.close(); }

  f = await iframeTab();
  await rowOf(f).getByRole('button', { name: 'Thao tác' }).click();
  await page.waitForTimeout(800);
  R.steps.K4_menuKhiKhoa = await rowOf(f).locator('button').filter({ visible: true }).allTextContents();
  await shot('K4-menu-khi-khoa');
  const unlock = f.getByRole('button', { name: /Mở khóa/ }).filter({ visible: true });
  if (await unlock.count()) {
    from = api.length;
    await unlock.first().click();
    await page.waitForTimeout(3000);
    await shot('K5-sau-mo-khoa');
    R.steps.K5_moKhoa = { calls: writes(from) };
    const { ctx, out } = await tryLogin('K6-login-sau-mo'); R.steps.K6_dangNhapSauMo = out; await ctx.close();
  }
} catch (e) {
  R.error = e.message;
  await shot('loi');
}
// Dọn: xóa dòng phân quyền rồi xóa tài khoản đăng nhập, đọc lại cả hai nơi
try {
  const roleTab = async () => {
    await page.goto(`${BASE}/quan-tri/tai-khoan`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(4000);
    await page.getByText('Vai trò và phạm vi trường', { exact: true }).first().click();
    await page.waitForTimeout(3000);
  };
  let f = await iframeTab();
  let from = api.length;
  await menu(f, 'Xóa');
  const ok = f.getByRole('button', { name: /^(Đồng ý|Xác nhận|Có|OK|Yes)$/ }).filter({ visible: true });
  await shot('D1-confirm');
  R.steps.D1_text = (await f.locator('body').innerText()).slice(-200);
  if (await ok.count()) await ok.first().click();
  await page.waitForTimeout(3000);
  R.steps.D1_xoaDangNhap = { calls: writes(from), dialogs: [...dialogs] };
  f = await iframeTab();
  R.steps.D2_conTrongDangNhap = await rowOf(f).count();
  await shot('D2-iframe-sau-xoa');
  await roleTab();
  const row = page.locator('tr').filter({ hasText: email });
  R.steps.D3_conTrongVaiTro = await row.count();
  await shot('D3-vai-tro-sau-xoa-dang-nhap');
  if (R.steps.D3_conTrongVaiTro) {
    await row.getByRole('button', { name: 'Xóa' }).click();
    await page.waitForTimeout(1500);
    await page.locator('.ant-popover:visible, .ant-modal-content:visible').getByRole('button', { name: 'Xóa' }).click();
    await page.waitForTimeout(2500);
    await roleTab();
    R.steps.D4_conTrongVaiTro = await page.locator('tr').filter({ hasText: email }).count();
    await shot('D4-vai-tro-sau-don');
  }
  { const { ctx, out } = await tryLogin('D5-login-sau-xoa'); R.steps.D5_dangNhap = out; await ctx.close(); }
} catch (e) {
  R.cleanupError = e.message;
  await shot('loi-don');
}
fs.writeFileSync(path.join(s.out, 'RESULT.json'), JSON.stringify(R, null, 2));
console.log(JSON.stringify(R.steps, null, 1), R.error || '', R.cleanupError || '');
console.log('OUT', s.out);
await browser.close();
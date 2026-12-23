// W1 bước 4: đo lại phạm vi màn Học sinh, khóa/mở khóa, xóa hẳn tài khoản đăng nhập
import fs from 'fs';
import path from 'path';
import { open, login, loadCred, dauVanTay, BASE, ROOT } from './checklai-lib.mjs';

const lines = fs.readFileSync(path.join(ROOT, 'account.auto-created.local.md'), 'utf8').split(/\r?\n/).filter((l) => l.includes('cl1223_W1'));
const [, user, pass, email] = lines.at(-1).split('|').map((x) => x.trim()).filter(Boolean);

const s = await open('cl-w1-dolai');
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
  return page.frameLocator('#authUsersIframe');
};
const rowOf = (f) => f.locator('tr').filter({ hasText: email });
async function menu(f, action) {
  await rowOf(f).getByRole('button', { name: 'Thao tác' }).click();
  await page.waitForTimeout(800);
  await f.getByRole('button', { name: action, exact: true }).filter({ visible: true }).first().click();
  await page.waitForTimeout(2000);
}
const writes = (from) => api.slice(from).filter((a) => a.method !== 'GET').map((a) => `${a.method} ${a.status} ${a.url}`);

// Màn Học sinh: phạm vi theo trường của tài khoản Quản lý
async function studentScope(name) {
  const { ctx, p, out } = await tryLogin(`${name}-login`);
  if (!/i-attendance/.test(out.url)) { await ctx.close(); return out; }
  let res = null;
  p.on('response', async (r) => {
    if (/\/api\/app\/student(\?|$)/.test(r.url())) res = { status: r.status(), body: await r.text().catch(() => '') };
  });
  const hrefs = await p.locator('a[href]').evaluateAll((a) => a.map((e) => e.getAttribute('href')));
  const href = hrefs.find((h) => /hoc-sinh\/?$/.test(h));
  out.hrefs = hrefs.filter((h) => /hoc-sinh/.test(h));
  if (href) await p.locator(`a[href="${href}"]`).first().click();
  else await p.getByRole('link', { name: /^Học sinh/ }).or(p.getByRole('menuitem', { name: /Học sinh/ })).first().click();
  await p.waitForTimeout(6000);
  await p.screenshot({ path: path.join(s.evid, `${name}-hocsinh.png`) });
  out.studentUrl = p.url();
  out.grid = (await flat(p)).match(/Tổng \d+ Có khuôn mặt \d+[^]{0,80}/)?.[0];
  if (res) {
    const j = JSON.parse(res.body || '{}');
    out.api = { status: res.status, totalCount: j.totalCount, schoolIds: [...new Set((j.items || []).map((i) => i.schoolId))] };
  }
  await ctx.close();
  return out;
}

try {
  let f = await iframeTab();
  R.steps.T0_conTaiKhoanSauXoaOTabVaiTro = await rowOf(f).count();
  await shot('T0-iframe');
  { const { ctx, out } = await tryLogin('T1-login-sau-xoa-vai-tro'); R.steps.T1_dangNhap = out; await ctx.close(); }

  if (R.steps.T0_conTaiKhoanSauXoaOTabVaiTro) {
    // Gán lại bằng nút «Gán vai trò / trường» cho tài khoản đã có đăng nhập, không còn trong danh sách
    await page.goto(`${BASE}/quan-tri/tai-khoan`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(4000);
    await page.getByText('Vai trò và phạm vi trường', { exact: true }).first().click();
    await page.waitForTimeout(3000);
    if (!(await page.locator('tr').filter({ hasText: email }).count())) {
      await page.getByRole('button', { name: 'Gán vai trò / trường' }).click();
      await page.waitForTimeout(2000);
      const m = page.locator('.ant-modal-content, .ant-drawer-content').last();
      const input = (label) => m.locator('.ant-form-item').filter({ hasText: label }).locator('input').first();
      await input('Họ đệm').fill('W1');
      await input(/^Tên/).fill('QA-AUTOTEST-CL1223');
      await input('Email').fill(email);
      await m.locator('.ant-select').nth(1).click();
      await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: 'Trường học của Trang' }).first().click();
      await m.locator('.ant-modal-title, .ant-drawer-title').first().click();
      await input('Mật khẩu tạm').fill(pass);
      await shot('T1b-form-gan');
      const from = api.length;
      await m.getByRole('button', { name: 'Lưu' }).click();
      await page.waitForTimeout(1500);
      const toast = (await page.locator('.ant-message, .ant-notification').allInnerTexts()).join(' ').trim();
      await page.waitForTimeout(2500);
      await shot('T1b-sau-luu');
      R.steps.T1b_nutGan = { toast, calls: writes(from), row: await page.locator('tr').filter({ hasText: email }).allInnerTexts() };
      const { ctx, out } = await tryLogin('T1c-login-sau-gan'); R.steps.T1c_dangNhap = out; await ctx.close();
    }
    R.steps.T2_hocSinh = await studentScope('T2');

    // Khóa đến 31/12/2027
    await menu(f, 'Khóa');
    const box = f.locator('input[type=datetime-local], input[type=date]').filter({ visible: true }).first();
    const type = await box.getAttribute('type');
    await box.fill(type === 'date' ? '2027-12-31' : '2027-12-31T23:59');
    await shot('T3-form-khoa');
    let from = api.length;
    await f.getByRole('button', { name: 'Lưu' }).filter({ visible: true }).first().click();
    await page.waitForTimeout(3000);
    await shot('T3-sau-khoa');
    R.steps.T3_khoa = { calls: writes(from), dialogs: [...dialogs] };
    { const { ctx, out } = await tryLogin('T4-login-khi-khoa'); R.steps.T4_dangNhapKhiKhoa = out; await ctx.close(); }

    f = await iframeTab();
    await rowOf(f).getByRole('button', { name: 'Thao tác' }).click();
    await page.waitForTimeout(800);
    R.steps.T5_menuKhiKhoa = await rowOf(f).locator('button').filter({ visible: true }).allTextContents();
    await shot('T5-menu-khi-khoa');
    const unlock = f.getByRole('button', { name: /Mở khóa/ }).filter({ visible: true });
    if (await unlock.count()) {
      from = api.length;
      await unlock.first().click();
      await page.waitForTimeout(3000);
      await shot('T6-sau-mo-khoa');
      R.steps.T6_moKhoa = { calls: writes(from), dialogs: [...dialogs] };
      const { ctx, out } = await tryLogin('T7-login-sau-mo-khoa'); R.steps.T7_dangNhapSauMo = out; await ctx.close();
    }

    f = await iframeTab();
    let from2 = api.length;
    await menu(f, 'Xóa');
    const ok = f.getByRole('button', { name: /^(Đồng ý|Xác nhận|Có|OK|Yes)$/ }).filter({ visible: true });
    if (await ok.count()) await ok.first().click();
    await page.waitForTimeout(3000);
    R.steps.T8_xoaDangNhap = { calls: writes(from2), dialogs: [...dialogs] };
    f = await iframeTab();
    R.steps.T9_conLaiSauXoa = await rowOf(f).count();
    await shot('T9-sau-xoa');
    { const { ctx, out } = await tryLogin('T10-login-sau-xoa'); R.steps.T10_dangNhap = out; await ctx.close(); }
  }
} catch (e) {
  R.error = e.message;
  await shot('loi');
}
fs.writeFileSync(path.join(s.out, 'RESULT.json'), JSON.stringify(R, null, 2));
console.log(JSON.stringify(R.steps, null, 1), R.error || '');
console.log('OUT', s.out);
await browser.close();

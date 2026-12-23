// W1 bước 3: đo lại màn Học sinh qua menu, khóa / mở khóa, xóa tài khoản test
import fs from 'fs';
import path from 'path';
import { open, login, loadCred, dauVanTay, BASE, ROOT } from './checklai-lib.mjs';

const lines = fs.readFileSync(path.join(ROOT, 'account.auto-created.local.md'), 'utf8').split(/\r?\n/).filter((l) => l.includes('cl1223_W1'));
const [, user, pass, email] = lines.at(-1).split('|').map((x) => x.trim()).filter(Boolean);

const s = await open('cl-w1-khoa-xoa');
const { page, shot, browser, api } = s;
const R = { vt: dauVanTay({ baseUrl: BASE, taiKhoan: 'admin_A', runId: s.runId, ghiChu: 'W1 b.4 khóa/xóa' }), account: user, steps: {} };
await page.setViewportSize({ width: 1600, height: 1000 });
await login(page, loadCred());

const flat = async (p) => (await p.locator('body').innerText()).replace(/\s+/g, ' ');

async function tryLogin(name) {
  const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  const out = {};
  await p.goto(BASE, { waitUntil: 'domcontentloaded' });
  await p.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first().click();
  await p.waitForURL(/Account\/Login/i, { timeout: 60000 });
  await p.locator('#LoginInput_UserNameOrEmailAddress').fill(user);
  await p.locator('#AuthLoginPassword').fill(pass);
  await p.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await p.waitForTimeout(10000);
  out.url = p.url().split('?')[0];
  out.text = (await flat(p)).slice(0, 350);
  await p.screenshot({ path: path.join(s.evid, `${name}.png`) });
  return { ctx, p, out };
}

// S10: Quản lý trường Trang mở màn Học sinh qua menu + gõ thẳng URL quản trị
{
  const { ctx, p, out } = await tryLogin('S10-login');
  const calls = [];
  p.on('response', async (r) => {
    if (/\/api\/app\/student(\?|$)/.test(r.url())) calls.push({ status: r.status(), body: await r.text().catch(() => '') });
  });
  await p.getByRole('button', { name: 'HỌC SINH' }).click();
  await p.waitForTimeout(1000);
  await p.getByText('Học sinh', { exact: true }).first().click();
  await p.waitForTimeout(6000);
  await p.screenshot({ path: path.join(s.evid, 'S10-hocsinh.png') });
  out.studentUrl = p.url();
  out.studentPage = (await flat(p)).slice(0, 900);
  if (calls.length) {
    const j = JSON.parse(calls.at(-1).body || '{}');
    out.api = { status: calls.at(-1).status, totalCount: j.totalCount, schoolIds: [...new Set((j.items || []).map((i) => i.schoolId))] };
  }
  await p.goto(`${BASE}/quan-tri/tai-khoan`, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(5000);
  await p.screenshot({ path: path.join(s.evid, 'S10-url-quan-tri.png') });
  out.directAdminUrl = { url: p.url(), text: (await flat(p)).slice(0, 500) };
  R.steps.S10 = out;
  await ctx.close();
}

const iframeTab = async () => {
  await page.goto(`${BASE}/quan-tri/tai-khoan`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(7000);
  return page.frameLocator('#authUsersIframe');
};

async function iframeAction(action, name) {
  const f = await iframeTab();
  const row = f.locator('tr').filter({ hasText: email });
  await row.getByRole('button', { name: 'Thao tác' }).click();
  await page.waitForTimeout(800);
  const from = api.length;
  const items = f.getByRole('button', { name: action, exact: true });
  const n = await items.count();
  let clicked = false;
  for (let i = 0; i < n && !clicked; i++) if (await items.nth(i).isVisible()) { await items.nth(i).click(); clicked = true; }
  await page.waitForTimeout(1500);
  await shot(`${name}-confirm`);
  const confirm = f.getByRole('button', { name: /^(Đồng ý|Xác nhận|Có|OK|Yes)$/ }).filter({ visible: true });
  const dialogText = (await f.locator('body').innerText()).slice(-300);
  if (await confirm.count()) await confirm.last().click();
  await page.waitForTimeout(3000);
  await shot(`${name}-sau`);
  return {
    clicked,
    dialogText,
    calls: api.slice(from).filter((a) => a.method !== 'GET').map((a) => `${a.method} ${a.status} ${a.url}`),
    rows: await f.locator('tr').filter({ hasText: email }).allInnerTexts(),
    menu: await f.locator('tr').filter({ hasText: email }).locator('button').allTextContents(),
  };
}

try {
  R.steps.S11_khoa = await iframeAction('Khóa', 'S11-khoa');
  { const { ctx, out } = await tryLogin('S12-login-khi-khoa'); R.steps.S12_dangNhapKhiKhoa = out; await ctx.close(); }
  R.steps.S13_moKhoa = await iframeAction('Mở khóa', 'S13-mo-khoa');
  { const { ctx, out } = await tryLogin('S14-login-sau-mo'); R.steps.S14_dangNhapSauMo = out; await ctx.close(); }
  R.steps.S15_xoa = await iframeAction('Xóa', 'S15-xoa');
  { const { ctx, out } = await tryLogin('S16-login-sau-xoa'); R.steps.S16_dangNhapSauXoa = out; await ctx.close(); }

  await page.goto(`${BASE}/quan-tri/tai-khoan`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(5000);
  await page.getByText('Vai trò và phạm vi trường', { exact: true }).first().click();
  await page.waitForTimeout(4000);
  await shot('S17-tab-vai-tro-sau-xoa');
  const row = page.locator('tr').filter({ hasText: email });
  R.steps.S17_conTrongTabVaiTro = await row.allInnerTexts();
  if (await row.count()) {
    await row.getByRole('button', { name: 'Xóa' }).click();
    await page.waitForTimeout(1500);
    await shot('S18-confirm');
    R.steps.S18_confirm = await page.locator('.ant-popover:visible, .ant-modal-content:visible').allInnerTexts();
    await page.locator('.ant-popover:visible .ant-btn-primary, .ant-modal-content:visible .ant-btn-primary, .ant-popover:visible .ant-btn-dangerous, .ant-modal-content:visible .ant-btn-dangerous').last().click();
    await page.waitForTimeout(3000);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(4000);
    await page.getByText('Vai trò và phạm vi trường', { exact: true }).first().click();
    await page.waitForTimeout(3000);
    await shot('S18-sau-xoa');
    R.steps.S18_conLai = await page.locator('tr').filter({ hasText: email }).count();
  }
} catch (e) {
  R.error = e.message;
  await shot('loi');
}
fs.writeFileSync(path.join(s.out, 'RESULT.json'), JSON.stringify(R, null, 2));
console.log(JSON.stringify(R.steps, null, 1), R.error || '');
console.log('OUT', s.out);
await browser.close();

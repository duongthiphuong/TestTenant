// W1 bước 2: gán vai trò + trường, đăng nhập bằng tài khoản mới để kiểm phạm vi
import fs from 'fs';
import path from 'path';
import { open, login, loadCred, dauVanTay, BASE, ROOT } from './checklai-lib.mjs';

const lines = fs.readFileSync(path.join(ROOT, 'account.auto-created.local.md'), 'utf8').split(/\r?\n/).filter((l) => l.includes('cl1223_W1'));
const [, user, pass, email] = lines.at(-1).split('|').map((x) => x.trim()).filter(Boolean);

const s = await open('cl-w1-gan');
const { page, shot, api, browser } = s;
const R = { vt: dauVanTay({ baseUrl: BASE, taiKhoan: 'admin_A', runId: s.runId, ghiChu: 'W1 b.4 gán vai trò/trường' }), account: user, steps: {} };
await page.setViewportSize({ width: 1600, height: 1000 });
await login(page, loadCred());

const roleTab = async () => {
  await page.goto(`${BASE}/quan-tri/tai-khoan`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(4000);
  await page.getByText('Vai trò và phạm vi trường', { exact: true }).first().click();
  await page.waitForTimeout(3000);
};
const row = () => page.locator('tr').filter({ hasText: email });
const modal = () => page.locator('.ant-modal-content, .ant-drawer-content').last();
const toasts = () => page.locator('.ant-message, .ant-notification').allInnerTexts().then((a) => a.join(' ').trim());

async function pick(index, labels) {
  const sel = modal().locator('.ant-select').nth(index);
  if (await sel.locator('.ant-select-selection-item-remove').count()) {
    while (await sel.locator('.ant-select-selection-item-remove').count()) await sel.locator('.ant-select-selection-item-remove').first().click();
  }
  await sel.click();
  for (const l of labels) {
    await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ has: page.getByText(l, { exact: true }) }).first().click();
    await page.waitForTimeout(400);
  }
  await modal().locator('.ant-modal-title, .ant-drawer-title').first().click().catch(() => {});
  await page.waitForTimeout(400);
}

async function save(name) {
  const from = api.length;
  await shot(`${name}-truoc-luu`);
  await modal().getByRole('button', { name: 'Lưu' }).click();
  await page.waitForTimeout(1500);
  const toast = await toasts();
  await shot(`${name}-sau-luu`);
  await page.waitForTimeout(2000);
  const calls = api.slice(from).filter((a) => a.method !== 'GET').map((a) => ({ ...a, body: a.body.slice(0, 400) }));
  const stillOpen = await modal().isVisible().catch(() => false);
  const formText = stillOpen ? await modal().innerText() : '';
  return { toast, calls, stillOpen, formText };
}

async function edit(name, role, schools) {
  await roleTab();
  await row().getByRole('button', { name: 'Sửa' }).click();
  await page.waitForTimeout(2000);
  if (role) await pick(0, [role]);
  if (schools) await pick(1, schools);
  const r = await save(name);
  await roleTab();
  r.rowAfterReload = await row().allInnerTexts();
  await shot(`${name}-tai-lai`);
  return r;
}

async function asUser(name) {
  const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  const seen = {};
  p.on('response', async (r) => {
    const m = r.url().match(/\/api\/app\/(shell|student|dashboard)(\?|$)/);
    if (m) seen[m[1]] = { status: r.status(), body: await r.text().catch(() => '') };
  });
  const out = {};
  try {
    await login(p, { user, pass });
    await p.waitForTimeout(5000);
    out.url = p.url();
    await p.screenshot({ path: path.join(s.evid, `${name}-home.png`) });
    out.home = (await p.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 600);
    await p.goto(`${BASE}/khai-bao/hoc-sinh`, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(5000);
    await p.screenshot({ path: path.join(s.evid, `${name}-hocsinh.png`) });
    out.studentPage = (await p.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 700);
    out.studentUrl = p.url();
  } catch (e) {
    out.error = e.message.split('\n')[0];
    await p.screenshot({ path: path.join(s.evid, `${name}-loi.png`) });
    out.screen = (await p.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 400);
  }
  if (seen.shell) out.shellSchools = JSON.parse(seen.shell.body || '{}').schools?.map((x) => x.name);
  if (seen.student) {
    const j = JSON.parse(seen.student.body || '{}');
    out.student = { status: seen.student.status, totalCount: j.totalCount, schools: [...new Set((j.items || []).map((i) => i.schoolName || i.schoolId))] };
  }
  await ctx.close();
  return out;
}

try {
  R.steps.S1_chuaGan = await asUser('S1-chua-gan');
  R.steps.S2_ganTrang = await edit('S2', null, ['Trường học của Trang']);
  R.steps.S3_dangNhapTrang = await asUser('S3-trang');

  // Đường «Gán vai trò / trường» với email đã có tài khoản
  await roleTab();
  await page.getByRole('button', { name: 'Gán vai trò / trường' }).click();
  await page.waitForTimeout(2000);
  const input = (label) => modal().locator('.ant-form-item').filter({ hasText: label }).locator('input').first();
  await input('Họ đệm').fill('W1');
  await input(/^Tên/).fill('QA-AUTOTEST-CL1223');
  await input('Email').fill(email);
  await pick(1, ['Trường 1']);
  await input('Mật khẩu tạm').fill(pass);
  R.steps.S4_nutGanEmailDaCo = await save('S4');
  await roleTab();
  R.steps.S4_nutGanEmailDaCo.rows = await row().allInnerTexts();

  R.steps.S5_doiTruong1 = await edit('S5', null, ['Trường 1']);
  R.steps.S6_dangNhapTruong1 = await asUser('S6-truong1');
  R.steps.S7_doiVaiTroQTV = await edit('S7', 'Quản trị viên', null);
  R.steps.S8_dangNhapQTV = await asUser('S8-qtv');
  R.steps.S9_traVeQuanLy = await edit('S9', 'Quản lý', ['Trường học của Trang']);
} catch (e) {
  R.error = e.message;
  await shot('loi');
}
fs.writeFileSync(path.join(s.out, 'RESULT.json'), JSON.stringify(R, null, 2));
console.log(JSON.stringify(R, null, 1));
console.log('OUT', s.out);
await browser.close();

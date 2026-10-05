import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
for (const line of fs.readFileSync(path.join(repo, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
const { chromium } = require(process.env.TEMP + '/qc-browser/node_modules/playwright-core');
const { Client } = require(path.join(repo, 'projects/MTTQ/automation/lib/client.js'));
const BASE = (process.env.MTTQ_BASE_URL || 'https://ubmattran-caobang.ddns.net').replace(/\/+$/, '');
const OUT = path.join(repo, 'projects/MTTQ/results/quy-trinh/20261003-ui-vai');
const MARK = 'QA-AUTOTEST';
const PASS = process.env.MTTQ_QA_PASS;
const CODE = 'KN-20261003-A1E217E7';

async function attachUnits() {
  const admin = new Client('admin');
  if (!(await admin.login(process.env.MTTQ_ADMIN_USER.trim(), process.env.MTTQ_ADMIN_PASS.trim())).ok) throw new Error('admin');
  const ous = (await admin.json('GET', '/api/identity/organization-units?MaxResultCount=1000')).data?.items || [];
  const want = [
    ['QA-AT-songanh', 'Sở Nông nghiệp và Môi trường'],
    ['QA-AT-hdnd-tinh', 'HĐND tỉnh Cao Bằng'],
    ['QA-AT-ubnd-tinh', 'UBND tỉnh Cao Bằng'],
  ];
  for (const [user, unitName] of want) {
    const list = await admin.json('GET', `/api/identity/users?Filter=${encodeURIComponent(user)}&MaxResultCount=20`);
    const found = list.data?.items?.find((u) => u.userName === user);
    const ou = ous.find((o) => o.displayName === unitName);
    if (!found || !ou) throw new Error(`Thiếu ${user} hoặc đơn vị ${unitName}`);
    const cur = (await admin.json('GET', `/api/identity/users/${found.id}`)).data;
    const put = await admin.json('PUT', `/api/identity/users/${found.id}`, {
      userName: cur.userName,
      name: cur.name,
      surname: cur.surname,
      email: cur.email,
      phoneNumber: cur.phoneNumber,
      isActive: true,
      lockoutEnabled: false,
      roleNames: cur.roleNames,
      organizationUnitIds: [ou.id],
      concurrencyStamp: cur.concurrencyStamp,
      extraProperties: { ...(cur.extraProperties || {}), MustChangePassword: false },
    });
    const gan = await admin.json('GET', `/api/identity/users/${found.id}/organization-units`);
    const raw = Array.isArray(gan.data) ? gan.data : (gan.data?.items || []);
    const names = raw.map((o) => o.displayName);
    console.log('GAN', user, put.status, names.join(', ') || 'vẫn trống');
    if (!names.includes(unitName)) throw new Error(`${user} chưa gắn được ${unitName}`);
  }
}

async function login(page, user, pass) {
  await page.goto(`${BASE}/admin/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.context().clearCookies();
  await page.goto(`${BASE}/admin/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', user);
  await page.fill('input[name="LoginInput.Password"]', pass);
  await Promise.all([
    page.waitForURL((u) => !u.pathname.includes('/Account/Login'), { timeout: 60000 }).catch(() => {}),
    page.click('button[type="submit"]'),
  ]);
  await page.waitForTimeout(800);
  return !page.url().includes('/Account/Login');
}

async function main() {
  await attachUnits();
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: true });
  page.setDefaultTimeout(45000);
  if (!(await login(page, 'QA-AT-songanh', PASS))) throw new Error('Sở không đăng nhập');
  await page.goto(`${BASE}/admin/Petitions?AccessMode=Processing&Filter=${CODE}`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2500);
  const href = await page.locator('a[href*="/Petitions/Detail/"]').first().getAttribute('href').catch(() => '');
  if (!href) {
    const total = ((await page.locator('body').innerText()).match(/Tổng hồ sơ\s+(\d+)/) || [])[1];
    throw new Error(`Sở không thấy ${CODE} trong danh sách. Tổng=${total || '?'}`);
  }
  await page.goto(href.startsWith('http') ? href : BASE + href, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  const body = await page.locator('body').innerText();
  if (!body.includes(CODE)) throw new Error('Mở chi tiết nhưng không thấy mã hồ sơ. url=' + page.url());
  const nhan = page.getByRole('button', { name: 'Tiếp nhận', exact: true });
  if (await nhan.count()) await nhan.click();
  await page.waitForTimeout(800);
  const cap = page.getByRole('button', { name: /Cập nhật tiến độ/ }).first();
  if (!(await cap.count())) throw new Error('Không thấy nút Cập nhật tiến độ');
  await cap.click();
  await page.waitForTimeout(500);
  const dialog = page.locator('.modal.show, .e-dialog:visible, [role="dialog"]:visible').last();
  const scope = (await dialog.isVisible().catch(() => false)) ? dialog : page.locator('body');
  if (await scope.locator('input:visible').count()) await scope.locator('input:visible').first().fill('40');
  if (await scope.locator('textarea:visible').count()) await scope.locator('textarea:visible').first().fill(`${MARK} tien do songanh`);
  const save = scope.locator('button:visible').filter({ hasText: /lưu|cập nhật|ghi|xác nhận/i }).last();
  if (await save.count()) await save.click();
  await page.waitForTimeout(1200);
  const progressOk = /40\s*%/.test(await page.locator('body').innerText());
  await page.screenshot({ path: path.join(OUT, 'so-tien-do.png'), fullPage: false });
  console.log('WF-04', progressOk);

  const nhap = page.getByRole('button', { name: 'Nhập kết quả' }).first();
  let resultOk = false;
  if (await nhap.count()) {
    await nhap.scrollIntoViewIfNeeded();
    await nhap.click();
    await page.locator('textarea[name="PetitionResultContent"]').fill(`${MARK} ket qua songanh`);
    await page.getByRole('button', { name: 'Lưu nháp' }).click();
    await page.waitForTimeout(1200);
    resultOk = (await page.locator('body').innerText()).includes(`${MARK} ket qua songanh`);
  }
  const gui = page.locator('[data-action-label="Gửi đánh giá"]').first();
  let after = '';
  if (await gui.count()) {
    await gui.click({ force: true });
    await page.waitForTimeout(700);
    const modal = page.locator('.modal.show, .e-dialog:visible, [role="dialog"]:visible').last();
    if (await modal.isVisible().catch(() => false)) {
      const area = modal.locator('textarea:visible').first();
      if (await area.count()) await area.fill(`${MARK} nop ket qua`);
      const btn = modal.locator('button:visible').filter({ hasText: /xác nhận|lưu|chuyển|gửi|đồng ý/i }).last();
      if (await btn.count()) await btn.click();
      await page.waitForTimeout(1500);
    }
    after = (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 400);
  }
  await page.screenshot({ path: path.join(OUT, 'so-gui-danh-gia.png'), fullPage: false });
  const moved = /Đang đánh giá kết quả|UBND tỉnh/.test(await page.locator('body').innerText());
  console.log(JSON.stringify({ progressOk, resultOk, moved, url: page.url() }));
  fs.writeFileSync(path.join(OUT, 'ket-qua-so.json'), JSON.stringify({ code: CODE, progressOk, resultOk, moved, at: new Date().toISOString() }, null, 2));
  await browser.close();
}

main().catch((err) => { console.error(String(err.message || err).slice(0, 300)); process.exit(1); });

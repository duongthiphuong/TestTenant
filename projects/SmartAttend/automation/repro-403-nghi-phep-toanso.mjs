import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const OUT = path.join(ROOT, 'results', `repro-np-toanso-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`);
fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });

const line = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8')
  .split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
const cred = line.split('|').map((s) => s.trim()).filter(Boolean);

const browser = await chromium.launch({ headless: true });
const page = await (await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } })).newPage();
const net = [];
page.on('response', async (r) => {
  const st = r.status();
  const u = r.url();
  const m = r.request().method();
  if (st < 400 && !/leave|absent|holiday|nghi|permission|student-leave/i.test(u)) return;
  if (/\.(png|css|woff)/i.test(u)) return;
  let body = '';
  try { body = (await r.text()).slice(0, 300); } catch { /* */ }
  net.push({ status: st, method: m, url: u.slice(0, 260), body: body.replace(/\s+/g, ' ').slice(0, 200) });
});

await page.goto(BASE, { waitUntil: 'domcontentloaded' });
await page.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first().click();
await page.waitForURL(/authserver-qctech/i, { timeout: 45000 });
await page.locator('#LoginInput_UserNameOrEmailAddress').fill(cred[1]);
await page.locator('#AuthLoginPassword').fill(cred[2]);
await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
await page.waitForURL(/i-attendance/i, { timeout: 60000 });
await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 25000 });

await page.goto(`${BASE}/khai-bao/nghi-phep`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);

// top Tất cả
await page.locator('.ant-select').first().click();
await page.waitForTimeout(400);
await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: /Tất cả/ }).first().click({ force: true });
await page.waitForTimeout(1500);
await page.screenshot({ path: path.join(OUT, 'evidence', 'np-all-scope.png') });

const add = page.locator('button').filter({ hasText: /Thêm/i }).first();
console.log('add', await add.innerText().catch(() => ''), 'enabled', await add.isEnabled().catch(() => false));

// thử từng tab
for (const tab of ['Nghỉ phép', 'Bỏ tiết']) {
  await page.getByRole('tab', { name: tab }).click().catch(() => {});
  await page.waitForTimeout(800);
  const b = page.locator('button').filter({ hasText: /Thêm/i }).first();
  console.log(tab, 'add enabled', await b.isEnabled().catch(() => false), await b.innerText().catch(() => ''));
}

// chọn 1 trường rồi mở form — tìm Toàn Sở trong form
await page.locator('.ant-select').first().click();
await page.waitForTimeout(400);
await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: /QA-AUTOTEST-TRUONG/ }).first().click({ force: true });
await page.waitForTimeout(1200);

await page.locator('button').filter({ hasText: /Thêm đơn|Thêm mới|Thêm/i }).first().click({ timeout: 10000 });
await page.waitForTimeout(1000);
const modal = page.locator('.ant-modal:visible').last();
const items = await modal.locator('.ant-form-item').evaluateAll((els) => els.map((el) => ({
  lab: (el.querySelector('.ant-form-item-label')?.innerText || '').trim(),
  text: el.innerText.replace(/\s+/g, ' ').trim().slice(0, 120),
})));
console.log('FORM', JSON.stringify(items, null, 2));

const selects = modal.locator('.ant-form-item').filter({ has: page.locator('.ant-select') });
for (let i = 0; i < await selects.count(); i++) {
  const lab = (await selects.nth(i).locator('.ant-form-item-label').innerText().catch(() => '')).trim();
  await selects.nth(i).locator('.ant-select').click();
  await page.waitForTimeout(350);
  const opts = (await page.locator('.ant-select-dropdown:visible .ant-select-item-option').allTextContents())
    .map((o) => o.replace(/\s+/g, ' ').trim());
  console.log('SEL', lab, opts.slice(0, 12));
  const toanso = page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: /Toàn [Ss]ở|Tất cả/i }).first();
  if (await toanso.isVisible().catch(() => false)) {
    console.log('→ chọn', await toanso.innerText());
    await toanso.click({ force: true });
  } else {
    await page.keyboard.press('Escape');
  }
}
await page.screenshot({ path: path.join(OUT, 'evidence', 'np-form.png') });

// thử Lưu (có thể thiếu field)
net.length = 0;
await modal.locator('button').filter({ hasText: /^Lưu$/ }).first().click().catch(() => {});
await page.waitForTimeout(2500);
await page.screenshot({ path: path.join(OUT, 'evidence', 'np-save.png') });
console.log('toast', await page.locator('.ant-message,.ant-notification').allTextContents());
console.log('val', await page.locator('.ant-form-item-explain-error:visible').allTextContents());
console.log('net403', net.filter((n) => n.status === 403));
console.log('net', net);

// Xóa ngày nghỉ Toàn Sở — có 403 không?
await page.goto(`${BASE}/thiet-lap/lich-hoc`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);
await page.locator('.ant-select').first().click();
await page.waitForTimeout(300);
await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: /Tất cả/ }).first().click({ force: true });
await page.waitForTimeout(1000);
const row = page.locator('tr').filter({ hasText: /Toàn Sở/ }).filter({ hasText: /QA-AUTOTEST-TOANSO/ }).first();
if (await row.isVisible().catch(() => false)) {
  net.length = 0;
  await row.locator('button, .anticon-delete, [aria-label*=Xóa]').last().click().catch(async () => {
    await row.locator('.anticon-delete').click();
  });
  await page.waitForTimeout(500);
  await page.locator('.ant-modal:visible button, .ant-popconfirm button').filter({ hasText: /Đồng ý|Xóa|OK|Yes/i }).first().click().catch(() => {});
  await page.waitForTimeout(2000);
  console.log('DELETE net', net);
  await page.screenshot({ path: path.join(OUT, 'evidence', 'delete-toanso.png') });
}

fs.writeFileSync(path.join(OUT, 'OUT.json'), JSON.stringify({ net, items }, null, 2));
await browser.close();

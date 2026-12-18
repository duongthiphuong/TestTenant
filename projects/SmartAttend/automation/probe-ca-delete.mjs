/** Probe: tìm QA-AUTOTEST-CA, click Xóa, chụp popconfirm + response */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const OUT = path.join(ROOT, 'results', `_probe-ca-delete-${Date.now()}`);
fs.mkdirSync(OUT, { recursive: true });

function loadCred() {
  const line = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8')
    .split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const p = line.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: p[1], pass: p[2] };
}

const cred = loadCred();
const browser = await chromium.launch({ headless: true });
const page = await (await browser.newContext({
  ignoreHTTPSErrors: true,
  viewport: { width: 1440, height: 900 },
})).newPage();

const net = [];
page.on('response', async (res) => {
  const u = res.url();
  if (!/ca|shift|session|attendance|thiet-lap/i.test(u)) return;
  if (res.request().method() === 'GET' && res.status() < 400) return;
  let body = '';
  try { body = (await res.text()).slice(0, 300); } catch { /* */ }
  net.push({ status: res.status(), method: res.request().method(), url: u.slice(0, 180), body });
});

await page.goto(BASE, { waitUntil: 'domcontentloaded' });
await page.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first().click();
await page.waitForURL(/authserver-qctech/i, { timeout: 45000 });
await page.locator('#LoginInput_UserNameOrEmailAddress').fill(cred.user);
await page.locator('#AuthLoginPassword').fill(cred.pass);
await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
await page.waitForURL(/i-attendance/i, { timeout: 60000 });
await page.goto(`${BASE}/thiet-lap/ca`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(2000);

// đóng overlay pagination nếu có
await page.keyboard.press('Escape').catch(() => {});
await page.locator('.ant-select-dropdown').evaluateAll((els) => els.forEach((e) => e.remove())).catch(() => {});

const rows = page.locator('.ant-table-tbody .ant-table-row').filter({ hasText: /QA-AUTOTEST-CA/ });
const countBefore = await rows.count();
console.log('countBefore', countBefore);

const samples = [];
for (let i = 0; i < Math.min(countBefore, 5); i++) {
  samples.push((await rows.nth(i).innerText()).replace(/\s+/g, ' ').trim().slice(0, 120));
}
console.log('samples', samples);
await page.screenshot({ path: path.join(OUT, '01-list.png') });

if (countBefore === 0) {
  // tạo 1 rồi xóa
  await page.getByRole('button', { name: /Thêm mới|Thêm/i }).first().click();
  const m = page.locator('.ant-modal:visible').first();
  await m.waitFor({ state: 'visible', timeout: 10000 });
  const school = m.locator('.ant-form-item').filter({ hasText: /^Trường/ }).locator('.ant-select').first();
  await school.click();
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').first().click({ force: true });
  const name = `QA-AUTOTEST-CA-PROBE-${Date.now()}`;
  await m.locator('#name').fill(name);
  await m.locator('.ant-form-item').filter({ hasText: /Loại buổi/ }).locator('.ant-select').first().click();
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: 'Sáng' }).first().click({ force: true });
  for (const [id, h, mi] of [['startTime', '07', '00'], ['lateFrom', '07', '15'], ['earlyFrom', '10', '30'], ['endTime', '11', '00']]) {
    const inp = m.locator(`#${id}`);
    await inp.click({ force: true });
    await page.waitForTimeout(200);
    await page.keyboard.type(`${h}${mi}`);
    await page.keyboard.press('Enter');
  }
  await m.locator('button').filter({ hasText: /^Lưu$/ }).first().click();
  await page.waitForTimeout(2000);
  await page.keyboard.press('Escape').catch(() => {});
  await page.goto(`${BASE}/thiet-lap/ca`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  console.log('created', name);
}

const row = page.locator('.ant-table-tbody .ant-table-row').filter({ hasText: /QA-AUTOTEST-CA/ }).first();
if (!(await row.isVisible().catch(() => false))) {
  console.log('NO_ROW');
  fs.writeFileSync(path.join(OUT, 'probe.json'), JSON.stringify({ countBefore, net }, null, 2));
  await browser.close();
  process.exit(0);
}

const label = (await row.innerText()).replace(/\s+/g, ' ').trim();
const delBtn = row.locator('button[aria-label="Xóa"]').first();
await delBtn.scrollIntoViewIfNeeded();
await page.evaluate(() => {
  document.querySelectorAll('.ant-select-dropdown, .ant-pagination .ant-select-dropdown').forEach((e) => e.remove());
});
await page.screenshot({ path: path.join(OUT, '02-before-click.png') });
await delBtn.click({ force: true });
await page.waitForTimeout(800);
await page.screenshot({ path: path.join(OUT, '03-popconfirm.png') });

const popHtml = await page.evaluate(() => {
  const pops = [...document.querySelectorAll('.ant-popconfirm, .ant-popover')];
  return pops.map((p) => ({
    visible: p.offsetParent !== null || getComputedStyle(p).display !== 'none',
    cls: p.className,
    text: (p.innerText || '').slice(0, 200),
    buttons: [...p.querySelectorAll('button')].map((b) => b.innerText.trim()),
  }));
});
console.log('pop', JSON.stringify(popHtml, null, 2));

const ok = page.locator('.ant-popconfirm button, .ant-popover button').filter({ hasText: /Đồng ý|Xác nhận|OK|Yes|Xóa/i }).last();
if (await ok.isVisible().catch(() => false)) {
  console.log('click confirm', await ok.innerText());
  await ok.click({ force: true });
} else {
  console.log('NO_CONFIRM_BTN — try role');
  await page.getByRole('button', { name: /Đồng ý|Xác nhận|OK/i }).last().click({ force: true }).catch((e) => console.log('role fail', e.message));
}

await page.waitForTimeout(2500);
await page.screenshot({ path: path.join(OUT, '04-after-confirm.png') });
const countAfter = await page.locator('.ant-table-tbody .ant-table-row').filter({ hasText: /QA-AUTOTEST-CA/ }).count();
const stillSame = await page.locator('.ant-table-tbody .ant-table-row').filter({ hasText: label.slice(0, 40) }).count();

fs.writeFileSync(path.join(OUT, 'probe.json'), JSON.stringify({
  label, countBefore, countAfter, stillSame, popHtml, net,
}, null, 2));
console.log(JSON.stringify({ out: OUT, countBefore, countAfter, stillSame, net: net.slice(-8) }, null, 2));
await browser.close();

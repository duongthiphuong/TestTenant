import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const OUT = path.join(ROOT, 'results', '_probe-truong');
fs.mkdirSync(OUT, { recursive: true });

const line = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8')
  .split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
const p = line.split('|').map((s) => s.trim()).filter(Boolean);
const user = p[1], pass = p[2];

async function login(page) {
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  if (!/authserver|Account\/Login/i.test(page.url()) && await page.getByText('TỔNG QUAN').first().isVisible().catch(() => false)) return;
  if (!/authserver/i.test(page.url())) await page.goto(`${BASE}/auth/login`, { waitUntil: 'domcontentloaded' });
  await page.waitForURL(/authserver/i, { timeout: 60000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(user);
  await page.locator('#AuthLoginPassword').fill(pass);
  await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance/i, { timeout: 90000 });
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
  await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 20000 });
}

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
page.on('response', async (res) => {
  if (/api|odata|truong|school/i.test(res.url()) && res.request().method() !== 'GET') {
    console.log('RESP', res.status(), res.request().method(), res.url().slice(0, 120));
    try { console.log('  body', (await res.text()).slice(0, 300)); } catch {}
  }
});

await login(page);
await page.goto(`${BASE}/thiet-lap/truong`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(2000);
await page.screenshot({ path: path.join(OUT, '01-list.png') });
console.log('list text slice', (await page.locator('body').innerText()).slice(0, 400));

const them = page.getByRole('button', { name: /Thêm mới/i }).first();
console.log('Thêm mới visible', await them.isVisible().catch(() => false));
await them.click();
await page.waitForTimeout(1500);
await page.screenshot({ path: path.join(OUT, '02-form.png') });

const form = await page.evaluate(() => {
  const items = [...document.querySelectorAll('.ant-form-item, form .mb-3, [class*="form-item"]')].map((item) => {
    const label = (item.querySelector('label, .ant-form-item-label')?.innerText || '').trim();
    const req = !!(item.querySelector('.ant-form-item-required, .required') || /\*/.test(label));
    const inputs = [...item.querySelectorAll('input, textarea, select')].map((el) => ({
      tag: el.tagName, type: el.type, name: el.name, id: el.id, ph: el.placeholder, value: el.value,
      role: el.getAttribute('role'), cls: (el.className || '').toString().slice(0, 60),
    }));
    return { label, req, inputs };
  });
  const buttons = [...document.querySelectorAll('button')].map((b) => b.innerText.trim()).filter(Boolean);
  return { items, buttons, dialog: !!(document.querySelector('.ant-modal, [role=dialog]')) };
});
fs.writeFileSync(path.join(OUT, 'form.json'), JSON.stringify(form, null, 2));
console.log(JSON.stringify(form, null, 2));

const name = `QA-AUTOTEST-TRUONG-${Date.now()}`;
// fill all text inputs with name / code variants
const textInputs = page.locator('.ant-modal input:visible, [role=dialog] input:visible, form input:visible').filter({ hasNot: page.locator('[type=checkbox],[type=radio],[type=hidden]') });
const n = await textInputs.count();
console.log('visible text inputs', n);
for (let i = 0; i < n; i++) {
  const info = await textInputs.nth(i).evaluate((el) => ({ name: el.name, id: el.id, ph: el.placeholder, aria: el.getAttribute('aria-label') }));
  console.log(' fill', i, info);
  const val = /mã|code|ma/i.test(JSON.stringify(info)) ? name : name;
  await textInputs.nth(i).fill(val);
}

// selects
const sels = page.locator('.ant-modal .ant-select, [role=dialog] .ant-select, form .ant-select');
const sn = await sels.count();
console.log('selects', sn);
for (let i = 0; i < sn; i++) {
  await sels.nth(i).click();
  await page.waitForTimeout(400);
  const opt = page.locator('.ant-select-item-option:visible').first();
  if (await opt.isVisible().catch(() => false)) {
    console.log(' select opt', await opt.innerText());
    await opt.click();
  } else await page.keyboard.press('Escape');
}

await page.screenshot({ path: path.join(OUT, '03-filled.png') });
const luu = page.getByRole('button', { name: /Lưu|Đồng ý|Xác nhận/i }).last();
console.log('Lưu visible', await luu.isVisible().catch(() => false), await luu.innerText().catch(() => ''));
await luu.click();
await page.waitForTimeout(2500);
await page.screenshot({ path: path.join(OUT, '04-after-save.png') });
const after = await page.evaluate(() => ({
  text: (document.body.innerText || '').slice(0, 1000),
  alerts: [...document.querySelectorAll('.ant-message, .ant-notification, .ant-form-item-explain-error, .toast')].map((e) => e.innerText.trim()),
  modalOpen: !!(document.querySelector('.ant-modal:not(.ant-modal-hidden), [role=dialog]')),
}));
console.log('after save', JSON.stringify(after, null, 2));

await page.goto(`${BASE}/thiet-lap/truong`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
const search = page.getByPlaceholder(/tìm|search|nhập/i).first();
if (await search.isVisible().catch(() => false)) {
  await search.fill(name);
  await page.waitForTimeout(1000);
}
console.log('found on list?', (await page.locator('body').innerText()).includes(name));
await page.screenshot({ path: path.join(OUT, '05-search.png') });
await browser.close();
console.log('name used', name);

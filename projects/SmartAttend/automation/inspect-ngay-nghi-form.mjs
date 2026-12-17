import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const OUT = path.join(ROOT, 'results', 'repro-403-toan-so-2026-12-16T07-55-50', 'evidence');
fs.mkdirSync(OUT, { recursive: true });

const line = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8')
  .split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
const cred = line.split('|').map((s) => s.trim()).filter(Boolean);

const browser = await chromium.launch({ headless: true });
const page = await (await browser.newContext({
  ignoreHTTPSErrors: true,
  viewport: { width: 1440, height: 900 },
})).newPage();

const hits = [];
page.on('response', async (r) => {
  const u = r.url();
  const st = r.status();
  const m = r.request().method();
  if (/holiday|calendar|SchoolCalendar|leave|nghi/i.test(u)) {
    let body = '';
    try { body = (await r.text()).slice(0, 250); } catch { /* */ }
    console.log('API', st, m, u.slice(0, 200), body.replace(/\s+/g, ' ').slice(0, 120));
  }
  if (st >= 400 && !/\.(png|css|woff)/i.test(u)) {
    let body = '';
    try { body = (await r.text()).slice(0, 250); } catch { /* */ }
    hits.push(`${st} ${m} ${u.slice(0, 220)} | ${body.replace(/\s+/g, ' ').slice(0, 150)}`);
  }
});

await page.goto(BASE, { waitUntil: 'domcontentloaded' });
await page.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first().click();
await page.waitForURL(/authserver-qctech/i, { timeout: 45000 });
await page.locator('#LoginInput_UserNameOrEmailAddress').fill(cred[1]);
await page.locator('#AuthLoginPassword').fill(cred[2]);
await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
await page.waitForURL(/i-attendance/i, { timeout: 60000 });
await page.goto(`${BASE}/thiet-lap/lich-hoc`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(2000);

console.log('url', page.url());
console.log('h1', await page.locator('h1,h2').first().innerText().catch(() => ''));

await page.locator('.ant-select').first().click();
await page.waitForTimeout(500);
await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: /Tất cả các trường/ }).first().click({ force: true });
await page.waitForTimeout(2000);
await page.screenshot({ path: path.join(OUT, 'inspect-after-all-schools.png') });

const pageText = await page.evaluate(() => (document.body?.innerText || '').replace(/\s+/g, ' ').slice(0, 600));
console.log('PAGE', pageText);
const btns = await page.locator('button').allTextContents();
console.log('BTNS', btns.map((b) => b.replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, 20));

const add = page.locator('button').filter({ hasText: /Thêm ngày nghỉ|Thêm/i }).first();
console.log('add visible', await add.isVisible().catch(() => false), await add.isEnabled().catch(() => false));
if (!(await add.isVisible().catch(() => false))) {
  // thử tab
  await page.getByRole('tab', { name: /Ngày nghỉ/i }).click().catch(() => {});
  await page.waitForTimeout(1000);
}
await add.click({ timeout: 15000 });
await page.waitForTimeout(1200);

const modal = page.locator('.ant-modal:visible, [role=dialog]').last();
console.log('modal', await modal.isVisible().catch(() => false));
if (!(await modal.isVisible().catch(() => false))) {
  console.log('HITS', hits);
  await browser.close();
  process.exit(1);
}

const labels = await modal.locator('.ant-form-item').evaluateAll((items) => items.map((it) => {
  const lab = it.querySelector('.ant-form-item-label')?.innerText?.trim() || '';
  const hasSelect = !!it.querySelector('.ant-select');
  const hasInput = !!it.querySelector('input:not([type=hidden])');
  const hasPicker = !!it.querySelector('.ant-picker');
  const hasRadio = !!it.querySelector('.ant-radio-group, .ant-radio-wrapper');
  return { lab, hasSelect, hasInput, hasPicker, hasRadio, text: it.innerText.replace(/\s+/g, ' ').trim().slice(0, 120) };
}));
console.log('FORM_ITEMS', JSON.stringify(labels, null, 2));

const sels = modal.locator('.ant-form-item').filter({ has: page.locator('.ant-select') });
const sn = await sels.count();
for (let i = 0; i < sn; i++) {
  const lab = await sels.nth(i).locator('.ant-form-item-label').innerText().catch(() => '?');
  await sels.nth(i).locator('.ant-select').click();
  await page.waitForTimeout(400);
  const opts = await page.locator('.ant-select-dropdown:visible .ant-select-item-option').allTextContents();
  console.log(`SELECT[${lab.replace(/\s+/g, ' ').trim()}]`, opts.map((o) => o.replace(/\s+/g, ' ').trim()));
  // look for Toàn sở
  const toanso = page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: /Toàn sở|toàn sở|Toàn bộ sở|Sở/i });
  console.log('  has Toàn sở-ish', await toanso.count());
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);
}

// radio options
const radios = await modal.locator('.ant-radio-wrapper').allTextContents();
console.log('RADIOS', radios.map((x) => x.replace(/\s+/g, ' ').trim()));

await page.screenshot({ path: path.join(OUT, 'inspect-form.png') });

// Thử chọn Phạm vi = Toàn sở nếu có rồi Lưu
hits.length = 0;
const phamVi = modal.locator('.ant-form-item').filter({ hasText: /Phạm vi/i }).locator('.ant-select').first();
if (await phamVi.isVisible().catch(() => false)) {
  await phamVi.click();
  await page.waitForTimeout(400);
  const allOpts = await page.locator('.ant-select-dropdown:visible .ant-select-item-option').allTextContents();
  console.log('PHAM_VI_OPTS', allOpts.map((o) => o.replace(/\s+/g, ' ').trim()));
  const target = page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({
    hasText: /Toàn sở|Tất cả|Toàn bộ/i,
  }).first();
  if (await target.isVisible().catch(() => false)) {
    console.log('click pham vi', (await target.innerText()).trim());
    await target.click({ force: true });
  } else {
    await page.keyboard.press('Escape');
  }
}

const ts = Date.now();
await modal.locator('.ant-form-item').filter({ hasText: /Tên/i }).locator('input').first()
  .fill(`QA-AUTOTEST-TOANSO-${ts}`).catch(() => {});
const picker = modal.locator('.ant-picker').first();
if (await picker.isVisible().catch(() => false)) {
  await picker.click();
  await page.waitForTimeout(400);
  const cells = page.locator('.ant-picker-dropdown:visible .ant-picker-cell-in-view:not(.ant-picker-cell-disabled)');
  await cells.nth(5).click().catch(() => {});
  await cells.nth(7).click().catch(() => {});
}

await modal.locator('button').filter({ hasText: /^Lưu$/ }).first().click();
await page.waitForTimeout(3000);
await page.screenshot({ path: path.join(OUT, 'inspect-after-save-phamvi.png') });
console.log('TOAST', await page.locator('.ant-message, .ant-notification').allTextContents());
console.log('VAL', await page.locator('.ant-form-item-explain-error:visible').allTextContents());
console.log('HITS', hits);

await browser.close();

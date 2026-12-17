/**
 * Tái hiện: Lưu ngày nghỉ khi phạm vi = Tất cả / Toàn sở → 403 (#9286)
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const OUT = path.join(
  ROOT,
  'results',
  `repro-403-toan-so-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`,
);
fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });

function loadCred() {
  const line = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8')
    .split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const p = line.split('|').map((s) => s.trim()).filter(Boolean);
  return { alias: p[0], user: p[1], pass: p[2] };
}

async function login(page, user, pass) {
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first().click();
  await page.waitForURL(/authserver-qctech/i, { timeout: 45000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(user);
  await page.locator('#AuthLoginPassword').fill(pass);
  await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance\.ddns\.net/i, { timeout: 60000 });
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
  await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 25000 });
}

const cred = loadCred();
const browser = await chromium.launch({ headless: true });
const page = await (await browser.newContext({
  ignoreHTTPSErrors: true,
  viewport: { width: 1440, height: 900 },
})).newPage();

const net = [];
page.on('response', async (r) => {
  const u = r.url();
  const st = r.status();
  const m = r.request().method();
  const interesting = st >= 400
    || /holiday|SchoolCalendar|calendar|leave|absent|nghi/i.test(u);
  if (!interesting) return;
  if (/\.(png|css|woff|jpg)(\?|$)/i.test(u)) return;
  let body = '';
  try { body = (await r.text()).slice(0, 500); } catch { /* */ }
  let postData = '';
  try { postData = (r.request().postData() || '').slice(0, 500); } catch { /* */ }
  net.push({ status: st, method: m, url: u.slice(0, 300), body, postData });
});

await login(page, cred.user, cred.pass);
await page.goto(`${BASE}/thiet-lap/lich-hoc`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);

// Topbar → Tất cả các trường
await page.locator('.ant-select').first().click();
await page.waitForTimeout(500);
await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: /Tất cả các trường/ }).first().click({ force: true });
await page.waitForTimeout(1500);
const topScope = (await page.locator('.ant-select').first().innerText()).replace(/\s+/g, ' ').trim();
console.log('topScope', topScope);
await page.screenshot({ path: path.join(OUT, 'evidence', '01-top-all.png') });

await page.getByRole('tab', { name: /Ngày nghỉ/i }).first().click().catch(() => {});
await page.waitForTimeout(500);

const addBtn = page.locator('button').filter({ hasText: /Thêm ngày nghỉ/i }).first();
console.log('add enabled', await addBtn.isEnabled().catch(() => false));
await addBtn.click({ timeout: 10000 });
await page.waitForTimeout(1200);
const modal = page.locator('.ant-modal:visible').last();
await modal.waitFor({ state: 'visible', timeout: 10000 });

// Dump form
const items = await modal.locator('.ant-form-item').evaluateAll((els) => els.map((el) => ({
  lab: (el.querySelector('.ant-form-item-label')?.innerText || '').replace(/\s+/g, ' ').trim(),
  text: el.innerText.replace(/\s+/g, ' ').trim().slice(0, 160),
})));
console.log('FORM', JSON.stringify(items, null, 2));

// Phạm vi select — liệt kê + chọn Toàn sở nếu có
const phamVi = modal.locator('.ant-form-item').filter({ hasText: /Phạm vi/i }).locator('.ant-select').first();
let phamViOpts = [];
let phamViChosen = null;
if (await phamVi.isVisible().catch(() => false)) {
  await phamVi.click();
  await page.waitForTimeout(500);
  phamViOpts = (await page.locator('.ant-select-dropdown:visible .ant-select-item-option').allTextContents())
    .map((o) => o.replace(/\s+/g, ' ').trim());
  console.log('PHAM_VI_OPTS', phamViOpts);

  const preferRes = [
    /Toàn sở/i,
    /toàn sở/i,
    /Toàn bộ sở/i,
    /Tất cả các trường/i,
    /Tất cả trường/i,
    /Tất cả/i,
  ];
  for (const re of preferRes) {
    const o = page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: re }).first();
    if (await o.isVisible().catch(() => false)) {
      phamViChosen = (await o.innerText()).replace(/\s+/g, ' ').trim();
      await o.click({ force: true });
      break;
    }
  }
  if (!phamViChosen) {
    // đóng
    await page.keyboard.press('Escape');
  }
}
console.log('phamViChosen', phamViChosen);

// Tên + khoảng ngày
const ts = Date.now();
await modal.locator('.ant-form-item').filter({ hasText: /^Tên|Tên ngày/i }).locator('input').first()
  .fill(`QA-AUTOTEST-TOANSO-${ts}`)
  .catch(async () => {
    await modal.locator('input:not([readonly]):not([type=search]):not([disabled])').first()
      .fill(`QA-AUTOTEST-TOANSO-${ts}`);
  });

const picker = modal.locator('.ant-picker').first();
await picker.click();
await page.waitForTimeout(400);
const cells = page.locator('.ant-picker-dropdown:visible .ant-picker-cell-in-view:not(.ant-picker-cell-disabled)');
await cells.nth(5).click();
await cells.nth(8).click();
await page.waitForTimeout(300);

// Buổi nếu có
const buoi = modal.locator('.ant-form-item').filter({ hasText: /Buổi/i }).locator('.ant-select').first();
if (await buoi.isVisible().catch(() => false)) {
  await buoi.click();
  await page.waitForTimeout(300);
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').first().click({ force: true }).catch(() => {});
}

await page.screenshot({ path: path.join(OUT, 'evidence', '02-form-ready.png') });
net.length = 0;
await modal.locator('button').filter({ hasText: /^Lưu$/ }).first().click();
await page.waitForTimeout(4000);
await page.screenshot({ path: path.join(OUT, 'evidence', '03-after-save.png') });

const toast = (await page.locator('.ant-message, .ant-notification').allTextContents().catch(() => [])).join(' | ');
const val = (await page.locator('.ant-form-item-explain-error:visible').allTextContents().catch(() => [])).join(' | ');
const has403 = net.some((h) => h.status === 403);

const report = {
  topScope,
  form: items,
  phamViOpts,
  phamViChosen,
  toast,
  val,
  has403,
  net,
};
fs.writeFileSync(path.join(OUT, 'REPRO.json'), JSON.stringify(report, null, 2));
const md = [
  '# Tái hiện 403 — Toàn sở / Tất cả',
  '',
  `- Topbar: **${topScope}**`,
  `- Phạm vi form opts: ${JSON.stringify(phamViOpts)}`,
  `- Phạm vi đã chọn: **${phamViChosen || '(không đổi)'}**`,
  `- has403: **${has403}**`,
  `- toast: ${toast || '(không)'}`,
  `- validation: ${val || '(không)'}`,
  '',
  '## Network liên quan',
  ...net.map((h) => `- ${h.status} ${h.method} ${h.url}${h.postData ? `\n  - req: \`${h.postData.slice(0, 200)}\`` : ''}${h.body ? `\n  - res: \`${h.body.replace(/\s+/g, ' ').slice(0, 200)}\`` : ''}`),
  '',
  `Evidence: \`${OUT}/evidence/\``,
].join('\n');
fs.writeFileSync(path.join(OUT, 'REPRO.md'), md);
fs.writeFileSync(path.join(ROOT, 'results', 'REPRO-403-TOANSO-LATEST.md'), md);
console.log(JSON.stringify({ has403, toast, val, phamViOpts, phamViChosen, net: net.map((n) => `${n.status} ${n.method} ${n.url.slice(0, 100)}`) }, null, 2));
console.log('→', path.join(OUT, 'REPRO.md'));
await browser.close();
process.exit(has403 ? 0 : 2);

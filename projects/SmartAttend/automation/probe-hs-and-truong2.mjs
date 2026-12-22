import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const OUT = path.join(ROOT, 'results', '_probe-crud2');
fs.mkdirSync(OUT, { recursive: true });

const line = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8')
  .split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
const p = line.split('|').map((s) => s.trim()).filter(Boolean);
const user = p[1], pass = p[2];

async function login(page) {
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  if (/authserver|Account\/Login|\/auth\/login/i.test(page.url()) || !(await page.getByText('TỔNG QUAN').first().isVisible().catch(() => false))) {
    if (!/authserver/i.test(page.url())) await page.goto(`${BASE}/auth/login`, { waitUntil: 'domcontentloaded' });
    await page.waitForURL(/authserver/i, { timeout: 60000 });
    await page.locator('#LoginInput_UserNameOrEmailAddress').fill(user);
    await page.locator('#AuthLoginPassword').fill(pass);
    await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
    await page.waitForURL(/i-attendance/i, { timeout: 90000 });
    await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
  }
  await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 20000 });
}

async function dumpForm(page, tag) {
  await page.waitForTimeout(1200);
  await page.screenshot({ path: path.join(OUT, `${tag}.png`) });
  const data = await page.evaluate(() => {
    const root = document.querySelector('.ant-modal:not(.ant-modal-hidden), .ant-drawer-open, [role=dialog]') || document.body;
    const inputs = [...root.querySelectorAll('input, textarea, select')].map((el) => ({
      id: el.id, name: el.name, type: el.type, disabled: el.disabled,
      ph: el.placeholder, cls: (el.className||'').toString().slice(0,50),
      label: el.closest('.ant-form-item')?.querySelector('label')?.innerText || '',
    }));
    return {
      hasModal: !!document.querySelector('.ant-modal:not(.ant-modal-hidden)'),
      hasDrawer: !!document.querySelector('.ant-drawer-open'),
      title: (document.querySelector('.ant-modal-title, .ant-drawer-title, h2, h1')?.innerText || '').trim(),
      inputs,
      buttons: [...(document.querySelector('.ant-modal, .ant-drawer-open') || document.body).querySelectorAll('button')].map((b) => b.innerText.trim()).filter(Boolean).slice(0, 20),
    };
  });
  fs.writeFileSync(path.join(OUT, `${tag}.json`), JSON.stringify(data, null, 2));
  console.log(tag, JSON.stringify(data, null, 2));
  return data;
}

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
const posts = [];
page.on('response', async (res) => {
  const m = res.request().method();
  if (m === 'GET') return;
  if (!/attendance-api|sgddtlangson/i.test(res.url())) return;
  if (/hubs|negotiate|signalr/i.test(res.url())) return;
  let body = '';
  try { body = (await res.text()).slice(0, 400); } catch {}
  posts.push({ status: res.status(), method: m, url: res.url().slice(0, 160), body });
  console.log('API', m, res.status(), res.url().slice(0, 100));
});

await login(page);

// --- HS form ---
await page.goto(`${BASE}/khai-bao/khuon-mat`, { waitUntil: 'domcontentloaded' });
await page.getByRole('button', { name: /Thêm mới/i }).first().waitFor({ timeout: 15000 });
await page.getByRole('button', { name: /Thêm mới/i }).first().click();
await dumpForm(page, 'hs-form');

// --- Truong create x2 (như A_SA_08) ---
await page.keyboard.press('Escape');
await page.goto(`${BASE}/thiet-lap/truong`, { waitUntil: 'domcontentloaded' });
await page.getByRole('button', { name: /Thêm mới/i }).first().waitFor({ timeout: 15000 });
await page.getByRole('button', { name: /Thêm mới/i }).first().click();
const name = `QA-AUTOTEST-TRUONG-${Date.now()}-R`;
await page.locator('.ant-modal:visible #name, [role=dialog] #name').fill(name);
await page.locator('.ant-modal:visible button, [role=dialog] button').filter({ hasText: /^Lưu$/ }).click();
await page.waitForTimeout(2500);
await page.screenshot({ path: path.join(OUT, 'truong-after-save.png') });
console.log('toast/errors', await page.locator('.ant-message, .ant-notification, .ant-form-item-explain-error').allTextContents().catch(() => []));
await page.goto(`${BASE}/thiet-lap/truong`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1000);
const search = page.getByPlaceholder(/tìm|mã|tên/i).first();
if (await search.isVisible().catch(() => false)) {
  await search.fill(name);
  await page.getByRole('button', { name: /Tìm kiếm/i }).first().click().catch(() => {});
  await page.waitForTimeout(1000);
}
const body = await page.locator('body').innerText();
console.log('found', name, body.includes(name));
console.log('table sample', body.slice(body.indexOf('Trường học'), body.indexOf('Trường học') + 500));
await page.screenshot({ path: path.join(OUT, 'truong-search.png') });

// cleanup if found
if (body.includes(name)) {
  const row = page.locator('tr').filter({ hasText: name }).first();
  await row.locator('button, a').filter({ hasText: /Xóa/i }).first().click().catch(async () => {
    await row.locator('.anticon-delete, [aria-label*=delete i]').first().click();
  });
  await page.waitForTimeout(500);
  await page.getByRole('button', { name: /Đồng ý|Xác nhận|Xóa|OK/i }).last().click().catch(() => {});
  await page.waitForTimeout(1000);
}

fs.writeFileSync(path.join(OUT, 'api-posts.json'), JSON.stringify(posts, null, 2));
await browser.close();

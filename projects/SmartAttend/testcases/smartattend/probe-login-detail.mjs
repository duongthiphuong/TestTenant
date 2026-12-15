import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const SHOT = path.join(__dirname, 'probe-shots');

function loadCred() {
  const line = fs.readFileSync(path.join(__dirname, '../../account.md'), 'utf8')
    .split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const parts = line.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: parts[1], pass: parts[2] };
}

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
const { user, pass } = loadCred();

await page.goto(BASE, { waitUntil: 'networkidle', timeout: 90000 });

// Click header Đăng nhập
await page.getByRole('button', { name: 'Đăng nhập' }).first().click();
await page.waitForTimeout(1500);
await page.screenshot({ path: path.join(SHOT, '01-login-modal.png'), fullPage: true });

const html = await page.evaluate(() => {
  const dlg = document.querySelector('[role="dialog"], .modal, .ant-modal, .el-dialog, .MuiModal-root')
    || document.body;
  return {
    dialogHtml: (dlg.innerHTML || '').slice(0, 8000),
    text: (dlg.innerText || '').slice(0, 2000),
    allButtons: [...document.querySelectorAll('button')].map((b) => b.innerText.trim()).filter(Boolean),
    forms: [...document.querySelectorAll('form')].map((f) => ({
      action: f.action, method: f.method, id: f.id, cls: f.className,
    })),
  };
});
fs.writeFileSync(path.join(__dirname, 'probe-login-modal.json'), JSON.stringify(html, null, 2));
console.log('TEXT:\n', html.text);
console.log('BUTTONS', html.allButtons);
console.log('FORMS', html.forms);

// Thử điền và xem network
page.on('request', (r) => {
  if (['xhr', 'fetch', 'document'].includes(r.resourceType())) {
    console.log('REQ', r.method(), r.url().slice(0, 160));
  }
});

await page.locator('input[type="password"]:visible').first().waitFor({ timeout: 8000 }).catch(() => {});
const inputs = page.locator('input:visible');
console.log('visible inputs', await inputs.count());
for (let i = 0; i < await inputs.count(); i++) {
  const info = await inputs.nth(i).evaluate((e) => ({ type: e.type, name: e.name, ph: e.placeholder, id: e.id }));
  console.log(' input', i, info);
}

if (await page.locator('input[type="password"]:visible').count()) {
  await page.locator('input[type="text"]:visible, input:not([type]):visible').first().fill(user);
  await page.locator('input[type="password"]:visible').first().fill(pass);
  await page.screenshot({ path: path.join(SHOT, '01b-filled.png') });

  // Click nút submit trong vùng modal nếu có — tránh VNeID
  const candidates = page.locator('button:visible');
  for (let i = 0; i < await candidates.count(); i++) {
    const t = (await candidates.nth(i).innerText()).trim();
    console.log('visible btn', i, JSON.stringify(t));
  }
}

await browser.close();

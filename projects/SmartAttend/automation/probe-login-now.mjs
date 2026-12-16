import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const OUT = path.join(ROOT, 'results', '_probe-login');
fs.mkdirSync(OUT, { recursive: true });

const line = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8')
  .split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
const p = line.split('|').map((s) => s.trim()).filter(Boolean);
const user = p[1];
const pass = p[2];

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
page.on('framenavigated', (f) => {
  if (f === page.mainFrame()) console.log('NAV', page.url());
});

await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 90000 });
console.log('after goto', page.url());
await page.screenshot({ path: path.join(OUT, '00-landing.png') });
const btns = await page.evaluate(() => [...document.querySelectorAll('button,a')].map((b) => (b.innerText || '').trim()).filter(Boolean).slice(0, 40));
console.log('btns', btns);

const loginBtn = page.getByRole('button', { name: /Đăng nhập/i }).first();
console.log('loginBtn visible', await loginBtn.isVisible().catch(() => false));
if (await loginBtn.isVisible().catch(() => false)) {
  await loginBtn.click();
} else {
  await page.getByText(/Đăng nhập/i).first().click();
}
await page.waitForTimeout(3000);
console.log('after click', page.url());
await page.screenshot({ path: path.join(OUT, '01-after-click.png') });

const info = await page.evaluate(() => ({
  url: location.href,
  hasUser: !!document.querySelector('#LoginInput_UserNameOrEmailAddress'),
  hasPass: !!document.querySelector('#AuthLoginPassword, input[type=password]'),
  iframes: [...document.querySelectorAll('iframe')].map((i) => i.src),
  text: (document.body?.innerText || '').slice(0, 800),
  inputs: [...document.querySelectorAll('input')].map((i) => ({ type: i.type, id: i.id, name: i.name, ph: i.placeholder })),
}));
console.log(JSON.stringify(info, null, 2));
fs.writeFileSync(path.join(OUT, 'info.json'), JSON.stringify(info, null, 2));

// nếu popup/window
const pages = browser.contexts()[0].pages();
console.log('pages', pages.length, pages.map((x) => x.url()));

await browser.close();

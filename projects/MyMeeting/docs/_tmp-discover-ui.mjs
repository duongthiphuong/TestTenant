import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

const accountText = fs.readFileSync(
  'C:/Users/qctec/Downloads/QC/projects/MyMeeting/account.md',
  'utf8',
);
const m = accountText.match(
  /user_QC:\s*\n\s*Email:\s*([^\n]+)\s*\n\s*Password:\s*([^\n]+)/,
);
if (!m) throw new Error('no user_QC');
const email = m[1].trim();
const password = m[2].trim();

const outDir = 'C:/Users/qctec/Downloads/QC/projects/MyMeeting/docs/_shots';
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  ignoreHTTPSErrors: true,
  viewport: { width: 1440, height: 900 },
});
const page = await context.newPage();
page.setDefaultTimeout(90000);

await page.goto('https://mymeeting.vn/', { waitUntil: 'domcontentloaded' });
const landing = await page.locator('body').innerText();
fs.writeFileSync(path.join(outDir, '00-landing.txt'), landing.slice(0, 4000), 'utf8');
await page.screenshot({ path: path.join(outDir, '00-landing.png') });

const btn = page.getByRole('button', { name: /dùng thử ngay|bắt đầu/i }).first();
if (await btn.count()) await btn.click();
await page.waitForURL(/Account\/Login|connect\/authorize|dashboard/i, { timeout: 60000 });
await page.screenshot({ path: path.join(outDir, '01-login.png') });

if (page.url().match(/Account\/Login|connect\/authorize/i)) {
  await page.fill('#LoginInput_UserNameOrEmailAddress', email);
  await page.fill('#LoginInput_Password', password);
  await page.locator('button[type=submit]').click();
  await page.waitForURL(/mymeeting\.vn/i, { timeout: 90000 });
}

for (let i = 0; i < 30; i++) {
  if (!page.url().includes('mymeeting.vn') || page.url().includes(':8443')) {
    await page.goto('https://mymeeting.vn/dashboard', { waitUntil: 'domcontentloaded' }).catch(() => {});
  }
  const ready = await page.evaluate(() => {
    for (let j = 0; j < localStorage.length; j++) {
      const k = localStorage.key(j);
      if (k && k.startsWith('oidc.user:')) return true;
    }
    return location.pathname.includes('dashboard');
  });
  if (ready && page.url().includes('/dashboard')) break;
  await page.waitForTimeout(1000);
}

await page.waitForTimeout(2000);
fs.writeFileSync(path.join(outDir, '02-url.txt'), page.url(), 'utf8');
await page.screenshot({ path: path.join(outDir, '02-dashboard.png'), fullPage: true });

const nav = await page.evaluate(() => {
  const items = [];
  for (const a of document.querySelectorAll('a')) {
    const text = (a.innerText || '').replace(/\s+/g, ' ').trim();
    if (!text && !a.getAttribute('href')) continue;
    items.push({ text: text.slice(0, 120), href: a.getAttribute('href') || '' });
  }
  return items;
});
fs.writeFileSync(path.join(outDir, '03-links.json'), JSON.stringify(nav, null, 2), 'utf8');
const body = await page.locator('body').innerText();
fs.writeFileSync(path.join(outDir, '03-body.txt'), body.slice(0, 8000), 'utf8');
console.log('url', page.url());
console.log('links', nav.length);
await browser.close();

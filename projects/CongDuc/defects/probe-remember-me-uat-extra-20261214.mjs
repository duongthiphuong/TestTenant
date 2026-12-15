import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const targets = [
  'https://congduclangson.ddns.net/denkycung/Admin/Login',
  'https://congduclangson.ddns.net/Admin/Login',
  'https://congduclangson.ddns.net/admin/Login',
  'https://congduclangson.ddns.net/Login',
];

const browser = await chromium.launch({ headless: true });
const out = [];
for (const url of targets) {
  const page = await browser.newPage();
  try {
    const res = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForTimeout(1000);
    const info = await page.evaluate(() => ({
      href: location.href,
      title: document.title,
      hasRemember: !!document.querySelector('#LoginForm_RememberMe'),
      hasUser: !!document.querySelector('#UserName, input[name="UserName"], input[name="LoginForm.UserName"], #LoginForm_UserName'),
      inputs: [...document.querySelectorAll('input')].map((i) => ({ id: i.id, name: i.name, type: i.type })).slice(0, 15),
      bodyText: document.body?.innerText?.slice(0, 200),
    }));
    out.push({ requested: url, status: res?.status(), ...info });
  } catch (e) {
    out.push({ requested: url, error: String(e.message || e).slice(0, 300) });
  }
  await page.close();
}
await browser.close();
fs.writeFileSync(path.join(dir, '_probe-remember-extra.json'), JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));

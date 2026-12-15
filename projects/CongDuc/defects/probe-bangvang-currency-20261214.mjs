/** Probe currency unit đ vs VNĐ on public + admin Bang vang */
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'https://congduclangson.ddns.net/denkycung';
const pages = [
  { name: 'public_bang_vang', path: '/bang-vang', login: false },
  { name: 'admin_bang_vang', path: '/Admin/Merit/CongDuc/BangVang', login: true },
];

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();

async function login() {
  await page.goto(`${BASE}/Login`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.fill('#LoginForm_UserName', 'admin');
  await page.fill('#LoginForm_Password', 'AdminLS@1212');
  const rem = page.locator('#LoginForm_RememberMe');
  if (await rem.count()) await rem.check({ force: true }).catch(() => {});
  await page.locator('button[type="submit"], input[type="submit"]').first().click();
  await page.waitForTimeout(2500);
}

const out = [];
for (const p of pages) {
  if (p.login) await login();
  await page.goto(`${BASE}${p.path}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1200);
  const info = await page.evaluate(() => {
    const body = document.body?.innerText || '';
    const moneyish = [...document.querySelectorAll('td, span, div, strong, b')]
      .map((el) => (el.innerText || '').trim().replace(/\s+/g, ' '))
      .filter((t) => t.length > 0 && t.length < 40 && /\d/.test(t) && /(đ|VNĐ|VND|₫)/i.test(t))
      .slice(0, 40);
    const hasDongOnly = moneyish.some((t) => /(^|[^A-Za-z])đ(\s|$)/.test(t) || /\d[\d.,]*\s*đ\b/.test(t));
    const hasVnd = moneyish.some((t) => /VNĐ|VND|₫/i.test(t));
    return {
      href: location.href,
      title: document.title,
      moneyish,
      hasDongOnly,
      hasVnd,
      sampleBody: body.match(/.{0,20}\d[\d.,]*\s*đ.{0,20}|.{0,20}\d[\d.,]*\s*VNĐ.{0,20}/gi)?.slice(0, 15) || [],
    };
  });
  await page.screenshot({ path: path.join(dir, `_shot_currency_${p.name}.png`), fullPage: false });
  out.push({ ...p, ...info, status: info.hasDongOnly ? 'FAIL_DONG' : info.hasVnd ? 'PASS_VND' : 'CHECK' });
  console.log(p.name, out.at(-1).status, info.sampleBody?.slice(0, 5), info.moneyish?.slice(0, 8));
}
await browser.close();
fs.writeFileSync(path.join(dir, '_probe-bangvang-currency-20261214.json'), JSON.stringify(out, null, 2));
console.log(JSON.stringify(out.map((o) => ({ name: o.name, status: o.status, sample: o.sampleBody, money: o.moneyish?.slice(0, 12) })), null, 2));

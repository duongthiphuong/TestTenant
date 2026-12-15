/** Click mdr__text date-range UI and inspect popup locale */
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'https://congduclangson.ddns.net/denkycung';
const pages = [
  { name: 'CongDuc', path: '/Admin/Merit/CongDuc/CongDuc' },
  { name: 'Thu', path: '/Admin/Merit/CongDuc/Thu' },
  { name: 'Chi', path: '/Admin/Merit/CongDuc/Chi' },
  { name: 'PaymentEvents', path: '/Admin/PaymentEvents' },
  { name: 'public_bang_vang', path: '/bang-vang' },
];

const browser = await chromium.launch({ headless: true });
const page = await (await browser.newContext({ locale: 'en-US', viewport: { width: 1440, height: 900 } })).newPage();
await page.goto(`${BASE}/Login`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.fill('#LoginForm_UserName', 'admin');
await page.fill('#LoginForm_Password', 'AdminLS@1212');
await page.locator('#LoginForm_RememberMe').check({ force: true }).catch(() => {});
await page.locator('button[type="submit"], input[type="submit"]').first().click();
await page.waitForTimeout(2500);

const out = [];
for (const p of pages) {
  const item = { name: p.name, path: p.path };
  await page.goto(`${BASE}${p.path}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1000);

  item.mdr = await page.evaluate(() => {
    const root = document.querySelector('.mdr, [class*="mdr"]');
    const text = document.querySelector('.mdr__text');
    const scripts = [...document.scripts].map((s) => s.src).filter((s) => /mdr|date|picker|flatpickr|litepicker/i.test(s));
    return {
      hasMdr: !!document.querySelector('.mdr__text, .cd-date-input'),
      mdrHtml: root?.outerHTML?.slice(0, 500) || null,
      textPlaceholder: text?.placeholder || null,
      nearbyHtml: text?.closest('div')?.outerHTML?.slice(0, 800) || null,
      scripts,
    };
  });

  // Click the visible range text / calendar area
  const clickTargets = ['.mdr__text', '.mdr', 'input[type="date"]'];
  for (const sel of clickTargets) {
    const loc = page.locator(sel).first();
    if (!(await loc.count())) continue;
    try {
      await loc.click({ force: true, timeout: 2000 });
      await page.waitForTimeout(700);
      break;
    } catch {}
  }

  // Also try pressing to open native picker and screenshot
  item.afterClick = await page.evaluate(() => {
    const popups = [...document.querySelectorAll('body *')].filter((el) => {
      const c = String(el.className || '');
      if (!/mdr|picker|calendar|popover|dropdown|litepicker|flatpickr|daterange/i.test(c)) return false;
      const s = getComputedStyle(el);
      return s.display !== 'none' && s.visibility !== 'hidden' && (el.offsetWidth > 50 || el.offsetHeight > 50);
    }).slice(0, 15).map((el) => ({
      className: String(el.className).slice(0, 120),
      text: (el.innerText || '').trim().slice(0, 400),
      tag: el.tagName,
    }));
    return {
      popups,
      bodyHasMmDdYyyy: /mm\/dd\/yyyy/i.test(document.body.innerText),
      activeOuter: document.activeElement?.outerHTML?.slice(0, 300) || null,
    };
  });

  await page.screenshot({ path: path.join(dir, `_shot_mdr_${p.name}.png`), fullPage: false });
  item.shot = `_shot_mdr_${p.name}.png`;
  out.push(item);
  console.log(p.name, 'mdr', !!item.mdr?.textPlaceholder, 'popups', item.afterClick?.popups?.length, 'placeholder', item.mdr?.textPlaceholder);
}

await browser.close();
fs.writeFileSync(path.join(dir, '_probe-mdr-calendar-uat-20261214.json'), JSON.stringify(out, null, 2));
console.log(JSON.stringify(out.map((o) => ({
  name: o.name,
  placeholder: o.mdr?.textPlaceholder,
  scripts: o.mdr?.scripts,
  popups: o.afterClick?.popups,
  active: o.afterClick?.activeOuter,
  mmdd: o.afterClick?.bodyHasMmDdYyyy,
})), null, 2));

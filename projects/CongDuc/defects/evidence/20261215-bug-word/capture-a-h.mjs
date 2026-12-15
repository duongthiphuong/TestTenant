import { chromium, devices } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = __dirname;
const BASE = 'https://congduc-qc.qchub.vn';
const accountMd = fs.readFileSync(path.resolve(__dirname, '../../../account.md'), 'utf8');
const qcParts = accountMd
  .split(/\r?\n/)
  .find((l) => l.includes('host_admin_qc'))
  .split('|')
  .map((s) => s.replace(/`/g, '').trim());

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ ...devices['iPhone 14'], locale: 'vi-VN' });
const page = await context.newPage();

await page.goto(`${BASE}/Login`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.locator('#LoginForm_UserName').fill(qcParts[2]);
await page.locator('#LoginForm_Password').fill(qcParts[3]);
await page.locator('button:has-text("Đăng nhập")').click();
await page.waitForTimeout(2000);

await page.goto(`${BASE}/Admin/Users/Index`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(1200);

const dump = await page.evaluate(() => {
  const menus = [...document.querySelectorAll('.dropdown-menu')].map((m, i) => ({
    i,
    text: m.innerText.replace(/\s+/g, ' ').trim().slice(0, 200),
    html: m.innerHTML.slice(0, 500),
    parent: m.parentElement?.className,
  }));
  const buttons = [...document.querySelectorAll('button.dropdown-toggle, a.dropdown-toggle')].map((b) => ({
    text: (b.innerText || '').trim().slice(0, 40),
    id: b.id,
    cls: b.className,
    visible: !!(b.offsetWidth || b.offsetHeight),
  }));
  return { menus, buttons, bodyHas: {
    changePassword: /Change password/i.test(document.body.innerText),
    disable: /\bDisable\b/i.test(document.body.innerText),
    view: /\bView\b/.test(document.body.innerText),
    item: /\bitem\b/i.test(document.body.innerText),
  }};
});
fs.writeFileSync(path.join(OUT, 'A-dom.json'), JSON.stringify(dump, null, 2));
console.log(JSON.stringify(dump, null, 2));

// force-show every dropdown that mentions password/disable/xóa
await page.evaluate(() => {
  [...document.querySelectorAll('.dropdown-menu')].forEach((m) => {
    if (/Change password|Disable|Xóa|Edit|View/i.test(m.innerText)) {
      m.classList.add('show');
      m.style.display = 'block';
      m.style.position = 'static';
      m.parentElement?.classList.add('show');
    }
  });
});
await page.waitForTimeout(300);
await page.screenshot({ path: path.join(OUT, 'A-users-thao-tac-en.png'), fullPage: true });
console.log('shot A full');

// H: inspect select styling / chevron pseudo
await page.goto(`${BASE}/cong-khai-thu-chi`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(1200);
const h = await page.evaluate(() => {
  const sel = document.querySelector('select');
  if (!sel) return null;
  const wrap = sel.parentElement;
  const style = getComputedStyle(sel);
  const wrapStyle = wrap ? getComputedStyle(wrap) : null;
  // look for absolute positioned arrows near select
  const selRect = sel.getBoundingClientRect();
  const near = [...document.querySelectorAll('svg, i, span, div')].filter((el) => {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return false;
    const nearY = Math.abs(r.y - selRect.y) < 40;
    const toRight = r.x >= selRect.right - 10 && r.x < selRect.right + 40;
    return nearY && toRight;
  }).map((el) => {
    const r = el.getBoundingClientRect();
    return {
      tag: el.tagName,
      cls: el.className?.toString?.().slice(0, 80),
      text: (el.innerText || '').slice(0, 20),
      rect: { x: r.x, y: r.y, w: r.width, h: r.height },
      outside: r.x + r.width > selRect.right + 2,
    };
  });
  return {
    appearance: style.appearance || style.webkitAppearance,
    background: style.backgroundImage,
    paddingRight: style.paddingRight,
    width: selRect.width,
    right: selRect.right,
    wrapClass: wrap?.className,
    wrapBg: wrapStyle?.backgroundImage,
    near,
  };
});
fs.writeFileSync(path.join(OUT, 'H-chevron.json'), JSON.stringify(h, null, 2));
console.log('H', JSON.stringify(h, null, 2));

// mark elements outside select
await page.evaluate(() => {
  const sel = document.querySelector('select');
  if (!sel) return;
  const selRect = sel.getBoundingClientRect();
  sel.style.outline = '2px solid orange';
  [...document.querySelectorAll('svg, i, span, div')].forEach((el) => {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const nearY = Math.abs(r.y - selRect.y) < 40;
    const toRight = r.x >= selRect.right - 5 && r.x < selRect.right + 50;
    if (nearY && toRight) {
      el.style.outline = '3px solid red';
    }
  });
});
await page.screenshot({ path: path.join(OUT, 'H-thuchi-dropdown-marked.png'), fullPage: false });

await browser.close();

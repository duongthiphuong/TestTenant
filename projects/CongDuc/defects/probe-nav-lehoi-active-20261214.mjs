/**
 * Menu Lễ hội: kiểm tra item nào đang active/focus trên header.
 */
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'https://congduclangson.ddns.net/denkycung';

function navSnapshot() {
  const roots = [
    ...document.querySelectorAll('header nav, nav, .navbar, .main-nav, #main-nav, .site-nav, header'),
  ];
  const seen = new Set();
  const items = [];
  for (const root of roots) {
    for (const a of root.querySelectorAll('a')) {
      if (seen.has(a)) continue;
      seen.add(a);
      const text = (a.innerText || a.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ');
      if (!text || text.length > 60) continue;
      const cls = String(a.className || '');
      const parentCls = String(a.parentElement?.className || '');
      const aria = a.getAttribute('aria-current') || '';
      const style = getComputedStyle(a);
      const parentStyle = a.parentElement ? getComputedStyle(a.parentElement) : null;
      const looksActive =
        /active|current|selected|is-active|nav-active|menu-active/i.test(`${cls} ${parentCls}`) ||
        aria === 'page' ||
        aria === 'true';
      items.push({
        text: text.slice(0, 40),
        href: a.getAttribute('href') || '',
        cls: cls.slice(0, 120),
        parentCls: parentCls.slice(0, 120),
        aria,
        looksActive,
        color: style.color,
        fontWeight: style.fontWeight,
        borderBottom: style.borderBottom,
        parentBorderBottom: parentStyle?.borderBottom || '',
        bg: style.backgroundColor,
      });
    }
  }
  return items.filter((x) =>
    /trang chủ|giới thiệu|tin tức|lễ hội|thư viện|bản đồ|bảng vàng|công khai|liên hệ|công đức/i.test(x.text),
  );
}

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();

const out = { base: BASE, steps: [] };

// 1) Home → click Lễ hội
await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(800);
out.steps.push({ step: 'home', url: page.url(), nav: await page.evaluate(navSnapshot) });

const leHoi = page.locator('header a, nav a, .navbar a').filter({ hasText: /^\s*Lễ hội\s*$/i }).first();
const tinTuc = page.locator('header a, nav a, .navbar a').filter({ hasText: /^\s*Tin tức\s*$/i }).first();

out.hasLeHoi = (await leHoi.count()) > 0;
out.hasTinTuc = (await tinTuc.count()) > 0;

if (await leHoi.count()) {
  await leHoi.click();
  await page.waitForLoadState('domcontentloaded').catch(() => {});
  await page.waitForTimeout(1200);
}

out.steps.push({
  step: 'after_click_le_hoi',
  url: page.url(),
  nav: await page.evaluate(navSnapshot),
});

await page.screenshot({ path: path.join(dir, '_shot_nav_lehoi_header_20261214.png'), fullPage: false });
await page.locator('header, nav, .navbar').first().screenshot({
  path: path.join(dir, '_shot_nav_lehoi_nav_only_20261214.png'),
}).catch(() => {});

// Also direct URL
await page.goto(`${BASE}/tin-tuc/le-hoi`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(1000);
out.steps.push({
  step: 'direct_le_hoi_url',
  url: page.url(),
  nav: await page.evaluate(navSnapshot),
});
await page.screenshot({ path: path.join(dir, '_shot_nav_lehoi_direct_20261214.png'), fullPage: false });

// Compare tin-tuc page for contrast
await page.goto(`${BASE}/tin-tuc`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(800);
out.steps.push({
  step: 'tin_tuc_page',
  url: page.url(),
  nav: await page.evaluate(navSnapshot),
});

const after = out.steps.find((s) => s.step === 'after_click_le_hoi');
const tin = after?.nav?.find((n) => /tin tức/i.test(n.text));
const le = after?.nav?.find((n) => /lễ hội/i.test(n.text));
out.verdict = {
  urlIsLeHoi: /le-hoi|lễ-hội|lehoi/i.test(after?.url || ''),
  tinTucLooksActive: !!tin?.looksActive,
  leHoiLooksActive: !!le?.looksActive,
  tin,
  le,
  bug:
    /le-hoi|lễ-hội|lehoi/i.test(after?.url || '') &&
    !!tin?.looksActive &&
    !le?.looksActive,
};

fs.writeFileSync(path.join(dir, '_probe-nav-lehoi-active-20261214.json'), JSON.stringify(out, null, 2));
console.log(JSON.stringify(out.verdict, null, 2));
console.log('url', after?.url);
await browser.close();

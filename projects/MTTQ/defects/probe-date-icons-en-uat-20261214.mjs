/**
 * Đếm icon lịch trong ô Syncfusion + xác nhận tháng EN trên các màn filter/form.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '../../..');
const { chromium } = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'))(
  'playwright',
);
const BASE = 'https://ubmattran-caobang.ddns.net';
const OUT = path.join(HERE, '_shots-date-filter-20261214');

function adminPass() {
  const lines = fs.readFileSync(path.join(REPO, 'projects/MTTQ/account.md'), 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const cells = line.split('|').map((s) => s.trim());
    if (cells[1] === '`admin`' && cells[3] === '`ADMIN_SUPER`') return cells[2].replace(/`/g, '');
  }
  return '';
}

const PAGES = [
  { name: 'Admin Home', path: '/admin/Home' },
  { name: 'Hồ sơ kiến nghị', path: '/admin/Petitions' },
  { name: 'Báo cáo', path: '/admin/Reports' },
  { name: 'CreateManual', path: '/admin/Petitions/CreateManual' },
  { name: 'Public', path: '/' },
];

const browser = await chromium.launch({ headless: true });
const page = await (
  await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: true })
).newPage();

await page.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.fill('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]', 'admin');
await page.fill('#LoginInput_Password, input[name="LoginInput.Password"]', adminPass());
await page.locator('button[type="submit"]').first().click();
await page.waitForTimeout(2000);

const results = [];

for (const meta of PAGES) {
  await page.goto(`${BASE}${meta.path}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1000);

  // Public: try expand filter
  if (meta.path === '/') {
    await page.locator('text=Bộ lọc, text=Lọc, button:has-text("Lọc"), .filter').first().click({ timeout: 2000 }).catch(() => {});
    await page.waitForTimeout(500);
  }

  const data = await page.evaluate(() => {
    const isVisible = (el) => {
      const st = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return st.display !== 'none' && st.visibility !== 'hidden' && r.width > 0 && r.height > 0;
    };

    const wraps = [...document.querySelectorAll('.e-date-wrapper, .e-date-range-wrapper, .e-datetime-wrapper')].filter(isVisible);
    return wraps.map((w, idx) => {
      const input = w.querySelector('input');
      const allIcons = [...w.querySelectorAll('*')].filter((n) => {
        if (!isVisible(n)) return false;
        const cls = String(n.className || '');
        const tag = n.tagName;
        const bg = getComputedStyle(n).backgroundImage || '';
        const before = getComputedStyle(n, '::before').content || '';
        const after = getComputedStyle(n, '::after').content || '';
        const hasIconClass = /e-date-icon|e-range-icon|e-input-group-icon|calendar|date-icon/i.test(cls);
        const hasBgIcon = /url\(/i.test(bg) && /date|calendar|icon/i.test(cls + bg);
        const hasPseudo = /date|calendar|\\\\e9/i.test(before + after) || (before && before !== 'none' && before !== '""' && /e-icons|e-date|e-range/.test(cls));
        // Syncfusion icons often use ::before font glyph on .e-icons
        const isEIcon = /e-icons/.test(cls) && (before !== 'none' && before !== 'normal' && before !== '""' || hasIconClass);
        return hasIconClass || isEIcon || (tag === 'SPAN' && /e-input-group-icon/.test(cls));
      });

      // Deduplicate nested
      const topIcons = allIcons.filter((n) => !allIcons.some((o) => o !== n && o.contains(n)));

      const label =
        input?.placeholder ||
        (input?.id ? document.querySelector(`label[for="${input.id}"]`)?.innerText?.trim() : '') ||
        w.closest('.mb-3, .form-group, .col, .filter-item, .cv-filter')?.querySelector('label')?.innerText?.trim() ||
        `wrap-${idx}`;

      return {
        label: String(label).slice(0, 80),
        inputId: input?.id || '',
        className: String(w.className).slice(0, 140),
        iconCount: topIcons.length,
        iconDetail: topIcons.map((n) => ({
          tag: n.tagName,
          className: String(n.className).slice(0, 100),
          before: (getComputedStyle(n, '::before').content || '').slice(0, 40),
          w: Math.round(n.getBoundingClientRect().width),
        })),
      };
    });
  });

  // Open picker and read month title
  let popup = { months: [], enMonths: [], text: '' };
  const openSel = page.locator('.e-date-range-wrapper input, .e-date-wrapper input').first();
  if ((await openSel.count()) > 0) {
    await openSel.click({ force: true }).catch(() => {});
    await page.waitForTimeout(700);
    popup = await page.evaluate(() => {
      const titles = [...document.querySelectorAll('.e-title, .e-day-header, .e-calendar .e-header .e-title, .e-daterangepicker .e-title')]
        .map((el) => (el.innerText || '').trim())
        .filter(Boolean);
      const text = [...document.querySelectorAll('.e-daterangepicker.e-popup-open, .e-datepicker.e-popup-open, .e-popup-open .e-calendar, .e-calendar')]
        .filter((el) => el.getBoundingClientRect().height > 50)
        .map((el) => el.innerText || '')
        .join('\n')
        .slice(0, 1500);
      const enMonths = (text.match(/\b(January|February|March|April|May|June|July|August|September|October|November|December)\b/g) || []);
      return { months: titles, enMonths: [...new Set(enMonths)], text: text.slice(0, 600) };
    });
    const shot = path.join(OUT, `icons_${meta.name.replace(/\s+/g, '_')}.png`);
    await page.screenshot({ path: shot, fullPage: false });
    await page.keyboard.press('Escape').catch(() => {});
  }

  const dup = data.filter((d) => d.iconCount >= 2);
  const failEn = popup.enMonths.length > 0;
  results.push({
    name: meta.name,
    path: meta.path,
    wrappers: data,
    dupIcon: dup,
    failEn,
    enMonths: popup.enMonths,
    monthTitles: popup.months,
    popupSample: popup.text.slice(0, 300),
    status: data.length === 0 ? 'NO_DATE' : failEn || dup.length ? 'FAIL' : 'PASS',
  });
  console.log(
    (failEn || dup.length ? 'FAIL' : data.length ? 'PASS' : 'NO_DATE').padEnd(8),
    meta.path.padEnd(36),
    `wrap=${data.length}`,
    `icons=${data.map((d) => d.iconCount).join(',')}`,
    `en=${popup.enMonths.join('|') || '-'}`,
  );
}

// Bonus: open first petition detail → Giao phối hợp date if button exists
await page.goto(`${BASE}/admin/Petitions`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(1000);
const detailHref = await page.locator('a[href*="/admin/Petitions/Detail/"]').first().getAttribute('href').catch(() => null);
if (detailHref) {
  await page.goto(detailHref.startsWith('http') ? detailHref : `${BASE}${detailHref}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1200);
  const btn = page.locator('button:has-text("Giao"), a:has-text("Giao đơn vị phối hợp"), button:has-text("phối hợp")').first();
  if ((await btn.count()) > 0) {
    await btn.click().catch(() => {});
    await page.waitForTimeout(1000);
    const modalData = await page.evaluate(() => {
      const wraps = [...document.querySelectorAll('.modal.show .e-date-wrapper, .modal.show .e-date-range-wrapper, .e-dlg-container .e-date-wrapper, [role="dialog"] .e-date-wrapper')];
      return wraps.map((w) => {
        const icons = [...w.querySelectorAll('.e-input-group-icon, .e-date-icon')];
        return { className: w.className, iconCount: icons.length, placeholder: w.querySelector('input')?.placeholder || '' };
      });
    });
    const openDate = page.locator('[role="dialog"] .e-date-wrapper input, .modal.show .e-date-wrapper input, .e-dlg-container .e-date-wrapper input').first();
    let en = [];
    if ((await openDate.count()) > 0) {
      await openDate.click({ force: true }).catch(() => {});
      await page.waitForTimeout(600);
      en = await page.evaluate(() => {
        const t = document.body.innerText;
        return [...new Set(t.match(/\b(January|February|March|April|May|June|July|August|September|October|November|December)\b/g) || [])];
      });
      await page.screenshot({ path: path.join(OUT, 'icons_Giao_phoi_hop.png'), fullPage: false });
    }
    results.push({
      name: 'Popup Giao phối hợp',
      path: detailHref,
      wrappers: modalData,
      failEn: en.length > 0,
      enMonths: en,
      status: modalData.length ? (en.length || modalData.some((m) => m.iconCount >= 2) ? 'FAIL' : 'PASS') : 'NO_DATE_IN_MODAL',
    });
    console.log('DETAIL-MODAL', modalData, 'en', en);
  }
}

await browser.close();
fs.writeFileSync(path.join(HERE, '_probe-date-icons-en-uat-20261214.json'), JSON.stringify({ results }, null, 2));
console.log(JSON.stringify({ fail: results.filter((r) => r.status === 'FAIL') }, null, 2));

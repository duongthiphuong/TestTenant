/**
 * Focus probe: mở Syncfusion / bootstrap date trên các màn filter chính.
 * Đếm icon lịch trong từng .e-date-wrapper / .e-date-range-wrapper.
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
fs.mkdirSync(OUT, { recursive: true });

function adminPass() {
  const lines = fs.readFileSync(path.join(REPO, 'projects/MTTQ/account.md'), 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const cells = line.split('|').map((s) => s.trim());
    if (cells[1] === '`admin`' && cells[3] === '`ADMIN_SUPER`') return cells[2].replace(/`/g, '');
  }
  return '';
}

const EN = [/\bJanuary\b/i, /\bFebruary\b/i, /\bMarch\b/i, /\bApril\b/i, /\bMay\b/i, /\bJune\b/i, /\bJuly\b/i, /\bAugust\b/i, /\bSeptember\b/i, /\bOctober\b/i, /\bNovember\b/i, /\bDecember\b/i, /\bSunday\b/i, /\bMonday\b/i, /\bToday\b/, /\bApply\b/, /\bClear\b/, /mm\/dd\/yyyy/i];
const VI = [/Tháng/i, /Chủ nhật|Chủ Nhật|\bCN\b/i, /Hôm nay/i, /Áp dụng/i, /Xóa/i, /T2|T3|T4|T5|T6|T7/];

const PAGES = [
  { name: 'public_home', path: '/', open: 'input[type="date"], input[name*="From" i], input[id*="From" i], .e-date-range-wrapper input, .e-datepicker input' },
  { name: 'admin_home', path: '/admin/Home', open: '.e-date-range-wrapper input, .e-datepicker input, input[placeholder*="thời gian" i]' },
  { name: 'petitions', path: '/admin/Petitions', open: '.e-date-range-wrapper input, .e-datepicker input, input[placeholder*="thời gian" i]' },
  { name: 'reports', path: '/admin/Reports', open: '.e-date-range-wrapper input, .e-datepicker input, input[placeholder*="thời gian" i]' },
  { name: 'create_manual', path: '/admin/Petitions/CreateManual', open: '#cvReceivedAt, .e-datepicker input, .e-date-icon' },
  { name: 'audit', path: '/admin/AuditLogs', open: '.e-datepicker input, .e-date-range-wrapper input, input[type="date"]' },
  { name: 'import', path: '/admin/Petitions/Import', open: 'input[type="date"], .e-datepicker input' },
  { name: 'app_versions', path: '/admin/AppVersions', open: 'input[type="date"], .e-datepicker input' },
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
  await page.waitForTimeout(1200);

  const wrappers = await page.evaluate(() => {
    const isVisible = (el) => {
      const st = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return st.display !== 'none' && st.visibility !== 'hidden' && r.width > 0 && r.height > 0;
    };
    const wraps = [...document.querySelectorAll('.e-date-wrapper, .e-date-range-wrapper, .e-datetime-wrapper, .input-group.date, .bootstrap-datepicker')];
    return wraps.filter(isVisible).map((w, idx) => {
      const input = w.querySelector('input');
      const icons = [...w.querySelectorAll('.e-input-group-icon, .e-date-icon, .e-range-icon, .e-input-group-icon.e-date-icon, button, i, span')]
        .filter(isVisible)
        .filter((n) => /date|calendar|range|lịch|e-icons/i.test(`${n.className} ${n.getAttribute('aria-label') || ''}`));
      // also count ALL e-input-group-icon inside wrapper (Syncfusion)
      const eIcons = [...w.querySelectorAll('.e-input-group-icon')].filter(isVisible);
      const label =
        (input?.placeholder || '') ||
        (input?.id ? document.querySelector(`label[for="${input.id}"]`)?.innerText?.trim() : '') ||
        w.closest('.form-group, .mb-3, .col, .filter-item')?.querySelector('label')?.innerText?.trim() ||
        `wrap-${idx}`;
      return {
        idx,
        label: String(label).slice(0, 80),
        inputId: input?.id || '',
        inputName: input?.name || '',
        placeholder: input?.placeholder || '',
        type: input?.type || '',
        className: String(w.className || '').slice(0, 120),
        eIconCount: eIcons.length,
        eIconClasses: eIcons.map((n) => String(n.className).slice(0, 80)),
        calendarishCount: icons.length,
      };
    });
  });

  // native date inputs
  const natives = await page.evaluate(() =>
    [...document.querySelectorAll('input[type="date"], input[type="datetime-local"]')]
      .filter((el) => el.offsetParent !== null)
      .map((el) => ({
        id: el.id,
        name: el.name,
        placeholder: el.placeholder,
        type: el.type,
        label:
          (el.id ? document.querySelector(`label[for="${el.id}"]`)?.innerText?.trim() : '') ||
          el.closest('.form-group, .mb-3, .col')?.querySelector('label')?.innerText?.trim() ||
          '',
      })),
  );

  // open calendar
  let popupText = '';
  let opened = false;
  const sels = meta.open.split(',').map((s) => s.trim());
  for (const sel of sels) {
    const loc = page.locator(sel).first();
    if ((await loc.count()) === 0) continue;
    try {
      await loc.click({ timeout: 2500, force: true });
      await page.waitForTimeout(800);
      // also try click date icon near it
      const icon = page.locator('.e-date-icon, .e-input-group-icon.e-date-icon, .e-range-icon').first();
      if ((await icon.count()) > 0) {
        await icon.click({ timeout: 1500 }).catch(() => {});
        await page.waitForTimeout(500);
      }
      const info = await page.evaluate(() => {
        const pops = [...document.querySelectorAll('.e-datepicker.e-popup-open, .e-daterangepicker.e-popup-open, .e-popup-open.e-datepicker, .e-popup-open, .datepicker-dropdown, .bootstrap-datepicker, .flatpickr-calendar')]
          .filter((el) => {
            const r = el.getBoundingClientRect();
            return r.width > 50 && r.height > 50 && getComputedStyle(el).display !== 'none';
          });
        // Syncfusion calendar often .e-calendar
        const cals = [...document.querySelectorAll('.e-calendar, .e-daterangepicker, .e-datepicker')]
          .filter((el) => {
            const r = el.getBoundingClientRect();
            return r.width > 80 && r.height > 80 && getComputedStyle(el).visibility !== 'hidden' && getComputedStyle(el).display !== 'none';
          });
        const nodes = pops.length ? pops : cals;
        return {
          opened: nodes.length > 0,
          text: nodes.map((n) => n.innerText || '').join('\n---\n').slice(0, 3000),
          classes: nodes.map((n) => String(n.className).slice(0, 100)),
        };
      });
      if (info.opened || info.text.length > 10) {
        opened = info.opened;
        popupText = info.text;
        break;
      }
    } catch {
      /* next */
    }
  }

  const shot = path.join(OUT, `focus_${meta.name}.png`);
  await page.screenshot({ path: shot, fullPage: false });

  // crop focus on first date wrapper if any
  try {
    const box = await page.locator('.e-date-wrapper, .e-date-range-wrapper, input[type="date"]').first().boundingBox();
    if (box) {
      await page.screenshot({
        path: path.join(OUT, `focus_${meta.name}_crop.png`),
        clip: {
          x: Math.max(0, box.x - 20),
          y: Math.max(0, box.y - 40),
          width: Math.min(700, box.width + 80),
          height: Math.min(420, box.height + 360),
        },
      });
    }
  } catch {}

  await page.keyboard.press('Escape').catch(() => {});

  const enHits = EN.filter((re) => re.test(popupText)).map(String);
  const viHits = VI.filter((re) => re.test(popupText)).map(String);
  const dup = wrappers.filter((w) => w.eIconCount >= 2);

  let status = 'NO_DATE';
  if (wrappers.length || natives.length) {
    if (enHits.length && !viHits.length) status = 'FAIL_EN';
    else if (dup.length) status = 'FAIL_DUP_ICON';
    else if (natives.length) status = 'FAIL_NATIVE'; // browser locale dependent
    else if (viHits.length) status = 'PASS_VI';
    else if (opened) status = 'OPENED_UNKNOWN';
    else status = 'HAS_DATE_NO_POPUP';
  }
  // if EN and dup both → FAIL_EN_AND_DUP
  if (enHits.length && !viHits.length && dup.length) status = 'FAIL_EN_AND_DUP_ICON';

  const row = {
    name: meta.name,
    path: meta.path,
    status,
    wrappers,
    natives,
    dupIconWrappers: dup,
    opened,
    enHits,
    viHits,
    popupSample: popupText.slice(0, 500),
    shot,
  };
  results.push(row);
  console.log(status.padEnd(22), meta.path.padEnd(32), `wrap=${wrappers.length}`, `native=${natives.length}`, `dup=${dup.length}`, `en=${enHits.length}`, `vi=${viHits.length}`, opened ? 'OPEN' : '');
}

await browser.close();
const outFile = path.join(HERE, '_probe-date-filter-focus-uat-20261214.json');
fs.writeFileSync(outFile, JSON.stringify({ results }, null, 2));
console.log('\n', JSON.stringify({
  fail: results.filter((r) => r.status.startsWith('FAIL')),
  pass: results.filter((r) => r.status === 'PASS_VI').map((r) => r.path),
  other: results.filter((r) => !r.status.startsWith('FAIL') && r.status !== 'PASS_VI').map((r) => ({ path: r.path, status: r.status })),
}, null, 2));

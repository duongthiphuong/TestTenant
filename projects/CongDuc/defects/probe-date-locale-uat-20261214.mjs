/**
 * Phase 1.5 — quét bộ lọc date còn tiếng Anh trên UAT CongDuc.
 * Mở calendar / đọc placeholder / aria / flatpickr locale.
 */
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'https://congduclangson.ddns.net/denkycung';
const USER = 'admin';
const PASS = 'AdminLS@1212';

const EN_HINTS = [
  /\bJanuary\b/i,
  /\bFebruary\b/i,
  /\bMarch\b/i,
  /\bApril\b/i,
  /\bMay\b/i,
  /\bJune\b/i,
  /\bJuly\b/i,
  /\bAugust\b/i,
  /\bSeptember\b/i,
  /\bOctober\b/i,
  /\bNovember\b/i,
  /\bDecember\b/i,
  /\bJan\b/,
  /\bFeb\b/,
  /\bMar\b/,
  /\bApr\b/,
  /\bJun\b/,
  /\bJul\b/,
  /\bAug\b/,
  /\bSep\b/,
  /\bOct\b/,
  /\bNov\b/,
  /\bDec\b/,
  /\bSunday\b/i,
  /\bMonday\b/i,
  /\bTuesday\b/i,
  /\bWednesday\b/i,
  /\bThursday\b/i,
  /\bFriday\b/i,
  /\bSaturday\b/i,
  /\bSun\b/,
  /\bMon\b/,
  /\bTue\b/,
  /\bWed\b/,
  /\bThu\b/,
  /\bFri\b/,
  /\bSat\b/,
  /\bToday\b/,
  /\bClear\b/,
  /\bApply\b/,
  /\bCancel\b/,
  /\bSelect date\b/i,
  /\bStart date\b/i,
  /\bEnd date\b/i,
  /\bFrom\b/,
  /\bTo\b/,
  /\bmm\/dd\/yyyy\b/i,
  /\bMM\/DD\/YYYY\b/,
  /\byyyy-mm-dd\b/i,
];

const ADMIN_PAGES = [
  { name: 'BangVang', path: '/Admin/Merit/CongDuc/BangVang' },
  { name: 'CongDuc', path: '/Admin/Merit/CongDuc/CongDuc' },
  { name: 'Thu', path: '/Admin/Merit/CongDuc/Thu' },
  { name: 'Chi', path: '/Admin/Merit/CongDuc/Chi' },
  { name: 'ThuChi', path: '/Admin/Merit/CongDuc/ThuChi' },
  { name: 'Dashboard', path: '/Admin/Merit/CongDuc/Dashboard' },
  { name: 'HomCongDuc', path: '/Admin/Merit/CongDuc/HomCongDuc' },
  { name: 'ChoNhapCongDuc', path: '/Admin/Merit/CongDuc/ChoNhapCongDuc' },
  { name: 'Kho', path: '/Admin/Merit/CongDuc/Kho' },
  { name: 'BaoCao', path: '/Admin/Merit/CongDuc/BaoCao' },
  { name: 'DoiSoatKet', path: '/Admin/Merit/CongDuc/Quy/DoiSoatKet' },
  { name: 'PaymentEvents', path: '/Admin/PaymentEvents' },
  { name: 'AuditTrail', path: '/Admin/AuditTrail' },
  { name: 'TinTuc', path: '/Admin/TinTuc' },
  { name: 'BinhLuan', path: '/Admin/BinhLuan' },
  { name: 'KyTaiChinh', path: '/Admin/Merit/CongDuc/KyTaiChinh' },
  { name: 'DiemTiepNhan', path: '/Admin/Merit/CongDuc/DiemTiepNhan' },
  { name: 'TaiKhoanNhan', path: '/Admin/Merit/CongDuc/TaiKhoanNhan' },
];

const PUBLIC_PAGES = [
  { name: 'public_bang_vang', path: '/bang-vang' },
  { name: 'public_cong_khai_thu_chi', path: '/cong-khai-thu-chi' },
  { name: 'public_bia_luu_danh', path: '/bia-luu-danh' },
  { name: 'public_tim_kiem', path: '/tim-kiem' },
];

function findEn(text) {
  if (!text) return [];
  const hits = [];
  for (const re of EN_HINTS) {
    if (re.test(text)) hits.push(re.source);
  }
  return [...new Set(hits)];
}

async function login(page) {
  await page.goto(`${BASE}/Login`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.fill('#LoginForm_UserName', USER);
  await page.fill('#LoginForm_Password', PASS);
  const rem = page.locator('#LoginForm_RememberMe');
  if (await rem.count()) {
    // bypass required RememberMe bug L-100
    await rem.check({ force: true }).catch(() => {});
  }
  await page.locator('button[type="submit"], input[type="submit"]').first().click();
  await page.waitForTimeout(2500);
}

async function inspectPage(page, meta, { needLoginShot = false } = {}) {
  const url = `${BASE}${meta.path}`;
  const item = { name: meta.name, path: meta.path, url };
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(1200);
    item.finalUrl = page.url();
    item.title = await page.title();

    const snapshot = await page.evaluate(() => {
      const isVisible = (el) => {
        const s = getComputedStyle(el);
        return s.display !== 'none' && s.visibility !== 'hidden' && el.type !== 'hidden';
      };
      const dateLike = [...document.querySelectorAll('input, button, [class*="date"], [class*="picker"], [data-toggle], .input-group')].filter((el) => {
        if (!isVisible(el) && el.tagName !== 'INPUT') return false;
        if (el.tagName === 'INPUT' && !isVisible(el)) return false;
        const t = ((el.type || '') + ' ' + (el.name || '') + ' ' + (el.id || '') + ' ' + (el.placeholder || '') + ' ' + (el.className || '') + ' ' + (el.getAttribute('aria-label') || '')).toLowerCase();
        return /date|from|to|ngay|ngày|picker|calendar|daterange|flatpickr|tempus|bootstrap-datetime/.test(t);
      });

      const inputs = [...document.querySelectorAll('input')].filter(isVisible).map((el) => ({
        type: el.type,
        name: el.name,
        id: el.id,
        placeholder: el.placeholder || '',
        value: el.value || '',
        className: String(el.className || '').slice(0, 120),
        ariaLabel: el.getAttribute('aria-label') || '',
        dataVal: el.getAttribute('data-val') || '',
      }));

      const labels = [...document.querySelectorAll('label')].map((l) => l.innerText.trim()).filter(Boolean);

      const filterText = [...document.querySelectorAll('form, .filters, .filter, .card, .toolbar, .table-responsive, .list-filter, .search')]
        .slice(0, 30)
        .map((el) => el.innerText?.trim().slice(0, 400))
        .filter(Boolean);

      return {
        dateLikeCount: dateLike.length,
        dateLike: dateLike.slice(0, 20).map((el) => ({
          tag: el.tagName,
          type: el.type || '',
          name: el.name || '',
          id: el.id || '',
          placeholder: el.placeholder || '',
          className: String(el.className || '').slice(0, 160),
          text: (el.innerText || '').trim().slice(0, 80),
          ariaLabel: el.getAttribute('aria-label') || '',
        })),
        inputs: inputs.filter((i) => /date|from|to|ngay|ngày|time/i.test(`${i.type} ${i.name} ${i.id} ${i.placeholder} ${i.className} ${i.ariaLabel}`)),
        allPlaceholders: inputs.map((i) => i.placeholder).filter(Boolean),
        labels: labels.filter((l) => /ngày|date|từ|đến|kỳ|tháng|năm|khoảng/i.test(l)).slice(0, 30),
        filterTextSample: filterText.slice(0, 8),
        hasFlatpickr: !!(window.flatpickr || document.querySelector('.flatpickr-calendar, .flatpickr-input')),
        hasTempus: !!document.querySelector('.tempus-dominus-widget, .bootstrap-datetimepicker-widget, .daterangepicker'),
        localeHints: {
          htmlLang: document.documentElement.lang || '',
          flatpickrLocale: window.flatpickr?.l10ns ? Object.keys(window.flatpickr.l10ns) : null,
        },
      };
    });

    item.snapshot = snapshot;

    // Try open first date input / calendar
    const openTargets = [
      'input[type="date"]',
      'input[type="datetime-local"]',
      'input.flatpickr-input',
      'input[name*="Date" i]',
      'input[name*="From" i]',
      'input[name*="To" i]',
      'input[id*="Date" i]',
      'input[placeholder*="date" i]',
      'input[placeholder*="ngày" i]',
      'input[placeholder*="From" i]',
      'input[placeholder*="To" i]',
      '.input-group-text',
      'button[data-toggle="datetimepicker"]',
      '[data-td-target]',
      '.daterangepicker-input',
    ];

    let opened = false;
    for (const sel of openTargets) {
      const loc = page.locator(sel).first();
      if (!(await loc.count())) continue;
      try {
        await loc.click({ timeout: 1500, force: true });
        await page.waitForTimeout(600);
        opened = true;
        item.openedSelector = sel;
        break;
      } catch {
        /* try next */
      }
    }

    // Also try click calendar icon near date fields
    if (!opened) {
      const icon = page.locator('.fa-calendar, .bi-calendar, .ti-calendar, .oxd-icon, .input-group-text .fa, button.btn-outline-secondary').first();
      if (await icon.count()) {
        try {
          await icon.click({ timeout: 1500, force: true });
          await page.waitForTimeout(600);
          opened = true;
          item.openedSelector = 'calendar-icon';
        } catch {}
      }
    }

    item.calendar = await page.evaluate(() => {
      const widgets = [
        ...document.querySelectorAll(
          '.flatpickr-calendar.open, .flatpickr-calendar.animated, .flatpickr-calendar, .daterangepicker.show, .daterangepicker, .tempus-dominus-widget, .bootstrap-datetimepicker-widget, .ui-datepicker, .datepicker, .xdsoft_datetimepicker',
        ),
      ].filter((el) => {
        const s = getComputedStyle(el);
        return s.display !== 'none' && s.visibility !== 'hidden' && el.offsetParent !== null;
      });
      return widgets.slice(0, 3).map((el) => ({
        className: String(el.className || '').slice(0, 120),
        text: (el.innerText || '').trim().slice(0, 600),
      }));
    });

    const corpus = [
      ...(item.snapshot.allPlaceholders || []),
      ...(item.snapshot.labels || []),
      ...(item.snapshot.inputs || []).flatMap((i) => [i.placeholder, i.ariaLabel, i.name, i.id]),
      ...(item.snapshot.dateLike || []).flatMap((d) => [d.placeholder, d.ariaLabel, d.text, d.name]),
      ...(item.calendar || []).map((c) => c.text),
      ...(item.snapshot.filterTextSample || []),
    ].join('\n');

    item.enHits = findEn(corpus);
    item.hasDateUi =
      (item.snapshot.inputs || []).length > 0 ||
      (item.snapshot.dateLike || []).length > 0 ||
      (item.calendar || []).length > 0 ||
      (item.snapshot.labels || []).length > 0;

    // Status
    if (!item.hasDateUi) item.status = 'NO_DATE_FILTER';
    else if (item.enHits.length) item.status = 'FAIL_EN';
    else item.status = 'PASS_VI';

    const shotName = `_shot_date_locale_${meta.name}.png`;
    await page.screenshot({ path: path.join(dir, shotName), fullPage: false });
    item.shot = shotName;
  } catch (e) {
    item.status = 'ERROR';
    item.error = String(e.message || e).slice(0, 400);
  }
  return item;
}

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } });
const page = await context.newPage();

await login(page);
const adminResults = [];
for (const p of ADMIN_PAGES) {
  adminResults.push(await inspectPage(page, p));
  console.log(`${p.name}: ${adminResults.at(-1).status} en=${(adminResults.at(-1).enHits || []).slice(0, 5).join('|')}`);
}

// public pages (same session ok)
const publicResults = [];
for (const p of PUBLIC_PAGES) {
  publicResults.push(await inspectPage(page, p));
  console.log(`${p.name}: ${publicResults.at(-1).status} en=${(publicResults.at(-1).enHits || []).slice(0, 5).join('|')}`);
}

await browser.close();

const all = [...adminResults, ...publicResults];
const summary = {
  fail: all.filter((x) => x.status === 'FAIL_EN'),
  pass: all.filter((x) => x.status === 'PASS_VI'),
  noDate: all.filter((x) => x.status === 'NO_DATE_FILTER'),
  error: all.filter((x) => x.status === 'ERROR'),
  results: all,
};
fs.writeFileSync(path.join(dir, '_probe-date-locale-uat-20261214.json'), JSON.stringify(summary, null, 2));
console.log(
  JSON.stringify(
    {
      fail: summary.fail.map((x) => ({ name: x.name, path: x.path, enHits: x.enHits, opened: x.openedSelector, calendar: (x.calendar || []).map((c) => c.text.slice(0, 120)) })),
      pass: summary.pass.map((x) => x.name),
      noDate: summary.noDate.map((x) => x.name),
      error: summary.error.map((x) => ({ name: x.name, error: x.error })),
    },
    null,
    2,
  ),
);

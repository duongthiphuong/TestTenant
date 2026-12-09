/**
 * Probe all date-range (from -> to) filters across CongDuc Admin + Public pages.
 * Test setting startDate (2026-12-31) > endDate (2026-11-29).
 */
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(dir, 'probe-date-filters-20261209.json');

const BASE = 'https://congduc-qc.qchub.vn';
const USER = 'admin';
const PASS = 'Qc@06#286';

async function login(page) {
  await page.goto(`${BASE}/Admin`, { waitUntil: 'networkidle', timeout: 90000 });
  await page.waitForTimeout(1000);
  if (await page.locator('input[type="password"]').count()) {
    const userSel = [
      '#LoginInput_UserNameOrEmailAddress',
      'input[name="LoginInput.UserNameOrEmailAddress"]',
      'input[name="UserName"]',
      'input[type="email"]',
      'input[placeholder*="email" i]',
      'input[placeholder*="đăng nhập" i]',
      'input:not([type="password"]):not([type="hidden"])',
    ];
    for (const s of userSel) {
      const el = page.locator(s).first();
      if (await el.count()) {
        await el.fill(USER);
        break;
      }
    }
    await page.locator('input[type="password"]').first().fill(PASS);
    await page.locator('button[type="submit"], button:has-text("Đăng nhập")').first().click();
    await page.waitForTimeout(4000);
  }
}

async function getAdminLinks(page) {
  return await page.evaluate(() => {
    const links = [];
    const seen = new Set();
    for (const a of document.querySelectorAll('a[href]')) {
      const href = a.getAttribute('href') || '';
      if (!href || href === '#' || href.startsWith('javascript:')) continue;
      if (!href.includes('/Admin') && !href.includes('/Merit') && !href.includes('/CongDuc')) continue;
      const full = new URL(href, location.origin).href;
      if (seen.has(full)) continue;
      seen.add(full);
      const text = (a.innerText || a.textContent || '').trim().replace(/\s+/g, ' ');
      links.push({ text: text || href, url: full });
    }
    return links;
  });
}

async function inspectAndTestDateFilters(page, label, url) {
  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 });
  } catch {
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    } catch (e) {
      return { label, url, error: e.message };
    }
  }
  await page.waitForTimeout(1200);

  const dateInputs = await page.evaluate(() => {
    const els = [...document.querySelectorAll('input')].filter((el) => {
      const style = getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden' || el.type === 'hidden') return false;
      const t = (el.type || '').toLowerCase();
      const name = (el.name || el.id || '').toLowerCase();
      const ph = (el.placeholder || '').toLowerCase();
      return (
        t === 'date' ||
        t === 'datetime-local' ||
        /date|ngay|from|to|start|end|tungay|denngay/i.test(name) ||
        /từ ngày|đến ngày|dd\/mm|yyyy/i.test(ph)
      );
    });
    return els.map((el, idx) => ({
      idx,
      type: el.type,
      name: el.name || '',
      id: el.id || '',
      placeholder: el.placeholder || '',
      min: el.min || '',
      max: el.max || '',
      value: el.value || '',
      label: (el.closest('.form-group, .mb-3, .col, div')?.querySelector('label')?.innerText || '').trim(),
    }));
  });

  if (dateInputs.length < 2) {
    return { label, url: page.url(), dateInputsCount: dateInputs.length, dateInputs, hasRangeFilter: false };
  }

  // Try to identify from/to pair among visible date inputs
  const fromInput = dateInputs.find((d) => /from|start|tu|begin/i.test(d.name + ' ' + d.id + ' ' + d.placeholder + ' ' + d.label)) || dateInputs[0];
  const toInput = dateInputs.find((d) => d !== fromInput && /to|end|den|finish/i.test(d.name + ' ' + d.id + ' ' + d.placeholder + ' ' + d.label)) || dateInputs[1];

  const selFor = (d) => {
    if (d.id) return `#${CSS.escape(d.id)}`;
    if (d.name) return `input[name="${d.name}"]`;
    return null;
  };

  // Fill from = 2026-12-31, to = 2026-11-29
  const testResult = await page.evaluate(
    ({ fromIdx, toIdx }) => {
      const els = [...document.querySelectorAll('input')].filter((el) => {
        const style = getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden' || el.type === 'hidden') return false;
        const t = (el.type || '').toLowerCase();
        const name = (el.name || el.id || '').toLowerCase();
        const ph = (el.placeholder || '').toLowerCase();
        return (
          t === 'date' ||
          t === 'datetime-local' ||
          /date|ngay|from|to|start|end|tungay|denngay/i.test(name) ||
          /từ ngày|đến ngày|dd\/mm|yyyy/i.test(ph)
        );
      });
      const f = els[fromIdx];
      const t = els[toIdx];
      if (!f || !t) return { ok: false, reason: 'missing elements' };

      const setVal = (el, val) => {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        setter.call(el, val);
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      };

      const fromVal = f.type === 'datetime-local' ? '2026-12-31T00:00' : f.type === 'date' ? '2026-12-31' : '31/12/2026';
      const toVal = t.type === 'datetime-local' ? '2026-11-29T00:00' : t.type === 'date' ? '2026-11-29' : '29/11/2026';

      setVal(f, fromVal);
      setVal(t, toVal);

      return {
        ok: true,
        fromAfterSet: f.value,
        toAfterSet: t.value,
        fromMin: f.min,
        fromMax: f.max,
        toMin: t.min,
        toMax: t.max,
        toValidity: t.validity ? { valid: t.validity.valid, rangeUnderflow: t.validity.rangeUnderflow } : null,
      };
    },
    { fromIdx: fromInput.idx, toIdx: toInput.idx }
  );

  await page.waitForTimeout(800);

  // Try clicking a filter/search button if present
  let clickedFilter = false;
  const filterBtn = page.locator('button:visible:has-text("Lọc"), button:visible:has-text("Tìm"), button[type="submit"]:visible').first();
  if (await filterBtn.count()) {
    try {
      await filterBtn.click({ timeout: 3000 });
      clickedFilter = true;
      await page.waitForTimeout(1500);
    } catch {}
  }

  // Check state after filter click
  const afterFilter = await page.evaluate(
    ({ fromIdx, toIdx }) => {
      const els = [...document.querySelectorAll('input')].filter((el) => {
        const style = getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden' || el.type === 'hidden') return false;
        const t = (el.type || '').toLowerCase();
        const name = (el.name || el.id || '').toLowerCase();
        const ph = (el.placeholder || '').toLowerCase();
        return (
          t === 'date' ||
          t === 'datetime-local' ||
          /date|ngay|from|to|start|end|tungay|denngay/i.test(name) ||
          /từ ngày|đến ngày|dd\/mm|yyyy/i.test(ph)
        );
      });
      const f = els[fromIdx];
      const t = els[toIdx];
      const alerts = [...document.querySelectorAll('.alert, .toast, .invalid-feedback, .field-validation-error, .text-danger, [role="alert"]')]
        .map((el) => (el.innerText || '').trim())
        .filter((s) => s.length > 0 && s.length < 300);
      return {
        finalUrl: location.href,
        fromValue: f ? f.value : null,
        toValue: t ? t.value : null,
        alerts: [...new Set(alerts)],
      };
    },
    { fromIdx: fromInput.idx, toIdx: toInput.idx }
  );

  const allowsInvalidRange =
    afterFilter.fromValue &&
    afterFilter.toValue &&
    (afterFilter.fromValue.includes('2026-12-31') || afterFilter.fromValue.includes('31/12/2026')) &&
    (afterFilter.toValue.includes('2026-11-29') || afterFilter.toValue.includes('29/11/2026')) &&
    !afterFilter.alerts.some((a) => /ngày|lớn hơn|nhỏ hơn|hợp lệ|trước|sau/i.test(a));

  return {
    label,
    url: page.url(),
    hasRangeFilter: true,
    dateInputsCount: dateInputs.length,
    fromField: { name: fromInput.name, id: fromInput.id, type: fromInput.type, label: fromInput.label },
    toField: { name: toInput.name, id: toInput.id, type: toInput.type, label: toInput.label },
    testResult,
    clickedFilter,
    afterFilter,
    allowsInvalidRange,
  };
}

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();

await login(page);
const adminLinks = await getAdminLinks(page);

const publicLinks = [
  { text: '[Public] Bảng vàng', url: `${BASE}/bang-vang` },
  { text: '[Public] Công khai thu chi', url: `${BASE}/cong-khai-thu-chi` },
  { text: '[Public] Tin tức', url: `${BASE}/tin-tuc` },
];

const allTargets = [...adminLinks, ...publicLinks];
console.log(`Found ${adminLinks.length} Admin links + ${publicLinks.length} Public links`);

const results = [];
for (const target of allTargets) {
  const r = await inspectAndTestDateFilters(page, target.text, target.url);
  results.push(r);
  if (r.hasRangeFilter) {
    console.log(
      `[RANGE] ${r.label} | allowsInvalidRange=${r.allowsInvalidRange} | from=${r.afterFilter?.fromValue} to=${r.afterFilter?.toValue} | alerts=${JSON.stringify(r.afterFilter?.alerts || [])}`
    );
  }
}

await browser.close();
fs.writeFileSync(OUT, JSON.stringify({ testedAt: new Date().toISOString(), totalPages: results.length, results }, null, 2));
console.log('Saved to', OUT);

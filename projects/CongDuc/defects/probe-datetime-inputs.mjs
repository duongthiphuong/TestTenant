/**
 * Probe all CongDuc Admin pages + create/record modals for datetime/time inputs
 * showing UTC time (off by ~7h from UTC+7) and/or seconds/milliseconds.
 */
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(dir, 'probe-datetime-inputs-20261209.json');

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

async function getMeritLinks(page) {
  return await page.evaluate(() => {
    const links = [];
    const seen = new Set();
    for (const a of document.querySelectorAll('a[href]')) {
      const href = a.getAttribute('href') || '';
      if (!href || href === '#' || href.startsWith('javascript:')) continue;
      if (!href.includes('/Merit/') && !href.includes('/CongDuc')) continue;
      const full = new URL(href, location.origin).href.split('?')[0];
      if (seen.has(full)) continue;
      seen.add(full);
      const text = (a.innerText || a.textContent || '').trim().replace(/\s+/g, ' ');
      links.push({ text: text || full, url: full });
    }
    return links;
  });
}

async function scanInputs(page) {
  return await page.evaluate(() => {
    const now = new Date();
    const utcHour = now.getUTCHours();
    const vnHour = (utcHour + 7) % 24;
    const found = [];
    for (const el of document.querySelectorAll('input')) {
      const t = (el.type || '').toLowerCase();
      if (t !== 'datetime-local' && t !== 'time' && !/time|ngay|date/i.test((el.name || '') + (el.id || ''))) continue;
      const val = el.value || '';
      if (!val && t !== 'datetime-local' && t !== 'time') continue;
      const hasSecondsOrMs = /:\d{2}:\d{2}/.test(val) || /\.\d+/.test(val);
      let hourInVal = null;
      const hm = val.match(/T(\d{2}):(\d{2})/) || val.match(/\b(\d{2}):(\d{2})/);
      if (hm) hourInVal = parseInt(hm[1], 10);
      const looksUtc = hourInVal !== null && Math.abs(hourInVal - utcHour) <= 1 && Math.abs(hourInVal - vnHour) >= 5;
      found.push({
        type: t,
        name: el.name || '',
        id: el.id || '',
        step: el.getAttribute('step'),
        value: val,
        label: (el.closest('.form-group, .mb-3, .col, div')?.querySelector('label')?.innerText || '').trim(),
        hasSecondsOrMs,
        looksUtc,
        utcHour,
        vnHour,
      });
    }
    return found;
  });
}

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();

await login(page);
const meritLinks = await getMeritLinks(page);
console.log(`Found ${meritLinks.length} Merit/CongDuc links`);

const results = [];
const actionPatterns = ['Ghi nhận', 'Thêm', 'Tạo', 'Lập', 'Nhập kho', 'Xuất kho'];

for (const link of meritLinks) {
  try {
    await page.goto(link.url, { waitUntil: 'networkidle', timeout: 30000 });
  } catch {
    continue;
  }
  await page.waitForTimeout(800);

  const pageInputs = (await scanInputs(page)).filter((x) => x.type === 'datetime-local' || x.type === 'time' || x.hasSecondsOrMs || x.looksUtc);
  if (pageInputs.length) {
    results.push({ screen: link.text, context: 'page', url: page.url(), inputs: pageInputs });
    console.log(`[PAGE] ${link.text}:`, JSON.stringify(pageInputs));
  }

  // Try clicking create/record buttons to open modals or sub-pages
  for (const pat of actionPatterns) {
    const btns = page.locator(`button:visible:has-text("${pat}"), a:visible:has-text("${pat}")`);
    const cnt = await btns.count();
    if (!cnt) continue;
    const btnText = ((await btns.first().innerText().catch(() => pat)) || pat).trim();
    try {
      await btns.first().click({ timeout: 3000 });
      await page.waitForTimeout(1200);
      const modalInputs = (await scanInputs(page)).filter((x) => x.type === 'datetime-local' || x.type === 'time' || x.hasSecondsOrMs || x.looksUtc);
      if (modalInputs.length) {
        results.push({ screen: link.text, context: `action:${btnText}`, url: page.url(), inputs: modalInputs });
        console.log(`[ACTION] ${link.text} -> ${btnText}:`, JSON.stringify(modalInputs));
      }
      // Go back or close modal
      if (page.url() !== link.url) {
        await page.goto(link.url, { waitUntil: 'networkidle', timeout: 30000 });
        await page.waitForTimeout(600);
      } else {
        await page.keyboard.press('Escape');
        await page.waitForTimeout(400);
      }
    } catch {}
  }
}

await browser.close();
fs.writeFileSync(OUT, JSON.stringify({ testedAt: new Date().toISOString(), meritLinksCount: meritLinks.length, results }, null, 2));
console.log('Saved to', OUT);

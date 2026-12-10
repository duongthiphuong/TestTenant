import { chromium } from 'playwright';

const BASE = 'https://congduclangson.ddns.net/denkycung';
const USER = 'admin';
const PASS = 'AdminLS@1212';

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
const page = await ctx.newPage();

await page.goto(BASE + '/Admin', { waitUntil: 'networkidle', timeout: 60000 });
if (await page.locator('input[type="password"]').count()) {
  await page.locator('input:not([type="password"]):not([type="hidden"])').first().fill(USER);
  await page.locator('input[type="password"]').first().fill(PASS);
  await page.locator('button[type="submit"], button:has-text("Đăng nhập")').first().click();
  await page.waitForLoadState('networkidle', { timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(1000);
}

async function inspectForm(label, url, clickText) {
  await page.goto(BASE + url, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(400);
  if (clickText) {
    const btn = page.locator(`button:has-text("${clickText}"), a:has-text("${clickText}")`).first();
    if (await btn.count()) {
      await btn.click();
      await page.waitForTimeout(700);
    } else {
      console.log(`[${label}] button "${clickText}" NOT FOUND`);
      return;
    }
  }
  const fields = await page.evaluate(() => {
    const isVis = (el) => {
      const s = getComputedStyle(el);
      if (s.display === 'none' || s.visibility === 'hidden') return false;
      const r = el.getBoundingClientRect();
      return r.width > 5 && r.height > 5;
    };
    const overlays = [...document.querySelectorAll('[class*="modal"], [class*="dialog"], dialog, [role="dialog"]')]
      .filter(el => isVis(el) && el.querySelectorAll('input:not([type="hidden"]), textarea, select').length >= 1);
    const root = overlays[overlays.length - 1] || document.querySelector('.ta-content, main') || document.body;
    const out = [];
    for (const el of root.querySelectorAll('input, textarea, select')) {
      if (el.closest('header, #left-nav, form[action*="LogOff"]')) continue;
      if (el.type === 'hidden') continue;
      if (!isVis(el)) continue;
      const opts = el.tagName === 'SELECT'
        ? [...el.options].map(o => ({ v: o.value, t: o.text.trim() })).slice(0, 8)
        : undefined;
      out.push({
        tag: el.tagName,
        type: el.type,
        id: el.id,
        name: el.name,
        placeholder: el.placeholder,
        opts,
      });
    }
    const submits = [...root.querySelectorAll('button, input[type="submit"]')]
      .filter(b => isVis(b) && !b.closest('header, #left-nav'))
      .map(b => ({ text: (b.innerText || b.value || '').trim(), type: b.type, id: b.id, cls: b.className }));
    return { url: location.pathname, isModal: overlays.length > 0, fields: out, submits };
  });
  console.log(`\n=== ${label} ===`);
  console.log(JSON.stringify(fields, null, 2));
}

await inspectForm('DiemTiepNhan', '/Admin/Merit/CongDuc/DiemTiepNhan', 'Thêm điểm');
await inspectForm('LoaiHienVat', '/Admin/Merit/CongDuc/HienVat', 'Thêm loại hiện vật');
await inspectForm('CongDuc', '/Admin/Merit/CongDuc/CongDuc', 'Ghi nhận công đức');
await inspectForm('Thu', '/Admin/Merit/CongDuc/Thu', 'Lập phiếu thu');
await inspectForm('Chi', '/Admin/Merit/CongDuc/Chi', 'Lập phiếu chi');
await inspectForm('DoiSoatKet', '/Admin/Merit/CongDuc/Quy/DoiSoatKet', null);
await inspectForm('KhoNhap', '/Admin/Merit/CongDuc/Kho', 'Nhập kho');
await inspectForm('TinTuc', '/Admin/TinTuc', 'Thêm tin tức');

await browser.close();

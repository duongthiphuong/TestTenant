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

async function inspectMeritModal(label, url, clickText) {
  await page.goto(BASE + url, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(400);
  if (clickText) {
    await page.locator(`button:has-text("${clickText}"), a:has-text("${clickText}")`).first().click();
    await page.waitForTimeout(700);
  }
  const info = await page.evaluate(() => {
    // Check if there is an iframe or a panel with merit-cd-foot-btn
    const iframe = document.querySelector('iframe');
    const foot = document.querySelector('.merit-cd-foot-btn--primary');
    const container = foot ? (foot.closest('[class*="drawer"], [class*="modal"], [class*="sheet"], [class*="panel"], .merit-cd-modal, .merit-cd-drawer') || foot.parentElement?.parentElement?.parentElement) : null;
    const fields = [];
    if (container) {
      for (const el of container.querySelectorAll('input, textarea, select')) {
        if (el.type === 'hidden') continue;
        fields.push({
          tag: el.tagName, type: el.type, id: el.id, name: el.name, ph: el.placeholder,
          opts: el.tagName === 'SELECT' ? [...el.options].map(o => ({ v: o.value, t: o.text.trim() })).slice(0, 8) : undefined,
        });
      }
    }
    return {
      hasIframe: !!iframe,
      iframeSrc: iframe?.src || null,
      containerCls: container?.className || null,
      fields,
    };
  });
  // If iframe exists, inspect inside iframe!
  if (info.hasIframe) {
    const frame = page.frames().find(f => f !== page.mainFrame() && f.url() && f.url() !== 'about:blank');
    if (frame) {
      await frame.waitForLoadState('networkidle').catch(() => {});
      info.iframeUrl = frame.url();
      info.iframeFields = await frame.evaluate(() => {
        const out = [];
        for (const el of document.querySelectorAll('input, textarea, select')) {
          if (el.type === 'hidden') continue;
          out.push({
            tag: el.tagName, type: el.type, id: el.id, name: el.name, ph: el.placeholder,
            opts: el.tagName === 'SELECT' ? [...el.options].map(o => ({ v: o.value, t: o.text.trim() })).slice(0, 10) : undefined,
          });
        }
        return out;
      });
    }
  }
  console.log(`\n=== ${label} ===`);
  console.log(JSON.stringify(info, null, 2));
}

await inspectMeritModal('DiemTiepNhan', '/Admin/Merit/CongDuc/DiemTiepNhan', 'Thêm điểm');
await inspectMeritModal('LoaiHienVat', '/Admin/Merit/CongDuc/HienVat', 'Thêm loại hiện vật');
await inspectMeritModal('CongDuc', '/Admin/Merit/CongDuc/CongDuc', 'Ghi nhận công đức');
await inspectMeritModal('Thu', '/Admin/Merit/CongDuc/Thu', 'Lập phiếu thu');
await inspectMeritModal('Chi', '/Admin/Merit/CongDuc/Chi', 'Lập phiếu chi');

await browser.close();

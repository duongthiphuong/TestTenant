import { chromium } from 'playwright';

const BASE = 'https://congduclangson.ddns.net/denkycung';
const USER = 'admin';
const PASS = 'AdminLS@1212';

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
const page = await ctx.newPage();

// Login
await page.goto(BASE + '/Admin', { waitUntil: 'networkidle', timeout: 60000 });
if (await page.locator('input[type="password"]').count()) {
  await page.locator('input:not([type="password"]):not([type="hidden"])').first().fill(USER);
  await page.locator('input[type="password"]').first().fill(PASS);
  await page.locator('button[type="submit"], button:has-text("Đăng nhập")').first().click();
  await page.waitForLoadState('networkidle', { timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(1000);
}

const pages = [
  ['CongDuc', '/Admin/Merit/CongDuc/CongDuc'],
  ['HomCongDuc', '/Admin/Merit/CongDuc/HomCongDuc'],
  ['BangVang', '/Admin/Merit/CongDuc/BangVang'],
  ['Thu', '/Admin/Merit/CongDuc/Thu'],
  ['Chi', '/Admin/Merit/CongDuc/Chi'],
  ['Quy', '/Admin/Merit/CongDuc/Quy'],
  ['TaiKhoan', '/Admin/Merit/CongDuc/TaiKhoan'],
  ['DoiSoatKet', '/Admin/Merit/CongDuc/Quy/DoiSoatKet'],
  ['LoaiHienVat', '/Admin/Merit/CongDuc/HienVat'],
  ['ChoNhapCongDuc', '/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc'],
  ['Kho', '/Admin/Merit/CongDuc/Kho'],
  ['DiemTiepNhan', '/Admin/Merit/CongDuc/DiemTiepNhan'],
  ['KyTaiChinh', '/Admin/Merit/CongDuc/KyTaiChinh'],
  ['TinTuc', '/Admin/TinTuc'],
];

for (const [name, url] of pages) {
  try {
    const resp = await page.goto(BASE + url, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(500);
    const info = await page.evaluate(() => {
      const rows = document.querySelectorAll('table tbody tr').length;
      const cards = document.querySelectorAll('.card, .cd-card, .cd-stat-card').length;
      const btns = [...document.querySelectorAll('main button, .ta-content button, main a.btn, .ta-content a.btn')]
        .map(b => (b.innerText || '').trim().replace(/\s+/g, ' '))
        .filter(Boolean)
        .slice(0, 12);
      const bodyText = (document.querySelector('.ta-content, main') || document.body).innerText
        .replace(/\s+/g, ' ').trim().slice(0, 220);
      return { rows, cards, btns, bodyText };
    });
    console.log(`[${name}] status=${resp?.status()} rows=${info.rows} btns=${JSON.stringify(info.btns)}`);
    console.log(`   text: ${info.bodyText}`);
  } catch (e) {
    console.log(`[${name}] ERROR: ${e.message}`);
  }
}

await browser.close();

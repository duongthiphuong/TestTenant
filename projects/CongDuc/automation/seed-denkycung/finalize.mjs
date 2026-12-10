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

// 1. Duyệt 4 phiếu chi (giữ lại 1 phiếu chờ duyệt)
console.log('--- 1. Duyệt 4 phiếu chi ---');
for (let i = 0; i < 4; i++) {
  await page.goto(BASE + '/Admin/Merit/CongDuc/Chi', { waitUntil: 'networkidle', timeout: 30000 });
  const approveBtns = page.locator('button:has-text("Duyệt")');
  const cnt = await approveBtns.count();
  if (cnt <= 1) { console.log('  Remaining pending <= 1, stop.'); break; }
  await approveBtns.first().click();
  await page.waitForTimeout(1000);
  await page.waitForLoadState('networkidle').catch(() => {});
  console.log(`  [OK] Approved expense #${i + 1}`);
}

// 2. Đối soát két
console.log('--- 2. Đối soát két ---');
await page.goto(BASE + '/Admin/Merit/CongDuc/Quy/DoiSoatKet', { waitUntil: 'networkidle', timeout: 30000 });
const cashBalance = await page.evaluate(() => {
  // Check exact balance from hidden/data or text
  const text = document.body.innerText;
  const m = text.match(/QUỸ TIỀN MẶT\s*([\d.,]+)\s*(tr)?\s*VNĐ/i);
  return m ? m[0] : null;
});
console.log('  Quỹ tiền mặt:', cashBalance);

// Get exact balance from /Quy page or compute
await page.goto(BASE + '/Admin/Merit/CongDuc/Quy/DoiSoatKet', { waitUntil: 'networkidle', timeout: 30000 });
// Fill 48100000 or read from input placeholder/value if any
const amtInput = page.locator('input[name*="Actual"], input[name*="Counted"], input[name*="Amount"], input[type="text"]').first();
if (await amtInput.count()) {
  await amtInput.fill('48100000');
  const noteInput = page.locator('textarea, input[name*="Note"]').first();
  if (await noteInput.count()) await noteInput.fill('Kiểm kê két tiền mặt định kỳ tháng 12/2026 tại Ban Quản lý Đền Kỳ Cùng.');
  await page.locator('button:has-text("Ghi nhận đối soát")').first().click();
  await page.waitForTimeout(1200);
  console.log('  [OK] Ghi nhận đối soát két');
}

// 3. Verify Public pages
console.log('--- 3. Verify Public pages ---');
for (const u of ['/', '/bang-vang', '/cong-khai-thu-chi', '/tin-tuc', '/tin-tuc/le-hoi']) {
  const resp = await page.goto(BASE + u, { waitUntil: 'networkidle', timeout: 30000 });
  console.log(`  Public ${u} -> HTTP ${resp?.status()}`);
}

await browser.close();

import { chromium } from 'playwright';

const BASE = 'https://congduclangson.ddns.net/denkycung';
const USER = 'admin';
const PASS = 'AdminLS@1212';

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1366, height: 900 } });

await page.goto(BASE + '/Admin', { waitUntil: 'networkidle', timeout: 60000 });
if (await page.locator('input[type="password"]').count()) {
  await page.locator('input:not([type="password"]):not([type="hidden"])').first().fill(USER);
  await page.locator('input[type="password"]').first().fill(PASS);
  await page.locator('button[type="submit"], button:has-text("Đăng nhập")').first().click();
  await page.waitForLoadState('networkidle', { timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(1000);
}

await page.goto(BASE + '/Admin/TinTuc', { waitUntil: 'networkidle', timeout: 30000 });
const editLinks = await page.evaluate(() => {
  return [...document.querySelectorAll('table tbody tr')]
    .map(tr => {
      const a = tr.querySelector('a[href]');
      return a ? { text: a.innerText.trim(), href: a.getAttribute('href') } : null;
    })
    .filter(Boolean);
});
console.log('Edit links found:', editLinks.length);

for (const item of editLinks) {
  const url = item.href.startsWith('http') ? item.href : 'https://congduclangson.ddns.net' + item.href;
  await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(400);
  // Click exact "Xuất bản" button (not "Gửi xuất bản")
  const pubBtn = page.locator('button.btn-success:has-text("Xuất bản")').first();
  if (await pubBtn.count()) {
    await pubBtn.click();
    await page.waitForLoadState('networkidle', { timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(700);
    console.log('  [PUBLISHED]', item.text);
  } else {
    console.log('  [SKIP] no publish btn for', item.text);
  }
}

// Verify public /tin-tuc and /tin-tuc/le-hoi
for (const u of ['/tin-tuc', '/tin-tuc/le-hoi']) {
  await page.goto(BASE + u, { waitUntil: 'networkidle', timeout: 30000 });
  const txt = await page.evaluate(() => (document.querySelector('main') || document.body).innerText.replace(/\s+/g, ' ').trim().slice(0, 400));
  console.log(`\n=== PUBLIC ${u} ===\n${txt}`);
}

await browser.close();

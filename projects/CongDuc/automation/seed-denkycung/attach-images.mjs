import { chromium } from 'playwright';

const BASE = 'https://congduclangson.ddns.net/denkycung';
const USER = 'admin';
const PASS = 'AdminLS@1212';
const ASSETS = 'C:/Users/menhd/.cursor/projects/C-Users-menhd-Downloads-Phuong-QC/assets';

const map = [
  { match: 'Lễ hội Đền Kỳ Cùng', file: `${ASSETS}/le-hoi-den-ky-cung.jpg` },
  { match: 'chuyển đổi số', file: `${ASSETS}/cong-duc-qr-den-ky-cung.jpg` },
  { match: 'mái ngói Hậu Cung', file: `${ASSETS}/tu-bo-mai-ngoi-den-ky-cung.jpg` },
  { match: 'Hướng dẫn du khách', file: `${ASSETS}/hanh-huong-den-ky-cung.jpg` },
];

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
const articles = await page.evaluate(() => {
  return [...document.querySelectorAll('table tbody tr')]
    .map(tr => {
      const a = tr.querySelector('a[href]');
      return a ? { text: a.innerText.trim(), href: a.getAttribute('href') } : null;
    })
    .filter(Boolean);
});

for (const art of articles) {
  const m = map.find(x => art.text.includes(x.match));
  if (!m) { console.log('[SKIP] no image map for:', art.text); continue; }
  const url = art.href.startsWith('http') ? art.href : 'https://congduclangson.ddns.net' + art.href;
  await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(400);

  await page.locator('#NewsCoverPart_Upload').setInputFiles(m.file);
  await page.waitForTimeout(500);

  const pubBtn = page.locator('button.btn-success:has-text("Xuất bản")').first();
  if (await pubBtn.count()) {
    await pubBtn.click();
  } else {
    await page.locator('button[type="submit"].btn-primary').first().click();
  }
  await page.waitForLoadState('networkidle', { timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(800);
  console.log('[OK] Attached cover image & published:', art.text);
}

// Verify images on Public /tin-tuc
await page.goto(BASE + '/tin-tuc', { waitUntil: 'networkidle', timeout: 30000 });
await page.waitForTimeout(500);
const publicImgs = await page.evaluate(() => {
  return [...document.querySelectorAll('main img')].map(i => ({
    src: i.getAttribute('src'),
    complete: i.complete,
    w: i.naturalWidth,
    h: i.naturalHeight,
  }));
});
console.log('\n=== PUBLIC /tin-tuc IMAGES ===');
console.log(JSON.stringify(publicImgs, null, 2));

await browser.close();

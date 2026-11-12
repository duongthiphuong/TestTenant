'use strict';
const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const page = await browser.newPage();
  page.on('websocket', (ws) => {
    console.log('WS', ws.url());
    ws.on('framereceived', (f) => console.log('WS_RX', String(f.payload).slice(0, 200)));
    ws.on('framesent', (f) => console.log('WS_TX', String(f.payload).slice(0, 200)));
  });
  await page.goto('https://www.everai.vn/text-to-speech', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  await page.evaluate(() => setSpeakerId('speakervi_female_thuytrang_mb', 'vi_female_thuytrang_mb'));
  await page.locator('#inputText').fill('Xin chào Thùy Trang.');
  await page.evaluate(() => convertAudio());
  await page.waitForTimeout(10000);
  const urls = await page.$$eval('script[src]', (els) => els.map((e) => e.src).filter((s) => /CACHE\/js/i.test(s)));
  const u = urls.find((x) => x.includes('6c7cbde558df')) || urls[1];
  const t = await (await page.request.get(u)).text();
  fs.writeFileSync('everai-bundle-snip.txt', t.slice(t.indexOf('create-request') - 500, t.indexOf('create-request') + 2500));
  fs.writeFileSync('everai-convertAudio.txt', t.slice(t.indexOf('convertAudio'), t.indexOf('convertAudio') + 2500));
  console.log('wrote snips');
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

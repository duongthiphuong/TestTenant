'use strict';
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

(async () => {
  const b = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const p = await b.newPage();
  const hits = [];
  p.on('request', (r) => {
    const u = r.url();
    if (!/google|sentry|analytics|font|webp|css|icon|avatar|static\/CACHE/i.test(u)) {
      if (/api|tts|speech|audio|synthesize|convert|generate|media/i.test(u) || r.method() === 'POST') {
        hits.push({ m: r.method(), u: u.slice(0, 250), post: (r.postData() || '').slice(0, 1200) });
      }
    }
  });
  p.on('response', async (r) => {
    const u = r.url();
    const ct = r.headers()['content-type'] || '';
    if (/audio|mp3|wav|json/i.test(ct) && !/google|sentry/i.test(u)) {
      hits.push({ resp: r.status(), ct, u: u.slice(0, 250) });
    }
  });

  await p.goto('https://www.everai.vn/text-to-speech', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await p.waitForTimeout(2500);
  // close overlays if any
  await p.keyboard.press('Escape').catch(() => null);
  await p.evaluate(() => {
    const nav = document.querySelector('#navbarSupportedContent');
    if (nav) nav.style.pointerEvents = 'none';
  });

  await p.locator('#speakervi_female_thuytrang_mb').click({ force: true });
  await p.waitForTimeout(400);
  await p.locator('#inputText').fill('Xin chào. Đây là kiểm tra giọng Thùy Trang tốc độ bình thường.');
  await p.waitForTimeout(300);

  // Invoke site JS directly if available
  const jsResult = await p.evaluate(() => {
    try {
      if (typeof setSpeakerId === 'function') setSpeakerId('speakervi_female_thuytrang_mb', 'vi_female_thuytrang_mb');
    } catch (e) {}
    return {
      speaker: window.speakerId || window.selectedSpeaker || document.querySelector('.selected-speaker')?.id || null,
      hasPlay: typeof window.playAudio === 'function' || typeof window.convertText === 'function',
      keys: Object.keys(window).filter((k) => /speak|audio|tts|convert|play|voice/i.test(k)).slice(0, 40),
    };
  });
  console.log('JS', jsResult);

  // Click Play via aria-label
  await p.locator('button[aria-label="Play"]').first().click({ force: true });
  await p.waitForTimeout(15000);

  // Download JS and search endpoints
  const jsUrls = await p.$$eval('script[src]', (els) => els.map((e) => e.src).filter((s) => /CACHE\/js/i.test(s)));
  for (const u of jsUrls.slice(0, 4)) {
    const txt = await (await p.request.get(u)).text();
    const apis = [...txt.matchAll(/["'`](\/api\/[^"'`]+)["'`]/g)].map((m) => m[1]);
    const tts = [...txt.matchAll(/["'`]([^"'`]*(?:tts|text-to-speech|synthesize)[^"'`]*)["'`]/gi)].map((m) => m[1]);
    console.log('bundle', u.slice(-45));
    console.log('apis', [...new Set(apis)].slice(0, 30));
    console.log('tts-like', [...new Set(tts)].slice(0, 30));
  }

  fs.writeFileSync(path.join(__dirname, '..', '..', 'results', '_everai-hits3.json'), JSON.stringify(hits, null, 2));
  console.log('HITS', JSON.stringify(hits, null, 2).slice(0, 7000));
  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

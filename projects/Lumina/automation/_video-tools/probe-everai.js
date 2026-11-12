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
    if (
      /api|tts|speech|audio|synthesize|convert|generate|media\.everai|everaicdn/i.test(u) &&
      !/icon|avatar|static\/CACHE|google|sentry|analytics|font|webp|css/i.test(u)
    ) {
      hits.push({ m: r.method(), u, post: (r.postData() || '').slice(0, 1000) });
    }
  });
  p.on('response', async (r) => {
    const u = r.url();
    if (
      /api|tts|speech|synthesize|convert|generate|media\.everai/i.test(u) &&
      !/icon|avatar|static\/CACHE|google|sentry|analytics|font|webp|css/i.test(u)
    ) {
      const ct = r.headers()['content-type'] || '';
      let body = '';
      try {
        if (/json|text/i.test(ct)) body = (await r.text()).slice(0, 1500);
      } catch {}
      hits.push({ resp: r.status(), ct, u: u.slice(0, 250), body });
    }
  });

  await p.goto('https://www.everai.vn/text-to-speech', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await p.waitForTimeout(3000);

  const inputs = await p.evaluate(() =>
    [...document.querySelectorAll('textarea, input, select')].map((e) => ({
      tag: e.tagName,
      id: e.id,
      name: e.name,
      ph: e.placeholder,
      type: e.type,
      max: e.maxLength,
      cls: String(e.className).slice(0, 100),
    })),
  );
  console.log('INPUTS', JSON.stringify(inputs, null, 2));

  await p.locator('text=Thùy Trang').first().click();
  await p.waitForTimeout(500);
  await p.locator('textarea').first().fill('Xin chào các bạn. Đây là kiểm tra giọng đọc Thùy Trang.');
  await p.waitForTimeout(500);

  const playCount = await p.locator('button[aria-label="Play"]').count();
  console.log('play count', playCount);
  await p.locator('button[aria-label="Play"]').first().click({ timeout: 5000 }).catch((e) => console.log('play fail', e.message));
  await p.waitForTimeout(12000);

  // Grep JS bundles for API paths
  const jsUrls = await p.evaluate(() =>
    [...document.querySelectorAll('script[src]')].map((s) => s.src).filter((s) => /CACHE\/js|everai/i.test(s)),
  );
  console.log('JS', jsUrls);
  for (const u of jsUrls.slice(0, 3)) {
    const res = await p.request.get(u);
    const txt = await res.text();
    const m = txt.match(/https?:[^"'\\\s]{0,80}(tts|speech|audio|synthesize|convert)[^"'\\\s]{0,80}/gi);
    const m2 = txt.match(/\/api\/[a-zA-Z0-9_\-\/]+/g);
    console.log('from', u.slice(-40), 'urls', (m || []).slice(0, 20));
    console.log('api paths', [...new Set(m2 || [])].slice(0, 40));
    // voice id
    if (/thuytrang/i.test(txt)) console.log('contains thuytrang');
  }

  const out = path.join(__dirname, '..', '..', 'results', '_everai-hits2.json');
  fs.writeFileSync(out, JSON.stringify(hits, null, 2));
  console.log('HITS', JSON.stringify(hits, null, 2).slice(0, 6000));
  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

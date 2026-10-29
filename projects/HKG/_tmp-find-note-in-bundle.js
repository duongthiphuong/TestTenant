'use strict';
const fs = require('fs');
const path = require('path');
const L = require('./w3-lib');
const { chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright'));

(async () => {
  const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const browser = await chromium.launch({
    headless: true,
    executablePath: fs.existsSync(edge) ? edge : undefined,
  });
  const ct = await L.login(browser, 'chu_tri');
  await ct.page.goto(L.BASE + '/admin', { waitUntil: 'networkidle' });
  const scripts = await ct.page.evaluate(() => [...document.scripts].map((s) => s.src).filter((s) => /assets\//.test(s)));
  console.log('scripts', scripts.length);
  const hits = [];
  for (const src of scripts) {
    const r = await ct.page.request.get(src);
    if (!r.ok()) continue;
    const t = await r.text();
    if (/Gửi ghi chú|gui ghi chu|meetingNote|MeetingNote|createNote|CreateNote|ghi-chu|personalNote/i.test(t)) {
      const idx = t.search(/Gửi ghi chú|meetingNote|MeetingNote|createNote|\/api\/[^"']*note/i);
      hits.push({ src: src.split('/').pop(), snippet: t.slice(Math.max(0, idx - 80), idx + 200).replace(/\s+/g, ' ') });
    }
  }
  console.log('hits', JSON.stringify(hits, null, 2));

  // Broader: any /api/ path near 'ghi chú' unicode
  for (const src of scripts) {
    const r = await ct.page.request.get(src);
    if (!r.ok()) continue;
    const t = await r.text();
    if (!t.includes('ghi chú') && !t.includes('Ghi chú') && !t.includes('Gửi ghi chú')) continue;
    const re = /["'`](\/api\/[^"'`]+)["'`]/g;
    let m;
    const apis = new Set();
    while ((m = re.exec(t))) {
      if (/note|comment|memo|event|message|chat/i.test(m[1])) apis.add(m[1]);
    }
    // also template literals near
    const near = [];
    for (const key of ['Gửi ghi chú', 'ghi chú', 'MeetingNote', 'meeting-note', 'meetingNote']) {
      let i = 0;
      while ((i = t.indexOf(key, i)) >= 0 && near.length < 5) {
        near.push(t.slice(i, i + 120).replace(/\s+/g, ' '));
        i += key.length;
      }
    }
    console.log('bundle', src.split('/').pop(), 'apis', [...apis], 'near', near.slice(0, 3));
  }

  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

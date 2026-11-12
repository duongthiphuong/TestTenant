'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const TEXT = 'Xin chào. Đây là kiểm tra giọng Thùy Trang tốc độ bình thường trên EverAI.';
const OUT = path.join(__dirname, 'thuytrang-smoke.mp3');

(async () => {
  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  const hits = [];
  page.on('request', (r) => {
    if (/text-to-speech|wstts|download|create-request|get-request/i.test(r.url())) {
      hits.push({ m: r.method(), u: r.url(), post: (r.postData() || '').slice(0, 500) });
    }
  });
  page.on('response', async (r) => {
    if (/text-to-speech|wstts|download|create-request|get-request/i.test(r.url())) {
      const ct = r.headers()['content-type'] || '';
      let body = '';
      try {
        if (/json|text/i.test(ct)) body = (await r.text()).slice(0, 800);
      } catch {}
      hits.push({ resp: r.status(), ct, u: r.url().slice(0, 200), body });
    }
  });

  await page.goto('https://www.everai.vn/text-to-speech', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(2000);
  await page.evaluate(() => {
    const nav = document.querySelector('#navbarSupportedContent');
    if (nav) nav.style.pointerEvents = 'none';
  });
  await page.evaluate(() => setSpeakerId('speakervi_female_thuytrang_mb', 'vi_female_thuytrang_mb'));
  await page.locator('#inputText').fill(TEXT);
  await page.locator('#speedInput').evaluate((el) => {
    el.value = '1.0';
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });

  // Prefer native site convert flow
  const started = await page.evaluate(() => {
    try {
      if (typeof convertAudio === 'function') {
        convertAudio();
        return 'convertAudio';
      }
      if (typeof onPlayClick === 'function') {
        onPlayClick();
        return 'onPlayClick';
      }
      return 'none';
    } catch (e) {
      return 'err:' + e.message;
    }
  });
  console.log('STARTED', started);

  // Also click Play
  await page.locator('button[aria-label="Play"]').first().click({ force: true }).catch(() => null);

  // Wait for download-ish response or audio blob
  for (let i = 0; i < 45; i++) {
    await page.waitForTimeout(2000);
    const audioSrc = await page.evaluate(() => {
      const a = document.querySelector('audio');
      return a ? { src: a.currentSrc || a.src, ready: a.readyState, dur: a.duration } : null;
    });
    console.log('AUDIO', i, audioSrc);
    if (audioSrc?.src && !audioSrc.src.startsWith('blob:') && /mp3|download|media|audio/i.test(audioSrc.src)) {
      const res = await context.request.get(audioSrc.src);
      const buf = Buffer.from(await res.body());
      fs.writeFileSync(OUT, buf);
      console.log('SAVED_FROM_SRC', OUT, buf.length);
      break;
    }
    // check hits for download URL
    const dl = hits.find((h) => /download\?request_id=/i.test(h.u || ''));
    if (dl) {
      const res = await context.request.get(dl.u);
      const buf = Buffer.from(await res.body());
      fs.writeFileSync(OUT, buf);
      console.log('SAVED_FROM_HIT', OUT, buf.length, dl.u);
      break;
    }
    const created = hits.find((h) => h.body && /request_id/i.test(h.body));
    if (created && i % 3 === 0) console.log('HIT_BODY', created.body.slice(0, 300));
  }

  fs.writeFileSync(path.join(__dirname, 'everai-smoke-hits.json'), JSON.stringify(hits, null, 2));
  if (!fs.existsSync(OUT)) {
    // Try manual create-request with cookies
    const csrf = await page.locator('input[name=csrfmiddlewaretoken]').inputValue().catch(() => '');
    const create = await context.request.post('https://www.everai.vn/text-to-speech/create-request', {
      headers: {
        'Content-Type': 'application/json',
        Referer: 'https://www.everai.vn/text-to-speech',
        Origin: 'https://www.everai.vn',
        ...(csrf ? { 'X-CSRFToken': csrf } : {}),
      },
      data: {
        input_text: TEXT,
        audio_type: 'mp3',
        speed: '1.0',
        pitch: '1.0',
        volume: '100',
        bitrate: '128 kbps',
        speaker_id: 'vi_female_thuytrang_mb',
      },
    });
    const raw = await create.text();
    console.log('CREATE_RAW', create.status(), raw.slice(0, 500));
    let j = null;
    try {
      j = JSON.parse(raw);
    } catch {}
    const requestId = j?.request_id || j?.result?.request_id;
    console.log('RID', requestId);
    if (requestId) {
      for (let i = 0; i < 40; i++) {
        await page.waitForTimeout(2000);
        const st = await context.request.get(
          `https://www.everai.vn/text-to-speech/get-request?request_id=${requestId}`,
        );
        const txt = await st.text();
        console.log('POLL', i, st.status(), txt.slice(0, 300));
        let pj = null;
        try {
          pj = JSON.parse(txt);
        } catch {}
        const status = pj?.status || pj?.result?.status;
        if (/done|success/i.test(String(status)) || pj?.audio_link || pj?.result?.audio_link) {
          const link =
            pj?.audio_link ||
            pj?.result?.audio_link ||
            `https://www.everai.vn/text-to-speech/download?request_id=${requestId}`;
          const dl = await context.request.get(link);
          const buf = Buffer.from(await dl.body());
          fs.writeFileSync(OUT, buf);
          console.log('SAVED_MANUAL', OUT, buf.length, link);
          break;
        }
      }
    }
  }

  console.log('EXISTS', fs.existsSync(OUT), fs.existsSync(OUT) ? fs.statSync(OUT).size : 0);
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

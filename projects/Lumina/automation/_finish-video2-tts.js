'use strict';
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const OUT = path.join(__dirname, '..', 'results', 'video2-final-2026-11-12T10-40-21', 'audio');
const AUTH = path.join(__dirname, '_video-tools', 'everai-auth.json');

function splitText(text, maxLen = 36) {
  const parts = [];
  let rest = String(text).trim();
  while (rest.length) {
    if (rest.length <= maxLen) {
      parts.push(rest);
      break;
    }
    let cut = Math.max(rest.lastIndexOf('. ', maxLen), rest.lastIndexOf(', ', maxLen), rest.lastIndexOf(' ', maxLen));
    if (cut < 8) cut = maxLen;
    parts.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  return parts.filter(Boolean);
}

async function createAndGet(page, text, outFile) {
  const create = await page.evaluate(async ({ text }) => {
    const csrf =
      document.querySelector('input[name=csrfmiddlewaretoken]')?.value ||
      (document.cookie.match(/(?:^|; )csrftoken=([^;]+)/) || [])[1] ||
      '';
    const res = await fetch('/text-to-speech/create-request', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        ...(csrf ? { 'X-CSRFToken': decodeURIComponent(csrf) } : {}),
      },
      body: JSON.stringify({
        input_text: text,
        audio_type: 'mp3',
        speed: '1.0',
        pitch: '1.0',
        volume: '100',
        bitrate: '128 kbps',
        speaker_id: 'vi_female_thuytrang_mb',
      }),
    });
    return await res.text();
  }, { text });
  let j = null;
  try {
    j = JSON.parse(create);
  } catch {}
  if (!j || j.status !== 1 || !j.result?.request_id) {
    throw new Error('create fail [' + text + '] ' + create.slice(0, 250));
  }
  const rid = j.result.request_id;
  let link = null;
  for (let i = 0; i < 60; i++) {
    await page.waitForTimeout(1200);
    const poll = await page.evaluate(async (requestId) => {
      const res = await fetch('/text-to-speech/get-request?request_id=' + encodeURIComponent(requestId), {
        headers: { 'X-Requested-With': 'XMLHttpRequest' },
      });
      return await res.text();
    }, rid);
    let pj = null;
    try {
      pj = JSON.parse(poll);
    } catch {}
    const status = String(pj?.result?.status || '').toLowerCase();
    const progress = Number(pj?.result?.progress || 0);
    link = pj?.result?.url || pj?.result?.audio_link || null;
    if (!link && (status.includes('hoàn thành') || progress >= 100)) {
      link = 'https://www.everai.vn/text-to-speech/download?request_id=' + rid;
    }
    if (link) break;
  }
  if (!link) throw new Error('timeout ' + rid);
  let buf = Buffer.from(await (await page.request.get(link)).body());
  if (buf.length < 800) {
    buf = Buffer.from(await (await page.request.get('https://www.everai.vn/text-to-speech/download?request_id=' + rid)).body());
  }
  fs.writeFileSync(outFile, buf);
  console.log('  part', path.basename(outFile), text.length + 'c', buf.length + 'b');
}

async function tts(page, text, outFile) {
  const parts = splitText(text, 36);
  console.log('chunks', parts);
  const files = [];
  for (let i = 0; i < parts.length; i++) {
    const pf = outFile.replace(/\.mp3$/i, `.p${i}.mp3`);
    await createAndGet(page, parts[i], pf);
    await page.waitForTimeout(800);
    files.push(pf);
  }
  if (files.length === 1) fs.copyFileSync(files[0], outFile);
  else {
    const list = outFile.replace(/\.mp3$/i, '.txt');
    fs.writeFileSync(list, files.map((f) => `file '${f.replace(/\\/g, '/')}'`).join('\n'));
    const r = spawnSync('ffmpeg', ['-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', outFile], {
      encoding: 'utf8',
    });
    if (r.status !== 0) throw new Error(r.stderr || r.stdout);
  }
  console.log('OK', path.basename(outFile));
}

(async () => {
  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const context = await browser.newContext({ storageState: AUTH, ignoreHTTPSErrors: true });
  const page = await context.newPage();
  await page.goto('https://www.everai.vn/text-to-speech', { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForTimeout(1000);
  const n13 =
    'Bạn có thể dùng bộ lọc trạng thái ở phía trên để xem riêng file đang xử lý, đã sẵn sàng, hoặc bị lỗi.';
  const n14 =
    'Vậy là bạn đã tạo bộ dữ liệu và tải tài liệu lên Lumina. Ở video tiếp theo, mình sẽ dùng bộ này để tạo trợ lý AI và hỏi đáp. Cảm ơn bạn đã xem.';
  await tts(page, n13, path.join(OUT, '13.mp3'));
  await tts(page, n14, path.join(OUT, '14.mp3'));
  await browser.close();
})().catch((e) => {
  console.error('FATAL', e.message || e);
  process.exit(1);
});

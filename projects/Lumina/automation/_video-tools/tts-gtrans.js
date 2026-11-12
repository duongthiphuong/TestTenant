'use strict';
const fs = require('fs');
const path = require('path');
const https = require('https');

function fetchBuf(url) {
  return new Promise((resolve, reject) => {
    https
      .get(
        url,
        {
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
            Referer: 'https://translate.google.com/',
          },
        },
        (res) => {
          const chunks = [];
          res.on('data', (d) => chunks.push(d));
          res.on('end', () => {
            if (res.statusCode >= 400) reject(new Error('HTTP ' + res.statusCode));
            else resolve(Buffer.concat(chunks));
          });
        },
      )
      .on('error', reject);
  });
}

function splitText(text, maxLen = 160) {
  const parts = [];
  let rest = text.trim();
  while (rest.length) {
    if (rest.length <= maxLen) {
      parts.push(rest);
      break;
    }
    let cut = rest.lastIndexOf(' ', maxLen);
    if (cut < 40) cut = maxLen;
    parts.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  return parts.filter(Boolean);
}

async function ttsGoogleVi(text, outFile) {
  const parts = splitText(text);
  const buffers = [];
  for (const p of parts) {
    const url =
      'https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=vi&q=' + encodeURIComponent(p);
    const buf = await fetchBuf(url);
    if (buf.length < 500) throw new Error('TTS chunk too small: ' + buf.length + ' for: ' + p.slice(0, 40));
    buffers.push(buf);
  }
  fs.writeFileSync(outFile, Buffer.concat(buffers));
  return outFile;
}

(async () => {
  const out = path.join(__dirname, 'test-gtrans.mp3');
  await ttsGoogleVi('Xin chào. Đây là kiểm tra giọng đọc tiếng Việt cho video hướng dẫn.', out);
  console.log('OK', out, fs.statSync(out).size);
})().catch((e) => {
  console.error('ERR', e);
  process.exit(1);
});

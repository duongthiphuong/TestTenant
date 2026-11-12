'use strict';
const fs = require('fs');
const path = require('path');
const https = require('https');
const { spawnSync } = require('child_process');

const OUT = path.join(__dirname, '..', 'results', 'video2-final-2026-11-12T10-40-21', 'audio');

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
  const r = spawnSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', outFile],
    { encoding: 'utf8' },
  );
  console.log('OK', path.basename(outFile), String(r.stdout).trim() + 's', fs.statSync(outFile).size + 'b');
}

(async () => {
  await ttsGoogleVi(
    'Bạn có thể dùng bộ lọc trạng thái ở phía trên để xem riêng file đang xử lý, đã sẵn sàng, hoặc bị lỗi.',
    path.join(OUT, '13.mp3'),
  );
  await ttsGoogleVi(
    'Vậy là bạn đã tạo bộ dữ liệu và tải tài liệu lên Lumina. Ở video tiếp theo, mình sẽ dùng bộ này để tạo trợ lý AI và hỏi đáp. Cảm ơn bạn đã xem.',
    path.join(OUT, '14.mp3'),
  );
})().catch((e) => {
  console.error('FATAL', e.message || e);
  process.exit(1);
});

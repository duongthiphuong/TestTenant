'use strict';
const fs = require('fs');
const path = require('path');
const log = path.join(__dirname, 'tts-smoke.log');
function w(s) {
  fs.appendFileSync(log, s + '\n');
  console.log(s);
}
fs.writeFileSync(log, '');
(async () => {
  try {
    const { Communicate } = require('edge-tts-universal');
    w('loaded');
    const c = new Communicate('Xin chào các bạn.', 'vi-VN-HoaiMyNeural');
    w('communicate ok');
    const chunks = [];
    for await (const chunk of c.stream()) {
      w('chunk ' + chunk.type + ' ' + (chunk.data ? chunk.data.byteLength || chunk.data.length : 0));
      if (chunk.type === 'audio' && chunk.data) chunks.push(Buffer.from(chunk.data));
    }
    const buf = Buffer.concat(chunks);
    const out = path.join(__dirname, 'test-vi.mp3');
    fs.writeFileSync(out, buf);
    w('wrote ' + out + ' bytes=' + buf.length);
  } catch (e) {
    w('ERR ' + (e && e.stack ? e.stack : e));
    process.exit(1);
  }
})();

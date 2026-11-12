'use strict';
const fs = require('fs');
const path = require('path');
const logf = path.join(__dirname, 'tts-smoke2.log');
fs.writeFileSync(logf, '');
const w = (s) => {
  fs.appendFileSync(logf, s + '\n');
  process.stdout.write(s + '\n');
};

(async () => {
  try {
    const mod = require('edge-tts-universal');
    w('keys=' + Object.keys(mod).join(','));
    w('listing voices...');
    const voices = await Promise.race([
      mod.listVoices(),
      new Promise((_, rej) => setTimeout(() => rej(new Error('listVoices timeout')), 20000)),
    ]);
    const vi = (voices || []).filter((v) => String(v.Locale || v.LocaleName || v.ShortName || '').includes('vi-VN'));
    w('voices total=' + (voices || []).length + ' vi=' + vi.length);
    w(JSON.stringify(vi.slice(0, 5), null, 2));

    w('try EdgeTTS.synthesize');
    const tts = new mod.EdgeTTS('Xin chào.', 'vi-VN-HoaiMyNeural');
    const result = await Promise.race([
      tts.synthesize(),
      new Promise((_, rej) => setTimeout(() => rej(new Error('synthesize timeout')), 30000)),
    ]);
    w('result keys=' + Object.keys(result || {}).join(','));
    w('result=' + JSON.stringify(result, (k, v) => (v && v.type === 'Buffer' ? `Buffer(${v.data?.length})` : typeof v === 'object' && v?.byteLength != null ? `TypedArray(${v.byteLength})` : v), 2).slice(0, 500));
  } catch (e) {
    w('ERR ' + (e && e.stack ? e.stack : e));
    process.exitCode = 1;
  }
})();

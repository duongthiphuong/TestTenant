import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const raw = fs.readFileSync(
  path.join(__dirname, '../results/_discover-tao-anh-2026-12-08T08-31-59/locale-vi.js'),
  'utf8'
);

// Prefer structured aiStudio / video blocks if present
const keys = [];
const re = /([A-Za-z0-9_."]+)\s*:\s*"((?:\\.|[^"\\])*)"/g;
let m;
while ((m = re.exec(raw))) {
  const k = m[1];
  const v = m[2].replace(/\\n/g, '\n').replace(/\\"/g, '"');
  if (/video|Video|cảnh|scene|seconds|duration|mp4|tham chiếu|reference|quota|Đang tạo|không thành công|Thử lại/i.test(k + v)) {
    keys.push({ k: k.slice(-80), v: v.slice(0, 200) });
  }
}

const out = path.join(__dirname, '../results/_discover-tao-anh-2026-12-08T08-31-59/locale-video-hits.json');
fs.writeFileSync(out, JSON.stringify(keys, null, 2), 'utf8');
console.log('hits', keys.length, '→', out);
keys.slice(0, 60).forEach((h) => console.log(h.k, '=', h.v.replace(/\n/g, ' | ')));

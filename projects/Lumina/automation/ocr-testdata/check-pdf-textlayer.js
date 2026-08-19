/**
 * check-pdf-textlayer.js — Xác minh PDF sinh ra có LỚP TEXT THẬT, không phải ảnh nhúng.
 *
 * Nhóm "văn bản dạng in" chỉ dùng làm chuẩn đối chiếu được khi PDF có text layer.
 * Nếu Chrome vì lý do nào đó xuất ra ảnh, cả phép so sánh sau này sẽ vô nghĩa.
 *
 *   node check-pdf-textlayer.js [đường-dẫn.pdf ...]
 */

'use strict';

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

function analyse(file) {
  const buf = fs.readFileSync(file);
  let textOps = 0, inflated = 0, images = 0, fonts = 0;
  let idx = 0;

  while (true) {
    const s = buf.indexOf('stream', idx);
    if (s < 0) break;
    let start = s + 6;
    if (buf[start] === 13) start++;
    if (buf[start] === 10) start++;
    const e = buf.indexOf('endstream', start);
    if (e < 0) break;
    try {
      const out = zlib.inflateSync(buf.slice(start, e)).toString('latin1');
      inflated++;
      const tj = out.match(/\bTJ\b|\bTj\b/g);
      if (tj) textOps += tj.length;
    } catch (_) { /* stream không nén hoặc không phải Flate */ }
    idx = e + 9;
  }

  const raw = buf.toString('latin1');
  fonts = (raw.match(/\/(?:Type0|TrueType|Type1)\b/g) || []).length;
  images = (raw.match(/\/Subtype\s*\/Image/g) || []).length;

  return { file: path.basename(file), bytes: buf.length, inflated, textOps, fonts, images,
           hasTextLayer: textOps > 30 && fonts > 0 };
}

const args = process.argv.slice(2);
const files = args.length ? args
  : fs.existsSync(path.join(__dirname, 'out/03-in'))
    ? fs.readdirSync(path.join(__dirname, 'out/03-in')).filter(f => f.endsWith('.pdf'))
        .map(f => path.join(__dirname, 'out/03-in', f))
    : [];

if (!files.length) { console.error('Không tìm thấy file PDF nào để kiểm tra.'); process.exit(1); }

let bad = 0;
console.log('file           bytes   streams  text-ops  fonts  images  lớp text');
for (const f of files) {
  const r = analyse(f);
  if (!r.hasTextLayer) bad++;
  console.log(
    r.file.padEnd(14),
    String(r.bytes).padStart(7),
    String(r.inflated).padStart(8),
    String(r.textOps).padStart(9),
    String(r.fonts).padStart(6),
    String(r.images).padStart(7),
    '  ' + (r.hasTextLayer ? 'CÓ' : '*** KHÔNG ***')
  );
}
console.log(bad === 0
  ? `\nTất cả ${files.length} file PDF đều có lớp text thật.`
  : `\nCẢNH BÁO: ${bad}/${files.length} file KHÔNG có lớp text — không dùng làm chuẩn đối chiếu được.`);
process.exit(bad === 0 ? 0 : 1);

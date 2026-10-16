/** Sinh fixture ảnh bổ sung cho HKG Wave 1 (sơ đồ phòng họp): WEBP/SVG hợp lệ, PNG đúng 50MB (50×1024²) và +1 byte, SVG ~45MB.
 *  Dữ liệu thăm dò tổng hợp (K-02) — ghi vào data/ (không commit). Chạy: node shared/upload-fixtures/gen-w1-image-fixtures.js */
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const D = path.join(__dirname, 'data'); const B = path.join(D, 'boundary'); const V = path.join(D, 'valid');
fs.mkdirSync(B, { recursive: true }); fs.mkdirSync(V, { recursive: true });
fs.writeFileSync(path.join(V, 'valid_webp_1x1.webp'), Buffer.from('UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA', 'base64'));
fs.writeFileSync(path.join(V, 'valid_svg_1KB.svg'), '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20"><rect width="20" height="20" fill="#2a6"/><text x="2" y="14" font-size="8" fill="#fff">QA</text></svg>');
fs.writeFileSync(path.join(V, 'valid_gif_1x1.gif'), Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64'));
const base = fs.readFileSync(path.join(V, 'valid_png_500KB.png'));
const crc = (buf) => { const c = zlib.crc32 ? zlib.crc32(buf) : null; if (c === null) throw new Error('cần Node ≥ 22 (zlib.crc32)'); const o = Buffer.alloc(4); o.writeUInt32BE(c >>> 0); return o; };
function pngSized(total) { // chèn chunk tEXt (ancillary, hợp lệ) trước IEND để đạt đúng dung lượng
  const iend = base.length - 12; const head = base.subarray(0, iend); const tail = base.subarray(iend);
  const dataLen = total - base.length - 12; if (dataLen < 5) throw new Error('quá nhỏ');
  const data = Buffer.concat([Buffer.from('Comment\0'), Buffer.alloc(dataLen - 8, 0x41)]); const type = Buffer.from('tEXt'); const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  return Buffer.concat([head, len, type, data, crc(Buffer.concat([type, data])), tail]);
}
const MB50 = 50 * 1024 * 1024;
fs.writeFileSync(path.join(B, 'boundary_png_ROOM50MB_MAX.png'), pngSized(MB50));
fs.writeFileSync(path.join(B, 'boundary_png_ROOM50MB_MAX_plus_1B.png'), pngSized(MB50 + 1));
const pad = Buffer.alloc(45 * 1024 * 1024 - 200, 0x20); fs.writeFileSync(path.join(B, 'valid_svg_45MB.svg'), Buffer.concat([Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"><!--'), Buffer.from(pad.toString('latin1').replace(/ /g, 'A')), Buffer.from('--><rect width="20" height="20" fill="#2a6"/></svg>')]));
for (const f of ['valid/valid_webp_1x1.webp', 'valid/valid_svg_1KB.svg', 'boundary/boundary_png_ROOM50MB_MAX.png', 'boundary/boundary_png_ROOM50MB_MAX_plus_1B.png', 'boundary/valid_svg_45MB.svg']) console.log(f, fs.statSync(path.join(D, f)).size);

require('./register-w1-manifest');

// Sinh file test cho PUB-04 (upload tệp kèm kiến nghị). Chỉ dùng module có sẵn của Node, không cài thêm.
// Chạy 1 lần trước khi test: npm run gen-files
//
// Lưu ý an toàn: dummy.exe KHÔNG phải file thực thi thật — chỉ có header "MZ" của định dạng PE để kiểm
// tra xem server có kiểm theo magic bytes hay chỉ theo đuôi file (PUB-04.2 / 04.3).

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const OUT = path.join(__dirname, 'files');
if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });

function write(name, buf) {
  fs.writeFileSync(path.join(OUT, name), buf);
  console.log('wrote', name, buf.length, 'bytes');
}

// --- PUB-04.1 / 04.6 / 04.7: JPEG hợp lệ ~500KB -----------------------------
// JPEG tối giản thật (SOI + APP0 + comment độn + EOI) — mở được bằng trình xem ảnh.
function buildJpeg(targetBytes) {
  const soi = Buffer.from([0xff, 0xd8]);
  const app0 = Buffer.from([
    0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x00,
    0x00, 0x01, 0x00, 0x01, 0x00, 0x00,
  ]);
  const eoi = Buffer.from([0xff, 0xd9]);
  const padLen = Math.max(0, targetBytes - soi.length - app0.length - eoi.length - 4);
  // COM marker: FF FE + độ dài 2 byte (tối đa 65533) → chia thành nhiều segment.
  const segments = [];
  let remaining = padLen;
  while (remaining > 0) {
    const chunk = Math.min(remaining, 65531);
    const header = Buffer.alloc(4);
    header.writeUInt16BE(0xfffe, 0);
    header.writeUInt16BE(chunk + 2, 2);
    segments.push(header, Buffer.alloc(chunk, 0x20));
    remaining -= chunk;
  }
  return Buffer.concat([soi, app0, ...segments, eoi]);
}
write('anh-hop-le.jpg', buildJpeg(500 * 1024));

// --- PUB-04.2 / 04.3: file thực thi giả + biến thể đuôi kép -------------------
const peStub = Buffer.concat([
  Buffer.from('MZ'),
  Buffer.alloc(64, 0x00),
  Buffer.from('PE\0\0'),
  Buffer.from('QA-AUTOTEST khong phai file thuc thi that, chi co header PE de test magic-byte check.'),
]);
write('dummy.exe', peStub);
write('anh.jpg.exe', peStub); // đuôi thật là .exe
write('anh.exe.jpg', peStub); // nội dung PE nhưng đuôi .jpg — bẫy kiểm-theo-đuôi

// --- PUB-04.4: SVG/HTML chứa script -----------------------------------------
write(
  'xss.svg',
  Buffer.from(
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" onload="window.__QA_AUTOTEST_XSS__=1">\n' +
      '  <script type="text/javascript">window.__QA_AUTOTEST_XSS__=1;</script>\n' +
      '  <text x="10" y="50">QA-AUTOTEST</text>\n' +
      '</svg>\n',
    'utf8',
  ),
);
write(
  'xss.html',
  Buffer.from(
    '<!doctype html><meta charset="utf-8"><title>QA-AUTOTEST</title>\n' +
      '<script>window.__QA_AUTOTEST_XSS__=1;</script>\n' +
      '<p>QA-AUTOTEST payload — neu trang nay render inline tren domain he thong thi la lo hong.</p>\n',
    'utf8',
  ),
);

// --- PUB-04.5: 3 file ~8MB để vượt tổng 20MB ---------------------------------
for (let i = 1; i <= 3; i++) {
  write(`big-${i}.jpg`, buildJpeg(8 * 1024 * 1024));
}

// --- PUB-04.8: file 0 byte ---------------------------------------------------
write('empty.jpg', Buffer.alloc(0));

// --- PUB-04.9: tên file tiếng Việt có dấu, khoảng trắng, ký tự lạ ------------
function buildPdf(text) {
  return Buffer.from(
    '%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n' +
      '2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n' +
      `3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 300]>>endobj\n% ${text}\n` +
      'trailer<</Root 1 0 R>>\n%%EOF',
    'utf8',
  );
}
write('Đơn kiến nghị (bản chính) #1.pdf', buildPdf('QA-AUTOTEST ten file tieng Viet'));

// --- PUB-04.6: PDF hợp lệ + "video nhỏ" giả để thử whitelist nhiều định dạng --
write('tai-lieu.pdf', buildPdf('QA-AUTOTEST tai lieu dinh kem'));
write('clip.mp4', Buffer.concat([Buffer.from('\0\0\0\x18ftypmp42'), Buffer.alloc(4096, 0x21)]));

// --- PUB-04.10: path traversal — tên file được đặt lúc gửi request, nội dung vô hại ---
write('traversal-payload.jpg', buildJpeg(2048));

console.log('\nxong — file nằm ở', OUT);
void zlib; // giữ import cho lần mở rộng sau (sinh .xlsx/.zip), không dùng ở bản này

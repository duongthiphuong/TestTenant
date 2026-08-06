// Sinh vài file test tối giản không cần thư viện ngoài (chỉ dùng zlib có sẵn trong Node) — dùng cho
// case DS-020.x/021/022/025/027/042 (upload). Chạy 1 lần: `node tests/fixtures/gen-fixtures.js`.
// Không sinh được: PDF có mật khẩu (cần qpdf/pdftk, máy không có sẵn — DS-026 giữ BLOCKED),
// PPTX (không nằm trong danh sách accept của input file thật — xem ghi chú DS-018), file .mp4/.zip thật
// đúng chuẩn phát được (DS-020.2/020.3 dùng bytes giả danh đuôi, đủ để test kiểm tra theo magic number).

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const OUT = path.join(__dirname);
if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });

function writeFile(name, buf) {
  fs.writeFileSync(path.join(OUT, name), buf);
  console.log('wrote', name, buf.length, 'bytes');
}

// --- 1. File rỗng 0 byte (DS-022) ---
writeFile('empty.pdf', Buffer.alloc(0));

// --- 2. File giả mạo phần mở rộng: bytes KHÔNG phải PDF, đặt tên .pdf (DS-021) ---
writeFile('fake-extension.pdf', Buffer.from('MZ' + 'this is actually not a pdf, just an exe-like header stub'.repeat(20)));

// --- 3. PDF bị hỏng: PDF hợp lệ tối giản rồi cắt cụt giữa chừng (DS-027) ---
const minimalPdf = Buffer.from(
  '%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n' +
  '3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF',
  'utf8',
);
writeFile('corrupted.pdf', minimalPdf.subarray(0, Math.floor(minimalPdf.length * 0.6))); // cắt 40% cuối

// --- 4. File .exe giả (dummy bytes, không phải exe thật thực thi được) (DS-020.1, dùng lại cho DS-042) ---
writeFile('dummy.exe', Buffer.from('MZ' + 'P'.repeat(200))); // header MZ giống PE thật để test magic-number check

// --- 5. File .zip giả (bytes không đúng cấu trúc zip thật, chỉ để test theo đuôi/MIME) (DS-020.2) ---
writeFile('dummy.zip', Buffer.from('PK' + '\x03\x04' + 'not a real zip structure'.repeat(10)));

// --- 6. File .mp4 giả (DS-020.3) ---
writeFile('dummy.mp4', Buffer.from('ftypmp4' + '0'.repeat(200)));

// --- 7. Minimal valid .xlsx (2 sheet, không công thức — giới hạn đã biết, xem comment DS-017 trong spec) ---
function buildMinimalXlsx(sheets) {
  // sheets: [{name, cellA1}]
  const files = {};
  files['[Content_Types].xml'] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
    '<Default Extension="xml" ContentType="application/xml"/>' +
    '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
    sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('') +
    '</Types>';
  files['_rels/.rels'] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
    '</Relationships>';
  files['xl/workbook.xml'] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
    '<sheets>' + sheets.map((s, i) => `<sheet name="${s.name}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('') + '</sheets>' +
    '</workbook>';
  files['xl/_rels/workbook.xml.rels'] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('') +
    '</Relationships>';
  sheets.forEach((s, i) => {
    files[`xl/worksheets/sheet${i + 1}.xml`] =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
      `<sheetData><row r="1"><c r="A1" t="str"><v>${s.cellA1}</v></c></row></sheetData>` +
      '</worksheet>';
  });
  return zipBuffer(files);
}

function zipBuffer(files) {
  const chunks = [];
  const centralDir = [];
  let offset = 0;
  for (const [name, content] of Object.entries(files)) {
    const data = Buffer.from(content, 'utf8');
    const compressed = zlib.deflateRawSync(data);
    const nameBuf = Buffer.from(name, 'utf8');
    const crc = crc32(data);

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(0, 6);
    localHeader.writeUInt16LE(8, 8); // deflate
    localHeader.writeUInt16LE(0, 10);
    localHeader.writeUInt16LE(0, 12);
    localHeader.writeUInt32LE(crc, 14);
    localHeader.writeUInt32LE(compressed.length, 18);
    localHeader.writeUInt32LE(data.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28);

    chunks.push(localHeader, nameBuf, compressed);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0, 8);
    centralHeader.writeUInt16LE(8, 10);
    centralHeader.writeUInt16LE(0, 12);
    centralHeader.writeUInt16LE(0, 14);
    centralHeader.writeUInt32LE(crc, 16);
    centralHeader.writeUInt32LE(compressed.length, 20);
    centralHeader.writeUInt32LE(data.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(offset, 42);
    centralDir.push(Buffer.concat([centralHeader, nameBuf]));

    offset += localHeader.length + nameBuf.length + compressed.length;
  }
  const centralDirBuf = Buffer.concat(centralDir);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(Object.keys(files).length, 8);
  eocd.writeUInt16LE(Object.keys(files).length, 10);
  eocd.writeUInt32LE(centralDirBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);
  return Buffer.concat([...chunks, centralDirBuf, eocd]);
}

function crc32(buf) {
  let table = crc32.table;
  if (!table) {
    table = crc32.table = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      table[n] = c;
    }
  }
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) crc = table[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

writeFile(
  'sheets.xlsx',
  buildMinimalXlsx([
    { name: 'Sheet1', cellA1: 'NOI_DUNG_SHEET_MOT_XYZ' },
    { name: 'Sheet2', cellA1: 'NOI_DUNG_SHEET_HAI_ABC' },
  ]),
);

// --- 8. File to (~2MB) hợp lệ để test upload nhiều file / theo dõi tiến trình (không cần đúng 50MB vì Q2 chưa chốt) ---
writeFile('medium.txt', Buffer.from('QA-AUTOTEST content line.\n'.repeat(80000))); // ~2.1MB

console.log('done');

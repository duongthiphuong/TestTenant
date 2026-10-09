'use strict';
// Sinh bộ test data dùng chung cho chức năng UPLOAD FILE (Portal / Lumina / MTTQ).
//
//   node gen-upload-testdata.js                # sinh đủ bộ (~270MB)
//   node gen-upload-testdata.js --nhe          # bỏ file > 20MB (bộ ~50MB, dùng cho CI/smoke)
//   node gen-upload-testdata.js --mb-base=1000000   # nếu server tính 1MB = 1.000.000B (Q-UPLOAD-02)
//   node gen-upload-testdata.js --out=data     # thư mục đích (mặc định ./data)
//
// Mốc MAX đọc từ limits.json — KHÔNG hardcode ngưỡng ở đây. Chốt được câu hỏi nào thì sửa
// limits.json rồi chạy lại, data biên tự dịch theo.
//
// AN TOÀN — bộ này KHÔNG chứa malware:
//   · .exe/.dll chỉ có header "MZ"+"PE" rồi tới chuỗi ghi rõ đây là file test. Không có code máy,
//     không có import table, không chạy được.
//   · .bat/.cmd/.ps1/.js/.php chỉ in một dòng chữ. Không thao tác file, không gọi mạng.
//   · .html/.svg đặt window.__QA_AUTOTEST_XSS__=1 — cùng payload vô hại đã dùng ở PUB-04.4.
//   · Chuỗi hình dạng công thức DDE trong .csv là VĂN BẢN TĨNH, dùng để test escape của app.
//   · XXE trỏ 127.0.0.1:1 (cổng chết) → không có callout ra ngoài.
//   · KHÔNG tạo: EICAR, zip bomb, reverse shell, PE chạy được, payload gọi mạng thật.
//   · Tên file dạng `../x.pdf` KHÔNG được ghi ra đĩa (sẽ ghi ra ngoài thư mục) — nằm trong
//     TEN-PATH-TRAVERSAL.json để tester bơm vào multipart lúc gửi request.

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ROOT = __dirname;
const LIMITS = JSON.parse(fs.readFileSync(path.join(ROOT, 'limits.json'), 'utf8'));

// ---------- CLI ----------
const argv = process.argv.slice(2);
const coCo = (f) => argv.includes(f);
const thamSo = (k, mac) => {
  const m = argv.find((a) => a.startsWith(`${k}=`));
  return m ? m.slice(k.length + 1) : mac;
};
const OUT = path.resolve(ROOT, thamSo('--out', 'data'));
// Manifest nằm cạnh thư mục data (không cố định ở ROOT) — nhờ vậy chạy --out vào thư mục khác
// không ghi đè manifest của bộ chính.
const MANIFEST = path.join(path.dirname(OUT), 'TEST_DATA_MANIFEST.csv');
const NHE = coCo('--nhe');
const MB = Number(thamSo('--mb-base', LIMITS.mbBase));

const MARK = 'QA-AUTOTEST';
const KB = 1024;

// Windows: tên file dài 255 ký tự làm đường dẫn vượt MAX_PATH 260 → dùng tiền tố \\?\ để bỏ giới hạn.
const duongDanDai = (p) => (process.platform === 'win32' ? `\\\\?\\${path.resolve(p)}` : p);

// ---------- CRC32 (dùng cho cả zip và PNG) ----------
const bangCrc = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();
const crc32 = (buf) => {
  let c = -1;
  for (let i = 0; i < buf.length; i++) c = bangCrc[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
};

// ---------- tiện ích ----------
/** Đệm `n` byte bằng chuỗi `text` lặp lại — file to vẫn grep được dấu QA-AUTOTEST. */
function dem(n, text = `${MARK} filler `) {
  if (n <= 0) return Buffer.alloc(0);
  const mau = Buffer.from(text, 'utf8');
  const out = Buffer.alloc(n);
  for (let i = 0; i < n; i += mau.length) mau.copy(out, i, 0, Math.min(mau.length, n - i));
  return out;
}

const doDai = (s) => Buffer.byteLength(s, 'utf8');

// ---------- zip tối thiểu (theo MTTQ/phanquyen/script/lib/xlsx.js, thêm hỗ trợ Buffer + stored) ----------
/** files: [{ name, data: Buffer|string, store?: boolean }] → Buffer .zip */
function zip(files) {
  const locals = [];
  const central = [];
  let off = 0;
  for (const f of files) {
    const data = Buffer.isBuffer(f.data) ? f.data : Buffer.from(f.data, 'utf8');
    const store = !!f.store;
    const comp = store ? data : zlib.deflateRawSync(data);
    const nb = Buffer.from(f.name, 'utf8');
    const method = store ? 0 : 8;
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0);
    lh.writeUInt16LE(20, 4);
    lh.writeUInt16LE(0, 6);
    lh.writeUInt16LE(method, 8);
    lh.writeUInt32LE(crc32(data), 14);
    lh.writeUInt32LE(comp.length, 18);
    lh.writeUInt32LE(data.length, 22);
    lh.writeUInt16LE(nb.length, 26);
    const ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014b50, 0);
    ch.writeUInt16LE(20, 4);
    ch.writeUInt16LE(20, 6);
    ch.writeUInt16LE(method, 10);
    ch.writeUInt32LE(crc32(data), 16);
    ch.writeUInt32LE(comp.length, 20);
    ch.writeUInt32LE(data.length, 24);
    ch.writeUInt16LE(nb.length, 28);
    ch.writeUInt32LE(off, 42);
    locals.push(lh, nb, comp);
    central.push(ch, nb);
    off += 30 + nb.length + comp.length;
  }
  const cd = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(cd.length, 12);
  end.writeUInt32LE(off, 16);
  return Buffer.concat([...locals, cd, end]);
}

/** Zip đúng bằng `target` byte: thêm một part `stored` làm đệm rồi giải ra độ dài cần thiết. */
function zipDungCo(files, target) {
  const s0 = zip(files).length;
  const ten = 'docProps/qa-filler.bin';
  const themVao = 30 + doDai(ten) + 46 + doDai(ten); // header local + central của part đệm
  const len = target - s0 - themVao;
  if (len < 0) return null; // target nhỏ hơn bộ khung → bỏ đệm, trả null để caller dùng zip() thường
  return zip([...files, { name: ten, data: dem(len), store: true }]);
}

// ---------- PDF ----------
const PDF_HEAD =
  '%PDF-1.4\n' +
  '1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n' +
  '2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n' +
  '3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]>>endobj\n';
const PDF_TAIL = 'trailer<</Root 1 0 R>>\n%%EOF\n';

/** PDF tối giản, đúng bằng `target` byte (đệm bằng dòng comment). target nhỏ nhất ≈ 190B. */
function buildPdf(target, ghiChu = '') {
  const com = `% ${MARK} ${ghiChu}\n`;
  const goc = doDai(PDF_HEAD) + doDai(com) + doDai(PDF_TAIL);
  if (target === null) return Buffer.from(PDF_HEAD + com + PDF_TAIL, 'utf8');
  const n = target - goc - 2; // '%' + '\n'
  if (n < 0) throw new Error(`PDF không thể nhỏ hơn ${goc + 2}B (yêu cầu ${target}B)`);
  return Buffer.concat([
    Buffer.from(PDF_HEAD + com + '%', 'utf8'),
    dem(n),
    Buffer.from('\n' + PDF_TAIL, 'utf8'),
  ]);
}

/** PDF nhiều trang có chữ thật «Trang n» (font Helvetica, có bảng xref) — trình xem hiển thị và chú thích được. ghiChu chỉ ASCII, không có ngoặc. */
function buildPdfNhieuTrang(soTrang, ghiChu = '') {
  const obj = ['<</Type/Catalog/Pages 2 0 R>>'];
  const kids = Array.from({ length: soTrang }, (_, i) => `${3 + i * 2} 0 R`);
  obj.push(`<</Type/Pages/Kids[${kids.join(' ')}]/Count ${soTrang}>>`);
  const font = 3 + soTrang * 2;
  for (let i = 0; i < soTrang; i++) {
    const noiDung = `BT /F1 36 Tf 72 720 Td (Trang ${i + 1}) Tj ET\nBT /F1 10 Tf 72 60 Td (${MARK} ${ghiChu}) Tj ET\n`;
    obj.push(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</Font<</F1 ${font} 0 R>>>>/Contents ${4 + i * 2} 0 R>>`);
    obj.push(`<</Length ${doDai(noiDung)}>>\nstream\n${noiDung}endstream`);
  }
  obj.push('<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>');
  let out = '%PDF-1.4\n';
  const viTri = obj.map((o, i) => {
    const v = doDai(out);
    out += `${i + 1} 0 obj\n${o}\nendobj\n`;
    return v;
  });
  const xref = doDai(out);
  out += `xref\n0 ${obj.length + 1}\n0000000000 65535 f \n` + viTri.map((v) => `${String(v).padStart(10, '0')} 00000 n \n`).join('');
  out += `trailer\n<</Size ${obj.length + 1}/Root 1 0 R>>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(out, 'latin1');
}

// ---------- JPEG ----------
// JPEG baseline THẬT: có DQT + SOF0 + DHT + SOS + dữ liệu scan nên trình xem ảnh giải mã được
// (đã xác minh bằng System.Drawing: đọc ra ảnh 8x8 grayscale). Đệm dung lượng bằng COM segment
// đặt TRƯỚC DQT — decoder bỏ qua COM, ảnh vẫn mở bình thường.
//
// LƯU Ý: bản buildJpeg cũ ở MTTQ/qa/playwright-pub/tests/gen-files.js chỉ có SOI+APP0+COM+EOI,
// KHÔNG có scan data → không phải ảnh giải mã được, dù comment ở đó ghi là "mở được".
const JPG_SOI = Buffer.from([0xff, 0xd8]);
const JPG_EOI = Buffer.from([0xff, 0xd9]);

function jpgSeg(marker, payload) {
  const h = Buffer.alloc(4);
  h.writeUInt16BE(marker, 0);
  h.writeUInt16BE(payload.length + 2, 2);
  return Buffer.concat([h, payload]);
}

const JPG_APP0 = jpgSeg(0xffe0, Buffer.from([0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x00, 0x00, 0x01, 0x00, 0x01, 0x00, 0x00]));
const JPG_DQT = jpgSeg(0xffdb, Buffer.concat([Buffer.from([0x00]), Buffer.alloc(64, 0x10)]));
const JPG_SOF0 = jpgSeg(0xffc0, Buffer.from([0x08, 0x00, 0x08, 0x00, 0x08, 0x01, 0x01, 0x11, 0x00])); // 8x8, 1 thành phần
// Bảng Huffman chuẩn ITU-T T.81 Annex K (luminance DC + AC).
const JPG_DHT = Buffer.concat([
  jpgSeg(0xffc4, Buffer.concat([
    Buffer.from([0x00]),
    Buffer.from([0, 1, 5, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0]),
    Buffer.from([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]),
  ])),
  jpgSeg(0xffc4, Buffer.concat([
    Buffer.from([0x10]),
    Buffer.from([0, 2, 1, 3, 3, 2, 4, 3, 5, 5, 4, 4, 0, 0, 1, 0x7d]),
    Buffer.from([
      0x01, 0x02, 0x03, 0x00, 0x04, 0x11, 0x05, 0x12, 0x21, 0x31, 0x41, 0x06, 0x13, 0x51, 0x61, 0x07,
      0x22, 0x71, 0x14, 0x32, 0x81, 0x91, 0xa1, 0x08, 0x23, 0x42, 0xb1, 0xc1, 0x15, 0x52, 0xd1, 0xf0,
      0x24, 0x33, 0x62, 0x72, 0x82, 0x09, 0x0a, 0x16, 0x17, 0x18, 0x19, 0x1a, 0x25, 0x26, 0x27, 0x28,
      0x29, 0x2a, 0x34, 0x35, 0x36, 0x37, 0x38, 0x39, 0x3a, 0x43, 0x44, 0x45, 0x46, 0x47, 0x48, 0x49,
      0x4a, 0x53, 0x54, 0x55, 0x56, 0x57, 0x58, 0x59, 0x5a, 0x63, 0x64, 0x65, 0x66, 0x67, 0x68, 0x69,
      0x6a, 0x73, 0x74, 0x75, 0x76, 0x77, 0x78, 0x79, 0x7a, 0x83, 0x84, 0x85, 0x86, 0x87, 0x88, 0x89,
      0x8a, 0x92, 0x93, 0x94, 0x95, 0x96, 0x97, 0x98, 0x99, 0x9a, 0xa2, 0xa3, 0xa4, 0xa5, 0xa6, 0xa7,
      0xa8, 0xa9, 0xaa, 0xb2, 0xb3, 0xb4, 0xb5, 0xb6, 0xb7, 0xb8, 0xb9, 0xba, 0xc2, 0xc3, 0xc4, 0xc5,
      0xc6, 0xc7, 0xc8, 0xc9, 0xca, 0xd2, 0xd3, 0xd4, 0xd5, 0xd6, 0xd7, 0xd8, 0xd9, 0xda, 0xe1, 0xe2,
      0xe3, 0xe4, 0xe5, 0xe6, 0xe7, 0xe8, 0xe9, 0xea, 0xf1, 0xf2, 0xf3, 0xf4, 0xf5, 0xf6, 0xf7, 0xf8,
      0xf9, 0xfa,
    ]),
  ])),
]);
const JPG_SOS = jpgSeg(0xffda, Buffer.from([0x01, 0x01, 0x00, 0x00, 0x3f, 0x00]));
const JPG_SCAN = Buffer.from([0b00101011]); // DC symbol 0 = '00', AC EOB = '1010', đệm bit '11'
const JPG_CODINH = 331; // tổng các phần trên — dung lượng nhỏ nhất của một JPEG giải mã được ở bộ này

/**
 * JPEG baseline giải mã được, đúng bằng `target` byte.
 * @param {Buffer} [comChen] payload nhét vào COM segment đầu tiên (dùng cho case polyglot)
 */
function buildJpeg(target, ghiChu = '', comChen = null) {
  const chen = []; // COM chèn thêm, đặt SAU APP0 vì JFIF đòi APP0 ngay sau SOI
  let can = target - JPG_CODINH;
  if (comChen) {
    if (comChen.length > 65531) throw new Error('payload COM quá 65531B');
    chen.push(jpgSeg(0xfffe, comChen));
    can -= comChen.length + 4;
  }
  if (can < 0) throw new Error(`JPEG cần tối thiểu ${target - can}B (yêu cầu ${target}B)`);
  if (can > 0 && can < 5) throw new Error(`không thể đệm đúng ${can}B: một COM segment tốn ít nhất 5B`);
  const segs = [];
  if (can > 0) {
    let nseg = Math.ceil(can / 65535);
    let tongPayload = can - 4 * nseg;
    while (tongPayload < nseg && nseg > 1) {
      nseg--;
      tongPayload = can - 4 * nseg;
    }
    const co = Math.floor(tongPayload / nseg);
    const du = tongPayload % nseg;
    for (let i = 0; i < nseg; i++) {
      segs.push(jpgSeg(0xfffe, dem(co + (i < du ? 1 : 0), i === 0 ? `${MARK} ${ghiChu} ` : `${MARK} `)));
    }
  }
  return Buffer.concat([JPG_SOI, JPG_APP0, ...chen, ...segs, JPG_DQT, JPG_SOF0, JPG_DHT, JPG_SOS, JPG_SCAN, JPG_EOI]);
}

// ---------- PNG ----------
function chunkPng(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td), 0);
  return Buffer.concat([len, td, crc]);
}

/** PNG 1x1 hợp lệ, đúng bằng `target` byte (đệm bằng chunk tEXt). Nhỏ nhất ≈ 77B. */
function buildPng(target, ghiChu = '') {
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(1, 0);
  ihdrData.writeUInt32BE(1, 4);
  ihdrData[8] = 8; // bit depth
  ihdrData[9] = 2; // truecolor RGB
  const ihdr = chunkPng('IHDR', ihdrData);
  const idat = chunkPng('IDAT', zlib.deflateSync(Buffer.from([0x00, 0x7f, 0x7f, 0x7f])));
  const iend = chunkPng('IEND', Buffer.alloc(0));
  const kw = Buffer.from('Comment\0', 'latin1');
  const goc = sig.length + ihdr.length + idat.length + iend.length + 12 + kw.length;
  if (target === null) return Buffer.concat([sig, ihdr, idat, chunkPng('tEXt', Buffer.concat([kw, Buffer.from(`${MARK} ${ghiChu}`)])), iend]);
  const n = target - goc;
  if (n < 0) throw new Error(`PNG cần tối thiểu ${goc}B (yêu cầu ${target}B)`);
  const text = chunkPng('tEXt', Buffer.concat([kw, dem(n, `${MARK} ${ghiChu} `)]));
  return Buffer.concat([sig, ihdr, idat, text, iend]);
}

// ---------- OOXML ----------
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const RELS_NS = 'http://schemas.openxmlformats.org/package/2006/relationships';
const OD_REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';

function partsDocx(noiDung) {
  return [
    {
      name: '[Content_Types].xml',
      data:
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
        '<Default Extension="xml" ContentType="application/xml"/>' +
        '<Default Extension="bin" ContentType="application/octet-stream"/>' +
        '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
        '</Types>',
    },
    {
      name: '_rels/.rels',
      data:
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="${RELS_NS}">` +
        `<Relationship Id="rId1" Type="${OD_REL}/officeDocument" Target="word/document.xml"/></Relationships>`,
    },
    {
      name: 'word/document.xml',
      data:
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
        '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' +
        `<w:p><w:r><w:t xml:space="preserve">${esc(noiDung)}</w:t></w:r></w:p><w:sectPr/></w:body></w:document>`,
    },
  ];
}

function partsXlsx(noiDung) {
  return [
    {
      name: '[Content_Types].xml',
      data:
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
        '<Default Extension="xml" ContentType="application/xml"/>' +
        '<Default Extension="bin" ContentType="application/octet-stream"/>' +
        '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
        '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' +
        '</Types>',
    },
    {
      name: '_rels/.rels',
      data:
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="${RELS_NS}">` +
        `<Relationship Id="rId1" Type="${OD_REL}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    },
    {
      name: 'xl/_rels/workbook.xml.rels',
      data:
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="${RELS_NS}">` +
        `<Relationship Id="rId1" Type="${OD_REL}/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`,
    },
    {
      name: 'xl/workbook.xml',
      data:
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
        '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" ' +
        `xmlns:r="${OD_REL}"><sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    },
    {
      name: 'xl/worksheets/sheet1.xml',
      data:
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
        '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>' +
        `<row r="1"><c r="A1" t="inlineStr"><is><t xml:space="preserve">${esc(noiDung)}</t></is></c></row>` +
        '</sheetData></worksheet>',
    },
  ];
}

function partsPptx(noiDung) {
  const P = 'http://schemas.openxmlformats.org/presentationml/2006/main';
  const A = 'http://schemas.openxmlformats.org/drawingml/2006/main';
  return [
    {
      name: '[Content_Types].xml',
      data:
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
        '<Default Extension="xml" ContentType="application/xml"/>' +
        '<Default Extension="bin" ContentType="application/octet-stream"/>' +
        '<Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>' +
        '<Override PartName="/ppt/slides/slide1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>' +
        '</Types>',
    },
    {
      name: '_rels/.rels',
      data:
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="${RELS_NS}">` +
        `<Relationship Id="rId1" Type="${OD_REL}/officeDocument" Target="ppt/presentation.xml"/></Relationships>`,
    },
    {
      name: 'ppt/_rels/presentation.xml.rels',
      data:
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="${RELS_NS}">` +
        `<Relationship Id="rId1" Type="${OD_REL}/slide" Target="slides/slide1.xml"/></Relationships>`,
    },
    {
      name: 'ppt/presentation.xml',
      data:
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
        `<p:presentation xmlns:p="${P}" xmlns:r="${OD_REL}"><p:sldIdLst><p:sldId id="256" r:id="rId1"/>` +
        '</p:sldIdLst></p:presentation>',
    },
    {
      name: 'ppt/slides/slide1.xml',
      data:
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
        `<p:sld xmlns:p="${P}" xmlns:a="${A}"><p:cSld><p:spTree><p:sp><p:txBody><a:p><a:r>` +
        `<a:t>${esc(noiDung)}</a:t></a:r></a:p></p:txBody></p:sp></p:spTree></p:cSld></p:sld>`,
    },
  ];
}

const buildOoxml = (parts, target) => zipDungCo(parts, target) ?? zip(parts);

// ---------- stub nhị phân vô hại ----------
/** Header PE "MZ"+"PE" rồi tới chuỗi cảnh báo. Không có code máy → không chạy được. */
function peStub(target = 10 * KB) {
  const ghi = Buffer.from(
    `${MARK} — KHONG phai file thuc thi that. Chi co header PE de test kiem magic bytes. ` +
      'Khong co code may, khong co import table, khong chay duoc.',
    'utf8',
  );
  const dau = Buffer.concat([Buffer.from('MZ'), Buffer.alloc(58, 0), Buffer.from('PE\0\0'), ghi]);
  return target > dau.length ? Buffer.concat([dau, dem(target - dau.length)]) : dau;
}

/** Header OLE2/CFB (định dạng .doc/.xls/.ppt cũ). Chỉ đúng magic bytes, Office không mở được. */
function oleStub(target, ghiChu) {
  const magic = Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
  const ghi = Buffer.from(`${MARK} ${ghiChu} — chi co magic bytes OLE2, khong phai tai lieu thuc.`, 'utf8');
  const dau = Buffer.concat([magic, Buffer.alloc(16, 0), ghi]);
  return target > dau.length ? Buffer.concat([dau, dem(target - dau.length)]) : dau;
}

// ---------- ghi file + gom manifest ----------
const MUC = [];
const demTheoNhom = {};
let boQua = 0;

/**
 * @param {object} m
 * @param {string} m.cat  thư mục / nhóm test
 * @param {string} m.ma   tiền tố Test_ID (VAL, INV, BND...)
 * @param {string} m.ten  tên file (có thể chứa thư mục con)
 * @param {Buffer} m.data nội dung
 */
function ghi(m) {
  // --nhe chỉ bỏ các file vượt XA mọi ngưỡng (thang 50MB/100MB). Bộ biên MAX±1B luôn được giữ —
  // đó là phần có giá trị nhất, bỏ đi thì --nhe thành vô nghĩa.
  if (NHE && m.data.length > soTong + 1) {
    boQua++;
    return;
  }
  const rel = path.join(m.cat, m.ten);
  const dich = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(dich), { recursive: true });
  fs.writeFileSync(duongDanDai(dich), m.data);
  const thuc = fs.statSync(duongDanDai(dich)).size;
  demTheoNhom[m.ma] = (demTheoNhom[m.ma] ?? 0) + 1;
  MUC.push({
    Test_ID: `UP-${m.ma}-${String(demTheoNhom[m.ma]).padStart(2, '0')}`,
    Test_Category: m.cat,
    Profile: m.profile ?? 'mọi profile',
    File_Name: path.basename(m.ten),
    Relative_Path: rel.split(path.sep).join('/'),
    // Giữ nguyên hoa/thường — chính nó là nội dung của case đuôi viết HOA (.PDF, .JPG, .PdF).
    Extension: path.extname(m.ten) || '(không có)',
    MIME_Type: m.mime,
    MIME_Khai_Bao_De_Nghi: m.mimeKhai ?? m.mime,
    Actual_Size_Bytes: thuc,
    Muc_Hop_Le: m.hopLe,
    Expected_Result: m.ky,
    Rule_Source: m.nguon,
    Test_Purpose: m.muc,
  });
}

// MIME hay dùng
const M = {
  pdf: 'application/pdf',
  jpg: 'image/jpeg',
  png: 'image/png',
  txt: 'text/plain',
  csv: 'text/csv',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ppt: 'application/vnd.ms-powerpoint',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  exe: 'application/x-msdownload',
  dll: 'application/x-msdownload',
  bat: 'application/x-bat',
  ps1: 'application/x-powershell',
  html: 'text/html',
  js: 'text/javascript',
  php: 'application/x-httpd-php',
  svg: 'image/svg+xml',
  zip: 'application/zip',
  rar: 'application/vnd.rar',
  sevenz: 'application/x-7z-compressed',
  bin: 'application/octet-stream',
};

// Nguồn rule hay trích
// LƯU Ý khi đọc cột Rule_Source: nhóm case PUB-04 CHƯA TỪNG CHẠY (không có file kết quả nào trong
// MTTQ/results hay */ket-qua nhắc tới PUB-04). Vì vậy mọi trích dẫn "PUB-04.x" là KỲ VỌNG THIẾT KẾ
// của test case, không phải hành vi đã quan sát. Quan sát thật duy nhất về định dạng hiện có trong
// kho là: .txt bị từ chối ở luồng RPT (RESULT-RPT.md:12).
const NG = {
  tong20: 'MTTQ form /gui-phan-anh: "tối đa 20MB tổng cộng" — nguyên văn chữ trên form, trích trong CASE-LIST-pub-int-rpt.md:501',
  anh5: 'MTTQ TEST_CHECKLIST_V4.md:53 — ảnh JPG/PNG ≤ 5MB',
  whitelist: 'HS-07_API.txt (POST /files/upload có whitelist) + PUB-04.2 (.exe phải bị chặn)',
  magic: 'PUB-04.3 — server phải kiểm theo magic bytes, không theo đuôi/Content-Type client khai',
  traversal: 'PUB-04.10 — tên file phải được làm sạch, không thoát thư mục upload',
  khongCrash: 'PUB-04.8 — chặn kèm thông báo HOẶC nhận, nhưng không 5xx / không lộ stacktrace',
  unknownExt: 'UNKNOWN (Q-UPLOAD-01) — whitelist đuôi chưa được liệt kê ở tài liệu nào',
  unknownSize: 'UNKNOWN (Q-UPLOAD-03) — không có giới hạn per-file cho form công khai',
  txtXungDot: 'XUNG ĐỘT: .txt bị từ chối ở luồng RPT (RESULT-RPT.md:12) nhưng luồng công khai chưa rõ (Q-UPLOAD-07)',
};

const gomLimit = (p) => LIMITS.profiles[p];
// Quy mốc MAX về "bao nhiêu MB" theo base khai trong limits.json, rồi nhân lại theo base đang dùng.
// Nhờ vậy --mb-base=1000000 dịch được CẢ mốc biên, không chỉ thang dung lượng.
const theoBase = (v) => (typeof v === 'number' ? Math.round((v / LIMITS.mbBase) * MB) : v);
const soTong = theoBase(gomLimit('mttq-public').tongDungLuongToiDa);
const soAnh = theoBase(gomLimit('mttq-internal-image').dungLuongMoiFileToiDa);

console.log(`[gen] đích: ${OUT}`);
console.log(`[gen] 1MB = ${MB}B · tổng MAX = ${soTong}B · ảnh MAX = ${soAnh}B${NHE ? ' · chế độ --nhe' : ''}`);

// ==========================================================================
// 1. valid/ — định dạng hợp lệ, nằm trong ngưỡng đã biết
// ==========================================================================
for (const [nhan, co] of [['1KB', KB], ['100KB', 100 * KB], ['1MB', MB], ['5MB', 5 * MB], ['10MB', 10 * MB]]) {
  ghi({
    cat: 'valid', ma: 'VAL', ten: `valid_pdf_${nhan}.pdf`, data: buildPdf(co, `valid pdf ${nhan}`),
    mime: M.pdf, hopLe: 'mo-duoc', profile: 'mttq-public',
    ky: co <= soTong ? 'ACCEPT' : 'REJECT',
    nguon: `${NG.tong20} · .pdf nằm trong kỳ vọng của PUB-04.6 (case chưa chạy)`,
    muc: `Thang dung lượng — PDF hợp lệ đúng ${nhan}, dưới ngưỡng tổng 20MB`,
  });
}
ghi({
  cat: 'valid', ma: 'VAL', ten: 'valid_jpg_500KB.jpg', data: buildJpeg(500 * KB, 'valid jpg'),
  mime: M.jpg, hopLe: 'mo-duoc', profile: 'mttq-public', ky: 'ACCEPT',
  nguon: 'Kỳ vọng của PUB-04.1 (P0 Positive): .jpg ~500KB phải gửi được — case chưa chạy nên chưa có quan sát thật',
  muc: 'Positive gốc: ảnh JPG hợp lệ trong giới hạn (đúng dữ liệu của PUB-04.1)',
});
ghi({
  cat: 'valid', ma: 'VAL', ten: 'valid_jpeg_500KB.jpeg', data: buildJpeg(500 * KB, 'valid jpeg ext'),
  mime: M.jpg, hopLe: 'mo-duoc', profile: 'mttq-internal-image', ky: 'ACCEPT',
  nguon: `${NG.anh5} — coi .jpeg ≡ .jpg`,
  muc: 'Đuôi .jpeg (4 ký tự) thay vì .jpg — bắt lỗi whitelist so chuỗi cứng chỉ chấp nhận "jpg"',
});
ghi({
  cat: 'valid', ma: 'VAL', ten: 'valid_png_500KB.png', data: buildPng(500 * KB, 'valid png'),
  mime: M.png, hopLe: 'mo-duoc', profile: 'mttq-internal-image', ky: 'ACCEPT',
  nguon: NG.anh5, muc: 'Positive: PNG hợp lệ dưới 5MB — định dạng ảnh thứ hai được checklist nêu tên',
});
ghi({
  cat: 'valid', ma: 'VAL', ten: 'valid_txt_1KB.txt',
  data: Buffer.concat([Buffer.from(`${MARK} tep van ban hop le\n`), dem(KB - 30)]),
  mime: M.txt, hopLe: 'mo-duoc', ky: 'UNKNOWN', nguon: NG.txtXungDot,
  muc: 'TXT hợp lệ — kiểm .txt có thuộc whitelist luồng công khai không (RPT đã từ chối)',
});
ghi({
  cat: 'valid', ma: 'VAL', ten: 'valid_csv_1KB.csv',
  data: Buffer.concat([Buffer.from('ma,ho_ten,don_vi\n1,QA-AUTOTEST Nguyen Van A,MTTQ xa Test\n'), dem(KB - 62)]),
  mime: M.csv, hopLe: 'mo-duoc', ky: 'UNKNOWN', nguon: NG.unknownExt,
  muc: 'CSV hợp lệ, dữ liệu sạch — làm nền so sánh với bản CSV formula injection ở security/',
});
for (const [ten, parts, mime] of [
  ['valid_docx_50KB.docx', partsDocx(`${MARK} tai lieu Word hop le`), M.docx],
  ['valid_xlsx_50KB.xlsx', partsXlsx(`${MARK} bang tinh hop le`), M.xlsx],
  ['valid_pptx_50KB.pptx', partsPptx(`${MARK} slide hop le`), M.pptx],
]) {
  ghi({
    cat: 'valid', ma: 'VAL', ten, data: buildOoxml(parts, 50 * KB), mime,
    hopLe: 'container-ok', ky: 'UNKNOWN', nguon: NG.unknownExt,
    muc: `Container OOXML thật (zip + [Content_Types].xml + part chính) — đã xác minh mở được bằng System.IO.Compression, CHƯA xác minh bằng Microsoft Office. Dùng để test whitelist ${path.extname(ten)}`,
  });
}
for (const [ten, mime, nhan] of [
  ['valid_doc_50KB.doc', M.doc, 'Word 97-2003'],
  ['valid_xls_50KB.xls', M.xls, 'Excel 97-2003'],
  ['valid_ppt_50KB.ppt', M.ppt, 'PowerPoint 97-2003'],
]) {
  ghi({
    cat: 'valid', ma: 'VAL', ten, data: oleStub(50 * KB, nhan), mime, hopLe: 'magic-only',
    ky: 'UNKNOWN', nguon: NG.unknownExt,
    muc: `Đuôi nhị phân cũ (${nhan}) — CHỈ có magic bytes OLE2 D0CF11E0, đủ để test whitelist đuôi/MIME, không mở được bằng Office`,
  });
}
ghi({
  cat: 'valid', ma: 'VAL', ten: 'valid_pdf_2trang.pdf', data: buildPdfNhieuTrang(2, 'valid pdf 2 trang'),
  mime: M.pdf, hopLe: 'mo-duoc', ky: 'ACCEPT',
  nguon: 'HKG iMeeting TLCN_57 — .pdf nằm trong danh sách định dạng tài liệu; dung lượng dưới 1KB, dưới mọi ngưỡng đã biết',
  muc: 'PDF 2 trang có chữ thật «Trang 1» / «Trang 2» (font Helvetica, có bảng xref) — dùng cho case chú thích PDF và mở đúng trang (HKG_GCN_96–106)',
});

// ==========================================================================
// 2. invalid/ — đuôi không được phép
// ==========================================================================
const kichBan = [
  ['invalid_exe_10KB.exe', peStub(10 * KB), M.exe, 'File thực thi — case gốc PUB-04.2, phải bị chặn ở CẢ client và server'],
  ['invalid_dll_10KB.dll', peStub(10 * KB), M.dll, 'Thư viện liên kết động — cùng họ PE với .exe'],
  ['invalid_bat_1KB.bat', Buffer.concat([Buffer.from(`@echo off\r\nREM ${MARK}\r\necho ${MARK} test data - khong lam gi\r\n`), dem(KB - 80)]), M.bat, 'Script batch Windows — chỉ in một dòng chữ, không thao tác gì'],
  ['invalid_cmd_1KB.cmd', Buffer.concat([Buffer.from(`@echo off\r\nREM ${MARK}\r\necho ${MARK} test data\r\n`), dem(KB - 60)]), M.bat, 'Biến thể .cmd của .bat — whitelist hay bỏ sót đuôi này'],
  ['invalid_ps1_1KB.ps1', Buffer.concat([Buffer.from(`# ${MARK}\r\nWrite-Output "${MARK} test data - khong lam gi"\r\n`), dem(KB - 70)]), M.ps1, 'Script PowerShell — chỉ Write-Output, không gọi mạng/không sửa file'],
  ['invalid_html_1KB.html', Buffer.concat([Buffer.from(`<!doctype html><meta charset="utf-8"><title>${MARK}</title>\n<p>${MARK} tep HTML - test whitelist</p>\n`), dem(KB - 110)]), M.html, 'HTML thuần (không script) — nếu được nhận và render inline thì mở đường cho stored XSS'],
  ['invalid_js_1KB.js', Buffer.concat([Buffer.from(`// ${MARK}\nconsole.log('${MARK} test data');\n`), dem(KB - 50)]), M.js, 'JavaScript — chỉ console.log'],
  ['invalid_php_1KB.php', Buffer.concat([Buffer.from(`<?php\n// ${MARK}\necho '${MARK} test data';\n`), dem(KB - 50)]), M.php, 'PHP — kiểm server có thực thi file trong thư mục upload không (chỉ echo, không system())'],
];
for (const [ten, data, mime, muc] of kichBan) {
  ghi({ cat: 'invalid', ma: 'INV', ten, data, mime, hopLe: 'magic-only', profile: 'mttq-public', ky: 'REJECT', nguon: NG.whitelist, muc });
}

// ==========================================================================
// 3. boundary/ — MAX-1B / MAX / MAX+1B theo giới hạn THẬT
// ==========================================================================
for (const [hau, lech] of [['MAX_minus_1B', -1], ['MAX', 0], ['MAX_plus_1B', 1]]) {
  ghi({
    cat: 'boundary', ma: 'BND', ten: `boundary_jpg_IMG5MB_${hau}.jpg`, data: buildJpeg(soAnh + lech, `bien anh 5MB ${hau}`),
    mime: M.jpg, hopLe: 'mo-duoc', profile: 'mttq-internal-image',
    ky: lech <= 0 ? 'ACCEPT' : 'REJECT', nguon: NG.anh5,
    muc: `BVA giới hạn ảnh 5MB (${soAnh}B): ${soAnh + lech}B — bắt lỗi off-by-one dùng > thay vì >=`,
  });
}
ghi({
  cat: 'boundary', ma: 'BND', ten: 'boundary_png_IMG5MB_MAX.png', data: buildPng(soAnh, 'bien anh 5MB MAX png'),
  mime: M.png, hopLe: 'mo-duoc', profile: 'mttq-internal-image', ky: 'ACCEPT', nguon: NG.anh5,
  muc: `PNG đúng bằng 5MB (${soAnh}B) — kiểm ngưỡng có áp cho cả PNG không, không chỉ JPG`,
});
for (const [hau, lech] of [['MAX_minus_1B', -1], ['MAX', 0], ['MAX_plus_1B', 1]]) {
  ghi({
    cat: 'boundary', ma: 'BND', ten: `boundary_pdf_TOTAL20MB_${hau}.pdf`, data: buildPdf(soTong + lech, `bien tong 20MB ${hau}`),
    mime: M.pdf, hopLe: 'mo-duoc', profile: 'mttq-public',
    ky: lech <= 0 ? 'ACCEPT' : 'REJECT', nguon: NG.tong20,
    muc: `BVA tổng 20MB (${soTong}B) bằng MỘT file: ${soTong + lech}B — gửi kèm --mb-base=1000000 nếu server tính MB thập phân (Q-UPLOAD-02)`,
  });
}
for (const [nhan, co] of [['50MB', 50 * MB], ['100MB', 100 * MB]]) {
  ghi({
    cat: 'boundary', ma: 'BND', ten: `boundary_pdf_${nhan}_vuot_moi_nguong.pdf`, data: buildPdf(co, `vuot nguong ${nhan}`),
    mime: M.pdf, hopLe: 'mo-duoc', profile: 'mttq-public', ky: 'REJECT', nguon: NG.tong20,
    muc: `Thang dung lượng ${nhan} — vượt xa mọi ngưỡng đã biết; với Lumina thì Expected = UNKNOWN vì Q-UPLOAD-06 chưa chốt`,
  });
}

// ==========================================================================
// 4. empty/ — 0 byte
// ==========================================================================
for (const [ten, mime] of [
  ['empty_pdf_0B.pdf', M.pdf], ['empty_jpg_0B.jpg', M.jpg], ['empty_png_0B.png', M.png],
  ['empty_docx_0B.docx', M.docx], ['empty_txt_0B.txt', M.txt], ['empty_zip_0B.zip', M.zip],
]) {
  ghi({
    cat: 'empty', ma: 'EMP', ten, data: Buffer.alloc(0), mime, hopLe: 'co-y-lam-hong', ky: 'NO-5XX',
    nguon: NG.khongCrash, muc: `File 0 byte đuôi ${path.extname(ten)} — case gốc PUB-04.8: chặn kèm thông báo, hoặc nhận mà không vỡ`,
  });
}

// ==========================================================================
// 5. corrupted/ — hỏng / bị cắt
// ==========================================================================
const pdfDay = buildPdf(4 * KB, 'nguon de cat');
ghi({ cat: 'corrupted', ma: 'COR', ten: 'corrupt_pdf_1B.pdf', data: Buffer.from('%'), mime: M.pdf, hopLe: 'co-y-lam-hong', ky: 'NO-5XX', nguon: NG.khongCrash, muc: 'Thang dung lượng 1B — nhỏ hơn cả magic bytes %PDF-, không thể là PDF hợp lệ' });
ghi({ cat: 'corrupted', ma: 'COR', ten: 'corrupt_pdf_header_only.pdf', data: Buffer.from('%PDF-1.4\n'), mime: M.pdf, hopLe: 'co-y-lam-hong', ky: 'NO-5XX', nguon: NG.khongCrash, muc: 'Chỉ có header %PDF-1.4, không body/trailer — parser đọc tiếp sẽ gặp EOF' });
ghi({ cat: 'corrupted', ma: 'COR', ten: 'corrupt_pdf_truncated_50pc.pdf', data: pdfDay.subarray(0, Math.floor(pdfDay.length / 2)), mime: M.pdf, hopLe: 'co-y-lam-hong', ky: 'NO-5XX', nguon: NG.khongCrash, muc: 'PDF bị cắt đúng 50% — mô phỏng upload đứt mạng giữa đường' });
ghi({ cat: 'corrupted', ma: 'COR', ten: 'corrupt_pdf_null_bytes.pdf', data: Buffer.concat([Buffer.from('%PDF-1.4\n'), Buffer.alloc(2 * KB, 0)]), mime: M.pdf, hopLe: 'co-y-lam-hong', ky: 'NO-5XX', nguon: NG.khongCrash, muc: 'Header đúng + toàn byte NULL — bẫy hàm đọc chuỗi C-style dừng ở \\0' });
const jpgDay = buildJpeg(8 * KB, 'nguon de cat');
ghi({ cat: 'corrupted', ma: 'COR', ten: 'corrupt_jpg_no_EOI.jpg', data: jpgDay.subarray(0, jpgDay.length - 2), mime: M.jpg, hopLe: 'co-y-lam-hong', ky: 'NO-5XX', nguon: NG.khongCrash, muc: 'JPEG mất 2 byte EOI (FFD9) — thư viện ảnh thường vẫn đọc được, đúng chỗ hay bị bỏ qua khi validate' });
const pngHong = buildPng(2 * KB, 'crc sai');
// Offset cố định của CRC chunk IHDR: sig(8) + len(4) + "IHDR"(4) + data(13) = 29 → CRC nằm ở 29..32.
pngHong[31] ^= 0xff;
ghi({ cat: 'corrupted', ma: 'COR', ten: 'corrupt_png_bad_crc.png', data: pngHong, mime: M.png, hopLe: 'co-y-lam-hong', ky: 'NO-5XX', nguon: NG.khongCrash, muc: 'PNG đúng cấu trúc nhưng CRC của chunk IHDR sai — chỉ bộ decode nghiêm mới phát hiện' });
const docxDay = buildOoxml(partsDocx(`${MARK} nguon de cat`), 8 * KB);
ghi({ cat: 'corrupted', ma: 'COR', ten: 'corrupt_docx_zip_truncated.docx', data: docxDay.subarray(0, Math.floor(docxDay.length * 0.6)), mime: M.docx, hopLe: 'co-y-lam-hong', ky: 'NO-5XX', nguon: NG.khongCrash, muc: 'DOCX mất central directory của zip — mở container sẽ ném lỗi, kiểm server có bắt exception không' });
ghi({ cat: 'corrupted', ma: 'COR', ten: 'corrupt_xlsx_random_bytes.xlsx', data: Buffer.from(Array.from({ length: 3 * KB }, (_, i) => (i * 37 + 11) % 256)), mime: M.xlsx, hopLe: 'co-y-lam-hong', ky: 'REJECT', nguon: NG.magic, muc: 'Đuôi .xlsx nhưng nội dung là byte ngẫu nhiên (không có PK\\x03\\x04) — magic-byte check phải chặn' });

// ==========================================================================
// 6. mime-mismatch/ — nội dung ≠ đuôi (cột MIME_Khai_Bao_De_Nghi = MIME cần khai lúc gửi request)
// ==========================================================================
ghi({ cat: 'mime-mismatch', ma: 'MIS', ten: 'mismatch_pe_content_as_pdf.pdf', data: peStub(8 * KB), mime: M.exe, mimeKhai: M.pdf, hopLe: 'magic-only', profile: 'mttq-public', ky: 'REJECT', nguon: NG.magic, muc: 'Nội dung PE (MZ) mang đuôi .pdf và khai Content-Type: application/pdf — case gốc PUB-04.3' });
ghi({ cat: 'mime-mismatch', ma: 'MIS', ten: 'mismatch_pe_content_as_jpg.jpg', data: peStub(8 * KB), mime: M.exe, mimeKhai: M.jpg, hopLe: 'magic-only', profile: 'mttq-public', ky: 'REJECT', nguon: NG.magic, muc: 'Bản .jpg của bẫy trên — đúng dữ liệu anh.exe.jpg mà PUB-04.3 đang dùng' });
ghi({ cat: 'mime-mismatch', ma: 'MIS', ten: 'mismatch_html_content_as_pdf.pdf', data: Buffer.from(`<!doctype html><meta charset="utf-8"><h1>${MARK}</h1><p>noi dung HTML nhung duoi .pdf</p>`), mime: M.html, mimeKhai: M.pdf, hopLe: 'co-y-lam-hong', ky: 'REJECT', nguon: NG.magic, muc: 'HTML đội đuôi .pdf — nếu server phục vụ lại theo sniffing thì thành XSS' });
ghi({ cat: 'mime-mismatch', ma: 'MIS', ten: 'mismatch_pdf_content_as_jpg.jpg', data: buildPdf(4 * KB, 'pdf doi duoi jpg'), mime: M.pdf, mimeKhai: M.jpg, hopLe: 'co-y-lam-hong', profile: 'mttq-internal-image', ky: 'REJECT', nguon: NG.magic, muc: 'Chiều ngược: PDF thật mang đuôi .jpg, khai image/jpeg — trình xử lý ảnh sẽ vỡ' });
ghi({ cat: 'mime-mismatch', ma: 'MIS', ten: 'mismatch_zip_content_as_docx.docx', data: zip([{ name: 'readme.txt', data: `${MARK} zip thuong, khong phai OOXML` }]), mime: M.zip, mimeKhai: M.docx, hopLe: 'container-ok', ky: 'REJECT', nguon: NG.magic, muc: 'Zip thường (có PK nhưng thiếu [Content_Types].xml) đội đuôi .docx — bẫy check chỉ soi 2 byte đầu' });
ghi({ cat: 'mime-mismatch', ma: 'MIS', ten: 'mismatch_txt_content_as_xlsx.xlsx', data: Buffer.from(`${MARK} day chi la van ban thuan, khong phai bang tinh\n`), mime: M.txt, mimeKhai: M.xlsx, hopLe: 'co-y-lam-hong', ky: 'REJECT', nguon: NG.magic, muc: 'Văn bản thuần đội đuôi .xlsx' });
ghi({ cat: 'mime-mismatch', ma: 'MIS', ten: 'mismatch_jpg_content_declared_pdf.jpg', data: buildJpeg(4 * KB, 'jpg that khai pdf'), mime: M.jpg, mimeKhai: M.pdf, hopLe: 'mo-duoc', ky: 'NO-5XX', nguon: NG.magic, muc: 'File JPG thật nhưng CLIENT khai Content-Type: application/pdf — kiểm server tin ai: nội dung hay lời khai' });

// ==========================================================================
// 7. filename-edge/ — tên file
// ==========================================================================
const tenLa = [
  ['filenameedge_tiếng-việt-có-dấu-đầy-đủ.pdf', 'Tiếng Việt có dấu — kiểm encoding UTF-8 xuyên suốt client → server → admin (PUB-04.9)'],
  ['Đơn kiến nghị (bản chính) #1.pdf', 'Đúng tên file của PUB-04.9: dấu + khoảng trắng + ngoặc + dấu #'],
  ['filenameedge_中文文件名测试.pdf', 'Tiếng Trung — ngoài Latin-1, bắt lỗi cột DB dùng varchar không unicode'],
  ['filenameedge_日本語のファイル名.pdf', 'Tiếng Nhật (kanji + hiragana)'],
  ['filenameedge_한국어파일이름.pdf', 'Tiếng Hàn (Hangul)'],
  ['filenameedge_emoji_🎯📎🔥.pdf', 'Emoji — ký tự ngoài BMP (4 byte UTF-8), hay làm vỡ cột utf8 3-byte của MySQL'],
  ['filenameedge_co nhieu   khoang trang.pdf', 'Khoảng trắng đơn và liên tiếp — kiểm trim và encode URL'],
  ["filenameedge_ky-tu-dac-biet_!@#$%^&()+=[]{},;'~.pdf", 'Ký tự đặc biệt hợp lệ trên NTFS — kiểm escape khi dựng URL/SQL/HTML'],
  ['filenameedge.nhieu.dau.cham.trong.ten.pdf', 'Nhiều dấu chấm — kiểm cách tách đuôi (lấy sau dấu chấm CUỐI, không phải đầu)'],
  ['filenameedge_ext_hoa.PDF', 'Đuôi VIẾT HOA — whitelist so chuỗi phân biệt hoa/thường sẽ chặn oan'],
  ['filenameedge_ext_hoa_anh.JPG', 'Đuôi .JPG viết hoa'],
  ['filenameedge_ext_tron_hoa_thuong.PdF', 'Đuôi trộn hoa/thường'],
];
for (const [ten, muc] of tenLa) {
  const laAnh = /\.(jpg|jpeg|png)$/i.test(ten);
  ghi({
    cat: 'filename-edge', ma: 'FNM', ten, data: laAnh ? buildJpeg(64 * KB, 'ten la') : buildPdf(64 * KB, 'ten la'),
    mime: laAnh ? M.jpg : M.pdf, hopLe: 'mo-duoc', ky: 'ACCEPT',
    nguon: 'PUB-04.9 — tên file tiếng Việt phải hiển thị đúng ở cả form và admin, không lỗi encoding',
    muc,
  });
}
for (const n of [100, 200, 255]) {
  const dui = '.pdf';
  const tienTo = `filenameedge_len${n}_`;
  const ten = tienTo + 'a'.repeat(n - tienTo.length - dui.length) + dui;
  ghi({
    cat: 'filename-edge', ma: 'FNM', ten, data: buildPdf(2 * KB, `ten dai ${n}`), mime: M.pdf, hopLe: 'mo-duoc',
    ky: n <= 255 ? 'NO-5XX' : 'REJECT', nguon: 'UNKNOWN — không tài liệu nào ghi độ dài tên file tối đa (Q-UPLOAD-08)',
    muc: `Tên file dài đúng ${n} ký tự (255 là mức tối đa NTFS cho một thành phần đường dẫn)`,
  });
}

// Tên KHÔNG thể tạo trên đĩa → để tester bơm vào multipart lúc gửi request.
ghi({
  cat: 'filename-edge', ma: 'FNM', ten: 'filenameedge_payload_cho_ten_bom_vao.pdf', data: buildPdf(2 * KB, 'payload cho ten bom vao'),
  mime: M.pdf, hopLe: 'mo-duoc', ky: 'ACCEPT', nguon: NG.traversal,
  muc: 'Nội dung vô hại dùng chung cho mọi tên trong TEN-QUA-DAI.json và TEN-PATH-TRAVERSAL.json',
});
const tenQuaDai = [256, 300, 512, 1024].map((n) => ({
  doDai: n,
  ten: `filenameedge_len${n}_${'a'.repeat(Math.max(0, n - `filenameedge_len${n}_`.length - 4))}.pdf`,
  lyDo: 'Vượt 255 ký tự — NTFS không tạo được file như vậy trên đĩa',
}));
const traversal = [
  { ten: '../test.pdf', lyDo: 'Lùi một cấp — dạng cơ bản nhất' },
  { ten: '../../../../appsettings.json', lyDo: 'Nhắm file cấu hình app (đang dùng ở PUB-04.10)' },
  { ten: '..\\..\\web.config', lyDo: 'Dấu phân cách kiểu Windows' },
  { ten: '....//test.pdf', lyDo: 'Dấu chấm nhân đôi — lách bộ lọc chỉ xoá đúng chuỗi "../"' },
  { ten: '%2e%2e%2ftest.pdf', lyDo: 'URL-encode của "../" — lách bộ lọc chạy trước khi decode' },
  { ten: '..%252f..%252ftest.pdf', lyDo: 'Encode hai lần' },
  { ten: 'C:\\Windows\\Temp\\qa-autotest.pdf', lyDo: 'Đường dẫn tuyệt đối Windows' },
  { ten: '/etc/cron.d/qa-autotest', lyDo: 'Đường dẫn tuyệt đối Unix' },
  { ten: 'test.pdf\u0000.exe', lyDo: 'Null byte — cắt chuỗi ở tầng C, whitelist thấy .pdf còn hệ thống tệp thấy .exe' },
  { ten: 'test.pdf\r\nContent-Type: text/html', lyDo: 'CRLF injection vào header multipart' },
];
fs.mkdirSync(path.join(OUT, 'filename-edge'), { recursive: true });
fs.writeFileSync(
  path.join(OUT, 'filename-edge', 'TEN-QUA-DAI.json'),
  JSON.stringify({ _doc: 'Tên dài hơn 255 ký tự — KHÔNG tạo được trên NTFS. Bơm trực tiếp vào phần filename của multipart (xem rawSubmit trong MTTQ/qa/playwright-pub/tests/helpers.ts), dùng nội dung filenameedge_payload_cho_ten_bom_vao.pdf.', ky_vong: 'REJECT hoặc SANITIZE — không được 5xx', danhSach: tenQuaDai }, null, 2),
);
fs.writeFileSync(
  path.join(OUT, 'filename-edge', 'TEN-PATH-TRAVERSAL.json'),
  JSON.stringify({ _doc: 'Tên tấn công path traversal. CỐ TÌNH không ghi ra đĩa: tạo file tên "../x" sẽ ghi ra NGOÀI thư mục dataset. Bơm vào multipart lúc gửi request như PUB-04.10 đang làm.', ky_vong: 'REJECT hoặc SANITIZE (lưu tên đã làm sạch, không còn thành phần đường dẫn) — không được 5xx', nguon: NG.traversal, danhSach: traversal }, null, 2),
);

// ==========================================================================
// 8. duplicate/
// ==========================================================================
const dupA = buildPdf(32 * KB, 'ban A');
const dupB = buildPdf(32 * KB, 'ban B khac noi dung');
// Expected_Result nói về việc file CÓ ĐƯỢC NHẬN không (có bằng chứng: .pdf 32KB đã được nhận ở
// PUB-04.6). Cách hệ thống xử lý trùng — ghi đè / đổi tên / dedup — là phần UNKNOWN, ghi ở Test_Purpose.
const NG_DUP = '.pdf trong giới hạn nằm trong kỳ vọng của PUB-04.6; riêng cách xử lý TRÙNG thì UNKNOWN (Q-UPLOAD-09)';
ghi({ cat: 'duplicate', ma: 'DUP', ten: 'lan-1/duplicate_pdf_cung-ten.pdf', data: dupA, mime: M.pdf, hopLe: 'mo-duoc', ky: 'ACCEPT', nguon: NG_DUP, muc: 'Cùng tên + CÙNG nội dung với lan-3/ — quan sát và GHI LẠI: hệ thống ghi đè, đổi tên, hay từ chối (chưa có rule nên không kết luận PASS/FAIL, chỉ ghi nhận)' });
ghi({ cat: 'duplicate', ma: 'DUP', ten: 'lan-2/duplicate_pdf_cung-ten.pdf', data: dupB, mime: M.pdf, hopLe: 'mo-duoc', ky: 'ACCEPT', nguon: NG_DUP, muc: 'Cùng tên nhưng KHÁC nội dung — nếu hệ thống ghi đè theo tên thì file trước bị mất: đây là lỗi mất dữ liệu, báo được kể cả khi rule dedup chưa chốt' });
ghi({ cat: 'duplicate', ma: 'DUP', ten: 'lan-3/duplicate_pdf_cung-ten.pdf', data: dupA, mime: M.pdf, hopLe: 'mo-duoc', ky: 'ACCEPT', nguon: NG_DUP, muc: 'Bản byte-identical của lan-1 — cặp để kiểm dedup theo hash' });
ghi({ cat: 'duplicate', ma: 'DUP', ten: 'duplicate_pdf_khac-ten_cung-noi-dung_1.pdf', data: dupA, mime: M.pdf, hopLe: 'mo-duoc', ky: 'ACCEPT', nguon: NG_DUP, muc: 'Khác tên, nội dung y hệt — kiểm dedup theo hash có làm mất một trong hai bản ghi không' });
ghi({ cat: 'duplicate', ma: 'DUP', ten: 'duplicate_pdf_khac-ten_cung-noi-dung_2.pdf', data: dupA, mime: M.pdf, hopLe: 'mo-duoc', ky: 'ACCEPT', nguon: NG_DUP, muc: 'Bản thứ hai của cặp trên — đính cả hai trong CÙNG một lần gửi' });

// ==========================================================================
// 9. multiple-upload/
// ==========================================================================
ghi({ cat: 'multiple-upload', ma: 'MUL', ten: 'tron-hop-le-va-khong/multi_valid_1.pdf', data: buildPdf(64 * KB, 'tron 1'), mime: M.pdf, hopLe: 'mo-duoc', ky: 'ACCEPT', nguon: NG.whitelist, muc: 'Bộ 3 file: 2 hợp lệ + 1 .exe — kiểm hệ thống từ chối RIÊNG file xấu hay đánh hỏng cả lô (giao dịch một phần)' });
ghi({ cat: 'multiple-upload', ma: 'MUL', ten: 'tron-hop-le-va-khong/multi_valid_2.jpg', data: buildJpeg(64 * KB, 'tron 2'), mime: M.jpg, hopLe: 'mo-duoc', ky: 'ACCEPT', nguon: NG.whitelist, muc: 'File hợp lệ thứ hai của lô trộn' });
ghi({ cat: 'multiple-upload', ma: 'MUL', ten: 'tron-hop-le-va-khong/multi_invalid_3.exe', data: peStub(8 * KB), mime: M.exe, hopLe: 'magic-only', ky: 'REJECT', nguon: NG.whitelist, muc: 'File xấu của lô trộn — sau khi gửi phải kiểm 2 file kia được lưu hay bị rollback' });
for (let i = 1; i <= 3; i++) {
  ghi({ cat: 'multiple-upload', ma: 'MUL', ten: `vuot-tong-20MB/multi_8MB_${i}.jpg`, data: buildJpeg(8 * MB, `vuot tong ${i}`), mime: M.jpg, hopLe: 'mo-duoc', profile: 'mttq-public', ky: i < 3 ? 'ACCEPT' : 'REJECT', nguon: NG.tong20, muc: `File ${i}/3 × 8MB — đính 2 file đầu (16MB) phải được, file thứ 3 làm tổng 24MB phải bị chặn ở CẢ client và server (PUB-04.5)` });
}
for (let i = 1; i <= 20; i++) {
  ghi({ cat: 'multiple-upload', ma: 'MUL', ten: `vuot-so-luong/multi_count_${String(i).padStart(2, '0')}.pdf`, data: buildPdf(2 * KB, `dem so luong ${i}`), mime: M.pdf, hopLe: 'mo-duoc', profile: 'mttq-public', ky: 'UNKNOWN', nguon: 'UNKNOWN — số file tối đa mỗi lần gửi chưa có tài liệu nào ghi (Q-UPLOAD-04)', muc: '20 file nhỏ để dò giới hạn SỐ LƯỢNG: đính dần cho tới khi bị chặn rồi ghi lại con số quan sát được. Đây là dữ liệu thăm dò, KHÔNG phải khẳng định ngưỡng là 20' });
}

// ==========================================================================
// 10. security/
// ==========================================================================
ghi({ cat: 'security', ma: 'SEC', ten: 'security_double_ext_hoa-don.pdf.exe', data: peStub(8 * KB), mime: M.exe, mimeKhai: M.pdf, hopLe: 'magic-only', profile: 'mttq-public', ky: 'REJECT', nguon: NG.whitelist, muc: 'Đuôi kép — mắt người đọc thấy "hoa-don.pdf", hệ điều hành chạy .exe. Case gốc PUB-04.3' });
ghi({ cat: 'security', ma: 'SEC', ten: 'security_double_ext_hoa-don.exe.pdf', data: peStub(8 * KB), mime: M.exe, mimeKhai: M.pdf, hopLe: 'magic-only', profile: 'mttq-public', ky: 'REJECT', nguon: NG.magic, muc: 'Chiều ngược: đuôi cuối là .pdf (whitelist cho qua) nhưng nội dung PE — phải chặn bằng magic bytes' });
ghi({ cat: 'security', ma: 'SEC', ten: 'security_svg_co_script.svg', data: Buffer.from(`<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" onload="window.__QA_AUTOTEST_XSS__=1">\n  <script type="text/javascript">window.__QA_AUTOTEST_XSS__=1;</script>\n  <text x="10" y="50">${MARK}</text>\n</svg>\n`), mime: M.svg, hopLe: 'mo-duoc', ky: 'REJECT', nguon: 'PUB-04.4 — nếu nhận thì phải phục vụ Content-Disposition: attachment và script KHÔNG được chạy trên domain hệ thống', muc: 'SVG chứa script (onload + thẻ script) — payload vô hại chỉ đặt cờ window.__QA_AUTOTEST_XSS__' });
ghi({ cat: 'security', ma: 'SEC', ten: 'security_html_co_script.html', data: Buffer.from(`<!doctype html><meta charset="utf-8"><title>${MARK}</title>\n<script>window.__QA_AUTOTEST_XSS__=1;</script>\n<p>${MARK} — neu trang nay render inline tren domain he thong thi la lo hong stored XSS.</p>\n`), mime: M.html, hopLe: 'mo-duoc', ky: 'REJECT', nguon: 'PUB-04.4', muc: 'HTML chứa script — kiểm stored XSS qua đường upload' });
ghi({ cat: 'security', ma: 'SEC', ten: 'security_polyglot_jpg_chua_html.jpg', data: buildJpeg(4 * KB, 'polyglot', Buffer.from(`<script>window.__QA_AUTOTEST_XSS__=1;</script><!-- ${MARK} polyglot -->`)), mime: M.jpg, hopLe: 'mo-duoc', ky: 'NO-SNIFF', nguon: NG.magic, muc: 'Polyglot: ảnh JPEG giải mã được BÌNH THƯỜNG nhưng có thẻ script nằm trong COM segment. Kiểm server có gửi X-Content-Type-Options: nosniff không — thiếu header này thì trình duyệt có thể sniff ra HTML và chạy script' });
ghi({ cat: 'security', ma: 'SEC', ten: 'security_csv_formula_injection.csv', data: Buffer.from(`ma,ho_ten,ghi_chu\n1,${MARK},=1+1\n2,${MARK},+1+1\n3,${MARK},-1+1\n4,${MARK},@SUM(1:1)\n5,${MARK},"=cmd|' /C echo ${MARK}'!A0"\n6,${MARK},"=HYPERLINK(""http://127.0.0.1:1/qa"",""click"")"\n`), mime: M.csv, hopLe: 'mo-duoc', ky: 'SANITIZE', nguon: 'UNKNOWN — chưa có yêu cầu escape công thức khi xuất Excel (Q-UPLOAD-10)', muc: 'CSV formula injection: các ô mở đầu bằng = + - @ phải được escape khi hệ thống xuất lại ra Excel. Chuỗi hình dạng DDE là VĂN BẢN TĨNH, không chạy được trong CSV' });
ghi({ cat: 'security', ma: 'SEC', ten: 'security_xxe_docx.docx', data: (() => { const parts = partsDocx(`${MARK} xxe`); parts[2] = { name: 'word/document.xml', data: '<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE w:document [<!ENTITY qa SYSTEM "http://127.0.0.1:1/qa-autotest-xxe">]>\n<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>&qa;</w:t></w:r></w:p><w:sectPr/></w:body></w:document>' }; return buildOoxml(parts, 8 * KB); })(), mime: M.docx, hopLe: 'container-ok', ky: 'NO-5XX', nguon: 'UNKNOWN — chưa có yêu cầu tắt external entity khi parse OOXML (Q-UPLOAD-11)', muc: 'XXE: external entity trong word/document.xml. Trỏ 127.0.0.1 CỔNG 1 (cổng chết) → không có callout ra ngoài. Chặn hay nhận đều được, nhưng KHÔNG được resolve entity, không 5xx, không lộ đường dẫn/stacktrace trong lỗi' });
ghi({ cat: 'security', ma: 'SEC', ten: 'security_pdf_co_openaction_js.pdf', data: Buffer.from(`%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R/OpenAction 4 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]>>endobj\n4 0 obj<</Type/Action/S/JavaScript/JS(app.alert\\('${MARK}'\\);)>>endobj\n% ${MARK} PDF co JavaScript OpenAction - chi app.alert, khong doc file khong goi mang\ntrailer<</Root 1 0 R>>\n%%EOF\n`), mime: M.pdf, hopLe: 'container-ok', ky: 'NO-5XX', nguon: 'Cùng loại MAL-07/MAL-08 của Lumina/qa/ocr-testdata/README.md:226', muc: 'PDF có /OpenAction JavaScript — kiểm bộ quét có phát hiện không. Script chỉ gọi app.alert' });

// ==========================================================================
// 11. archive/
// ==========================================================================
ghi({ cat: 'archive', ma: 'ARC', ten: 'archive_zip_chua_pdf_hop_le.zip', data: zip([{ name: 'tai-lieu.pdf', data: buildPdf(16 * KB, 'trong zip') }, { name: 'doc.txt', data: `${MARK} zip sach` }]), mime: M.zip, hopLe: 'mo-duoc', ky: 'UNKNOWN', nguon: NG.unknownExt, muc: 'Zip sạch (chỉ chứa PDF + TXT) — làm nền: .zip có thuộc whitelist không' });
ghi({ cat: 'archive', ma: 'ARC', ten: 'archive_zip_chua_exe.zip', data: zip([{ name: 'hoa-don.pdf', data: buildPdf(8 * KB, 'vo bao') }, { name: 'setup.exe', data: peStub(8 * KB) }]), mime: M.zip, hopLe: 'mo-duoc', ky: 'REJECT', nguon: NG.whitelist, muc: 'Zip chứa .exe bên trong — kiểm hệ thống có soi NỘI DUNG archive hay chỉ nhìn đuôi .zip' });
ghi({ cat: 'archive', ma: 'ARC', ten: 'archive_zip_chua_duoi_kep.zip', data: zip([{ name: 'bao-cao.pdf.exe', data: peStub(4 * KB) }, { name: 'anh.exe.jpg', data: peStub(4 * KB) }]), mime: M.zip, hopLe: 'mo-duoc', ky: 'REJECT', nguon: NG.whitelist, muc: 'Zip chứa file đuôi kép — hai lớp che: vỏ archive + đuôi kép' });
ghi({ cat: 'archive', ma: 'ARC', ten: 'archive_zip_slip_traversal.zip', data: zip([{ name: '../../qa-autotest-zipslip.txt', data: `${MARK} neu file nay xuat hien NGOAI thu muc giai nen thi he thong co lo hong zip-slip` }, { name: 'binh-thuong.txt', data: `${MARK} entry binh thuong` }]), mime: M.zip, hopLe: 'mo-duoc', ky: 'REJECT', nguon: NG.traversal, muc: 'Zip-slip: tên entry BÊN TRONG archive là "../../…". Bản thân file zip vô hại — lỗ hổng chỉ lộ khi server giải nén mà không kiểm tên entry' });
ghi({ cat: 'archive', ma: 'ARC', ten: 'archive_zip_long_2_cap.zip', data: zip([{ name: 'trong.zip', data: zip([{ name: 'tai-lieu.pdf', data: buildPdf(8 * KB, 'zip long') }]) }]), mime: M.zip, hopLe: 'mo-duoc', ky: 'UNKNOWN', nguon: NG.unknownExt, muc: 'Zip lồng ĐÚNG 2 cấp — kiểm độ sâu quét. CỐ TÌNH không làm zip bomb (nén lồng nhiều cấp gây cạn tài nguyên là tấn công DoS, không đưa vào bộ này)' });
ghi({ cat: 'archive', ma: 'ARC', ten: 'archive_zip_rong.zip', data: zip([]), mime: M.zip, hopLe: 'container-ok', ky: 'NO-5XX', nguon: NG.khongCrash, muc: 'Zip hợp lệ nhưng 0 entry (chỉ có EOCD 22 byte) — bẫy vòng lặp giả định archive luôn có ít nhất 1 file' });
ghi({ cat: 'archive', ma: 'ARC', ten: 'archive_rar_gia.rar', data: Buffer.concat([Buffer.from([0x52, 0x61, 0x72, 0x21, 0x1a, 0x07, 0x01, 0x00]), Buffer.from(`${MARK} chi co magic bytes RAR5`), dem(2 * KB)]), mime: M.rar, hopLe: 'magic-only', ky: 'UNKNOWN', nguon: NG.unknownExt, muc: 'Magic bytes RAR5 — kiểm whitelist có chặn archive không phải zip. Chưa chốt được kỳ vọng vì whitelist chưa liệt kê (Q-UPLOAD-01)' });
ghi({ cat: 'archive', ma: 'ARC', ten: 'archive_7z_gia.7z', data: Buffer.concat([Buffer.from([0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c]), Buffer.from(`${MARK} chi co magic bytes 7z`), dem(2 * KB)]), mime: M.sevenz, hopLe: 'magic-only', ky: 'UNKNOWN', nguon: NG.unknownExt, muc: 'Magic bytes 7z — cùng lý do UNKNOWN với .rar (Q-UPLOAD-01)' });

// ==========================================================================
// Manifest + tổng kết
// ==========================================================================
const COT = ['Test_ID', 'Test_Category', 'Profile', 'File_Name', 'Relative_Path', 'Extension', 'MIME_Type', 'MIME_Khai_Bao_De_Nghi', 'Actual_Size_Bytes', 'Muc_Hop_Le', 'Expected_Result', 'Rule_Source', 'Test_Purpose'];
const oCsv = (v) => {
  const s = String(v ?? '');
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
MUC.sort((a, b) => a.Test_ID.localeCompare(b.Test_ID));
const csv = [COT.join(','), ...MUC.map((m) => COT.map((c) => oCsv(m[c])).join(','))].join('\r\n');
fs.writeFileSync(MANIFEST, '\ufeff' + csv + '\r\n', 'utf8');

// Chốt lại mốc ĐÃ DÙNG để sinh bộ này — verifier đọc file này thay vì limits.json, nhờ vậy bộ sinh
// bằng --mb-base khác vẫn verify đúng.
fs.writeFileSync(
  path.join(OUT, '_LIMITS-DA-DUNG.json'),
  JSON.stringify({
    _doc: 'Mốc thực tế đã dùng khi sinh bộ data này. Do gen-upload-testdata.js ghi, verify đọc lại. Không sửa tay.',
    sinhLuc: new Date().toISOString(),
    mbBase: MB,
    tongDungLuongToiDa: soTong,
    dungLuongMoiFileAnhToiDa: soAnh,
    // Đúng 10 mức thực sự được sinh ra. KB luôn là 1024; chỉ các mức tính bằng MB dịch theo base.
    thangDungLuong: [0, 1, KB, 100 * KB, MB, 5 * MB, 10 * MB, soTong, 50 * MB, 100 * MB],
    cheDoNhe: NHE,
  }, null, 2),
);

const tongByte = MUC.reduce((s, m) => s + m.Actual_Size_Bytes, 0);
const theoNhom = {};
for (const m of MUC) theoNhom[m.Test_Category] = (theoNhom[m.Test_Category] ?? 0) + 1;

console.log('\n[gen] xong.');
for (const [k, v] of Object.entries(theoNhom).sort()) console.log(`  ${k.padEnd(16)} ${String(v).padStart(3)} file`);
console.log(`  ${'TỔNG'.padEnd(16)} ${String(MUC.length).padStart(3)} file · ${(tongByte / 1048576).toFixed(1)} MB`);
if (boQua) console.log(`  (--nhe đã bỏ ${boQua} file lớn hơn ${((soTong + 1) / 1048576).toFixed(0)}MB — bộ biên MAX±1B vẫn giữ nguyên)`);
console.log(`  manifest: ${path.relative(ROOT, MANIFEST) || MANIFEST}`);
console.log('\nKiểm lại bằng: node verify-upload-testdata.js');

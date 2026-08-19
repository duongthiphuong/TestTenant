'use strict';
// Kiểm tra bộ test data upload — chạy sau mỗi lần gen, và trước khi mang data đi test thật.
//
//   node verify-upload-testdata.js            # đọc TEST_DATA_MANIFEST.csv rồi soi từng file trên đĩa
//   node verify-upload-testdata.js --chi-tiet # in cả những dòng PASS
//
// Kiểm 10 nhóm: (1) tồn tại + dung lượng khớp manifest · (2) magic bytes đúng loại nội dung ·
// (3) file cố tình hỏng PHẢI hỏng thật · (4) mime-mismatch phải lệch thật · (5) mốc biên đúng
// MAX±1B theo limits.json · (6) thang dung lượng đủ 10 mức · (7) tên file dài/Unicode đúng ·
// (8) duplicate đúng quan hệ trùng/khác · (9) manifest hợp lệ · (10) KHÔNG có dữ liệu nguy hiểm.
//
// Exit code 1 nếu có mục FAIL — dùng được trong CI.

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');

const ROOT = __dirname;
const thamSo = (k, mac) => {
  const m = process.argv.slice(2).find((a) => a.startsWith(`${k}=`));
  return m ? m.slice(k.length + 1) : mac;
};
const OUT = path.resolve(ROOT, thamSo('--out', 'data'));
const LIMITS = JSON.parse(fs.readFileSync(path.join(ROOT, 'limits.json'), 'utf8'));
const CHI_TIET = process.argv.includes('--chi-tiet');
const duongDanDai = (p) => (process.platform === 'win32' ? `\\\\?\\${path.resolve(p)}` : p);

// ---------- khung kiểm ----------
const KQ = [];
let soFail = 0;
function cham(nhom, ten, ok, chiTiet = '') {
  KQ.push({ nhom, ten, ok, chiTiet });
  if (!ok) soFail++;
}

// ---------- đọc manifest ----------
function docCsv(s) {
  if (s.charCodeAt(0) === 0xfeff) s = s.slice(1);
  const dong = [];
  let o = [];
  let cur = '';
  let trongNgoac = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (trongNgoac) {
      if (c === '"') {
        if (s[i + 1] === '"') { cur += '"'; i++; } else trongNgoac = false;
      } else cur += c;
    } else if (c === '"') trongNgoac = true;
    else if (c === ',') { o.push(cur); cur = ''; }
    else if (c === '\r') { /* bỏ */ }
    else if (c === '\n') { o.push(cur); dong.push(o); o = []; cur = ''; }
    else cur += c;
  }
  if (cur || o.length) { o.push(cur); dong.push(o); }
  const cot = dong.shift();
  return dong.filter((d) => d.length > 1).map((d) => Object.fromEntries(cot.map((c, i) => [c, d[i] ?? ''])));
}

// Manifest nằm cạnh thư mục data, giống chỗ gen ghi ra.
const manifestPath = path.join(path.dirname(OUT), 'TEST_DATA_MANIFEST.csv');
if (!fs.existsSync(manifestPath)) {
  console.error('Chưa có TEST_DATA_MANIFEST.csv — chạy: node gen-upload-testdata.js');
  process.exit(1);
}
const HANG = docCsv(fs.readFileSync(manifestPath, 'utf8'));

// ---------- magic bytes ----------
const MAGIC = {
  'application/pdf': (b) => b.subarray(0, 5).toString('latin1') === '%PDF-',
  'image/jpeg': (b) => b[0] === 0xff && b[1] === 0xd8,
  'image/png': (b) => b.subarray(0, 8).toString('hex') === '89504e470d0a1a0a',
  'application/x-msdownload': (b) => b.subarray(0, 2).toString('latin1') === 'MZ',
  'application/msword': (b) => b.subarray(0, 8).toString('hex') === 'd0cf11e0a1b11ae1',
  'application/vnd.ms-excel': (b) => b.subarray(0, 8).toString('hex') === 'd0cf11e0a1b11ae1',
  'application/vnd.ms-powerpoint': (b) => b.subarray(0, 8).toString('hex') === 'd0cf11e0a1b11ae1',
  'application/zip': (b) => b.subarray(0, 2).toString('latin1') === 'PK',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': (b) => b.subarray(0, 2).toString('latin1') === 'PK',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': (b) => b.subarray(0, 2).toString('latin1') === 'PK',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': (b) => b.subarray(0, 2).toString('latin1') === 'PK',
  'application/vnd.rar': (b) => b.subarray(0, 6).toString('hex') === '526172211a07',
  'application/x-7z-compressed': (b) => b.subarray(0, 6).toString('hex') === '377abcaf271c',
};
const doiTheoDuoi = {
  '.pdf': 'application/pdf', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png',
  '.exe': 'application/x-msdownload', '.dll': 'application/x-msdownload',
  '.doc': 'application/msword', '.xls': 'application/vnd.ms-excel', '.ppt': 'application/vnd.ms-powerpoint',
  '.zip': 'application/zip', '.rar': 'application/vnd.rar', '.7z': 'application/x-7z-compressed',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
};

// ---------- đọc entry của zip qua central directory ----------
function docZip(buf) {
  const i = buf.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  if (i < 0) return null;
  const soEntry = buf.readUInt16LE(i + 10);
  let off = buf.readUInt32LE(i + 16);
  const entries = [];
  for (let n = 0; n < soEntry; n++) {
    if (buf.readUInt32LE(off) !== 0x02014b50) return null;
    const nen = buf.readUInt32LE(off + 20);
    const goc = buf.readUInt32LE(off + 24);
    const lenTen = buf.readUInt16LE(off + 28);
    const lenExtra = buf.readUInt16LE(off + 30);
    const lenCmt = buf.readUInt16LE(off + 32);
    entries.push({ ten: buf.subarray(off + 46, off + 46 + lenTen).toString('utf8'), nen, goc });
    off += 46 + lenTen + lenExtra + lenCmt;
  }
  return entries;
}

// ---------- (1) tồn tại + dung lượng ----------
const noiDung = new Map();
for (const h of HANG) {
  const p = path.join(OUT, h.Relative_Path.split('/').join(path.sep));
  const pl = duongDanDai(p);
  if (!fs.existsSync(pl)) {
    cham('1-ton-tai', h.Test_ID, false, `thiếu file: ${h.Relative_Path}`);
    continue;
  }
  const thuc = fs.statSync(pl).size;
  const khai = Number(h.Actual_Size_Bytes);
  cham('1-ton-tai', h.Test_ID, thuc === khai, thuc === khai ? `${thuc}B` : `manifest ghi ${khai}B nhưng trên đĩa ${thuc}B`);
  noiDung.set(h.Test_ID, fs.readFileSync(pl));
}

// ---------- (2) magic bytes khớp loại NỘI DUNG ----------
for (const h of HANG) {
  const b = noiDung.get(h.Test_ID);
  if (!b) continue;
  if (h.Test_Category === 'corrupted' || h.Test_Category === 'empty') continue; // nhóm (3) lo
  const ktra = MAGIC[h.MIME_Type];
  if (!ktra) { if (CHI_TIET) cham('2-magic', h.Test_ID, true, `${h.MIME_Type} không có magic bytes (định dạng văn bản)`); continue; }
  const ok = ktra(b);
  cham('2-magic', h.Test_ID, ok, ok ? `${h.MIME_Type} ✓` : `nội dung KHÔNG đúng magic bytes của ${h.MIME_Type} (${b.subarray(0, 8).toString('hex')})`);

  // Magic bytes đúng KHÔNG có nghĩa file mở được. Với ảnh khai "mo-duoc" phải có đủ marker
  // giải mã: JPEG cần SOF0 (FFC0) + SOS (FFDA), PNG cần IHDR + IDAT + IEND.
  if (h.Muc_Hop_Le === 'mo-duoc' && h.MIME_Type === 'image/jpeg') {
    const coSof = b.includes(Buffer.from([0xff, 0xc0]));
    const coSos = b.includes(Buffer.from([0xff, 0xda]));
    cham('2-magic', `${h.Test_ID} giai-ma-duoc`, coSof && coSos,
      coSof && coSos ? 'có SOF0 + SOS → có dữ liệu ảnh thật' : `THIẾU ${!coSof ? 'SOF0' : ''}${!coSof && !coSos ? ' và ' : ''}${!coSos ? 'SOS' : ''} → chỉ là vỏ JPEG, trình xem ảnh không mở được`);
  }
  if (h.Muc_Hop_Le === 'mo-duoc' && h.MIME_Type === 'image/png') {
    const du = ['IHDR', 'IDAT', 'IEND'].filter((c) => !b.includes(Buffer.from(c, 'ascii')));
    cham('2-magic', `${h.Test_ID} giai-ma-duoc`, du.length === 0, du.length ? `thiếu chunk ${du.join(', ')}` : 'đủ IHDR + IDAT + IEND');
  }
}

// ---------- (3) file cố tình hỏng phải hỏng thật ----------
const luatHong = {
  'corrupt_pdf_1B.pdf': (b) => [b.length === 1, 'phải đúng 1 byte'],
  'corrupt_pdf_header_only.pdf': (b) => [!b.includes('%%EOF'), 'không được có %%EOF'],
  'corrupt_pdf_truncated_50pc.pdf': (b) => [!b.includes('%%EOF'), 'bị cắt nên không được còn %%EOF'],
  'corrupt_pdf_null_bytes.pdf': (b) => [b.includes(Buffer.alloc(64, 0)), 'phải có vùng byte NULL'],
  'corrupt_jpg_no_EOI.jpg': (b) => [!(b[b.length - 2] === 0xff && b[b.length - 1] === 0xd9), 'không được còn EOI FFD9 ở cuối'],
  'corrupt_png_bad_crc.png': (b) => {
    const data = b.subarray(12, 29); // "IHDR" + 13 byte dữ liệu
    const t = new Int32Array(256);
    for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c; }
    let c = -1;
    for (const x of data) c = t[(c ^ x) & 0xff] ^ (c >>> 8);
    return [((c ^ -1) >>> 0) !== b.readUInt32BE(29), 'CRC của IHDR phải SAI so với dữ liệu chunk'];
  },
  'corrupt_docx_zip_truncated.docx': (b) => [docZip(b) === null, 'central directory của zip phải mất → không đọc được entry'],
  'corrupt_xlsx_random_bytes.xlsx': (b) => [b.subarray(0, 2).toString('latin1') !== 'PK', 'không được có magic PK của zip'],
};
for (const h of HANG.filter((x) => x.Test_Category === 'corrupted')) {
  const b = noiDung.get(h.Test_ID);
  const luat = luatHong[h.File_Name];
  if (!b || !luat) { cham('3-hong-that', h.Test_ID, false, `chưa có luật kiểm cho ${h.File_Name}`); continue; }
  const [ok, mo] = luat(b);
  cham('3-hong-that', h.Test_ID, ok, ok ? `hỏng đúng ý đồ (${mo})` : `KHÔNG hỏng như khai: ${mo}`);
}
for (const h of HANG.filter((x) => x.Test_Category === 'empty')) {
  const b = noiDung.get(h.Test_ID);
  if (!b) continue;
  cham('3-hong-that', h.Test_ID, b.length === 0, b.length === 0 ? '0 byte ✓' : `phải 0 byte, đang ${b.length}B`);
}

// ---------- (4) mime-mismatch phải lệch thật ----------
for (const h of HANG.filter((x) => x.Test_Category === 'mime-mismatch')) {
  const b = noiDung.get(h.Test_ID);
  if (!b) continue;
  const theoDuoi = doiTheoDuoi[h.Extension];
  const ktraDuoi = MAGIC[theoDuoi];
  const khaiKhacThat = h.MIME_Khai_Bao_De_Nghi !== h.MIME_Type;
  if (!ktraDuoi) { cham('4-lech-mime', h.Test_ID, khaiKhacThat, 'đuôi không có magic bytes → chỉ kiểm lời khai lệch nội dung'); continue; }
  const trungDuoi = ktraDuoi(b);
  // Hợp lệ khi: nội dung KHÔNG khớp đuôi (lệch thật), hoặc nội dung khớp đuôi nhưng lời khai lệch.
  const ok = !trungDuoi || khaiKhacThat;
  cham('4-lech-mime', h.Test_ID, ok, ok ? (trungDuoi ? 'nội dung khớp đuôi nhưng Content-Type khai lệch ✓' : 'nội dung lệch đuôi ✓') : 'không lệch gì cả — case vô nghĩa');

  // Với đuôi OOXML, "PK" không đủ: zip thường cũng có PK. Phải soi thêm [Content_Types].xml —
  // nếu không thì check trên PASS vì lý do sai và case mất tác dụng.
  if (['.docx', '.xlsx', '.pptx'].includes(h.Extension.toLowerCase())) {
    const es = docZip(b) ?? [];
    const laOoxml = es.some((e) => e.ten === '[Content_Types].xml');
    cham('4-lech-mime', `${h.Test_ID} khong-phai-OOXML`, !laOoxml,
      laOoxml ? 'zip NÀY lại là OOXML thật → không còn là case lệch' : `zip thiếu [Content_Types].xml đúng ý đồ (${es.map((e) => e.ten).join(', ') || 'không đọc được entry'})`);
  }
}

// ---------- (5) mốc biên đúng MAX±1B ----------
// Đối chiếu với mốc ĐÃ DÙNG lúc sinh (gen ghi ra data/_LIMITS-DA-DUNG.json), không phải mốc trong
// limits.json — nhờ vậy bộ sinh bằng --mb-base khác vẫn verify đúng thay vì FAIL oan.
const SNAP = path.join(OUT, '_LIMITS-DA-DUNG.json');
const DA_DUNG = fs.existsSync(SNAP) ? JSON.parse(fs.readFileSync(SNAP, 'utf8')) : null;
cham('5-bien', 'có snapshot mốc đã dùng', !!DA_DUNG, DA_DUNG ? `1MB = ${DA_DUNG.mbBase}B · tổng MAX = ${DA_DUNG.tongDungLuongToiDa}B` : 'thiếu data/_LIMITS-DA-DUNG.json — đang đối chiếu tạm bằng limits.json');
const maxAnh = DA_DUNG?.dungLuongMoiFileAnhToiDa ?? LIMITS.profiles['mttq-internal-image'].dungLuongMoiFileToiDa;
const maxTong = DA_DUNG?.tongDungLuongToiDa ?? LIMITS.profiles['mttq-public'].tongDungLuongToiDa;
const bien = [
  ['boundary_jpg_IMG5MB_MAX_minus_1B.jpg', maxAnh - 1],
  ['boundary_jpg_IMG5MB_MAX.jpg', maxAnh],
  ['boundary_jpg_IMG5MB_MAX_plus_1B.jpg', maxAnh + 1],
  ['boundary_png_IMG5MB_MAX.png', maxAnh],
  ['boundary_pdf_TOTAL20MB_MAX_minus_1B.pdf', maxTong - 1],
  ['boundary_pdf_TOTAL20MB_MAX.pdf', maxTong],
  ['boundary_pdf_TOTAL20MB_MAX_plus_1B.pdf', maxTong + 1],
];
for (const [ten, can] of bien) {
  const h = HANG.find((x) => x.File_Name === ten);
  if (!h) { cham('5-bien', ten, false, 'thiếu file biên'); continue; }
  const co = Number(h.Actual_Size_Bytes);
  cham('5-bien', ten, co === can, co === can ? `đúng ${co}B` : `phải ${can}B, đang ${co}B`);
}

// ---------- (6) thang dung lượng ----------
const coSan = new Set(HANG.map((h) => Number(h.Actual_Size_Bytes)));
// Bộ sinh bằng --nhe cố tình không có 2 mức trên cùng (50MB/100MB) — không đòi chúng, nếu không
// bộ nhẹ vĩnh viễn FAIL đúng ở chế độ khuyên dùng cho CI.
const nguongNhe = (DA_DUNG?.tongDungLuongToiDa ?? maxTong) + 1;
for (const muc of DA_DUNG?.thangDungLuong ?? LIMITS.thangDungLuong) {
  if (DA_DUNG?.cheDoNhe && muc > nguongNhe) {
    if (CHI_TIET) cham('6-thang-dung-luong', `${muc}B`, true, 'bỏ có chủ ý vì đang ở chế độ --nhe');
    continue;
  }
  const ok = coSan.has(muc);
  cham('6-thang-dung-luong', `${muc}B`, ok, ok ? 'có file đúng mức này' : 'THIẾU mức dung lượng này');
}

// ---------- (7) tên file ----------
for (const n of [100, 200, 255]) {
  const h = HANG.find((x) => x.File_Name.startsWith(`filenameedge_len${n}_`));
  if (!h) { cham('7-ten-file', `len${n}`, false, 'thiếu file'); continue; }
  const d = h.File_Name.length;
  cham('7-ten-file', `len${n}`, d === n, d === n ? `đúng ${d} ký tự` : `phải ${n} ký tự, đang ${d}`);
}
const canCoDau = HANG.filter((h) => /[àáảãạăắằẳẵặâấầẩẫậđèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵ]/i.test(h.File_Name));
cham('7-ten-file', 'tên tiếng Việt có dấu', canCoDau.length >= 2, `${canCoDau.length} file có dấu tiếng Việt`);
for (const h of canCoDau) {
  const nfc = h.File_Name.normalize('NFC') === h.File_Name;
  cham('7-ten-file', `NFC: ${h.File_Name.slice(0, 34)}`, nfc, nfc ? 'chuẩn hoá NFC ✓' : 'tên không ở dạng NFC — dễ lệch khi so chuỗi');
}
for (const [ten, nhan] of [['中文', 'Trung'], ['日本語', 'Nhật'], ['한국어', 'Hàn']]) {
  const ok = HANG.some((h) => h.File_Name.includes(ten));
  cham('7-ten-file', `tiếng ${nhan}`, ok, ok ? 'có ✓' : 'thiếu');
}
for (const f of ['TEN-QUA-DAI.json', 'TEN-PATH-TRAVERSAL.json']) {
  const p = path.join(OUT, 'filename-edge', f);
  const ok = fs.existsSync(p);
  cham('7-ten-file', f, ok, ok ? `${JSON.parse(fs.readFileSync(p, 'utf8')).danhSach.length} tên để bơm vào request` : 'thiếu');
}

// ---------- (8) duplicate ----------
const bam = (id) => (noiDung.has(id) ? crypto.createHash('sha256').update(noiDung.get(id)).digest('hex') : null);
const dup = (p) => HANG.find((h) => h.Relative_Path === p);
const d1 = dup('duplicate/lan-1/duplicate_pdf_cung-ten.pdf');
const d2 = dup('duplicate/lan-2/duplicate_pdf_cung-ten.pdf');
const d3 = dup('duplicate/lan-3/duplicate_pdf_cung-ten.pdf');
const e1 = dup('duplicate/duplicate_pdf_khac-ten_cung-noi-dung_1.pdf');
const e2 = dup('duplicate/duplicate_pdf_khac-ten_cung-noi-dung_2.pdf');
if (d1 && d2 && d3 && e1 && e2) {
  cham('8-duplicate', 'cùng tên + cùng nội dung', bam(d1.Test_ID) === bam(d3.Test_ID), 'lan-1 ≡ lan-3');
  cham('8-duplicate', 'cùng tên + KHÁC nội dung', bam(d1.Test_ID) !== bam(d2.Test_ID), 'lan-1 ≠ lan-2');
  cham('8-duplicate', 'khác tên + cùng nội dung', bam(e1.Test_ID) === bam(e2.Test_ID), 'cặp byte-identical');
  cham('8-duplicate', 'cùng tên thật sự trùng', d1.File_Name === d2.File_Name && d2.File_Name === d3.File_Name, d1.File_Name);
} else cham('8-duplicate', 'bộ duplicate', false, 'thiếu file trong nhóm duplicate');

// ---------- (9) manifest hợp lệ ----------
const COT_BAT_BUOC = ['Test_ID', 'File_Name', 'Extension', 'MIME_Type', 'Actual_Size_Bytes', 'Expected_Result', 'Test_Category', 'Test_Purpose'];
cham('9-manifest', 'đủ cột bắt buộc', COT_BAT_BUOC.every((c) => c in (HANG[0] ?? {})), COT_BAT_BUOC.join(' · '));
const idTrung = HANG.map((h) => h.Test_ID).filter((v, i, a) => a.indexOf(v) !== i);
cham('9-manifest', 'Test_ID không trùng', idTrung.length === 0, idTrung.length ? `trùng: ${idTrung.join(',')}` : `${HANG.length} ID duy nhất`);
const KY_VONG_HOP_LE = ['ACCEPT', 'REJECT', 'NO-5XX', 'SANITIZE', 'NO-SNIFF', 'UNKNOWN'];
const kyLa = [...new Set(HANG.map((h) => h.Expected_Result))].filter((v) => !KY_VONG_HOP_LE.includes(v));
cham('9-manifest', 'Expected_Result trong từ vựng', kyLa.length === 0, kyLa.length ? `giá trị lạ: ${kyLa.join(',')}` : KY_VONG_HOP_LE.join('/'));
const thieuMuc = HANG.filter((h) => !h.Test_Purpose || !h.Rule_Source);
cham('9-manifest', 'mọi dòng có Test_Purpose + Rule_Source', thieuMuc.length === 0, thieuMuc.length ? `${thieuMuc.length} dòng thiếu` : 'đủ');
// Không có UNKNOWN nào bị lỡ gán ACCEPT/REJECT khi rule chưa chốt.
const saiUnknown = HANG.filter((h) => h.Rule_Source.startsWith('UNKNOWN') && !['UNKNOWN', 'NO-5XX', 'SANITIZE'].includes(h.Expected_Result));
cham('9-manifest', 'rule UNKNOWN không bị kết luận sớm', saiUnknown.length === 0, saiUnknown.length ? saiUnknown.map((x) => x.Test_ID).join(',') : 'không có dòng nào tự chốt ngưỡng');
// Số file trên đĩa khớp số dòng manifest.
const demDia = (() => {
  let n = 0;
  const di = (d) => {
    for (const e of fs.readdirSync(duongDanDai(d), { withFileTypes: true })) {
      if (e.isDirectory()) di(path.join(d, e.name));
      else if (!e.name.endsWith('.json')) n++;
    }
  };
  di(OUT);
  return n;
})();
cham('9-manifest', 'số file trên đĩa = số dòng manifest', demDia === HANG.length, `đĩa ${demDia} · manifest ${HANG.length}`);

// ---------- (10) KHÔNG có dữ liệu nguy hiểm ----------
const EICAR = 'EICAR-STANDARD-ANTIVIRUS-TEST-FILE';
const MAU_NGUY_HIEM = [
  /Invoke-Expression/i, /\bIEX\s*\(/i, /DownloadString/i, /shell_exec/i, /passthru\s*\(/i,
  /proc_open/i, /\bsystem\s*\(/i, /\bexec\s*\(/i, /\beval\s*\(/i, /rm\s+-rf\s+\//i,
  /del\s+\/[sqf]/i, /format\s+c:/i, /net\s+user\s+\/add/i, /reg\s+add\s+HK/i, /schtasks/i,
  /bitsadmin/i, /certutil\s+-urlcache/i, /vssadmin/i, /Add-MpPreference/i,
];
const HOST_CHO_PHEP = /^(127\.0\.0\.1|localhost|schemas\.openxmlformats\.org|schemas\.microsoft\.com|purl\.org|www\.w3\.org)/i;
let soQuet = 0;
for (const h of HANG) {
  const b = noiDung.get(h.Test_ID);
  if (!b) continue;
  soQuet++;
  const s = b.subarray(0, Math.min(b.length, 256 * 1024)).toString('latin1');
  if (s.includes(EICAR)) cham('10-an-toan', h.Test_ID, false, 'chứa chữ ký EICAR — không được đưa vào bộ này');
  for (const m of MAU_NGUY_HIEM) {
    if (m.test(s)) cham('10-an-toan', h.Test_ID, false, `chứa mẫu lệnh nguy hiểm ${m}`);
  }
  for (const url of s.match(/https?:\/\/[^\s"'<>)]+/g) ?? []) {
    const host = url.replace(/^https?:\/\//, '');
    if (!HOST_CHO_PHEP.test(host)) cham('10-an-toan', `${h.Test_ID} url`, false, `trỏ ra host ngoài: ${url.slice(0, 60)}`);
  }
  // PE stub phải nhỏ và có chuỗi cảnh báo → chắc chắn không phải file thực thi thật.
  if (b.subarray(0, 2).toString('latin1') === 'MZ') {
    const ok = b.length <= 64 * 1024 && s.includes('KHONG phai file thuc thi that');
    cham('10-an-toan', `${h.Test_ID} PE-stub`, ok, ok ? `stub vô hại ${b.length}B` : 'file MZ không có chuỗi cảnh báo hoặc quá lớn — kiểm lại xem có phải PE thật');
  }
  // Zip: tỉ lệ nén và độ sâu lồng — chặn zip bomb lọt vào bộ.
  if (b.subarray(0, 2).toString('latin1') === 'PK' && b.length > 22) {
    const es = docZip(b);
    if (es) {
      const tongGoc = es.reduce((s2, e) => s2 + e.goc, 0);
      const tongNen = es.reduce((s2, e) => s2 + e.nen, 0) || 1;
      // Ngưỡng 500×: file đệm của bộ này là chuỗi lặp nên nén rất tốt — zip hợp lệ cao nhất đo được
      // là 64×. Zip bomb thật ở mức hàng nghìn tới hàng triệu lần, nên 500× vẫn bắt được mà không
      // báo oan. (Ngưỡng 100× ban đầu chỉ còn 1.6× biên an toàn → dễ FAIL oan khi thêm file.)
      const tiLe = tongGoc / tongNen;
      cham('10-an-toan', `${h.Test_ID} zip-ratio`, tiLe < 500, `tỉ lệ nén ${tiLe.toFixed(1)}× (ngưỡng nghi zip bomb: 500×)`);
      // Đếm entry là archive: cho phép tối đa 1 (bộ này chỉ có zip lồng đúng 2 cấp, không zip bomb).
      const long = es.filter((e) => /\.(zip|rar|7z)$/i.test(e.ten));
      cham('10-an-toan', `${h.Test_ID} zip-depth`, long.length <= 1, `${long.length} entry là archive lồng (cho phép tối đa 1 cấp)`);
    }
  }
}
// Tên path traversal chỉ được nằm trong JSON, không được là file thật.
const coFileTraversal = HANG.some((h) => /\.\.[/\\]/.test(h.Relative_Path) || /\.\.[/\\]/.test(h.File_Name));
cham('10-an-toan', 'không ghi file tên traversal ra đĩa', !coFileTraversal, 'tên "../" chỉ nằm trong TEN-PATH-TRAVERSAL.json');
// Không có file nào nằm ngoài thư mục data/.
const ngoai = HANG.filter((h) => path.relative(OUT, path.resolve(OUT, h.Relative_Path)).startsWith('..'));
cham('10-an-toan', 'mọi file nằm trong data/', ngoai.length === 0, ngoai.length ? ngoai.map((x) => x.Relative_Path).join(',') : `${HANG.length} file đều trong data/`);
// Zip-slip: entry "../" phải CÓ trong archive_zip_slip_traversal.zip (đó là mục đích của case).
const slip = HANG.find((h) => h.File_Name === 'archive_zip_slip_traversal.zip');
if (slip) {
  const es = docZip(noiDung.get(slip.Test_ID)) ?? [];
  const co = es.some((e) => e.ten.includes('../'));
  cham('10-an-toan', 'zip-slip có entry ../ đúng ý đồ', co, co ? es.map((e) => e.ten).join(' · ') : 'thiếu entry traversal → case mất tác dụng');
}

// ---------- in kết quả ----------
const nhomKQ = {};
for (const k of KQ) {
  nhomKQ[k.nhom] ??= { pass: 0, fail: 0 };
  nhomKQ[k.nhom][k.ok ? 'pass' : 'fail']++;
}
console.log(`Kiểm bộ test data upload — ${HANG.length} file, ${soQuet} file đã quét nội dung\n`);
for (const [nhom, v] of Object.entries(nhomKQ).sort()) {
  const dau = v.fail ? '✗' : '✓';
  console.log(`${dau} ${nhom.padEnd(22)} PASS ${String(v.pass).padStart(3)} · FAIL ${v.fail}`);
}
const loi = KQ.filter((k) => !k.ok);
if (loi.length) {
  console.log(`\n--- ${loi.length} mục FAIL ---`);
  for (const l of loi) console.log(`  [${l.nhom}] ${l.ten}: ${l.chiTiet}`);
}
if (CHI_TIET) {
  console.log('\n--- chi tiết PASS ---');
  for (const k of KQ.filter((x) => x.ok)) console.log(`  [${k.nhom}] ${k.ten}: ${k.chiTiet}`);
}
const tongMB = HANG.reduce((s, h) => s + Number(h.Actual_Size_Bytes), 0) / 1048576;
console.log(`\nTổng: ${HANG.length} file · ${tongMB.toFixed(1)} MB · ${soFail === 0 ? 'TẤT CẢ PASS' : `${soFail} FAIL`}`);
process.exit(soFail === 0 ? 0 : 1);

// Đo độ bao phủ endpoint theo METHOD + path.
//
// Vì sao không khớp theo path không: spec có 29 path nhưng 40 operation — 11 operation dùng chung
// path với nhau. Bản đo đầu tiên (2026-08-20) khớp path nên báo 40/40, sự thật là 38/40. Đúng dạng
// hỏng E-01: script chạy trơn, báo cáo đầy đủ, số liệu là rác. Xem review #3.
//
// Quy tắc: endpoint chỉ xuất hiện ở cột "Điều kiện tiên quyết" KHÔNG được tính là đã phủ —
// method chỉ lấy từ "Các bước thực hiện" và "Test Data".
//
// Chạy: node projects/MyMeeting/testcases/api-v2/do-bao-phu.js

const path = require('path');
const D = __dirname;
const sw = require(path.join(D, '..', '..', 'docs', 'swagger-v2-tich-hop.json'));
const TD = require(path.join(D, 'tc-data', 'test-data.js'));
const TC = [1, 2, 3, 4].flatMap(i => require(path.join(D, 'tc-data', 'part' + i + '.js')));

const METHODS = ['get', 'post', 'put', 'patch', 'delete'];

const ops = [];
for (const p of Object.keys(sw.paths)) {
  for (const m of METHODS) {
    if (sw.paths[p][m]) ops.push({ method: m.toUpperCase(), path: p.replace('/api/v{version}/', '') });
  }
}

// {speakerId} trong spec ↔ {speaker_id} hoặc {{speakerId}} trong TC → khớp bằng một đoạn bất kỳ
function regexCuaOperation(p) {
  const escaped = p.replace(/[.*+?^$()|[\]\\]/g, '\\$&');
  const body = escaped.replace(/\{[^}]+\}/g, '[^/\\s?"]+');
  return new RegExp('/api/v2/' + body + '(?![a-zA-Z0-9/-])');
}

// Rút các cặp (METHOD, url) mà TC thực sự gọi
function capGoiCua(tc) {
  const nguon = (tc.steps || '') + '\n' + (TD[tc.id] || '');
  const cap = [];
  const re1 = /(?:Gửi|curl -X)\s+(GET|POST|PUT|PATCH|DELETE)\b[^\n]*?(\/api\/v2\/[^\s,)"']*)/gi;
  const re2 = /^\s*(GET|POST|PUT|PATCH|DELETE)\s+\S*?(\/api\/v2\/[^\s,)"']*)/gim;
  let m;
  while ((m = re1.exec(nguon))) cap.push({ method: m[1].toUpperCase(), url: m[2] });
  while ((m = re2.exec(nguon))) cap.push({ method: m[1].toUpperCase(), url: m[2] });
  return cap;
}

const goi = TC.map(tc => ({ id: tc.id, cap: capGoiCua(tc) }));

const ketQua = ops.map(op => {
  const re = regexCuaOperation(op.path);
  const tc = goi.filter(g => g.cap.some(c => c.method === op.method && re.test(c.url))).map(g => g.id);
  return { ...op, soTC: tc.length, tc };
});

const daPhu = ketQua.filter(r => r.soTC > 0);
const chuaPhu = ketQua.filter(r => r.soTC === 0);

console.log('=== BAO PHU ENDPOINT (METHOD + path) ===');
console.log(daPhu.length + '/' + ops.length + '  (' + Math.round(daPhu.length / ops.length * 100) + '%)');

if (chuaPhu.length) {
  console.log('\n--- CHUA CO TC NAO ---');
  chuaPhu.forEach(r => console.log('  ' + r.method.padEnd(7) + r.path));
}

// BLOCKED cứng: chỉ tính cờ "⚠ CHẶN" trong Điều kiện tiên quyết.
// KHÔNG tính chữ "BLOCKED" trong ghi chú phụ thuộc ("tiền đề FAIL thì ghi BLOCKED") — đó là hướng
// dẫn ghi kết quả, không phải trạng thái của chính TC.
const chan = TC.filter(t => /⚠ CHẶN/.test(t.prerequisites || ''));

console.log('\n=== TRANG THAI ===');
console.log('Tong TC:            ' + TC.length);
console.log('BLOCKED cung:       ' + chan.length + '  -> ' + chan.map(t => t.id).join(', '));

const kyThuat = {};
TC.forEach(tc => {
  const m = tc.group.match(/\[([A-Z0-9-]+)\]/);
  const tag = m ? m[1] : '(khong tag)';
  kyThuat[tag] = (kyThuat[tag] || 0) + 1;
});
console.log('Ky thuat:           ' + Object.entries(kyThuat).map(([k, v]) => k + ' ' + v).join(' · '));

module.exports = { daPhu: daPhu.length, tong: ops.length, chuaPhu, chan: chan.map(t => t.id) };

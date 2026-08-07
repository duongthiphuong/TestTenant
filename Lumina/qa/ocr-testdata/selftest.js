/**
 * selftest.js — Kiểm chứng chính công cụ chấm điểm.
 *
 * Một thước đo sai còn tệ hơn không đo. Trước khi tin vào con số CER, phải chứng minh
 * được rằng: chép đúng hoàn toàn thì CER = 0, mất dấu thì bị chỉ đúng mặt, và
 * chuỗi tổ hợp NFD không bị chấm oan.
 *
 *   node selftest.js
 */

'use strict';

const fs = require('fs');
const path = require('path');
const { normalize, stripDiacritics, levenshtein, scoreDoc } = require('./verify');

let pass = 0, fail = 0;
function check(name, actual, expect, tol) {
  const ok = tol == null ? actual === expect : Math.abs(actual - expect) <= tol;
  (ok ? pass++ : fail++);
  const shown = typeof actual === 'number' ? actual.toFixed(4) : JSON.stringify(actual);
  const want = typeof expect === 'number' ? expect.toFixed(4) : JSON.stringify(expect);
  console.log(`${ok ? '  OK  ' : ' SAI  '} ${name}\n         thực tế=${shown}  mong đợi=${want}`);
}

// --- lấy một ground truth thật để chấm ---
const gtFile = path.join(__dirname, 'out', '03-in', 'PRT-01.json');
if (!fs.existsSync(gtFile)) {
  console.error('Chưa có dữ liệu. Chạy "node generate.js" trước.');
  process.exit(1);
}
const meta = JSON.parse(fs.readFileSync(gtFile, 'utf8'));
const truth = meta.groundTruth.plainText;

console.log('\n=== 1. Hàm nền ===');
check('levenshtein giống nhau', levenshtein('mèo', 'mèo'), 0);
check('levenshtein khác 1 ký tự', levenshtein('mèo', 'méo'), 1);
check('levenshtein chuỗi rỗng', levenshtein('', 'abc'), 3);
check('bỏ dấu tiếng Việt', stripDiacritics('Nguyễn Thị Ửng đỗ đại học'), 'Nguyen Thi Ung do dai hoc');
check('chuẩn hoá gộp khoảng trắng', normalize('a   b \n\n c'), 'a b c');

console.log('\n=== 2. Chép đúng hoàn toàn ===');
let r = scoreDoc(meta, truth);
check('CER = 0', r.cer, 0);
check('WER = 0', r.wer, 0);
check('mất dấu = 0', r.diacriticLoss, 0);
check('sự kiện then chốt đủ', r.keyFacts.found, r.keyFacts.total);
check('đánh giá', r.verdict, 'XUẤT SẮC');

console.log('\n=== 3. Đầu vào dạng tổ hợp NFD (bẫy lớn nhất) ===');
// "ế" viết bằng 3 code point thay vì 1 — nhìn giống hệt nhưng khác byte hoàn toàn
const nfd = truth.normalize('NFD');
check('NFD khác NFC về độ dài (xác nhận bẫy có thật)', nfd.length !== truth.length, true);
r = scoreDoc(meta, nfd);
check('CER vẫn = 0 nhờ chuẩn hoá NFC', r.cer, 0);
check('sự kiện then chốt vẫn đủ', r.keyFacts.found, r.keyFacts.total);

console.log('\n=== 4. Mất dấu tiếng Việt ===');
r = scoreDoc(meta, stripDiacritics(truth));
check('CER > 0 (có phát hiện lỗi)', r.cer > 0.05, true);
check('CER sau khi bỏ dấu = 0 (chữ cái vẫn đúng)', r.cerNoDiacritics, 0);
check('mất dấu = CER (quy đúng nguyên nhân)', r.diacriticLoss, r.cer, 1e-9);
check('sự kiện then chốt KHÔNG bị phạt hai lần', r.keyFacts.found, r.keyFacts.total);

console.log('\n=== 5. Lỗi ký tự có kiểm soát ===');
// thay 1% số ký tự bằng ký tự khác
const arr = truth.split('');
const step = Math.floor(arr.length / Math.round(arr.length * 0.01));
let changed = 0;
for (let i = 0; i < arr.length; i += step) { if (arr[i] !== ' ') { arr[i] = '§'; changed++; } }
r = scoreDoc(meta, arr.join(''));
check(`CER xấp xỉ tỉ lệ ký tự đã đổi (${changed} ký tự)`, r.cer, changed / normalize(truth).length, 0.01);

console.log('\n=== 6. Kết quả rỗng và rác ===');
r = scoreDoc(meta, '');
check('bóc tách rỗng → CER = 1', r.cer, 1);
check('bóc tách rỗng → không đạt', r.verdict, 'KHÔNG ĐẠT');
r = scoreDoc(meta, 'xxxxx '.repeat(200));
check('bóc tách rác → không đạt', r.verdict, 'KHÔNG ĐẠT');

console.log('\n=== 7. Ô bảng ===');
const tblFile = path.join(__dirname, 'out', '02-bang', 'TBL-01.json');
if (fs.existsSync(tblFile)) {
  const tmeta = JSON.parse(fs.readFileSync(tblFile, 'utf8'));
  const t = scoreDoc(tmeta, tmeta.groundTruth.plainText);
  check('bảng chép đúng → 100% ô tìm thấy', t.cells.found, t.cells.total);
  // xoá hẳn hàng đầu tiên của bảng khỏi kết quả
  const firstRow = tmeta.groundTruth.table.rows[0].join(' ');
  const without = tmeta.groundTruth.plainText.replace(firstRow, '');
  const t2 = scoreDoc(tmeta, without);
  check('mất 1 hàng → số ô tìm thấy giảm', t2.cells.found < t.cells.total, true);
} else {
  console.log('  (bỏ qua — chưa sinh nhóm bảng)');
}

console.log(`\n${'─'.repeat(50)}`);
console.log(`Kết quả self-test: ${pass} đạt, ${fail} sai`);
process.exit(fail === 0 ? 0 : 1);

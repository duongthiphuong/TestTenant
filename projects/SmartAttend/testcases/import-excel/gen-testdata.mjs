import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import XLSX from 'xlsx';
const require = createRequire(import.meta.url);
const { SCHOOL, YEAR, CLASS } = require('./satimp-cases.js');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(__dirname, 'testdata-20261222');
fs.mkdirSync(OUT, { recursive: true });

function write(name, sheet, headers, rows) {
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([headers, ...rows]), sheet);
  XLSX.writeFile(wb, path.join(OUT, name));
}

const HS = ['Mã học sinh', 'Họ tên', 'Năm sinh', 'Mã trường', 'Năm học', 'Khối', 'Lớp', 'Mã CSDLN'];
const NV = ['Mã nhân viên', 'Họ tên', 'Năm sinh', 'Mã trường', 'Phòng ban, tổ bộ môn', 'Chức danh', 'Mã thẻ'];
const NH = ['Mã trường', 'Năm học', 'Ngày bắt đầu', 'Ngày kết thúc'];
const KH = ['Mã trường', 'Năm học', 'Khối', 'Thứ tự'];
const NN = ['Phạm vi', 'Mã trường', 'Tên ngày nghỉ', 'Từ ngày', 'Đến ngày', 'Buổi'];
const CA = ['Mã trường', 'Tên buổi', 'Loại buổi', 'Áp dụng cho', 'Giờ bắt đầu', 'Muộn từ', 'Trước giờ này là về sớm', 'Giờ kết thúc'];
const TH = ['Mã trường', 'Tên trường', 'Mô tả', 'Trạng thái'];
const KV = ['Mã trường', 'Mã khu vực', 'Tên khu vực'];

write('hs-full.xlsx', 'Học sinh', HS, [[
  'QA-AUTOTEST-HS-FULL', 'QA AUTOTEST HS Full', '2012', SCHOOL, YEAR, '', CLASS, 'CSDLN-QA-FULL',
]]);
write('hs-min.xlsx', 'Học sinh', HS, [[
  'QA-AUTOTEST-HS-MIN', 'QA AUTOTEST HS Min', '', SCHOOL, '', '', CLASS, '',
]]);
write('hs-missing-name.xlsx', 'Học sinh', HS, [[
  'QA-AUTOTEST-HS-NO-NAME', '', '2012', SCHOOL, YEAR, '', CLASS, '',
]]);
write('hs-missing-many.xlsx', 'Học sinh', HS, [[
  '', '', '2012', SCHOOL, '', '', '', '',
]]);
write('hs-year-abc.xlsx', 'Học sinh', HS, [[
  'QA-AUTOTEST-HS-YEAR-ABC', 'QA AUTOTEST Year Abc', 'abc', SCHOOL, YEAR, '', CLASS, '',
]]);
write('hs-year-neg.xlsx', 'Học sinh', HS, [[
  'QA-AUTOTEST-HS-YEAR-NEG', 'QA AUTOTEST Year Neg', '-1', SCHOOL, YEAR, '', CLASS, '',
]]);
write('hs-year-0.xlsx', 'Học sinh', HS, [[
  'QA-AUTOTEST-HS-YEAR-0', 'QA AUTOTEST Year Zero', '0', SCHOOL, YEAR, '', CLASS, '',
]]);
write('hs-name-257.xlsx', 'Học sinh', HS, [[
  'QA-AUTOTEST-HS-LEN', 'A'.repeat(257), '2012', SCHOOL, YEAR, '', CLASS, '',
]]);
write('hs-fk-school.xlsx', 'Học sinh', HS, [[
  'QA-AUTOTEST-HS-FK', 'QA AUTOTEST FK', '2012', '00000000', YEAR, '', CLASS, '',
]]);
write('hs-khoi-mismatch.xlsx', 'Học sinh', HS, [[
  'QA-AUTOTEST-HS-KHOI', 'QA AUTOTEST Khoi', '2012', SCHOOL, YEAR, 'Khối 99', CLASS, '',
]]);
write('hs-upsert-1.xlsx', 'Học sinh', HS, [[
  'QA-AUTOTEST-HS-UPSERT', 'QA AUTOTEST Upsert Lan 1', '2012', SCHOOL, YEAR, '', CLASS, '',
]]);
write('hs-upsert-2.xlsx', 'Học sinh', HS, [[
  'QA-AUTOTEST-HS-UPSERT', 'QA AUTOTEST Upsert Lan 2', '2012', SCHOOL, YEAR, '', CLASS, '',
]]);
write('hs-dup-infile.xlsx', 'Học sinh', HS, [
  ['QA-AUTOTEST-HS-DUP', 'QA AUTOTEST Dup A', '2012', SCHOOL, YEAR, '', CLASS, ''],
  ['QA-AUTOTEST-HS-DUP', 'QA AUTOTEST Dup B', '2011', SCHOOL, YEAR, '', CLASS, ''],
]);
write('hs-multi-err.xlsx', 'Học sinh', HS, [[
  'QA-AUTOTEST-HS-MULTI', '', 'abc', '00000000', '', '', '', '',
]]);

write('nh-date-abc.xlsx', 'Năm học', NH, [[SCHOOL, 'QA-AUTOTEST-NH-ABC', 'abc', '31/05/2099']]);
write('nh-date-rev.xlsx', 'Năm học', NH, [[SCHOOL, 'QA-AUTOTEST-NH-REV', '31/05/2099', '01/09/2098']]);
write('nh-missing-start.xlsx', 'Năm học', NH, [[SCHOOL, 'QA-AUTOTEST-NH-NODATE', '', '31/05/2099']]);

write('khoi-fk-year.xlsx', 'Khối', KH, [[SCHOOL, '1999-2000', 'QA-AUTOTEST-KHOI-FK', '1']]);
write('khoi-order-neg.xlsx', 'Khối', KH, [[SCHOOL, YEAR, 'QA-AUTOTEST-KHOI-NEG', '-1']]);

write('nn-date-abc.xlsx', 'Ngày nghỉ', NN, [['Một trường', SCHOOL, 'QA-AUTOTEST-NN-ABC', 'abc', '', 'Cả ngày']]);
write('nn-date-rev.xlsx', 'Ngày nghỉ', NN, [['Một trường', SCHOOL, 'QA-AUTOTEST-NN-REV', '10/01/2099', '01/01/2099', 'Cả ngày']]);
write('nn-buoi-sai.xlsx', 'Ngày nghỉ', NN, [['Một trường', SCHOOL, 'QA-AUTOTEST-NN-BUOI', '01/01/2099', '01/01/2099', 'BuoiSaiXYZ']]);

write('ca-time-abc.xlsx', 'Ca', CA, [[SCHOOL, 'QA-AUTOTEST-CA-ABC', 'Sáng', 'Học sinh', 'abc', '07:15', '', '09:00']]);
write('ca-time-rev.xlsx', 'Ca', CA, [[SCHOOL, 'QA-AUTOTEST-CA-REV', 'Sáng', 'Học sinh', '10:00', '10:15', '', '07:00']]);
write('ca-loai-sai.xlsx', 'Ca', CA, [[SCHOOL, 'QA-AUTOTEST-CA-LOAI', 'BuoiXYZ', 'Học sinh', '07:00', '07:15', '', '09:00']]);

write('th-name-257.xlsx', 'Truong', TH, [['88000011', 'B'.repeat(257), 'QA AUTOTEST', '']]);
write('th-code-7.xlsx', 'Truong', TH, [['1234567', 'QA-AUTOTEST-TR-BADCODE', '', '']]);

write('nv-min.xlsx', 'Giáo viên nhân viên', NV, [['QA-AUTOTEST-NV-MIN', 'QA AUTOTEST NV Min', '', SCHOOL, '', '', '']]);
write('nv-year-abc.xlsx', 'Giáo viên nhân viên', NV, [['QA-AUTOTEST-NV-ABC', 'QA AUTOTEST NV Abc', 'abc', SCHOOL, '', '', '']]);
write('nv-upsert-1.xlsx', 'Giáo viên nhân viên', NV, [['QA-AUTOTEST-NV-UPSERT', 'QA AUTOTEST NV Lan 1', '1990', SCHOOL, '', '', '']]);
write('nv-upsert-2.xlsx', 'Giáo viên nhân viên', NV, [['QA-AUTOTEST-NV-UPSERT', 'QA AUTOTEST NV Lan 2', '1990', SCHOOL, '', '', '']]);

write('kv-code-33.xlsx', 'Khu vực', KV, [[SCHOOL, ('QA-AUTOTEST-KV-' + 'X'.repeat(18)).slice(0, 33), 'QA AUTOTEST KV Long']]);
write('kv-missing-name.xlsx', 'Khu vực', KV, [[SCHOOL, 'QA-AUTOTEST-KV-NONAME', '']]);

console.log(JSON.stringify({ ok: true, dir: OUT, files: fs.readdirSync(OUT).length }, null, 2));

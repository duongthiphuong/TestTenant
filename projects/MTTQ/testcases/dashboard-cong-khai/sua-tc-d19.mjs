// Sửa kỳ vọng TC PUB-01 theo đề xuất #1–#11 QA duyệt «sửa tất cả» 06/10 18:25 (D-19, D-10 mục 3).
// Sửa cả testcase_MTTQ.xlsx (sheet «Dashboard công khai») và tab Google Sheet cùng tên.
// node sua-tc-d19.mjs [--thu]
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { ghiSheet } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

const require = createRequire(import.meta.url);
const ExcelJS = require(process.env.PUB_EXCELJS || path.join(process.env.TEMP, 'qc-xlsx/node_modules/exceljs'));
const dir = path.dirname(fileURLToPath(import.meta.url));
const XLSX = path.resolve(dir, '..', 'testcase_MTTQ.xlsx');
const TAB = 'Dashboard công khai';
const thu = process.argv.includes('--thu');
const txt = (v) => (v && v.richText ? v.richText.map((x) => x.text).join('') : String(v ?? ''));

const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(XLSX);
const ws = wb.getWorksheet(TAB);
const dong = {};
ws.eachRow((r, i) => {
  const id = txt(r.getCell(1).value).trim();
  if (/^PUB01_\d+$/.test(id)) dong[id] = r;
});
const cu = (id, c) => txt(dong[id].getCell(c).value);

const sua = {};
const dat = (id, v) => (sua[id] = { ...(sua[id] || {}), ...v });

// #1
for (const id of ['PUB01_068', 'PUB01_092', 'PUB01_116', 'PUB01_140', 'PUB01_164'])
  dat(id, {
    ten: cu(id, 3).replace('mặc định «-- Chọn --»', 'mặc định chưa chọn'),
    mongDoi: '2. Ô hiện tên trường làm chữ gợi ý (Cấp giải quyết / Lĩnh vực / Đơn vị xử lý / Địa bàn), riêng Trạng thái hiện «Tất cả»; chưa có giá trị nào được chọn. (D-19)',
  });
// #2
for (const id of ['PUB01_020'])
  dat(id, {
    ten: cu(id, 3).replace(/chuỗi 31 ký tự.*$/, 'chuỗi 31 ký tự không bị chặn'),
    mongDoi: '3. Ô nhận đủ 31 ký tự, không báo lỗi độ dài (ô tìm kiếm không giới hạn); tra cứu trả kết quả như mã thường, không lỗi hệ thống. (D-19)',
  });
// #3
for (const id of ['PUB01_078', 'PUB01_102', 'PUB01_126', 'PUB01_150', 'PUB01_174'])
  dat(id, {
    buoc: cu(id, 7).trimEnd() + '\n3. Chọn 1 mục, mở lại combobox rồi bấm ra ngoài vùng combobox',
    mongDoi: '3. Danh sách đóng, giá trị đang chọn không đổi. (D-19)',
  });
// #4
dat('PUB01_184', { mongDoi: '2. Gõ để lọc, mũi tên di chuyển, Enter chọn và đóng danh sách, Esc đóng. (D-19)' });
// #5
dat('PUB01_056', {
  buoc: cu('PUB01_056', 7).trimEnd() + '\n3. Chọn Năm 2025, mở lại Droplist Tháng và đọc các mục',
  mongDoi: '2–3. Năm hiện tại: «Cả năm», Tháng 1 đến tháng hiện tại; năm đã qua: «Cả năm», Tháng 1–12; không trùng. (D-19)',
});
// #6
for (const [id, ten, chon, loai] of [
  ['PUB01_038', 'Droplist Năm — Chọn → biểu đồ thống kê đổi theo', 'Chọn «Năm 2025» ở Droplist Năm', 'năm'],
  ['PUB01_054', 'Droplist Tháng — Chọn → biểu đồ thống kê đổi theo', 'Chọn «Tháng 9» ở Droplist Tháng', 'tháng'],
])
  dat(id, {
    ten,
    buoc: `1. Mở https://ubmattran-caobang.ddns.net/\n2. ${chon}\n3. Xem khối thống kê và danh sách hồ sơ`,
    mongDoi: `3. Droplist hiện mục đã chọn; khối thống kê tải lại theo ${loai} đó; danh sách hồ sơ không đổi. (D-19 mục 5)`,
  });
// #8 #9 #10
dat('PUB01_121', { mongDoi: '2. Có đủ mọi nhãn trạng thái xuất hiện trên cột Trạng thái của danh sách (gồm «Tiếp nhận»), không trùng. (bug L-44)' });
dat('PUB01_259', { mongDoi: '2. Mỗi nhãn ở cột Trạng thái đều có trong combobox Trạng thái. (bug L-44)' });
dat('PUB01_270', { mongDoi: '2. Đoạn nội dung bị cắt «…» hiện đủ nội dung qua title/tooltip khi rê chuột. (bug L-45)' });
// #11
for (const id of ['PUB01_289'])
  dat(id, { mongDoi: '2. Mã hồ sơ là liên kết tra cứu nhanh (href="#"), không mở thẻ mới; mở chi tiết bằng nút «Xem chi tiết» (/ho-so/{mã}) ở cùng thẻ. (D-10 mục 3)' });

const COT = { ten: 3, buoc: 7, mongDoi: 8 };
const thieu = Object.keys(sua).filter((id) => !dong[id]);
if (thieu.length) throw new Error('Không thấy trong Excel: ' + thieu.join(', '));
for (const [id, v] of Object.entries(sua)) {
  for (const [k, c] of Object.entries(COT)) {
    if (v[k] === undefined) continue;
    console.log(`${id} [${k}]\n  cũ: ${cu(id, c).replace(/\n/g, ' ⏎ ')}\n  mới: ${v[k].replace(/\n/g, ' ⏎ ')}`);
    if (!thu) dong[id].getCell(c).value = v[k];
  }
}
if (thu) process.exit(0);

await wb.xlsx.writeFile(XLSX);
const kiem = new ExcelJS.Workbook();
await kiem.xlsx.readFile(XLSX);
const ws2 = kiem.getWorksheet(TAB);
const lechXlsx = [];
ws2.eachRow((r) => {
  const id = txt(r.getCell(1).value).trim();
  if (!sua[id]) return;
  for (const [k, c] of Object.entries(COT)) if (sua[id][k] !== undefined && txt(r.getCell(c).value) !== sua[id][k]) lechXlsx.push(id + ' ' + k);
});

const rows = Object.entries(sua).map(([id, v]) => ({ id, ...v }));
const res = await ghiSheet('suaNoiDung', { chucNang: TAB, rows });

// #7: PUB01_247 → Skipped
const sk = await ghiSheet('ghiTheoKhoa', {
  chucNang: TAB,
  cotKhoa: 1,
  rows: [{ khoa: 'PUB01_247', giaTri: { 11: 'Skipped', 12: 'QA duyệt 06/10 18:25 (D-19, đề xuất #7): trùng PUB01_228; nút «Tra cứu» trên trang chủ thuộc ô Tra cứu nhanh theo mã, không phải nút của Bộ lọc hồ sơ' } }],
});
const sau = await ghiSheet('xemSheet', { chucNang: TAB });
console.log(JSON.stringify({ xlsx: Object.keys(sua).length + ' case', lechXlsx, sheetDaGhi: res.daGhi, skipped247: sk.khop, dem: sau.dem }));

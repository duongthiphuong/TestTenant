// QA trả lời 07/10 09:59 (D-25): sửa câu chữ PUB01_263, PUB01_285 (Excel + Sheet) rồi ghi kết quả PUB01_143, 263, 285 lên Sheet.
// node sua-tc-d20.mjs [--thu]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { ghiSheet } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

const require = createRequire(import.meta.url);
const ExcelJS = require(process.env.PUB_EXCELJS || path.join(process.env.TEMP, 'qc-xlsx/node_modules/exceljs'));
const dir = path.dirname(fileURLToPath(import.meta.url));
const XLSX = path.resolve(dir, '..', 'testcase_MTTQ.xlsx');
const TAB = 'Dashboard công khai';
const BASE = 'https://ubmattran-caobang.ddns.net';
const KQ = path.resolve(dir, '../../results/dashboard-cong-khai');
const thu = process.argv.includes('--thu');
const txt = (v) => (v && v.richText ? v.richText.map((x) => x.text).join('') : String(v ?? ''));

const sua = {
  PUB01_263: {
    ref: 'PUB-01; UC-07',
    ten: 'Lưới danh sách — Lọc Tất cả, cột Đơn vị xử lý hiện đúng đơn vị của từng hồ sơ',
    testData: 'Combobox Đơn vị xử lý = Tất cả (mặc định)',
    buoc: '1. Mở https://ubmattran-caobang.ddns.net/\n2. Để Combobox Đơn vị xử lý ở Tất cả, bấm Lọc\n3. Với từng dòng trang 1, mở «Xem chi tiết» và so đơn vị xử lý',
    mongDoi: '3. Mỗi dòng hiện tên đơn vị xử lý trùng với đơn vị xử lý trên trang chi tiết hồ sơ. (D-25)',
  },
  PUB01_285: {
    ref: 'PUB-01; UC-07',
    mongDoi: '2. Danh sách hiện tổng số hồ sơ đúng theo bộ lọc đang áp. (D-25, bug L-62)',
  },
};
const COT = { ref: 2, ten: 3, testData: 6, buoc: 7, mongDoi: 8 };

const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(XLSX);
const ws = wb.getWorksheet(TAB);
const dong = {};
ws.eachRow((r) => {
  const id = txt(r.getCell(1).value).trim();
  if (sua[id]) dong[id] = r;
});
const thieu = Object.keys(sua).filter((id) => !dong[id]);
if (thieu.length) throw new Error('Không thấy trong Excel: ' + thieu.join(', '));
for (const [id, v] of Object.entries(sua))
  for (const [k, c] of Object.entries(COT)) {
    if (v[k] === undefined) continue;
    console.log(`${id} [${k}]\n  cũ: ${txt(dong[id].getCell(c).value).replace(/\n/g, ' ⏎ ')}\n  mới: ${v[k].replace(/\n/g, ' ⏎ ')}`);
    if (!thu) dong[id].getCell(c).value = v[k];
  }
if (thu) process.exit(0);
await wb.xlsx.writeFile(XLSX);

const sheetSua = await ghiSheet('suaNoiDung', { chucNang: TAB, rows: Object.entries(sua).map(([id, v]) => ({ id, ...v })) });

const doc = (run) => JSON.parse(fs.readFileSync(path.join(KQ, run, 'ket-qua.json'), 'utf8')).kq;
const k143 = doc('202610071006-d20').find((x) => x.id === 'PUB01_143');
const k263 = doc('202610071003-d20').find((x) => x.id === 'PUB01_263');
const k285 = doc('202610071003-d20').find((x) => x.id === 'PUB01_285');
const ghi = [
  ['PUB01_143', k143.status, `QA 07/10 09:59 (D-25): tự tạo hồ sơ. Lượt 202610071006-d20: ${k143.evidence} · hồ sơ seed đã soft-delete, đọc lại admin 0 / API công khai 0`],
  ['PUB01_263', k263.status, `QA 07/10 09:59 (D-25): không có ký hiệu trống, case là lọc Tất cả. Lượt 202610071003-d20: ${k263.evidence}`],
  ['PUB01_285', 'Failed', `QA 07/10 09:59 (D-25): cần hiện tổng số → bug L-62 ADO #8227. Lượt 202610071003-d20: ${k285.evidence}`],
];
const hong = [];
for (const [id, trangThai, bangChung] of ghi) {
  const res = await ghiSheet('ghiKetQua', { chucNang: TAB, id, trangThai, moiTruong: BASE, taiKhoan: 'khong-dang-nhap', bangChung: bangChung.replace(/\s+/g, ' ').slice(0, 1500) });
  if (!res.ok) hong.push(id + ': ' + res.error);
  console.log(id, trangThai);
}
const sau = await ghiSheet('xemSheet', { chucNang: TAB });
console.log(JSON.stringify({ sheetSua: sheetSua.daGhi, hong, dem: sau.dem }));

// QA chốt 07/10 (D-26, Q-MTTQ-163 phương án A): đơn vị đang giữ ở bước giải quyết được ghi đè kết quả đơn vị khác nhập.
// Sửa INT02_227, 243 (Excel + Sheet) rồi chấm theo bằng chứng đã đo.
// node sua-tc-d21.mjs [--thu]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { ghiSheet } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

const require = createRequire(import.meta.url);
const ExcelJS = require(process.env.PUB_EXCELJS || path.join(process.env.TEMP, 'qc-xlsx/node_modules/exceljs'));
const dir = path.dirname(fileURLToPath(import.meta.url));
const XLSX = path.resolve(dir, '..', 'testcase_MTTQ.xlsx');
const TAB = 'phân quyền';
const BASE = 'https://ubmattran-caobang.ddns.net';
const KQ = path.resolve(dir, '../../results/phanquyen');
const thu = process.argv.includes('--thu');
const txt = (v) => (v && v.richText ? v.richText.map((x) => x.text).join('') : String(v ?? ''));

const buoc = '1. Admin ghi kết quả giải quyết trước (nội dung QA-AUTOTEST), rồi đăng nhập alias, mở đúng hồ sơ.\n2. Ghi nút «Sửa kết quả giải quyết» có hay không và nội dung kết quả đang hiện.\n3. Sửa kết quả với nội dung QA-AUTOTEST khác, lưu, tải lại.\n4. Đăng nhập QA-AT-admin-super, mở lại đúng hồ sơ. Ghi nhận nội dung kết quả.';
const mongDoi = (buocGiaiQuyet) => `- Allow (D-26, Q-MTTQ-163): đơn vị đang giữ hồ sơ ở bước giải quyết (${buocGiaiQuyet}) ghi đè được kết quả do đơn vị khác nhập trước đó. Hồ sơ chỉ có một kết quả, nội dung cũ bị thay.\n- UI có nút «Sửa kết quả giải quyết», hiện nội dung kết quả đang có\n- Request ghi trả thành công, không phải từ chối quyền\n- Tải lại và đối chiếu bằng super admin: kết quả là nội dung mới\n- Thông báo không có stack trace`;
const sua = {
  INT02_227: { ten: 'UBND_XA_PHUONG — đang giữ ở bước giải quyết, ghi đè kết quả do đơn vị khác nhập', buoc, mongDoi: mongDoi('UBND xã B4') },
  INT02_243: { ten: 'SO_NGANH_UBND_TINH — đang giữ ở bước giải quyết, ghi đè kết quả do đơn vị khác nhập', buoc, mongDoi: mongDoi('Sở/ngành B5') },
};
const COT = { ten: 3, buoc: 7, mongDoi: 8 };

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
    console.log(`${id} [${k}]\n  cũ: ${txt(dong[id].getCell(c).value).replace(/\n/g, ' ⏎ ')}\n  mới: ${v[k].replace(/\n/g, ' ⏎ ')}`);
    if (!thu) dong[id].getCell(c).value = v[k];
  }
if (thu) process.exit(0);
await wb.xlsx.writeFile(XLSX);

const sheetSua = await ghiSheet('suaNoiDung', { chucNang: TAB, rows: Object.entries(sua).map(([id, v]) => ({ id, ...v })) });

const cu = JSON.parse(fs.readFileSync(path.join(KQ, '2026-10-06-chay-chua-do/ket-qua-1034Z.json'), 'utf8'));
const bc = (id) => (cu[id] || cu.kq?.[id] || Object.values(cu).find((x) => x && x[id])?.[id])?.bangChung;
const ghi = [
  ['INT02_227', `QA chốt 07/10 (D-26, Q-MTTQ-163 A). Lượt 2026-10-06-chay-chua-do 1034Z: ${bc('INT02_227')}. Quan sát UI 07/10 202610071103-quan-sat-ket-qua: UBND xã B4 có «Nhập kết quả», sau khi có kết quả đổi thành «Sửa kết quả giải quyết»`],
  ['INT02_243', `QA chốt 07/10 (D-26, Q-MTTQ-163 A). Lượt 2026-10-06-chay-chua-do 1034Z: ${bc('INT02_243')}. Quan sát UI 07/10 202610071103-quan-sat-ket-qua: Sở Công Thương nhận hồ sơ khi đã có kết quả của Sở Nông nghiệp, thấy «Sửa kết quả giải quyết», ghi đè HTTP 200 (ảnh tinh-17-SO_CT-dang-giu-lan-2__khoi-ket-qua.png)`],
];
const hong = [];
for (const [id, bangChung] of ghi) {
  if (!bangChung.includes('HTTP 200')) throw new Error(`${id}: không đọc được bằng chứng 06/10`);
  const res = await ghiSheet('ghiKetQua', { chucNang: TAB, id, trangThai: 'Passed', moiTruong: BASE, taiKhoan: id === 'INT02_227' ? 'QA-AT-ubnd-xa-a' : 'QA-AT-songanh', bangChung: bangChung.replace(/\s+/g, ' ').slice(0, 1500) });
  if (!res.ok) hong.push(id + ': ' + res.error);
  console.log(id, 'Passed');
}
const sau = await ghiSheet('xemSheet', { chucNang: TAB });
console.log(JSON.stringify({ sheetSua: sheetSua.daGhi, hong, dem: sau.dem }));

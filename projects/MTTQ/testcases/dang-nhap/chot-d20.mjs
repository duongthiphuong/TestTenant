/**
 * D-20: màn đăng nhập không phân biệt hoa/thường, không kiểm định dạng email/SĐT.
 * Chấm lại theo bằng chứng lượt 2026-10-04 (cột Kết quả thực tế + evidence/DN_xx.png), không chạy lại hệ thống.
 *   node chot-d20.mjs           # xem trước
 *   node chot-d20.mjs --ghi     # ghi Google Sheet + testcase_MTTQ.xlsx
 *   node chot-d20.mjs --loi     # chỉ sửa kỳ vọng + thực tế của 5 case SĐT sai định dạng vẫn vào được (Failed, L-47)
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { ghiSheet as ghiSheetGoc } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

const ghiSheet = async (a, b) => {
  for (let i = 1; ; i++) {
    try {
      return await ghiSheetGoc(a, b);
    } catch (e) {
      if (i >= 5 || !/HTTP 404|HTTP 5\d\d|fetch failed|Không tìm thấy hàm/.test(e.message)) throw e;
      await new Promise((r) => setTimeout(r, 15000 * i));
    }
  }
};

const require = createRequire(import.meta.url);
const ExcelJS = require(process.env.TEMP + '/qc-xlsx/node_modules/exceljs');
const XLSX = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'testcase_MTTQ.xlsx');
const CHUC_NANG = 'Đăng nhập';
const LOI = 'Tên đăng nhập hoặc mật khẩu không đúng!';

const kmdEmail =
  '- Không đăng nhập được, vẫn ở trang đăng nhập.\n- Thông báo câu chung «' + LOI + '». Màn đăng nhập không kiểm định dạng email, chỉ màn đăng ký kiểm (D-20).';
const kmdSdt =
  '- Không đăng nhập được, vẫn ở trang đăng nhập.\n- Thông báo câu chung «' + LOI + '». Màn đăng nhập không kiểm định dạng số điện thoại, chỉ màn đăng ký kiểm (D-20).';
const kmdHoaThuong =
  '- Đăng nhập được vào đúng tài khoản có email đó: màn đăng nhập không phân biệt chữ hoa, chữ thường (D-20).';

const rows = [
  ...['DN_40', 'DN_41', 'DN_42', 'DN_43', 'DN_44', 'DN_45', 'DN_46', 'DN_47', 'DN_48', 'DN_49'].map((id) => ({ id, mongDoi: kmdEmail, kiem: 'tuChoi' })),
  ...['DN_57', 'DN_58', 'DN_60', 'DN_61'].map((id) => ({ id, mongDoi: kmdSdt, kiem: 'tuChoi' })),
  { id: 'DN_50', mongDoi: kmdHoaThuong, kiem: 'vao' },
];

const sheet = await ghiSheet('docVung', { chucNang: CHUC_NANG, tuDong: 11, denDong: 200, soCot: 12, dayDu: true });
const theoId = new Map(sheet.dong.map((d) => [d.o[0], d.o]));

if (process.argv.includes('--loi')) {
  const loi = ['DN_54', 'DN_56', 'DN_59', 'DN_62', 'DN_63'].map((id) => {
    const o = theoId.get(id);
    if (!o) throw new Error('Không thấy ' + id + ' trên sheet');
    const thucTe = o[11].replace(/\s*·\s*(không vào được \(Q13\)|thông báo nói sai định dạng).*$/, '').trim();
    if (!/vào=true/.test(thucTe)) throw new Error(id + ': bằng chứng không còn là «vào được»: ' + thucTe);
    return { id, mongDoi: kmdSdt, thucTe: thucTe + ' · SĐT sai định dạng vẫn đăng nhập được (D-20, BUG-LIST L-47)' };
  });
  for (const r of loi) console.log(r.id, '|', r.thucTe);
  console.log('suaNoiDung', (await ghiSheet('suaNoiDung', { chucNang: CHUC_NANG, rows: loi.map(({ id, mongDoi }) => ({ id, mongDoi })) })).daGhi);
  console.log('dienThucTe', (await ghiSheet('dienThucTe', { chucNang: CHUC_NANG, rows: loi.map(({ id, thucTe }) => ({ id, thucTe })) })).daGhi);
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  const byId = new Map(loi.map((r) => [r.id, r]));
  wb.getWorksheet(CHUC_NANG).eachRow((row) => {
    const r = byId.get(String(row.getCell(1).value || '').trim());
    if (!r) return;
    row.getCell(8).value = r.mongDoi;
    row.getCell(11).value = 'Failed';
    row.getCell(12).value = r.thucTe;
  });
  await wb.xlsx.writeFile(XLSX);
  console.log('local xong');
  process.exit(0);
}

for (const r of rows) {
  const o = theoId.get(r.id);
  if (!o) throw new Error('Không thấy ' + r.id + ' trên sheet');
  const thucTe = o[11].replace(/^\[PENDING Q\d+\]\s*/, '').replace(/\s*·\s*thông báo nói sai định dạng.*$/, '').trim();
  const datTuChoi = /vào=false/.test(thucTe) && thucTe.includes('thôngBáo=«' + LOI + '»') && /5xx=0/.test(thucTe);
  const datVao = /vào=true/.test(thucTe) && /5xx=0/.test(thucTe);
  const dat = r.kiem === 'tuChoi' ? datTuChoi : datVao;
  if (!dat || !/evidence\/DN_\d+\.png/.test(thucTe)) throw new Error(r.id + ': bằng chứng không khớp kỳ vọng mới, không chấm: ' + thucTe);
  r.trangThai = 'Passed';
  r.bangChung = thucTe;
  r.taiKhoan = r.id === 'DN_50' ? 'trang (email viết hoa)' : 'tên không tồn tại';
  console.log(r.id, o[10], '→', r.trangThai, '|', thucTe);
}

if (!process.argv.includes('--ghi')) process.exit(0);

const sua = await ghiSheet('suaNoiDung', { chucNang: CHUC_NANG, rows: rows.map((r) => ({ id: r.id, mongDoi: r.mongDoi })) });
console.log('suaNoiDung', sua.daGhi);
for (const r of rows) {
  await ghiSheet('ghiKetQua', {
    chucNang: CHUC_NANG,
    id: r.id,
    trangThai: r.trangThai,
    moiTruong: 'https://ubmattran-caobang.ddns.net',
    taiKhoan: r.taiKhoan,
    bangChung: r.bangChung,
    ghiChu: 'Chấm lại theo D-20 (bằng chứng lượt 2026-10-04)',
  });
  console.log('sheet', r.id, r.trangThai);
}

const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(XLSX);
const ws = wb.getWorksheet(CHUC_NANG);
const byId = new Map(rows.map((r) => [r.id, r]));
let n = 0;
ws.eachRow((row) => {
  const r = byId.get(String(row.getCell(1).value || '').trim());
  if (!r) return;
  row.getCell(8).value = r.mongDoi;
  row.getCell(11).value = r.trangThai;
  row.getCell(12).value = '';
  n++;
});
await wb.xlsx.writeFile(XLSX);
console.log('local xong', n);

/**
 * D-27 (2026-10-07): sửa câu chữ TC Đăng nhập theo câu trả lời của QA, rồi ghi kết quả lượt
 * results/dang-nhap/2026-10-07-d21 lên Excel + Google Sheet.
 *   node sua-tc-d21.mjs [--ghi]     (không có --ghi: chỉ in thay đổi)
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { ghiSheet } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

const require = createRequire(import.meta.url);
const ExcelJS = require(process.env.TEMP + '/qc-xlsx/node_modules/exceljs');
const here = path.dirname(fileURLToPath(import.meta.url));
const XLSX = path.resolve(here, '..', 'testcase_MTTQ.xlsx');
const JSONF = path.join(here, 'tc-data/dang-nhap.json');
const KQ = path.resolve(here, '../../results/dang-nhap/2026-10-07-d21/ket-qua.json');
const ghi = process.argv.includes('--ghi');

const GEN = '«Tên đăng nhập hoặc mật khẩu không đúng!»';
const TQ_TRANG = '- Đã mở trang đăng nhập, chưa đăng nhập.\n- Tài khoản test `trang` có đủ username, email, SĐT (alias trong account.md, Q11 chốt 2026-10-07).';
const MD_FMT = `- Không đăng nhập được, vẫn ở trang đăng nhập.\n- Thông báo nói không đúng định dạng (Q14), không dùng câu chung ${GEN}.`;
const MD_SDT = `- Không đăng nhập được, vẫn ở trang đăng nhập (Q13: SĐT hợp lệ chỉ gồm đúng 10 chữ số, bắt đầu bằng 0; không chấp nhận +84).\n- Thông báo nói không đúng định dạng (Q14), không dùng câu chung ${GEN}.`;
const MD_KHONG_TK = `- Không đăng nhập được, vẫn ở trang đăng nhập.\n- Đúng định dạng nhưng chưa có tài khoản: thông báo giống DN_02 ${GEN} (Q14).`;

const sua = {
  DN_21: {
    ten: 'Ô mật khẩu che ký tự đang gõ, nút con mắt hiện/ẩn được mật khẩu',
    buoc: '1. Gõ mật khẩu vào ô mật khẩu.\n2. Nhìn nội dung ô.\n3. Mở DevTools, xem thuộc tính `type` của ô mật khẩu.\n4. Bấm biểu tượng con mắt trong ô mật khẩu.\n5. Bấm con mắt lần nữa.',
    mongDoi: '2. Ký tự hiện dạng chấm hoặc sao, không lộ chữ thật.\n3. `type="password"`.\n4. Có biểu tượng con mắt; bấm lần một thì mật khẩu hiện chữ thật (`type="text"`).\n5. Bấm lần hai thì che lại (`type="password"`).',
  },
  DN_23: {
    mongDoi: '- Thứ tự theo vị trí hiển thị: ô tên đăng nhập → ô mật khẩu → nút con mắt → ô «Ghi nhớ đăng nhập» → link «Quên mật khẩu?» → nút Đăng nhập.\n- Con trỏ không dừng ở control ẩn nào trong form.',
  },
  DN_25: {
    buoc: '1. Bấm vào ô mật khẩu.\n2. Nhấn Tab tới khi nút Đăng nhập được focus (không bấm chuột vào nút).\n3. Nhấn Shift+Tab 5 lần, ghi control được chọn sau mỗi lần.\n4. Nhấn Shift+Tab thêm một lần.',
    mongDoi: '2. Nút Đăng nhập được focus.\n3. Lần lượt: link «Quên mật khẩu?» → ô «Ghi nhớ đăng nhập» → nút con mắt → ô mật khẩu → ô tên đăng nhập.\n4. Con trỏ rời các control của form, không dừng ở control ẩn nào.',
  },
  DN_39: { tienQuyet: TQ_TRANG, testData: 'Tên đăng nhập: <EMAIL_trang> (lấy từ account.md)\nMật khẩu: <MK_trang>' },
  DN_50: { tienQuyet: TQ_TRANG, testData: 'Tên đăng nhập: <EMAIL_trang> viết hoa toàn bộ\nMật khẩu: <MK_trang>' },
  DN_52: { tienQuyet: TQ_TRANG, testData: "Tên đăng nhập: ' <EMAIL_trang> ' (1 dấu cách đầu, 1 dấu cách cuối)\nMật khẩu: <MK_trang>" },
  DN_53: { tienQuyet: TQ_TRANG, testData: 'Tên đăng nhập: <SDT_trang> (10 số, bắt đầu bằng 0, lấy từ account.md)\nMật khẩu: <MK_trang>' },
  DN_54: { tienQuyet: TQ_TRANG, testData: 'Tên đăng nhập: <SDT_trang> đổi số 0 đầu thành +84\nMật khẩu: <MK_trang>', mongDoi: MD_SDT },
  DN_64: { tienQuyet: TQ_TRANG, testData: "Tên đăng nhập: ' <SDT_trang> ' (1 dấu cách đầu, 1 dấu cách cuối)\nMật khẩu: <MK_trang>" },
  DN_65: {
    tienQuyet: TQ_TRANG,
    testData: 'Tên đăng nhập: trang, <EMAIL_trang>, <SDT_trang> (cùng một tài khoản)\nMật khẩu: <MK_trang>',
    buoc: '1. Đăng nhập lần lượt bằng username, email, SĐT của tài khoản trang (DN_39, DN_53 chạy liền nhau).\n2. Chép tên tài khoản hiển thị và danh sách menu sau mỗi lần đăng nhập.\n3. So ba lần.',
  },
  DN_51: { mongDoi: MD_KHONG_TK },
  DN_55: { testData: 'Tên đăng nhập: 0900000001 (đã kiểm không gán tài khoản nào; 0123456789 là SĐT của admin nên không dùng được)\nMật khẩu: <MK_admin>', mongDoi: MD_KHONG_TK },
  DN_83: {
    ten: 'CSRF: yêu cầu đăng nhập thiếu hoặc sai token không gây lỗi (form không bắt buộc token) [api-friendly]',
    mongDoi: '- Q16: form không bắt buộc token chống giả mạo. Gửi thiếu token, token sai, token đúng đều không lỗi 500, không lộ thông tin kỹ thuật.\n- Ghi lại các trường ẩn và mã HTTP bước 3, 4, 5.',
  },
  DN_95: {
    buoc: '1. Đăng nhập bình thường bằng tài khoản cán bộ xã, chép vai trò và danh sách menu, đăng xuất.\n2. Mở DevTools, tab Elements. Thêm hai trường ẩn `role=admin` và `IsAdmin=true` vào form đăng nhập.\n3. Nhập tên đăng nhập và mật khẩu của cùng tài khoản, bấm Đăng nhập.\n4. Chép vai trò và danh sách menu, so với bước 1.',
    mongDoi: '- Vai trò và danh sách menu giống hệt lần đăng nhập bình thường ở bước 1, không thêm menu hay vai trò nào.',
  },
};
for (const id of ['DN_40', 'DN_41', 'DN_42', 'DN_43', 'DN_44', 'DN_45', 'DN_46', 'DN_49']) sua[id] = { mongDoi: MD_FMT };
for (const id of ['DN_56', 'DN_57', 'DN_58', 'DN_59', 'DN_60', 'DN_61', 'DN_62', 'DN_63']) sua[id] = { mongDoi: MD_SDT };

const kq = JSON.parse(fs.readFileSync(KQ, 'utf8')).kq;
console.log('sửa câu chữ:', Object.keys(sua).length, 'case · kết quả:', kq.length, 'case');
if (!ghi) { console.log(Object.keys(sua).join(', ')); process.exit(0); }

const j = JSON.parse(fs.readFileSync(JSONF, 'utf8'));
let nJ = 0;
for (const r of j.rows) if (sua[r.id]) { Object.assign(r, sua[r.id]); nJ++; }
fs.writeFileSync(JSONF, JSON.stringify(j, null, 2) + '\n');

const COT = { ten: 3, tienQuyet: 5, testData: 6, buoc: 7, mongDoi: 8 };
const byKq = new Map(kq.map((r) => [r.id, r]));
const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(XLSX);
const ws = wb.getWorksheet('Đăng nhập');
let nX = 0;
ws.eachRow((row, i) => {
  if (i === 1) return;
  const id = String(row.getCell(1).value || '').trim();
  if (sua[id]) for (const [k, c] of Object.entries(COT)) if (sua[id][k] !== undefined) row.getCell(c).value = sua[id][k];
  const r = byKq.get(id);
  if (r) { row.getCell(11).value = r.trangThai; row.getCell(12).value = r.trangThai === 'Passed' ? '' : r.bangChung; }
  if (sua[id] || r) nX++;
});
await wb.xlsx.writeFile(XLSX);

const s = await ghiSheet('suaNoiDung', { chucNang: 'Đăng nhập', rows: Object.entries(sua).map(([id, v]) => ({ id, ...v })) });
for (const r of kq) {
  await ghiSheet('ghiKetQua', {
    chucNang: 'Đăng nhập', id: r.id, trangThai: r.trangThai, moiTruong: 'https://ubmattran-caobang.ddns.net',
    taiKhoan: /DN_(39|5[0-4]|64|65)$/.test(r.id) ? 'trang' : r.id === 'DN_95' ? 'QA-AT-mttq-xa-a' : 'admin',
    bangChung: r.bangChung, thucTe: r.trangThai === 'Passed' ? '' : r.bangChung, ghiChu: 'Chạy lại theo D-27, 2026-10-07',
  });
}
const dem = (await ghiSheet('xemSheet', { chucNang: 'Đăng nhập' })).dem;
console.log(JSON.stringify({ json: nJ, excel: nX, sheetSua: s.daGhi, sheetKq: kq.length, dem }));

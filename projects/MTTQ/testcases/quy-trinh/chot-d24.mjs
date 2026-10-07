/**
 * D-24: QA duyệt Fail/Blocked tab «Quy trình» (07/10) — nhóm sửa case theo hệ thống hiện tại.
 * - Sửa case + Passed: QT51 (mặc định AWAITING_EVALUATION, bộ 11 trạng thái), QT145 (được nhiều bước bật Xử lý kết quả, D-12),
 *   QT161, QT162, QT163 (quyền chỉ xem bị chặn vào màn là đúng, D-18)
 * - Skipped: QT141 (UAT không có quy trình nào không có bản nháp)
 *   node chot-d24.mjs           # xem trước
 *   node chot-d24.mjs --ghi     # sửa câu chữ + ghi trạng thái (sheet + xlsx)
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
      if (i >= 6 || !/HTTP 404|HTTP 5\d\d|fetch failed|Không tìm thấy hàm/.test(e.message)) throw e;
      await new Promise((r) => setTimeout(r, 15000 * i));
    }
  }
};
const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const ExcelJS = require(process.env.TEMP + '/qc-xlsx/node_modules/exceljs');
const XLSX = path.resolve(here, '..', 'testcase_MTTQ.xlsx');
const SHEET = 'Quy trình';
const ghi = process.argv.includes('--ghi');
const MO = 'Mở https://ubmattran-caobang.ddns.net/admin/WorkflowConfig';

const SUA_TC = [
  {
    id: 'QT51',
    ten: 'Ô Trạng thái sau khi hoàn thành mặc định «AWAITING_EVALUATION — Đã xử lý, chờ gửi đánh giá»',
    testData: 'QT_XA bước bật «Xử lý kết quả hồ sơ» (07/10: B2P, B3P, B4)',
    buoc: `1. ${MO}, bấm nút mở cấu hình ở dòng QT_XA, chờ danh sách bước tải xong\n2. Mở bước đang bật «Xử lý kết quả hồ sơ», đọc ô Trạng thái khi hoàn thành xử lý kết quả`,
    mongDoi: '2. Hiện «AWAITING_EVALUATION — Đã xử lý, chờ gửi đánh giá» (bộ 11 trạng thái, D-21). Khác thì chép nguyên văn',
  },
  {
    id: 'QT145',
    ten: 'Xuất bản cấu hình có nhiều bước bật «Xử lý kết quả hồ sơ»',
    testData: 'QT_XA, QT_TINH: bản đã xuất bản có nhiều bước bật «Xử lý kết quả hồ sơ»',
    buoc: `1. ${MO}, mở cấu hình QT_XA và QT_TINH\n2. Đọc các bước bật «Xử lý kết quả hồ sơ» của bản đã xuất bản (bản nháp so với bản xuất bản = 0 khác biệt)\n3. Đối chiếu lượt xuất bản QT_XA gần nhất`,
    mongDoi: '3. Được xuất bản khi nhiều bước cùng bật «Xử lý kết quả hồ sơ» (D-12: bỏ ràng buộc một bước). Không lỗi 5xx',
  },
  {
    id: 'QT161',
    ten: 'ADMIN_HDND (chỉ quyền xem 38) không vào được màn Cấu hình quy trình',
    mongDoi: '1. Bị chặn vào màn hoặc không thấy cấu hình nào — quyền chỉ xem không cần vào màn (D-18)\n2. Không có nút «Lưu nháp», «Xuất bản»; không đổi được cấu hình',
  },
  {
    id: 'QT162',
    ten: 'Tài khoản MTTQ xã không vào được màn Cấu hình quy trình',
    mongDoi: '1–3. Menu không có mục Cấu hình quy trình; mở thẳng URL bị chặn hoặc không thấy cấu hình nào (D-18). Không có Lưu nháp/Xuất bản',
  },
  {
    id: 'QT163',
    ten: 'Tài khoản UBND xã không vào được màn Cấu hình quy trình',
    mongDoi: '1–3. Menu không có mục Cấu hình quy trình; mở thẳng URL bị chặn hoặc không thấy cấu hình nào (D-18). Không có Lưu nháp/Xuất bản',
  },
];
const PASSED = [
  { id: 'QT51', taiKhoan: 'admin_A', bangChung: 'results/quy-trinh/202610051757/evidence/QT51/QT51__trang-thai-hoan-thanh.png | B3 MTTQ xã xử lý và B5 HĐND xã xử lý: ô «Trạng thái khi hoàn thành xử lý kết quả» = «AWAITING_EVALUATION — Đã xử lý, chờ gửi đánh giá». Khớp kỳ vọng sửa theo bộ 11 trạng thái (QA 07/10/2026, D-24)' },
  { id: 'QT145', taiKhoan: 'admin_A', bangChung: 'API 07/10/2026 (GET draft + compare-with-published, chỉ đọc): QT_XA bản xuất bản v5 bật «Xử lý kết quả hồ sơ» ở 3 bước B2P, B3P, B4; QT_TINH v1 bật ở 4 bước B5, B7M, B7H, B7U; bản nháp so với bản xuất bản 0 khác biệt. Lượt QT140 06/10 (results/quy-trinh/202610061617/) xuất bản QT_XA với nội dung này: HTTP 200, phiên bản tăng. QA 07/10/2026: sửa case theo D-12 (D-24)' },
  { id: 'QT161', taiKhoan: 'admin_hdnd', bangChung: 'results/quy-trinh/202610061351/evidence/QT161/QT161__danh-sach.png · …/QT161__cau-hinh.png | Menu không có mục Cấu hình quy trình. Danh sách: HTTP 200, 0 dòng, bị chặn. Cấu hình QT_TINH: 0 bước, bị chặn → không có Lưu nháp/Xuất bản. Đúng D-18 (quyền chỉ xem không cần vào màn) — QA 07/10/2026 (D-24)' },
  { id: 'QT162', taiKhoan: 'mttq_xa_a', bangChung: 'results/quy-trinh/202610061351/evidence/QT162/QT162__danh-sach.png · …/QT162__cau-hinh.png | Menu không có mục Cấu hình quy trình. Danh sách: HTTP 200, 0 dòng, bị chặn. Cấu hình QT_TINH: 0 bước, bị chặn. Đúng D-18 — QA 07/10/2026 (D-24)' },
  { id: 'QT163', taiKhoan: 'ubnd_xa_a', bangChung: 'results/quy-trinh/202610061351/evidence/QT163/QT163__danh-sach.png · …/QT163__cau-hinh.png | Menu không có mục Cấu hình quy trình. Danh sách: HTTP 200, 0 dòng, bị chặn. Cấu hình QT_XA: 0 bước, bị chặn. Đúng D-18 — QA 07/10/2026 (D-24)' },
];
const SKIPPED = [{ id: 'QT141', ly: 'Skipped (D-24): UAT không có quy trình nào không có bản nháp (QT_HUY, QT_TINH, QT_XA đều có nháp) — không dựng được tiền đề, QA chốt bỏ case' }];

const m = await ghiSheet('xemSheet', { chucNang: SHEET });
if (m.meta.statusCol !== 11 || m.meta.idCol !== 1) throw new Error('Cột lệch ' + JSON.stringify(m.meta));
console.log('trước', JSON.stringify(m.dem));
for (const r of PASSED) console.log(r.id, '→ Passed |', r.bangChung.slice(0, 160));
for (const r of SKIPPED) console.log(r.id, '→ Skipped');
if (!ghi) process.exit(0);

console.log('suaNoiDung', (await ghiSheet('suaNoiDung', { chucNang: SHEET, rows: SUA_TC })).daGhi);
for (const r of PASSED) {
  await ghiSheet('ghiKetQua', { chucNang: SHEET, id: r.id, trangThai: 'Passed', moiTruong: 'https://ubmattran-caobang.ddns.net', taiKhoan: r.taiKhoan, bangChung: r.bangChung, ghiChu: 'D-24' });
  console.log('sheet', r.id, 'Passed');
}
await ghiSheet('themGiaTriTrangThai', { chucNang: SHEET, giaTri: 'Skipped', thu: false });
const res = await ghiSheet('ghiTheoKhoa', { chucNang: SHEET, cotKhoa: 1, thu: false, rows: SKIPPED.map((r) => ({ khoa: r.id, giaTri: { 11: 'Skipped', 12: r.ly } })) });
console.log('Skipped khớp', res.khop, '/', SKIPPED.length);
console.log('sau', JSON.stringify((await ghiSheet('xemSheet', { chucNang: SHEET })).dem));

const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(XLSX);
const ws = wb.getWorksheet(SHEET);
if (!ws) { console.log('xlsx không có tab', SHEET); process.exit(0); }
const sua = new Map(SUA_TC.map((r) => [r.id, r]));
const st = new Map([...PASSED.map((r) => [r.id, ['Passed', '']]), ...SKIPPED.map((r) => [r.id, ['Skipped', r.ly]])]);
let n = 0;
ws.eachRow((row) => {
  const id = String(row.getCell(1).value || '').trim();
  const r = sua.get(id);
  if (r) for (const [k, c] of Object.entries({ ten: 3, testData: 6, buoc: 7, mongDoi: 8 })) if (r[k] !== undefined) row.getCell(c).value = r[k];
  const s = st.get(id);
  if (s) { row.getCell(11).value = s[0]; row.getCell(12).value = s[1]; }
  if (r || s) n++;
});
await wb.xlsx.writeFile(XLSX);
console.log('local', n);

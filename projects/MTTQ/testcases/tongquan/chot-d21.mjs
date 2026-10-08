/**
 * D-21: QA duyệt Fail/Blocked tab «Dashboard tổng quan» (07/10 ~14:48).
 * - Passed theo QA thao tác tay / QA kết luận không ảnh hưởng: TQ01_008, TQ01_011, TQ01_111
 * - Skipped (ô khoảng ngày không cho gõ): TQ01_116..119
 * - Sửa câu chữ TQ01_003, TQ01_066 theo bộ 11 trạng thái hiện hành; TQ01_020 lấy từ ở cột Nội dung kiến nghị
 *   node chot-d21.mjs           # xem trước
 *   node chot-d21.mjs --ghi
 *   node chot-d21.mjs --sua-tc  # chỉ sửa câu chữ 3 case trên (sheet + xlsx)
 */
import fs from 'node:fs';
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
const SHEET = 'Dashboard tổng quan';
const ghi = process.argv.includes('--ghi');

const PASSED = [
  {
    id: 'TQ01_008',
    bangChung: 'QA thao tác tay 07/10/2026: nhấn Enter trên màn Tổng quan thì danh sách được tìm/tải lại. Runner trước đo ở vùng trống (focus=body) không thấy tải lại — Automation Issue (D-21)',
  },
  {
    id: 'TQ01_011',
    bangChung: 'QA thao tác tay 07/10/2026: mục «Quản trị» đang chọn hiển thị màu khác các mục menu còn lại. Runner trước không nhận ra dấu hiệu này — Automation Issue (D-21)',
  },
  {
    id: 'TQ01_111',
    bangChung: 'Placeholder ô khoảng ngày là «Khoảng thời gian» (không phải dd/MM/yyyy). QA kết luận 07/10/2026: không ảnh hưởng, chấp nhận (D-21)',
  },
];
const SKIPPED = ['TQ01_116', 'TQ01_117', 'TQ01_118', 'TQ01_119'];

const MA = 'NEW, CLASSIFIED_MTTQ, CLASSIFIED_HDND, ASSIGNED_UBND, IN_PROGRESS, AWAITING_EVALUATION, WAITING_EVALUATION, PUBLIC_DONE, PUBLISHED, CANCELLED, CENTRAL_FOLLOWING';
const NHAN = JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'tc-data-d21-trang-thai.json'), 'utf8')).join(', ');
const SUA_TC = [
  {
    id: 'TQ01_003',
    testData: '11 mã hiện hành: ' + MA + '.',
    buoc: '1. Đọc mọi option của select Trạng thái\n2. Đối chiếu với 11 mã hiện hành\n3. Đối chiếu các mã «Đang dùng» ở /admin/Catalog/StatusConfigs (đọc hết các trang)',
    mongDoi: 'Dropdown có đúng 11 trạng thái hiện hành, khớp các mã «Đang dùng» của danh mục Trạng thái. Không có option lạ (mục ngưng dùng, dữ liệu rác như QA-AUTOTEST).',
  },
  {
    id: 'TQ01_066',
    testData: '11 trạng thái hiện hành: ' + MA + '.',
    mongDoi: '3. Trạng thái là danh mục cố định. Đúng 11 nhãn: ' + NHAN + '. Không có option trùng. Option ngoài 11 nhãn là sai.',
  },
  {
    id: 'TQ01_020',
    testData: 'Một từ có dấu trong cột «Nội dung kiến nghị» của dòng đầu (ô tìm chỉ tìm theo mã hồ sơ và nội dung). Gõ lại không dấu.',
    buoc: '1. Mở https://ubmattran-caobang.ddns.net/admin/Home\n2. Chép một từ có dấu ở cột «Nội dung kiến nghị» của dòng đầu\n3. Dán vào Filter và bấm Lọc\n4. Xóa, gõ cùng từ không dấu, bấm Lọc',
  },
  {
    id: 'TQ01_157',
    testData: 'Biểu đồ Số hồ sơ tiếp nhận theo tháng. Một hồ sơ có sẵn có ngày tiếp nhận và ngày tạo khác tháng (đọc qua /api/app/petition, không tạo mới).',
    buoc: '1. Mở https://ubmattran-caobang.ddns.net/admin/Home\n2. Đọc nhãn biểu đồ\n3. Chọn một hồ sơ có sẵn có tháng tiếp nhận khác tháng tạo\n4. Lọc khoảng ngày theo tháng tiếp nhận rồi theo tháng tạo, tìm theo mã hồ sơ, xem hồ sơ rơi vào tháng nào',
    mongDoi: '4. Hồ sơ được tính vào tháng tiếp nhận hoặc tháng tạo — BA chấp nhận cả hai cách tính (D-22, đóng Q-MTTQ-58). Không rơi vào tháng khác.',
  },
];
if (process.argv.includes('--sua-tc')) {
  console.log('suaNoiDung', (await ghiSheet('suaNoiDung', { chucNang: SHEET, rows: SUA_TC })).daGhi);
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  const ws = wb.getWorksheet(SHEET);
  const cot = { testData: 6, buoc: 7, mongDoi: 8 };
  const byId = new Map(SUA_TC.map((r) => [r.id, r]));
  let n = 0;
  ws?.eachRow((row) => {
    const r = byId.get(String(row.getCell(1).value || '').trim());
    if (!r) return;
    for (const [k, c] of Object.entries(cot)) if (r[k] !== undefined) row.getCell(c).value = r[k];
    n++;
  });
  if (ws) await wb.xlsx.writeFile(XLSX);
  console.log('local', ws ? n : 'không có tab');
  process.exit(0);
}

const m = await ghiSheet('xemSheet', { chucNang: SHEET });
if (m.meta.statusCol !== 11 || m.meta.idCol !== 1) throw new Error('Cột lệch ' + JSON.stringify(m.meta));
console.log('trước', JSON.stringify(m.dem));
for (const r of PASSED) console.log(r.id, '→ Passed |', r.bangChung);
for (const id of SKIPPED) console.log(id, '→ Skipped');
if (!ghi) process.exit(0);

for (const r of PASSED) {
  await ghiSheet('ghiKetQua', { chucNang: SHEET, id: r.id, trangThai: 'Passed', moiTruong: 'https://ubmattran-caobang.ddns.net', taiKhoan: 'QA (thao tác tay)', bangChung: r.bangChung, ghiChu: 'D-21' });
  console.log('sheet', r.id, 'Passed');
}
const v = await ghiSheet('themGiaTriTrangThai', { chucNang: SHEET, giaTri: 'Skipped', thu: false });
console.log('dropdown', v.truoc.join('/'), '→', v.sau.join('/'));
const res = await ghiSheet('ghiTheoKhoa', {
  chucNang: SHEET,
  cotKhoa: 1,
  thu: false,
  rows: SKIPPED.map((id) => ({ khoa: id, giaTri: { 11: 'Skipped', 12: 'Skipped (D-21): ô khoảng ngày là Syncfusion DateRangePicker allowEdit:false, không gõ được ngày — case gõ ngày không áp dụng' } })),
});
console.log('Skipped khớp', res.khop, '/', SKIPPED.length);
console.log('sau', JSON.stringify((await ghiSheet('xemSheet', { chucNang: SHEET })).dem));

const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(XLSX);
const ws = wb.getWorksheet(SHEET);
if (!ws) {
  console.log('xlsx không có tab', SHEET, '— bỏ qua cập nhật local');
  process.exit(0);
}
const byId = new Map([...PASSED.map((r) => [r.id, ['Passed', '']]), ...SKIPPED.map((id) => [id, ['Skipped', '']])]);
let n = 0;
ws.eachRow((row) => {
  const v2 = byId.get(String(row.getCell(1).value || '').trim());
  if (!v2) return;
  row.getCell(11).value = v2[0];
  row.getCell(12).value = v2[1];
  n++;
});
await wb.xlsx.writeFile(XLSX);
console.log('local xong', n);

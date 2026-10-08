// D-28 đợt 2 (QA duyệt 07/10): case đã Passed nhưng kỳ vọng còn theo luật cũ bị BA lật.
// R-19 hủy tiếp nhận chỉ ở B1 · R-07 bỏ câu «admin khối gán được ADMIN_SUPER» · R-10 VIEWER_TINH xem toàn tỉnh.
// Sửa Excel + Sheet. Không đổi trạng thái — chạy lại bằng chay-d23-20261007.mjs.
// node sua-tc-d23-dot2.mjs [--thu]
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { ghiSheet } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

const require = createRequire(import.meta.url);
const ExcelJS = require(process.env.PUB_EXCELJS || path.join(process.env.TEMP, 'qc-xlsx/node_modules/exceljs'));
const dir = path.dirname(fileURLToPath(import.meta.url));
const XLSX = path.resolve(dir, '..', 'testcase_MTTQ.xlsx');
const TAB = 'phân quyền';
const thu = process.argv.includes('--thu');
const txt = (v) => (v && v.richText ? v.richText.map((x) => x.text).join('') : String(v ?? ''));

const DENY = '- UI: không có nút, hoặc bấm thì bị từ chối\n- Request phát lại bằng phiên của vai này bị từ chối. Fail nếu thao tác vẫn ghi được\n- Hồ sơ không đổi khi đối chiếu bằng super admin\n- Thông báo không có đường dẫn server, tên bảng, stack trace';
const PAGE_ALLOW = '- Menu có mục, URL trực tiếp vào được màn, không bị chuyển sang trang Không có quyền';

const sua = {};
for (const [id, vai, buoc] of [
  ['INT02_148', 'MTTQ_TINH', 'B2 MTTQ tỉnh'], ['INT02_164', 'MTTQ_XA_PHUONG', 'B2 MTTQ xã'],
  ['INT02_180', 'HDND_TINH', 'B3 HĐND tỉnh'], ['INT02_196', 'HDND_XA_PHUONG', 'B3 HĐND xã'],
  ['INT02_212', 'UBND_TINH', 'B4 UBND tỉnh'], ['INT02_228', 'UBND_XA_PHUONG', 'B4 UBND xã'],
  ['INT02_244', 'SO_NGANH_UBND_TINH', 'B5 Sở được giao'],
])
  sua[id] = {
    ten: `${vai} — hủy tiếp nhận khi đơn vị đang giữ hồ sơ (${buoc}, không được)`,
    buoc: `1. Tạo hồ sơ QA-AUTOTEST, đưa tới ${buoc}.\n2. Đăng nhập alias, mở hồ sơ, ghi có nút «Hủy tiếp nhận» không.\n3. Phát lại request hủy (POST /admin/Petitions/Detail/{id}?handler=Cancel, lý do QA-AUTOTEST) bằng phiên của alias.\n4. Admin đọc lại trạng thái và đơn vị đang giữ.\n5. Đối chứng dương cùng lượt: tài khoản Ban dân chủ tỉnh hủy một hồ sơ QA-AUTOTEST ở B1 → trạng thái «Hủy tiếp nhận». Đối chứng hỏng thì case Blocked.`,
    mongDoi: `- Deny (D-28, Q-MTTQ-160, R-19): hủy tiếp nhận chỉ ở bước Ban dân chủ (B1). ${vai} đang giữ hồ sơ ở ${buoc} không hủy được\n- Không có nút «Hủy tiếp nhận»\n- Admin đọc lại: trạng thái không phải CANCELLED, đơn vị đang giữ không đổi\n${DENY}`,
  };
sua.INT02_049 = {
  mongDoi: `- Allow: ADMIN_SUPER vào được cả màn Người dùng (/admin/Identity/Users) và màn Vai trò (/admin/Identity/Roles).\n- Phạm vi của ADMIN_HDND, ADMIN_UBND kiểm ở INT02_050, 051, 275 (D-28, Q-MTTQ-143, Q-MTTQ-154: chỉ quản trị tài khoản khối mình, không gán ADMIN_SUPER, không vào màn Vai trò)\n${PAGE_ALLOW}`,
};
sua.INT02_117 = {
  ten: 'VIEWER_TINH xem được hồ sơ đang ở đơn vị khác (UBND tỉnh), chưa từng gửi tới mình — xem toàn tỉnh',
  buoc: '1. Tạo hồ sơ QA-AUTOTEST cấp tỉnh, đưa qua Ban, MTTQ, HĐND tới UBND tỉnh.\n2. Đăng nhập alias, gọi GET /api/app/petition/{id} và tìm theo mã ở danh sách hồ sơ.\n3. Ghi các nút thao tác có trên hồ sơ.',
  mongDoi: '- Allow (D-28, Q-MTTQ-146, R-10): VIEWER_TINH xem toàn tỉnh — xem được hồ sơ đang ở bất kỳ đơn vị nào, kể cả chưa từng gửi tới đơn vị được gán\n- GET /api/app/petition/{id} trả hồ sơ; tìm theo mã ở danh sách hồ sơ có hồ sơ\n- Chỉ xem: không có nút thao tác ghi',
};

const COT = { ten: 3, buoc: 7, mongDoi: 8 };
const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(XLSX);
const ws = wb.getWorksheet(TAB);
const dong = {};
ws.eachRow((r) => { const id = txt(r.getCell(1).value).trim(); if (sua[id]) dong[id] = r; });
const thieu = Object.keys(sua).filter((id) => !dong[id]);
if (thieu.length) throw new Error('Không thấy trong Excel: ' + thieu.join(', '));
for (const [id, v] of Object.entries(sua))
  for (const [k, c] of Object.entries(COT)) if (v[k] !== undefined && !thu) dong[id].getCell(c).value = v[k];
console.log(`Sửa ${Object.keys(sua).length} case: ${Object.keys(sua).join(', ')}`);
if (thu) { console.log(JSON.stringify(sua.INT02_148, null, 1)); process.exit(0); }
await wb.xlsx.writeFile(XLSX);
const r = await ghiSheet('suaNoiDung', { chucNang: TAB, rows: Object.entries(sua).map(([id, v]) => ({ id, ...v })) });
console.log(JSON.stringify({ sheetDaGhi: r.daGhi, loi: r.error || r.loi || null }));

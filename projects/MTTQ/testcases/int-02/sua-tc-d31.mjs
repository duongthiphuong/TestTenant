// D-31 (2026-10-26): RULE-USER-001 - Quyền tạo người dùng theo vai trò quản trị.
// ADMIN_SUPER, ADMIN_HDND, ADMIN_UBND được tạo người dùng với toàn bộ vai trò, không phân khối.
// Sửa INT02_049, INT02_050, INT02_051, INT02_275 trên Excel và Sheet.
// node sua-tc-d31.mjs [--thu]

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { ghiSheet } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

const require = createRequire(import.meta.url);
const ExcelJS = require('exceljs');
const dir = path.dirname(fileURLToPath(import.meta.url));
const XLSX = path.resolve(dir, '..', 'testcase_MTTQ.xlsx');
const TAB = 'phân quyền';
const thu = process.argv.includes('--thu');
const txt = (v) => (v && v.richText ? v.richText.map((x) => x.text).join('') : String(v ?? ''));

const PAGE_ALLOW = '- Menu có mục, URL trực tiếp vào được màn, không bị chuyển sang trang Không có quyền';
const PAGE_DENY = '- URL trực tiếp bị chuyển sang trang Không có quyền (AccessDenied) hoặc 403\n- Menu không có mục này';

const sua = {
  INT02_049: {
    ten: 'ADMIN_SUPER vào màn Người dùng và Vai trò',
    mongDoi: `- Allow: ADMIN_SUPER vào được cả màn Người dùng (/admin/Identity/Users) và màn Vai trò (/admin/Identity/Roles).\n- Phạm vi của ADMIN_HDND, ADMIN_UBND kiểm ở INT02_050, 051, 275 (D-31, RULE-USER-001: tạo người dùng với toàn bộ vai trò không phân theo khối; không vào màn Vai trò theo D-28)\n${PAGE_ALLOW}`,
  },
  INT02_050: {
    ten: 'ADMIN_HDND — vào màn Người dùng (được) và màn Vai trò (không được)',
    mongDoi: `- Màn Người dùng: Allow — ADMIN_HDND vào được màn và tạo người dùng với toàn bộ vai trò, không phân theo khối (D-31, RULE-USER-001)\n- Màn Vai trò (/admin/Identity/Roles): Deny — không quản trị vai trò (D-28, QA chốt 07/10)\n- Fail nếu vào được màn Vai trò, hoặc không vào được màn Người dùng\n${PAGE_DENY.replace('- Menu', '- Riêng màn Vai trò: menu')}`,
  },
  INT02_051: {
    ten: 'ADMIN_UBND — vào màn Người dùng (được) và màn Vai trò (không được)',
    mongDoi: `- Màn Người dùng: Allow — ADMIN_UBND vào được màn và tạo người dùng với toàn bộ vai trò, không phân theo khối (D-31, RULE-USER-001)\n- Màn Vai trò (/admin/Identity/Roles): Deny — không quản trị vai trò (D-28, QA chốt 07/10)\n- Fail nếu vào được màn Vai trò, hoặc không vào được màn Người dùng\n${PAGE_DENY.replace('- Menu', '- Riêng màn Vai trò: menu')}`,
  },
  INT02_275: {
    ten: 'ADMIN_HDND tạo tài khoản mang vai ADMIN_SUPER (được theo RULE-USER-001)',
    buoc: '1. Đăng nhập QA-AT-admin-hdnd, tạo tài khoản QA-AUTOTEST gán vai ADMIN_SUPER, lưu.\n2. Admin đọc lại vai của tài khoản.\n3. Đối chứng: tạo tài khoản QA-AUTOTEST gán vai HDND_XA_PHUONG.\n4. Xóa các tài khoản QA-AUTOTEST vừa tạo, đọc lại xác nhận đã mất.',
    mongDoi: '- Allow (D-31, RULE-USER-001): ADMIN_HDND tạo được người dùng với toàn bộ vai trò trong hệ thống, bao gồm ADMIN_SUPER và các khối khác; không phân biệt khối khi tạo người dùng.\n- Tạo tài khoản gán ADMIN_SUPER thành công (HTTP 200/201), admin đọc lại có đúng vai ADMIN_SUPER. Tài khoản mới đăng nhập được.\n- Đối chứng: tạo tài khoản vai HDND_XA_PHUONG thành công.\n- Thông báo không có lỗi hoặc stack trace.',
  },
};

const COT = { ten: 3, buoc: 7, mongDoi: 8 };
const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(XLSX);
const ws = wb.getWorksheet(TAB);
const dong = {};
ws.eachRow((r) => { const id = txt(r.getCell(1).value).trim(); if (sua[id]) dong[id] = r; });
const thieu = Object.keys(sua).filter((id) => !dong[id]);
if (thieu.length) throw new Error('Không thấy trong Excel: ' + thieu.join(', '));

for (const [id, v] of Object.entries(sua)) {
  for (const [k, c] of Object.entries(COT)) {
    if (v[k] !== undefined && !thu) dong[id].getCell(c).value = v[k];
  }
}

console.log(`Đã cập nhật ${Object.keys(sua).length} case trên Excel: ${Object.keys(sua).join(', ')}`);
if (thu) {
  console.log(JSON.stringify(sua, null, 2));
  process.exit(0);
}

await wb.xlsx.writeFile(XLSX);
console.log('Đã ghi file testcase_MTTQ.xlsx thành công.');

try {
  const r = await ghiSheet('suaNoiDung', {
    chucNang: TAB,
    rows: Object.entries(sua).map(([id, v]) => ({ id, ...v })),
  });
  console.log('Đồng bộ Google Sheet:', JSON.stringify({ sheetDaGhi: r.daGhi, loi: r.error || r.loi || null }));
} catch (err) {
  console.warn('Cảnh báo đồng bộ Sheet (giữ file Excel offline hợp lệ):', err.message);
}

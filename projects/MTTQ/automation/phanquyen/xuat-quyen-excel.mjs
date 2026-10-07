// Dựng file .xlsx ma trận quyền từ quyen.json do xuat-quyen-vai-tro.mjs ghi ra.
// Chạy riêng: node xuat-quyen-excel.mjs <đường dẫn quyen.json> <file .xlsx ra>
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const { sheet, workbook } = createRequire(import.meta.url)('./lib/xlsx.js');

export function xuatQuyenExcel(data, outFile, info = {}) {
  const R = data.roles.map((r) => r.name);
  const byName = new Map(data.perms.map((x) => [x.name, x]));
  const depth = (x) => { let d = 0; let c = x; while (c.parent && byName.get(c.parent)) { d += 1; c = byName.get(c.parent); } return d; };
  const count = (r) => data.perms.filter((x) => x.by.includes(r)).length;

  const rows = [{ cells: ['Quyền', 'Mã quyền', ...R, 'BA chốt / ghi chú'] }];
  let g = '';
  for (const x of data.perms) {
    if (x.group !== g) { g = x.group; rows.push({ group: `${x.groupName} (${x.group})` }); }
    rows.push({ cells: [`${'    '.repeat(depth(x))}${depth(x) ? '↳ ' : ''}${x.displayName}`, x.name, ...R.map((n) => (x.by.includes(n) ? '✓' : '')), ''] });
  }
  const maTran = sheet(rows, [42, 46, ...R.map(() => 13), 30], { canhGiua: R.map((_, i) => i + 2), loc: true });

  const vaiTro = sheet([
    { cells: ['Vai trò', 'Mặc định', 'Công khai', 'Tĩnh', 'Số người dùng', 'Số quyền được cấp', 'BA chốt / ghi chú'] },
    ...data.roles.map((r) => ({ cells: [r.name, r.isDefault ? '✓' : '', r.isPublic ? '✓' : '', r.isStatic ? '✓' : '', data.userCount?.__err ? '?' : String(data.userCount?.[r.name] || 0), `${count(r.name)} / ${data.perms.length}`, ''] })),
  ], [28, 11, 11, 9, 14, 18, 40], { canhGiua: [1, 2, 3, 4, 5] });

  const theoVaiTro = [{ cells: ['Vai trò', 'Nhóm', 'Quyền được cấp', 'Mã quyền'] }];
  for (const r of R) {
    theoVaiTro.push({ group: `${r} — ${count(r)} quyền` });
    for (const x of data.perms.filter((p) => p.by.includes(r))) theoVaiTro.push({ cells: [r, x.groupName, x.displayName, x.name] });
  }

  const thongTin = sheet([
    { cells: ['Mục', 'Giá trị'] },
    { cells: ['Mục đích', 'Ảnh chụp quyền thực tế trên UAT để BA chốt kỳ vọng — không phải kỳ vọng nghiệp vụ'] },
    { cells: ['Màn', info.url || 'https://ubmattran-caobang.ddns.net/admin/Identity/Roles'] },
    { cells: ['Nguồn dữ liệu', 'GET /api/permission-management/permissions?providerName=R&providerKey=<vai trò> (dữ liệu của modal «Quyền»)'] },
    { cells: ['Thời điểm đọc', data.at] },
    { cells: ['Tài khoản', 'admin_A (super admin)'] },
    { cells: ['Commit repo', info.sha || ''] },
    { cells: ['Ký hiệu', '✓ = được cấp · trống = không cấp · «↳» = quyền con'] },
  ], [20, 100]);

  fs.writeFileSync(outFile, workbook([
    { ten: 'Ma tran quyen', xml: maTran },
    { ten: 'Vai tro', xml: vaiTro },
    { ten: 'Quyen theo vai tro', xml: sheet(theoVaiTro, [26, 28, 44, 50], { loc: true }) },
    { ten: 'Thong tin', xml: thongTin },
  ]));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [src, out] = process.argv.slice(2);
  if (!src || !out) throw new Error('Cách chạy: node xuat-quyen-excel.mjs <quyen.json> <ra.xlsx>');
  xuatQuyenExcel(JSON.parse(fs.readFileSync(src, 'utf8')), out, { sha: process.argv[4] });
  console.log('Đã ghi', out);
}

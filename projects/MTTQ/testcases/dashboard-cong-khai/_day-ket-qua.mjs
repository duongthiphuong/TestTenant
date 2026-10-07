import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ghiSheet } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

const dir = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(dir, '../../../..');
const file = path.join(repo, 'projects/MTTQ/results/dashboard-cong-khai/2026-10-03-run/ket-qua.json');
const rows = JSON.parse(fs.readFileSync(file, 'utf8'));
const BASE = 'https://ubmattran-caobang.ddns.net';
let ghi = 0;
const dem = {};
for (const r of rows) {
  await ghiSheet('ghiKetQua', {
    chucNang: 'Dashboard công khai',
    id: r.id,
    trangThai: r.status,
    moiTruong: BASE,
    taiKhoan: 'khong-dang-nhap',
    bangChung: r.evidence,
  });
  dem[r.status] = (dem[r.status] || 0) + 1;
  ghi += 1;
  if (ghi % 25 === 0) console.log('da ghi', ghi);
}
console.log(JSON.stringify({ ghi, dem }));

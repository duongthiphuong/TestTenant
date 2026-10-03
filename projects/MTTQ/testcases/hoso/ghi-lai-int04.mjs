import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');
for (const line of fs.readFileSync(path.join(repo, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
const { ghiSheet } = await import(pathToFileURL(path.join(repo, 'shared/workbook-mau/ghi-sheet.mjs')).href);
const ExcelJS = require(process.env.TEMP + '/qc-xlsx/node_modules/exceljs');
const { BASE } = require(path.join(repo, 'projects/MTTQ/automation/lib/client.js'));
const data = JSON.parse(fs.readFileSync(path.join(repo, 'projects/MTTQ/results/hoso/20261003-int04/ket-qua.json'), 'utf8'));
const ids = new Set(['INT04_005', 'INT04_013', 'INT04_016', 'INT04_025']);
const rows = data.rows.filter((r) => ids.has(r.id));
const wb = new ExcelJS.Workbook();
const xlsx = path.join(repo, 'projects/MTTQ/testcases/testcase_MTTQ.xlsx');
await wb.xlsx.readFile(xlsx);
const ws = wb.getWorksheet('Chi tiết hồ sơ');
const text = {
  INT04_016: {
    mongDoi: '3. Hủy tiếp nhận chỉ hiện ở bước được bật cờ «Cho phép hủy hồ sơ tại bước này». Trên QT_TINH chỉ bước Ban được bật. Bước Phân loại tại MTTQ tỉnh và Phân loại tại HĐND tỉnh đang tắt cờ này nên không được có nút Hủy tiếp nhận.',
  },
  INT04_025: {
    testData: 'Tạo mới trong case, tiền tố QA-AUTOTEST. Đọc tab SLA của bước trên Cấu hình quy trình QT_TINH.',
    mongDoi: '3. Hạn xử lý theo cấu hình SLA của bước đang giữ. Bước không bật «Áp dụng SLA cho bước này» thì hạn để trống. Bước có bật thì hạn bằng lúc đơn vị nhận cộng số ngày SLA của bước đó.',
  },
};
for (const r of rows) {
  ws.eachRow((row) => {
    if (String(row.getCell(1).value || '') !== r.id) return;
    row.getCell(11).value = r.trangThai;
    row.getCell(12).value = r.thucTe || '';
    if (text[r.id]?.mongDoi) row.getCell(8).value = text[r.id].mongDoi;
    if (text[r.id]?.testData) row.getCell(6).value = text[r.id].testData;
  });
}
await wb.xlsx.writeFile(xlsx);
for (const r of rows) {
  const res = await ghiSheet('ghiKetQua', {
    chucNang: 'Chi tiết hồ sơ',
    id: r.id,
    trangThai: r.trangThai,
    bangChung: r.bangChung || r.thucTe,
    thucTe: r.thucTe,
    moiTruong: BASE,
    taiKhoan: 'admin',
  });
  console.log(r.id, r.trangThai, res.ok ? 'ok' : 'loi');
}
const sua = await ghiSheet('suaNoiDung', {
  chucNang: 'Chi tiết hồ sơ',
  rows: [
    { id: 'INT04_016', mongDoi: text.INT04_016.mongDoi },
    { id: 'INT04_025', testData: text.INT04_025.testData, mongDoi: text.INT04_025.mongDoi },
  ],
});
console.log('sua', sua.daGhi);

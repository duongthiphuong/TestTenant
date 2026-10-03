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

const SHEET = 'Chi tiết hồ sơ';
const data = JSON.parse(fs.readFileSync(path.join(repo, 'projects/MTTQ/results/hoso/20261003-int04/ket-qua.json'), 'utf8'));
const rows = data.rows;
const wb = new ExcelJS.Workbook();
const xlsx = path.join(repo, 'projects/MTTQ/testcases/testcase_MTTQ.xlsx');
await wb.xlsx.readFile(xlsx);
const ws = wb.getWorksheet(SHEET);
for (const r of rows) {
  ws.eachRow((row) => {
    if (String(row.getCell(1).value || '') !== r.id) return;
    row.getCell(11).value = r.trangThai;
    row.getCell(12).value = r.thucTe || '';
  });
}
await wb.xlsx.writeFile(xlsx);
for (const r of rows) {
  const res = await ghiSheet('ghiKetQua', {
    chucNang: SHEET,
    id: r.id,
    trangThai: r.trangThai,
    bangChung: r.bangChung || r.thucTe,
    thucTe: r.thucTe,
    moiTruong: BASE,
    taiKhoan: 'QA-AT-mttq-tinh',
  });
  console.log(r.id, r.trangThai, res.ok ? 'ok' : 'loi');
}
const accept = '.doc,.docx,.dot,.dotx,.docm,.dotm,.rtf,.txt,.md,.markdown,.pdf,.xls,.xlsx,.csv,.jpg,.jpeg,.png,.gif,.webp,.bmp,.mp4,.webm,.ogg,.mov,.m4v,.mp3,.wav,.m4a,.aac,.flac,.oga,.zip';
const sua = await ghiSheet('suaNoiDung', {
  chucNang: SHEET,
  rows: [{
    id: 'INT04_022',
    testData: `Tạo mới trong case, tiền tố QA-AUTOTEST. Ô file trên chi tiết khai báo đuôi: ${accept}. File thử QA-AUTOTEST.exe.`,
    mongDoi: '2. File đuôi .exe không nằm trong danh sách trên ô chọn file. Hệ thống không gắn file vào hồ sơ. Câu trên ô là «Định dạng tệp {0} không được hỗ trợ».',
  }],
});
console.log('sua', sua.daGhi);

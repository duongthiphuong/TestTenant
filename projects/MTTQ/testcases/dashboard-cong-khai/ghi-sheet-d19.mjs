// Ghi lên tab «Dashboard công khai» kết luận QA 06/10 17:39 (D-19) và kết quả đo lại nhóm C.
// node ghi-sheet-d19.mjs [--chi=PUB01_195] [--bug=L-43:#8xxx,L-44:#8xxx,L-45:#8xxx]
// PUB01_212, 256 đã xoá khỏi sheet 06/10 vì trùng PUB01_195, 020.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ghiSheet } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

const dir = path.dirname(fileURLToPath(import.meta.url));
const RERUN = '202610061747-nhom-c';
const nhomC = JSON.parse(fs.readFileSync(path.join(dir, '../../results/dashboard-cong-khai', RERUN, 'ket-qua.json'), 'utf8'));
const TAB = 'Dashboard công khai';
const BASE = 'https://ubmattran-caobang.ddns.net';
const arg = (k) => (process.argv.find((a) => a.startsWith(`--${k}=`)) || '').slice(k.length + 3);
const chi = arg('chi').split(',').filter(Boolean);
const ado = Object.fromEntries(arg('bug').split(',').filter(Boolean).map((x) => x.split(':')));
const bugRef = (l) => `${l}${ado[l] ? ' ADO ' + ado[l] : ' (chưa log ADO)'}`;

const QA = 'QA chốt 06/10 17:39 (D-19): ';
const ghi = [];
for (const id of ['PUB01_068', 'PUB01_092', 'PUB01_116', 'PUB01_140', 'PUB01_164'])
  ghi.push([id, 'Passed', QA + 'không phải lỗi — combobox mặc định hiện tên trường/«Tất cả» là chấp nhận (not-a-bug.md)']);
for (const id of ['PUB01_020'])
  ghi.push([id, 'Passed', QA + 'không phải lỗi — ô mã hồ sơ là ô tìm kiếm, không giới hạn độ dài (đo: nhận 31 ký tự)']);
for (const id of ['PUB01_078', 'PUB01_102', 'PUB01_126', 'PUB01_150', 'PUB01_174', 'PUB01_184'])
  ghi.push([id, 'Passed', QA + 'không phải lỗi — QA thao tác tay thấy combobox đóng được; số đo runner cũ là Automation Issue']);
ghi.push(['PUB01_056', 'Passed', QA + `hợp lý — năm hiện tại chỉ đến tháng hiện tại (2026: Tháng 1–10); Năm 2025 đủ Tháng 1–12 · ảnh results/dashboard-cong-khai/${RERUN}/evidence/PUB01_056__nam-2025.png`]);
for (const id of ['PUB01_191', 'PUB01_208']) ghi.push([id, 'Skipped', QA + 'đổi sang Skipped']);
ghi.push(['PUB01_195', 'Failed', `${QA}bug ${bugRef('L-43')} · ${nhomC.bangChungBug.ngay}`]);
ghi.push(['PUB01_121', 'Failed', `${QA}bug ${bugRef('L-44')} (gộp PUB01_259) · ${nhomC.bangChungBug.trangThai}`]);
ghi.push(['PUB01_259', 'Failed', `${QA}bug ${bugRef('L-44')} (gộp PUB01_121) · ${nhomC.bangChungBug.trangThai}`]);
ghi.push(['PUB01_270', 'Failed', `${QA}bug ${bugRef('L-45')} Priority 4 · ${nhomC.bangChungBug.catChu}`]);
for (const r of nhomC.kq) {
  let ev = `Đo lại ${RERUN}: ${r.evidence}`;
  if (['PUB01_038', 'PUB01_054'].includes(r.id)) ev += ' · Nghi Testcase Issue: Năm/Tháng chỉ lọc khối thống kê, danh sách không nhận tham số năm/tháng — chờ QA';
  ghi.push([r.id, r.status, ev]);
}

const canGhi = chi.length ? ghi.filter(([id]) => chi.includes(id)) : ghi;
const hong = [];
for (const [id, trangThai, bangChung] of canGhi) {
  for (let lan = 1; ; lan++) {
    try {
      const res = await ghiSheet('ghiKetQua', { chucNang: TAB, id, trangThai, moiTruong: BASE, taiKhoan: 'khong-dang-nhap', bangChung: bangChung.replace(/\s+/g, ' ').slice(0, 1500) });
      if (!res.ok) hong.push(id + ': ' + res.error);
      break;
    } catch (e) {
      if (lan >= 4) { hong.push(id + ': ' + e.message); break; }
      await new Promise((r) => setTimeout(r, 10000 * lan));
    }
  }
  console.log(id, trangThai);
}
const sau = await ghiSheet('xemSheet', { chucNang: TAB });
console.log(JSON.stringify({ ghi: canGhi.length, hong, dem: sau.dem }));

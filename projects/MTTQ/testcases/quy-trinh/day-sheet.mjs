// Đẩy bộ case Cấu hình quy trình lên Google Sheet dùng chung (tab «Quy trình») qua web app Apps Script.
// Dùng action taoSheetChucNang của shared/workbook-mau/google-apps-script/Code.gs: thêm dòng nhóm + case,
// ID đã có thì bỏ qua → gửi lại không tạo trùng. Gửi theo lô để không vượt giới hạn thời gian Apps Script.
// Cần SHEET_WEBAPP_URL và SHEET_TOKEN trong .env (không ghi vào repo).
// Chạy: node projects/MTTQ/testcases/quy-trinh/day-sheet.mjs
import ds from './tc-data/index.mjs';
import { ghiSheet } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

const TEN_SHEET = 'Quy trình';
const LO = 40;

const dong = [];
let nhom = null;
for (const tc of ds) {
  if (tc.group !== nhom) {
    nhom = tc.group;
    dong.push({ nhom });
  }
  dong.push({
    id: tc.id, ref: tc.ref, ten: tc.caseName, uuTien: tc.priority, tienQuyet: tc.prerequisites,
    testData: tc.testData, buoc: tc.steps, mongDoi: tc.expectedResult, kyThuat: tc.technique, coverage: tc.coverage,
  });
}

// Cắt lô tại ranh giới nhóm để dòng nhóm luôn đi cùng case của nó.
const lo = [];
let hienTai = [];
for (const d of dong) {
  if (d.nhom && hienTai.filter((x) => !x.nhom).length >= LO) {
    lo.push(hienTai);
    hienTai = [];
  }
  hienTai.push(d);
}
if (hienTai.length) lo.push(hienTai);

let them = 0;
let boQua = 0;
for (const [i, rows] of lo.entries()) {
  const kq = await ghiSheet('taoSheetChucNang', { chucNang: TEN_SHEET, rows });
  them += kq.daThem;
  boQua += kq.boQuaViTrung;
  console.log(`Lô ${i + 1}/${lo.length}: thêm ${kq.daThem}, bỏ qua (đã có) ${kq.boQuaViTrung}${kq.taoMoi ? ' · tạo sheet mới' : ''}`);
}
console.log(`✓ Tổng: thêm ${them}, bỏ qua ${boQua} / ${ds.length} case vào tab «${TEN_SHEET}»`);

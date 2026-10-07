// Ghi lại nội dung 13 case sửa theo D-15 (Q-MTTQ-120) lên tab «Quy trình» — chỉ ghi giá trị.
// Chạy: node projects/MTTQ/testcases/quy-trinh/sua-noi-dung-d15.mjs [--ghi]
import { ghiSheet } from '../../../../shared/workbook-mau/ghi-sheet.mjs';
import ds from './tc-data/index.mjs';

const SHEET = 'Quy trình';
const IDS = ['QT01', 'QT06', 'QT07', 'QT34', 'QT56', 'QT61', 'QT64', 'QT65', 'QT69', 'QT90', 'QT97', 'QT98', 'QT103'];

const meta = await ghiSheet('xemSheet', { chucNang: SHEET });
console.log('xemSheet', JSON.stringify(meta).slice(0, 600));
const vung = await ghiSheet('docVung', { chucNang: SHEET, tuDong: 1, denDong: 3, soCot: 11 });
console.log('docVung', JSON.stringify(vung).slice(0, 1200));

const rows = IDS.map((id) => {
  const tc = ds.find((x) => x.id === id);
  if (!tc) throw new Error('Không thấy ' + id);
  return { id, ref: tc.ref, ten: tc.caseName, tienQuyet: tc.prerequisites, testData: tc.testData, buoc: tc.steps, mongDoi: tc.expectedResult };
});
if (process.argv.includes('--ghi')) {
  const res = await ghiSheet('suaNoiDung', { chucNang: SHEET, rows });
  console.log('suaNoiDung', res.daGhi, '/', rows.length);
}

import { ghiSheet } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

const names = [
  'PUB-01 Dashboard công khai',
  'Dashboard công khai',
  'PUB-01',
  'Công khai',
  'PUB01 Dashboard công khai',
  'Dashboard công khai PUB-01',
];
for (const chucNang of names) {
  try {
    await ghiSheet('ghiKetQua', {
      chucNang, id: 'PUB01_000', trangThai: 'Blocked', bangChung: 'probe',
    });
    console.log('WROTE', chucNang);
  } catch (e) {
    console.log(chucNang, '=>', String(e.message).replace(/^Error:\s*/, ''));
  }
}

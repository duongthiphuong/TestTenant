const ExcelJS = require('exceljs');
const path = require('path');

const file = path.join(__dirname, 'testcase_Lumina.xlsx');

(async () => {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(file);
  const rep = wb.getWorksheet('Report') || wb.addWorksheet('Report');
  if (rep.rowCount < 1) {
    rep.addRow([
      'Thời điểm',
      'Môi trường (URL)',
      'Tài khoản (alias)',
      'Chức năng',
      'ID case',
      'Trạng thái',
      'Ghi chú',
    ]);
  }
  const run = '2026-10-27T08:31:09Z';
  const url = 'https://lumina.qctechnology.vn';
  const alias = 'admin';
  const rows = [
    ['GATE_LOGIN', 'PASS', 'Đăng nhập admin OK'],
    ['CNH_01', 'Blocked', 'API users/me chưa có 3 trường YC'],
    ['CNH_05', 'Blocked', 'Thiếu user thứ 2 + user_A sai MK'],
    ['MAUVB_01', 'Blocked', 'UI mẫu VB chưa có trên build'],
    ['CROSS_02', 'Passed', 'Không tạo QA-AUTOTEST'],
    ['CANARY_TRO_CHUYEN', 'Passed', '/tro-chuyen OK'],
  ];
  for (const [id, st, note] of rows) {
    rep.addRow([
      run,
      url,
      alias,
      'CNH+MAUVB smoke',
      id,
      st,
      note + ' · results/cnh-mauvb-smoke-2026-10-27T08-31-09',
    ]);
  }
  const tong = wb.getWorksheet('Tổng quan');
  if (tong) {
    tong.getCell('H2').value = '2026-10-27 smoke';
    tong.getCell('I2').value = url;
    tong.getCell('J2').value = 'Smoke: BLOCKED YC chưa deploy; xem Report';
    tong.getCell('H3').value = '2026-10-27 smoke';
    tong.getCell('I3').value = url;
    tong.getCell('J3').value = 'UI mẫu VB chưa có';
  }
  function mark(sheetName, id, status, actual) {
    const ws = wb.getWorksheet(sheetName);
    if (!ws) return;
    ws.eachRow((row, i) => {
      if (i === 1) return;
      if (String(row.getCell(1).value || '') === id) {
        row.getCell(11).value = status;
        row.getCell(12).value = actual;
      }
    });
  }
  mark('Cá nhân hóa hồ sơ', 'CNH_01', 'Blocked', 'Smoke 2026-10-27: API/UI chưa có 3 trường YC');
  mark('Cá nhân hóa hồ sơ', 'CNH_05', 'Blocked', 'Thiếu TK thứ 2; user_A sai MK');
  mark('Cá nhân hóa hồ sơ', 'CNH_10', 'Blocked', 'Thiếu TK thứ 2');
  mark('Mẫu văn bản', 'MAUVB_01', 'Blocked', 'UI thư viện mẫu chưa có trên build');
  mark('Mẫu văn bản', 'MAUVB_04', 'Blocked', 'Phụ thuộc MAUVB_01');
  mark('Mẫu văn bản', 'MAUVB_05', 'Blocked', 'Phụ thuộc MAUVB_01');
  mark('Kết hợp CNH-MAUVB', 'CROSS_01', 'Blocked', 'YC chưa deploy');
  mark('Kết hợp CNH-MAUVB', 'CROSS_02', 'Passed', 'Không tạo dữ liệu — cleanup N/A');
  await wb.xlsx.writeFile(file);
  console.log('Excel updated');
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

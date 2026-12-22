/**
 * Xuất bản danh sách chức năng giống file gốc, thêm cột Kết quả test + Ghi chú.
 * Nguồn gốc: Downloads/Danh_sach_chuc_nang_QC_eAuth_QC_SmartAttend.xlsx
 */
import ExcelJS from 'exceljs';
import fs from 'fs';
import path from 'path';

const SRC = 'C:/Users/qctec/Downloads/QC/projects/SmartAttend/docs/Danh_sach_chuc_nang_QC_eAuth_QC_SmartAttend.xlsx';
const OUTS = [
  'C:/Users/qctec/Downloads/Danh_sach_chuc_nang_QC_eAuth_QC_SmartAttend_ket_qua_test.xlsx',
  path.join('C:/Users/qctec/Downloads/QC/projects/SmartAttend/docs', 'Danh_sach_chuc_nang_ket_qua_test.xlsx'),
];

const thin = {
  left: { style: 'thin', color: { argb: 'FF808080' } },
  right: { style: 'thin', color: { argb: 'FF808080' } },
  top: { style: 'thin', color: { argb: 'FF808080' } },
  bottom: { style: 'thin', color: { argb: 'FF808080' } },
};
const font = { name: 'Times New Roman', size: 12 };
const fontBold = { name: 'Times New Roman', size: 12, bold: true };

const EAUTH_NOTE = 'Chưa kiểm. Đợt này chỉ kiểm phần mềm điểm danh SmartAttend.';

const KQ = {
  eauth: { kq: 'Chưa kiểm', gc: EAUTH_NOTE },
  a1: { kq: 'Đạt', gc: 'QA đã test phần thiết bị và báo OK. Vào được danh sách thiết bị. Xem được thông tin kết nối của máy.' },
  a2: { kq: 'Đạt', gc: 'QA đã test phần thiết bị và báo OK. Xem được máy đang kết nối hoặc mất kết nối. Mốc thời gian mất kết nối chưa chốt với nghiệp vụ nên chưa lấy làm chuẩn đạt/không đạt.' },
  a3: { kq: 'Đạt', gc: 'QA đã test phần thiết bị và báo OK, gồm cấu hình từ xa.' },
  a4: { kq: 'Chưa đủ', gc: 'Nhận được lượt điểm danh vân tay và trường hợp mã không khớp học sinh. Lab không có đầu đọc thẻ nên chưa kiểm thẻ. Chưa tách riêng cách kéo dữ liệu từ máy.' },
  a5: { kq: 'Đạt', gc: 'Lịch sử điểm danh hiện mã học sinh. Mã lạ không bị ghi vào danh sách học sinh.' },
  a6: { kq: 'Đạt', gc: 'Có giờ vào, giờ ra, đi muộn, về sớm theo buổi học.' },
  a7: { kq: 'Chưa đủ', gc: 'Tạo được khu vực điểm danh và gán cho học sinh. Chưa kiểm máy có nhận đúng vị trí điểm danh.' },
  a8: { kq: 'Chưa đủ', gc: 'Danh sách hiện mã học sinh, trạng thái khuôn mặt và vân tay. Đã khai báo được khuôn mặt. Chưa kiểm thẻ trên máy thật. Sau khi lưu mặt, tên học sinh trên máy vẫn trống.' },
  a9: { kq: 'Chưa đủ', gc: 'Có màn kết nối phần mềm quản lý trường. Nhật ký đồng bộ học sinh ngày 18/12 đang báo lỗi, ghi chú không thấy máy SenseFace. Chưa gọi API thật vì chưa có tài liệu.' },
  a10: { kq: 'Chưa đủ', gc: 'Đã gán học sinh vào khu vực. Chưa điểm danh thử để xem hệ thống có chặn theo máy hoặc khu vực hay không.' },
  a11: { kq: 'Đạt', gc: 'Bảng điều khiển hiện số học sinh, thiết bị, khuôn mặt và điểm danh trong ngày.' },
  a12: { kq: 'Chưa đủ', gc: 'Lưu được địa chỉ nhận cảnh báo. Chưa làm máy mất kết nối để xem hệ thống có gửi thông báo hay không.' },
  a13: { kq: 'Đạt', gc: 'Mở được báo cáo điểm danh và báo cáo hoạt động thiết bị, có số liệu.' },
  b1: { kq: 'Đạt', gc: 'QA test danh mục nhà trường tạm ổn. Thêm và xóa được trường.' },
  b2: { kq: 'Đạt', gc: 'QA test danh mục nhà trường tạm ổn. Thêm và xóa được lớp.' },
  b3: { kq: 'Đạt', gc: 'Thêm, tìm và xóa được học sinh.' },
  b4: { kq: 'Đạt', gc: 'Xem được danh sách người dùng và vai trò.' },
  b5: { kq: 'Chưa đủ', gc: 'Chọn được máy nguồn và máy nhận trong cùng trường. Máy nguồn lúc kiểm chưa có học sinh trên máy. Chưa bấm chuyển dữ liệu giữa hai máy.' },
  b6: { kq: 'Đạt', gc: 'Tải được file sao lưu khuôn mặt về máy. Khôi phục từ file đó thành công: hệ thống báo đã khôi phục 1/1 học sinh.' },
  b7: { kq: 'Đạt', gc: 'Màn giám sát nhập dữ liệu hiện số học sinh, khuôn mặt, số chờ đưa xuống máy và số đưa xuống lỗi.' },
  b8: { kq: 'Đạt', gc: 'QA đã test phần thiết bị và báo OK. Vào được danh sách thiết bị, xem và khai báo được máy.' },
  b9: { kq: 'Đạt', gc: 'QA đã test phần thiết bị và báo OK. Mở được phần sửa và hộp điều khiển thiết bị.' },
  b10: { kq: 'Đạt', gc: 'QA đã test phần thiết bị và báo OK. Xem được trạng thái hoạt động của thiết bị.' },
  b11: { kq: 'Đạt', gc: 'Khai báo khuôn mặt lưu được. Hệ thống báo ảnh sẽ đồng bộ xuống thiết bị. Có cảnh báo mặt trùng học sinh trường khác nhưng vẫn lưu. Sau khi lưu, tên học sinh trên máy vẫn trống — nhờ dev kiểm tra bước đưa mặt xuống máy.' },
  b12: { kq: 'Đạt', gc: 'QA test danh mục nhà trường tạm ổn. Xem được năm học đang dùng.' },
  b13: { kq: 'Đạt', gc: 'QA test danh mục nhà trường tạm ổn. Xem được khối lớp.' },
  b14: { kq: 'Đạt', gc: 'QA test danh mục nhà trường tạm ổn. Xem được danh sách lớp.' },
  b15: { kq: 'Đạt', gc: 'Mở được lịch sử đồng bộ học sinh. Các lô ngày 18/12 đang báo lỗi — nhờ dev xem giúp.' },
  b16: { kq: 'Đạt', gc: 'QA test danh mục nhà trường tạm ổn. Xem và chỉnh được giờ điểm danh sáng/chiều của trường.' },
  b17: { kq: 'Chưa đủ', gc: 'Trường đang có lịch báo cáo ở trạng thái bật, chu kỳ hàng ngày. Cột lần sinh gần nhất đang trống. Chưa thấy file báo cáo được tạo theo lịch.' },
  b18: { kq: 'Đạt', gc: 'Mở được báo cáo lịch sử điểm danh, có dữ liệu.' },
  b19: { kq: 'Chưa đủ', gc: 'Mở được báo cáo lịch sử đồng bộ điểm danh. Trong khoảng ngày đã chọn chưa có lô đồng bộ.' },
  b20: { kq: 'Đạt', gc: 'Tìm theo trường và theo mã học sinh ra đúng dữ liệu.' },
  b21: { kq: 'Đạt', gc: 'Lọc được theo trường, lớp, học sinh và mã học sinh. Gõ tên lớp không có thì danh sách báo không tìm thấy.' },
  b22: { kq: 'Chưa đủ', gc: 'Có màn kết nối phần mềm quản lý trường. Chưa gọi API vì chưa có tài liệu kết nối.' },
  b23: { kq: 'Chưa kiểm được', gc: 'Chưa kiểm được vì chưa có địa chỉ API và tài khoản của phần mềm quản lý trường / IOC EDU để nhận dữ liệu điểm danh.' },
};

function fillKq(cell, value) {
  cell.value = value;
  cell.font = { ...fontBold };
  cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
  cell.border = thin;
  if (value === 'Đạt') cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFC6EFCE' } };
  else if (value === 'Chưa đủ') cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFF2CC' } };
  else if (value === 'Chưa kiểm') cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD9D9D9' } };
  else if (value === 'Chưa kiểm được') cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8CBAD' } };
}

function fillGc(cell, value) {
  cell.value = value;
  cell.font = font;
  cell.alignment = { vertical: 'middle', wrapText: true };
  cell.border = thin;
}

const srcWb = new ExcelJS.Workbook();
await srcWb.xlsx.readFile(SRC);
const src = srcWb.worksheets[0];

const wb = new ExcelJS.Workbook();
wb.creator = 'QA SmartAttend';
const ws = wb.addWorksheet('Danh sách chức năng', {
  views: [{ state: 'frozen', ySplit: 4 }],
  pageSetup: { orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0, paperSize: 9 },
});

ws.columns = [
  { width: 7 },
  { width: 30 },
  { width: 12 },
  { width: 62 },
  { width: 16 },
  { width: 62 },
];

function copyRowValues(rn) {
  const srcRow = src.getRow(rn);
  const dstRow = ws.getRow(rn);
  dstRow.height = srcRow.height;
  for (let cn = 1; cn <= 4; cn++) {
    const sc = srcRow.getCell(cn);
    const dc = dstRow.getCell(cn);
    dc.value = sc.value;
    dc.font = sc.font;
    dc.alignment = sc.alignment;
    dc.border = sc.border;
    if (sc.fill && sc.fill.pattern) dc.fill = sc.fill;
  }
}

for (let rn = 1; rn <= 63; rn++) copyRowValues(rn);

ws.mergeCells('A1:F1');
ws.mergeCells('A2:F2');
ws.getRow(1).height = 26;
ws.getRow(2).height = 32;

ws.getCell('A3').value = 'Kết quả kiểm thử ngày 21/12/2026 trên môi trường giả lập. QA xác nhận: thiết bị OK; danh mục nhà trường tạm ổn. Màn Lịch học, ngày nghỉ thuộc danh mục nhưng không có STT riêng; lỗi ngày nghỉ toàn sở SA-001 vẫn còn trên sổ. Các phần còn lại QA chưa tự đi hết — cột kết quả các mục đó giữ theo lần đo trước. Cột Kết quả test và Ghi chú dùng để trao đổi với dev. Đây là kiểm theo danh sách chức năng, chưa phải chạy hết bộ test case chi tiết.';
ws.mergeCells('A3:F3');
ws.getRow(3).height = 52;
ws.getCell('A3').font = { name: 'Times New Roman', size: 11, italic: true };
ws.getCell('A3').alignment = { vertical: 'middle', wrapText: true };

const header = ws.getRow(4);
header.getCell(5).value = 'Kết quả test';
header.getCell(6).value = 'Ghi chú';
for (let cn = 1; cn <= 6; cn++) {
  const c = header.getCell(cn);
  c.font = { name: 'Times New Roman', bold: true, color: { argb: 'FFFFFFFF' }, size: 12 };
  c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } };
  c.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
  c.border = thin;
}
header.height = 22;

const sectionRows = [5, 23, 24, 38];
for (const rn of sectionRows) {
  ws.mergeCells(`A${rn}:F${rn}`);
  for (let cn = 5; cn <= 6; cn++) {
    const c = ws.getRow(rn).getCell(cn);
    c.fill = ws.getRow(rn).getCell(1).fill;
    c.border = thin;
  }
}

const groupMerges = [
  'A6:A11', 'B6:B11',
  'A12:A16', 'B12:B16',
  'A17:A19', 'B17:B19',
  'A20:A22', 'B20:B22',
  'A25:A27', 'B25:B27',
  'A28:A29', 'B28:B29',
  'A30:A31', 'B30:B31',
  'A32:A34', 'B32:B34',
  'A35:A36', 'B35:B36',
  'A39:A45', 'B39:B45',
  'A46:A48', 'B46:B48',
  'A49:A53', 'B49:B53',
  'A54:A55', 'B54:B55',
  'A56:A59', 'B56:B59',
  'A60:A61', 'B60:B61',
];
for (const m of groupMerges) ws.mergeCells(m);

for (let i = 1; i <= 17; i++) {
  const rn = 5 + i;
  fillKq(ws.getRow(rn).getCell(5), KQ.eauth.kq);
  fillGc(ws.getRow(rn).getCell(6), KQ.eauth.gc);
  ws.getRow(rn).height = 32;
}

const aRows = { 25: 'a1', 26: 'a2', 27: 'a3', 28: 'a4', 29: 'a5', 30: 'a6', 31: 'a7', 32: 'a8', 33: 'a9', 34: 'a10', 35: 'a11', 36: 'a12', 37: 'a13' };
for (const [rn, key] of Object.entries(aRows)) {
  fillKq(ws.getRow(Number(rn)).getCell(5), KQ[key].kq);
  fillGc(ws.getRow(Number(rn)).getCell(6), KQ[key].gc);
  ws.getRow(Number(rn)).height = 48;
}

const bRows = {
  39: 'b1', 40: 'b2', 41: 'b3', 42: 'b4', 43: 'b5', 44: 'b6', 45: 'b7',
  46: 'b8', 47: 'b9', 48: 'b10', 49: 'b11', 50: 'b12', 51: 'b13', 52: 'b14',
  53: 'b15', 54: 'b16', 55: 'b17', 56: 'b18', 57: 'b19', 58: 'b20', 59: 'b21',
  60: 'b22', 61: 'b23',
};
for (const [rn, key] of Object.entries(bRows)) {
  fillKq(ws.getRow(Number(rn)).getCell(5), KQ[key].kq);
  fillGc(ws.getRow(Number(rn)).getCell(6), KQ[key].gc);
  ws.getRow(Number(rn)).height = 48;
}

ws.mergeCells('A63:F63');
ws.getRow(63).height = 48;
ws.getCell('A63').alignment = { vertical: 'middle', wrapText: true };

ws.autoFilter = { from: 'A4', to: 'F61' };

for (const out of OUTS) {
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await wb.xlsx.writeFile(out);
  console.log('wrote', out);
}

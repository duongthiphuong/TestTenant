import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const XLSX = require('xlsx');

const wb = XLSX.readFile('projects/MTTQ/testcases/import-excel/_live/mau-import-prod-20261211.xlsx');
const dm = XLSX.utils.sheet_to_json(wb.Sheets.DanhMuc, { header: 1, defval: '' });
const col = (c) => dm.slice(1).map((r) => r[c]).filter(Boolean);
const linhVuc = col(0);
const xa = col(3);
const nguon = col(6);
const tinhTrang = col(9);
const donVi = col(12);
const congKhai = col(15);
const doiTuong = col(17);

const cases = [];
function add(kb, title, type, pri, pre, data, steps, expect, note) {
  cases.push({ kb, title, type, pri, pre, data, steps, expect, note });
}

const PRE = 'Đăng nhập UAT bằng tài khoản có quyền import. Mở /admin/Petitions/Import. Dùng bản sao mẫu production đã tải ngày 2026-12-11. Tên người kiến nghị và nội dung mang tiền tố QA-AUTOTEST.';
const STEP = '1. Tạo file .xlsx theo dữ liệu test. 2. Chọn file. 3. Bấm kiểm tra xem trước. 4. Nếu có lưới xem trước thì ghi nhận rồi mới lưu khi case yêu cầu lưu. 5. Ghi thông báo, số dòng, hồ sơ được tạo. 6. Dọn hồ sơ QA-AUTOTEST do case tạo, nếu có.';
const ERR = 'Thông báo lỗi dạng "Dòng X, cột \'Tên cột\': [CẦN XÁC NHẬN]". Hệ thống không trả lỗi 500, không lộ đường dẫn, SQL hay tên bảng.';
const BASE = 'Dòng 2: A=1; B=QA-AUTOTEST Nguyễn Văn A; C=0912345678; D=vana@email.com; E=Xóm 3, Phường Thục Phán; F=Công nhân; G=Tiếp xúc cử tri (TXCT); H=trống; I=2026-04-10; J=Ủy ban MTTQ Việt Nam Phường Thục Phán; K=LV00 - Chưa phân loại; L=QA-AUTOTEST Đề nghị cấp giấy chứng nhận quyền sử dụng đất thửa số 123.; M=Cấp sổ đỏ trong 30 ngày; N=trống; O=trống; P=trống; Q=Không; R=trống; S=Mới tiếp nhận; T=trống; U=trống.';

add('KB_IMP_A01', 'Tải mẫu import từ nút trên màn hình', 'Positive', 'P1', PRE,
  'Không cần file nhập. Bấm «Tải mẫu Excel».',
  '1. Mở màn import. 2. Bấm «Tải mẫu Excel». 3. Mở file tải về.',
  'Tên file gợi ý là HoSo_Import.xlsx. Có 3 sheet HoSo_Import, TinhHuong_Mau, DanhMuc. Header đủ 21 cột A–U.',
  'Đối chiếu bản mẫu ngày 2026-12-11.');
add('KB_IMP_A02', 'Header mẫu đúng từng ký tự', 'Positive', 'P1', PRE,
  'File vừa tải. Cột F phải là «Bạn thuộc đối tượng *». Cột S phải là «Tình trạng import  *» với hai dấu cách trước dấu *.',
  '1. Tải mẫu. 2. Đọc dòng 1 sheet HoSo_Import.',
  'Header khớp đúng chuỗi trên mẫu production ngày 2026-12-11.',
  'Ghi lại nếu header môi trường đã đổi.');
add('KB_IMP_A03', 'Mẫu mới chưa có dòng dữ liệu và validation tới dòng 1001', 'Positive', 'P2', PRE,
  'File vừa tải.',
  '1. Tải mẫu. 2. Kiểm tra sheet HoSo_Import từ dòng 2. 3. Kiểm tra vùng validation.',
  'Dòng 2 trở đi trên mẫu tải về không có dữ liệu nhập. Validation danh sách phủ dòng 2–1001.',
  'Bẫy 7.');
add('KB_IMP_A04', 'Danh mục lĩnh vực trên mẫu production và mẫu UAT', 'Positive', 'P1', PRE,
  'Mẫu production và mẫu UAT tải cùng ngày.',
  '1. Tải mẫu trên môi trường đang kiểm. 2. Đọc cột DM_LINH_VUC.',
  'Production có LV00–LV16 và không có «a - a». UAT có thêm «a - a» và «aaa - aaa».',
  'Bẫy 3. Câu 22.');
add('KB_IMP_A05', 'Named range của mẫu', 'Positive', 'P2', PRE,
  'File vừa tải.',
  '1. Tải mẫu. 2. Đọc danh sách named range.',
  'Có DM_CONG_KHAI, DM_DOI_TUONG, DM_DON_VI_XU_LY_CHINH, DM_LINH_VUC, DM_NGUON_TIEP_NHAN, DM_TINH_TRANG_IMPORT, DM_XA_PHUONG_THU_LY.',
  'DM_LINH_VUC trên production là DanhMuc!$A$2:$A$18; trên UAT là DanhMuc!$A$2:$A$20.');
add('KB_IMP_A06', 'Tải mẫu khi không có quyền hoặc chưa đăng nhập', 'Security', 'P1', 'Mở URL tải mẫu khi chưa đăng nhập, rồi lặp với tài khoản không có quyền import.',
  'GET /admin/Petitions/Import?handler=DownloadTemplate',
  '1. Gọi tải mẫu khi chưa đăng nhập. 2. Đăng nhập tài khoản không có quyền import và tải lại.',
  'Không nhận được file mẫu. ' + ERR,
  'Ghi HTTP status và nội dung trả về.');
add('KB_IMP_A07', 'Tải mẫu hai lần trong cùng ngày', 'Positive', 'P3', PRE,
  'Hai lần bấm «Tải mẫu Excel».',
  '1. Tải mẫu lần 1. 2. Tải mẫu lần 2. 3. So header và danh mục.',
  'Hai file cùng header và cùng danh mục trên cùng môi trường trong cùng ngày.',
  'Nếu danh mục đổi giữa hai lần thì ghi nhận, không tự kết luận lỗi.');

const formats = [
  ['.xls', 'file Excel 97-2003'],
  ['.csv', 'file CSV UTF-8 có cùng header'],
  ['.txt', 'file văn bản'],
  ['.xlsm', 'file có macro'],
  ['.xlsb', 'file Excel binary'],
  ['.ods', 'file LibreOffice'],
  ['.tsv', 'file phân tách tab'],
  ['.pdf', 'file PDF'],
  ['.docx', 'file Word'],
  ['.zip', 'file ZIP'],
];
for (const [ext, desc] of formats) {
  add('KB_IMP_B01', `Từ chối file ${ext}`, 'Negative', 'P1', PRE,
    `File QA-AUTOTEST-import${ext}: ${desc}. Màn hình ghi chỉ nhận .xlsx.`,
    STEP,
    `File bị từ chối trước khi tạo hồ sơ. ${ERR}`,
    'P6.2. Nội dung thông báo [CẦN XÁC NHẬN].');
}
add('KB_IMP_B01', 'Từ chối file .exe đổi đuôi .xlsx', 'Security', 'P1', PRE,
  'File QA-AUTOTEST-gia-exe.xlsx thực chất là nội dung không phải workbook.',
  STEP, `File bị từ chối. Không tạo hồ sơ. ${ERR}`, 'P6.2.');
add('KB_IMP_B02', 'File 0 byte đổi đuôi xlsx', 'Negative', 'P1', PRE,
  'QA-AUTOTEST-0byte.xlsx có 0 byte.', STEP,
  `File bị từ chối. Không tạo hồ sơ. ${ERR}`, 'P1.1.');
add('KB_IMP_B02', 'File xlsx bị cắt cụt', 'Negative', 'P1', PRE,
  'Sao chép mẫu hợp lệ rồi xóa 20 byte cuối, lưu thành QA-AUTOTEST-cat-cut.xlsx.', STEP,
  `File bị từ chối. Không tạo hồ sơ. ${ERR}`, 'P6.2.');
add('KB_IMP_B02', 'File zip đổi đuôi xlsx', 'Security', 'P1', PRE,
  'File ZIP thật, đổi tên thành QA-AUTOTEST-zip.xlsx.', STEP,
  `File bị từ chối. Không tạo hồ sơ. ${ERR}`, 'P6.2.');
add('KB_IMP_B03', 'Workbook không có sheet dữ liệu', 'Negative', 'P1', PRE,
  'QA-AUTOTEST-khong-sheet.xlsx là workbook không có sheet HoSo_Import.', STEP,
  `File bị từ chối. ${ERR}`, 'P1.2.');
add('KB_IMP_B03', 'Sheet chỉ có header, không có dòng dữ liệu', 'Negative', 'P1', PRE,
  'QA-AUTOTEST-chi-header.xlsx giữ dòng 1, xóa mọi dòng dữ liệu.', STEP,
  `Không tạo hồ sơ. ${ERR}`, 'P1.3.');
add('KB_IMP_B03', 'Sheet bị xóa cả header', 'Negative', 'P1', PRE,
  'QA-AUTOTEST-khong-header.xlsx xóa dòng 1, dòng 2 vẫn là dòng hợp lệ theo BASE.', STEP,
  `File bị từ chối vì thiếu header. ${ERR}`, 'P1.4.');
add('KB_IMP_B04', 'File xlsx có mật khẩu mở', 'Negative', 'P1', PRE,
  'QA-AUTOTEST-mat-khau.xlsx được đặt mật khẩu mở file.', STEP,
  `File bị từ chối. Không tạo hồ sơ. ${ERR}`, 'P6.2.');
add('KB_IMP_B04', 'File chỉ bảo vệ sheet', 'Negative', 'P2', PRE,
  'QA-AUTOTEST-bao-ve-sheet.xlsx khóa sheet HoSo_Import, dữ liệu dòng 2 theo BASE.', STEP,
  'Ghi nhận file được đọc hay bị từ chối. Nếu đọc được thì dòng hợp lệ theo đề xuất các cột bắt buộc.',
  '[CHỐT] hành vi với sheet được bảo vệ.');
add('KB_IMP_B05', 'Đổi tên sheet HoSo_Import', 'Negative', 'P1', PRE,
  'Đổi tên sheet thành DuLieu. Dòng 2 theo BASE.', STEP,
  `Ghi nhận hệ thống từ chối hay vẫn đọc sheet. ${ERR}`, '[CHỐT] cách nhận sheet. P3.12.');
add('KB_IMP_B05', 'Thiếu sheet DanhMuc', 'Negative', 'P1', PRE,
  'Xóa sheet DanhMuc. Dòng 2 theo BASE.', STEP,
  'Ghi nhận import còn đọc được danh mục từ hệ thống hay bị từ chối. Theo đề xuất câu 22, nguồn đúng là danh mục hệ thống.',
  'Câu 22. P3.11.');
add('KB_IMP_B05', 'Đổi thứ tự sheet', 'Negative', 'P1', PRE,
  'Đưa DanhMuc lên sheet đầu, HoSo_Import đứng sau. Dòng 2 theo BASE.', STEP,
  'Ghi nhận hệ thống vẫn tìm được sheet HoSo_Import hay đọc nhầm sheet đầu.',
  '[CHỐT]. P3.12.');
add('KB_IMP_B05', 'Hai sheet cùng cấu trúc HoSo_Import', 'Negative', 'P2', PRE,
  'Sheet HoSo_Import có dòng 2 theo BASE. Sheet HoSo_Import_2 có dòng 2 với B=QA-AUTOTEST Trùng sheet.', STEP,
  'Ghi nhận sheet nào được đọc và số hồ sơ được tạo.', '[CHỐT]. P3.12.');
add('KB_IMP_B05', 'Thừa một sheet lạ', 'Positive', 'P2', PRE,
  'Thêm sheet GhiChu. Dòng 2 theo BASE.', STEP,
  'Ghi nhận sheet thừa có làm file bị từ chối hay không. Nếu được nhận, tạo 1 hồ sơ từ dòng 2.',
  '[CHỐT].');
add('KB_IMP_B06', 'Xóa cột bắt buộc F', 'Negative', 'P1', PRE,
  'Xóa cột F «Bạn thuộc đối tượng *». Các cột sau dồn sang trái.', STEP,
  `File bị từ chối. Theo đề xuất câu 21, thông báo nêu cột thiếu và hướng dẫn tải mẫu mới. ${ERR}`,
  'Câu 21. P3.1.');
add('KB_IMP_B06', 'Xóa một cột không bắt buộc', 'Negative', 'P1', PRE,
  'Xóa cột H «Ghi chú nguồn».', STEP,
  `Ghi nhận file bị từ chối hay vẫn đọc được. ${ERR}`, '[CHỐT]. P3.1.');
add('KB_IMP_B06', 'Thêm cột lạ ở cuối', 'Negative', 'P2', PRE,
  'Thêm cột V tên «Cột lạ», dòng 2 ghi «giá trị lạ». Các cột A–U theo BASE.', STEP,
  'Ghi nhận cột thừa bị bỏ qua hay làm file bị từ chối.', '[CHỐT]. P3.2.');
add('KB_IMP_B06', 'Thêm cột lạ ở đầu', 'Negative', 'P1', PRE,
  'Chèn cột A mới tên «Cột lạ». Header gốc dịch sang phải.', STEP,
  `Ghi nhận file bị từ chối vì lệch cột. ${ERR}`, 'P3.2. [CHỐT] nếu hệ thống đọc theo tên header.');
add('KB_IMP_B06', 'Đảo cột A và cột B', 'Negative', 'P1', PRE,
  'Hoán vị cột STT và cột Tên người kiến nghị. Dòng 2: A=QA-AUTOTEST Nguyễn Văn A, B=1, các cột còn lại theo BASE.', STEP,
  `Ghi nhận file bị từ chối vì sai vị trí header. ${ERR}`, 'P3.3. [CHỐT].');
add('KB_IMP_B06', 'Đảo ngược toàn bộ thứ tự cột', 'Negative', 'P1', PRE,
  'Cột U thành cột đầu, cột A thành cột cuối. Dòng 2 giữ giá trị theo tên cột.', STEP,
  'Ghi nhận hệ thống đọc theo tên hay theo vị trí.', '[CHỐT]. P3.3.');
add('KB_IMP_B07', 'Header S chỉ còn một dấu cách trước dấu sao', 'Negative', 'P1', PRE,
  'Sửa header S thành «Tình trạng import *». Dòng 2 theo BASE.', STEP,
  'Ghi nhận hệ thống nhận header gần đúng hay từ chối.', '[CHỐT]. P3.4.');
add('KB_IMP_B07', 'Header mất dấu sao ở cột bắt buộc', 'Negative', 'P1', PRE,
  'Sửa header F thành «Bạn thuộc đối tượng». Dòng 2 theo BASE.', STEP,
  'Ghi nhận hệ thống nhận theo tên không có dấu * hay từ chối.', '[CHỐT]. P3.4.');
add('KB_IMP_B07', 'Header mất dấu tiếng Việt', 'Negative', 'P1', PRE,
  'Sửa header B thành «Ten nguoi kien nghi». Dòng 2 theo BASE.', STEP,
  `Ghi nhận file bị từ chối hoặc cột bị coi là thiếu. ${ERR}`, 'P3.4. [CHỐT].');
add('KB_IMP_B07', 'Header có khoảng trắng thừa ở cuối', 'Negative', 'P2', PRE,
  'Sửa header L thành «Nội dung kiến nghị * » kèm một dấu cách cuối. Dòng 2 theo BASE.', STEP,
  'Ghi nhận hệ thống trim header hay từ chối.', '[CHỐT]. P3.4.');
add('KB_IMP_B07', 'Header khác hoa thường', 'Negative', 'P2', PRE,
  'Sửa header G thành «NGUỒN HỒ SƠ *». Dòng 2 theo BASE.', STEP,
  'Ghi nhận hệ thống nhận hay từ chối.', '[CHỐT]. P3.4.');
add('KB_IMP_B07', 'Header chứa zero-width space', 'Negative', 'P2', PRE,
  'Chèn U+200B vào giữa header K. Dòng 2 theo BASE.', STEP,
  `Ghi nhận file bị từ chối hoặc cột bị coi là thiếu. ${ERR}`, 'P3.4.');
add('KB_IMP_B07', 'Header chứa NBSP', 'Negative', 'P2', PRE,
  'Thay dấu cách trong header F bằng NBSP. Dòng 2 theo BASE.', STEP,
  'Ghi nhận hệ thống nhận hay từ chối.', '[CHỐT]. P3.4.');
add('KB_IMP_B07', 'Header sai chính tả một ký tự', 'Negative', 'P1', PRE,
  'Sửa header S thành «Tình trạng importt  *». Dòng 2 theo BASE.', STEP,
  `Ghi nhận file bị từ chối. ${ERR}`, 'P3.4. [CHỐT].');
add('KB_IMP_B08', 'Hai cột cùng tên header', 'Negative', 'P1', PRE,
  'Đặt cả cột M và cột N là «Đề xuất». Dòng 2 theo BASE.', STEP,
  `Ghi nhận file bị từ chối vì header trùng. ${ERR}`, 'P3.5. [CHỐT].');
add('KB_IMP_B09', 'Header nằm ở dòng 2', 'Negative', 'P1', PRE,
  'Dòng 1 để trống. Dòng 2 là header chuẩn. Dòng 3 theo BASE.', STEP,
  `Ghi nhận file bị từ chối vì header không ở dòng 1. ${ERR}`, 'P3.6. [CHỐT].');
add('KB_IMP_B09', 'Có dòng ghi chú phía trên header', 'Negative', 'P1', PRE,
  'Dòng 1 ghi «Mẫu nhập hồ sơ». Dòng 2 là header chuẩn. Dòng 3 theo BASE.', STEP,
  `Ghi nhận file bị từ chối. ${ERR}`, 'P3.6. [CHỐT].');
add('KB_IMP_B10', 'Merge ô header', 'Negative', 'P2', PRE,
  'Merge A1:B1. Dòng 2 theo BASE.', STEP,
  'Ghi nhận file bị từ chối hoặc cột B bị coi là thiếu.', '[CHỐT]. P3.7.');
add('KB_IMP_B10', 'Merge ô dữ liệu', 'Negative', 'P2', PRE,
  'Dòng 2 theo BASE. Merge B2:C2.', STEP,
  'Ghi nhận dòng bị từ chối hoặc giá trị điện thoại bị mất.', '[CHỐT]. P3.7.');
add('KB_IMP_B11', 'Ẩn cột dữ liệu', 'Negative', 'P2', PRE,
  'Ẩn cột C. Dòng 2 theo BASE, C=0912345678.', STEP,
  'Ghi nhận cột ẩn vẫn được đọc hay bị bỏ qua.', '[CHỐT]. P3.8.');
add('KB_IMP_B11', 'Ẩn dòng dữ liệu', 'Negative', 'P2', PRE,
  'Dòng 2 theo BASE và bị ẩn.', STEP,
  'Ghi nhận dòng ẩn vẫn được import hay bị bỏ qua.', '[CHỐT]. P3.8.');
add('KB_IMP_B11', 'Ẩn sheet HoSo_Import', 'Negative', 'P2', PRE,
  'Ẩn sheet HoSo_Import. Dòng 2 theo BASE.', STEP,
  'Ghi nhận sheet ẩn vẫn được đọc hay bị từ chối.', '[CHỐT]. P3.8.');
add('KB_IMP_B11', 'Sheet very hidden có dữ liệu', 'Negative', 'P2', PRE,
  'Đặt sheet phụ trạng thái veryHidden, trong đó có dòng giống BASE với B=QA-AUTOTEST Very hidden. Sheet HoSo_Import dòng 2 theo BASE.', STEP,
  'Chỉ dữ liệu trên sheet được hệ thống chọn mới được tạo. Ghi nhận sheet very hidden có bị đọc không.',
  '[CHỐT]. P3.8.');
add('KB_IMP_B12', 'Lọc bớt dòng rồi lưu file', 'Negative', 'P2', PRE,
  'Dòng 2 theo BASE. Dòng 3 theo BASE nhưng B=QA-AUTOTEST Dòng bị lọc và L=QA-AUTOTEST Nội dung dòng bị lọc. Bật AutoFilter và ẩn dòng 3 trước khi lưu.', STEP,
  'Ghi nhận dòng đang bị lọc có được import hay không.', '[CHỐT]. P3.9.');
add('KB_IMP_B12', 'Sắp xếp lại dữ liệu trước khi lưu', 'Positive', 'P2', PRE,
  'Dòng 2: A=2, B=QA-AUTOTEST Trần Thị B, L=QA-AUTOTEST Nội dung dòng B. Dòng 3: A=1, B=QA-AUTOTEST Nguyễn Văn A, L=QA-AUTOTEST Nội dung dòng A. Các cột khác theo BASE.', STEP,
  'Nếu cả hai dòng hợp lệ thì tạo 2 hồ sơ, đúng nội dung từng dòng.', 'P3.9.');
add('KB_IMP_B12', 'Freeze pane không đổi dữ liệu', 'Positive', 'P3', PRE,
  'Dòng 2 theo BASE. Đóng băng dòng 1.', STEP,
  'Tạo 1 hồ sơ từ dòng 2 nếu dòng hợp lệ.', 'P3.9.');
add('KB_IMP_B12', 'Group dòng dữ liệu', 'Positive', 'P3', PRE,
  'Dòng 2 theo BASE. Group dòng 2.', STEP,
  'Ghi nhận dòng đang group vẫn được đọc.', '[CHỐT]. P3.9.');
add('KB_IMP_B12', 'Vùng dữ liệu chuyển thành Excel Table', 'Positive', 'P2', PRE,
  'Dòng 2 theo BASE. Chuyển A1:U2 thành Table.', STEP,
  'Ghi nhận file dạng Table vẫn tạo được 1 hồ sơ hay bị từ chối.', '[CHỐT]. P3.10.');
add('KB_IMP_B13', 'Xóa data validation rồi import dòng hợp lệ', 'Positive', 'P2', PRE,
  'Xóa validation trên HoSo_Import. Dòng 2 theo BASE.', STEP,
  'Dòng hợp lệ vẫn được tạo thành 1 hồ sơ nếu dữ liệu đúng.', 'P3.11.');
add('KB_IMP_B13', 'Xóa named range rồi import dòng hợp lệ', 'Positive', 'P2', PRE,
  'Xóa các named range DM_*. Dòng 2 theo BASE.', STEP,
  'Ghi nhận dòng hợp lệ vẫn được tạo hay file bị từ chối.', '[CHỐT]. P3.11.');
add('KB_IMP_B13', 'Đổi tên sheet DanhMuc', 'Positive', 'P2', PRE,
  'Đổi tên DanhMuc thành DanhMucCu. Dòng 2 theo BASE.', STEP,
  'Theo đề xuất câu 22, import đối chiếu danh mục hệ thống nên dòng hợp lệ vẫn được tạo.',
  'Câu 22. P3.11.');
add('KB_IMP_B14', 'Mẫu cũ thiếu cột đối tượng', 'Negative', 'P1', PRE,
  'File theo header cũ 20 cột, không có «Bạn thuộc đối tượng *».', STEP,
  `Theo đề xuất câu 21, file bị từ chối, nêu cột thiếu và hướng dẫn tải mẫu mới. ${ERR}`,
  'Câu 21. P3.13.');
add('KB_IMP_B14', 'File tự tạo không theo mẫu', 'Negative', 'P1', PRE,
  'File có header Tên, SĐT, Nội dung. Dòng 2: QA-AUTOTEST A, 0912345678, QA-AUTOTEST nội dung.', STEP,
  `File bị từ chối. ${ERR}`, 'P3.13.');
add('KB_IMP_B15', 'Import nguyên cấu trúc sheet TinhHuong_Mau', 'Negative', 'P1', PRE,
  'Sao chép header và 5 dòng mẫu của TinhHuong_Mau sang sheet dùng để import. Header F là «Thuộc Đối tượng».', STEP,
  'Ghi nhận hệ thống nhận header cũ hay từ chối.', '[CHỐT] tương thích ngược. Câu 21.');

const blankPatterns = [
  ['P2.1', 'Dòng 2 hợp lệ, dòng 3 trống, dòng 4 hợp lệ với B=QA-AUTOTEST Dòng 4 và L=QA-AUTOTEST Nội dung dòng 4.'],
  ['P2.2', 'Dòng 2 trống, dòng 3 hợp lệ, dòng 4 trống, dòng 5 hợp lệ với B=QA-AUTOTEST Dòng 5 và L=QA-AUTOTEST Nội dung dòng 5.'],
  ['P2.3', 'Dòng 2 và 3 hợp lệ, dòng 4–6 trống, dòng 7 hợp lệ với B=QA-AUTOTEST Dòng 7 và L=QA-AUTOTEST Nội dung dòng 7.'],
  ['P2.4', 'Dòng 2 hợp lệ, dòng 3 đến dòng 502 trống, dòng 503 hợp lệ với B=QA-AUTOTEST Dòng 503 và L=QA-AUTOTEST Nội dung dòng 503.'],
  ['P2.7', 'Dòng 2 hợp lệ, dòng 3 chỉ có B=QA-AUTOTEST Dòng một phần, dòng 4 hợp lệ với B=QA-AUTOTEST Dòng 4 và L=QA-AUTOTEST Nội dung dòng 4.'],
  ['P2.8', 'Dòng 2 để trống cột A. Dữ liệu bắt đầu từ cột B với các giá trị còn lại theo BASE.'],
  ['P2.9', 'Dòng 2 hợp lệ, dòng 3 trống, dòng 4 đến 10 hợp lệ với nội dung QA-AUTOTEST riêng từng dòng, dòng 11 trống, dòng 12 hợp lệ với B=QA-AUTOTEST Dòng 12 và L=QA-AUTOTEST Nội dung dòng 12.'],
  ['P2.10', 'Dòng 2 và dòng 3 có cùng nội dung QA-AUTOTEST trùng, dòng 4 trống, phía dưới có 20 dòng chỉ có định dạng.'],
];
for (const [ma, data] of blankPatterns) {
  add('KB_IMP_B16', `Dòng trống xen kẽ ${ma}`, 'Boundary', 'P1', PRE, data, STEP,
    'Dòng trống được tính là bỏ qua theo đề xuất câu 15. Dòng hợp lệ được lưu theo đề xuất câu 2. Số dòng lỗi, nếu có, đối chiếu với dòng thật trên Excel.',
    `${ma}. Câu 2 và câu 15.`);
}
add('KB_IMP_B16', 'Dòng đúng và dòng sai xen kẽ', 'Negative', 'P1', PRE,
  'Dòng 2 hợp lệ. Dòng 3 để F=trống, các cột khác theo BASE, L=QA-AUTOTEST Dòng lỗi 3. Dòng 4 hợp lệ với L=QA-AUTOTEST Dòng 4. Dòng 5 để K=trống, L=QA-AUTOTEST Dòng lỗi 5. Dòng 6 hợp lệ với L=QA-AUTOTEST Dòng 6.',
  STEP,
  'Theo đề xuất câu 2, lưu các dòng hợp lệ và báo dòng 3, dòng 5. Theo đề xuất câu 15, số dòng là số dòng Excel.',
  'P2.6. Câu 2, câu 15.');
add('KB_IMP_B17', 'Dòng chỉ có STT', 'Negative', 'P1', PRE,
  'Dòng 2: A=1, các cột B–U trống.', STEP,
  `Dòng bị từ chối vì thiếu cột bắt buộc. ${ERR}`, 'P1.6.');
add('KB_IMP_B17', 'Dòng chỉ có khoảng trắng', 'Negative', 'P1', PRE,
  'Dòng 2: mọi cột A–U là ba dấu cách.', STEP,
  'Theo đề xuất câu 1, ô khoảng trắng bị coi là trống. Dòng bị từ chối hoặc bị bỏ qua như dòng trống. Ghi nhận cách hệ thống xếp dòng này.',
  'P1.5. Câu 1.');
add('KB_IMP_B17', 'Dòng chỉ có Tab và xuống dòng', 'Negative', 'P1', PRE,
  'Dòng 2: F, G, I, K, L, S chỉ chứa Tab hoặc xuống dòng.', STEP,
  'Theo đề xuất câu 1, các ô này bị coi là trống và dòng bị từ chối.', 'P1.5. Câu 1.');
add('KB_IMP_B17', 'Dòng chỉ có định dạng', 'Negative', 'P2', PRE,
  'Dòng 2 theo BASE. Dòng 3 đến dòng 30 chỉ tô màu và kẻ viền, không có giá trị.', STEP,
  'Dòng chỉ có định dạng không được tạo thành hồ sơ. Dòng 2 tạo 1 hồ sơ nếu hợp lệ.', 'P1.7.');
add('KB_IMP_B18', 'Chỉ có dữ liệu trên sheet tình huống mẫu', 'Negative', 'P1', PRE,
  'Sheet HoSo_Import chỉ có header. Sheet TinhHuong_Mau giữ 5 dòng mẫu.', STEP,
  'Không tạo hồ sơ từ sheet mẫu. ' + ERR, 'P1.8.');
add('KB_IMP_B19', 'Dữ liệu bắt đầu từ dòng 3', 'Negative', 'P2', PRE,
  'Dòng 2 trống. Dòng 3 theo BASE.', STEP,
  'Ghi nhận dòng 3 được đọc hay bị bỏ qua.', '[CHỐT]. P2.8.');
add('KB_IMP_B20', 'Ô công thức tính ra giá trị', 'Negative', 'P2', PRE,
  'Dòng 2 theo BASE. Cột A là công thức =1+1, giá trị tính sẵn là 2.', STEP,
  'Ghi nhận hệ thống đọc giá trị 2 hay chuỗi công thức.', '[CHỐT]. Câu 27. P4.7.');
add('KB_IMP_B20', 'Ô công thức TODAY', 'Negative', 'P2', PRE,
  'Dòng 2 theo BASE. Cột I là công thức =TODAY().', STEP,
  'Ghi nhận hệ thống đọc ngày đã tính hay từ chối ô công thức.', '[CHỐT]. P4.7.');
for (const err of ['#DIV/0!', '#N/A', '#REF!', '#VALUE!', '#NAME?']) {
  add('KB_IMP_B20', `Ô mang lỗi ${err}`, 'Negative', 'P2', PRE,
    `Dòng 2 theo BASE. Cột L hiển thị ${err}.`, STEP,
    `Dòng bị từ chối hoặc lỗi được báo rõ. ${ERR}`, 'P4.7.');
}
add('KB_IMP_B20', 'Công thức tham chiếu file ngoài', 'Security', 'P2', PRE,
  'Dòng 2 theo BASE. Cột L tham chiếu [Ngoai.xlsx]Sheet1!A1.', STEP,
  `Không đọc dữ liệu ngoài. ${ERR}`, 'P4.7.');
add('KB_IMP_B20', 'Công thức vòng', 'Negative', 'P3', PRE,
  'Dòng 2 theo BASE. Cột B tham chiếu chính ô B2.', STEP,
  `Dòng bị từ chối hoặc báo giá trị không đọc được. ${ERR}`, 'P4.7.');
add('KB_IMP_B21', 'File khoảng 1 MB', 'Boundary', 'P2', PRE,
  'File hợp lệ, dung lượng khoảng 1 MB, dòng 2 theo BASE.', STEP,
  'Ghi nhận file được nhận. Nếu dòng hợp lệ thì tạo hồ sơ.', 'P5.2.');
add('KB_IMP_B21', 'File khoảng 100 MB', 'Boundary', 'P2', PRE,
  'File .xlsx khoảng 100 MB, có dòng 2 theo BASE.', STEP,
  'Ghi nhận file được nhận hay bị từ chối, kèm thông báo.', 'P5.2. Chỉ ghi nhận.');
const limits = [
  ['MiB', 200 * 1024 * 1024],
  ['byte thập phân', 200000000],
];
for (const [ten, n] of limits) {
  for (const [nhan, size] of [['nhỏ hơn 1 byte', n - 1], ['đúng mốc', n], ['lớn hơn 1 byte', n + 1]]) {
    add('KB_IMP_B21', `Dung lượng ${nhan} so với mốc 200 MB theo ${ten}`, 'Boundary', 'P1', PRE,
      `File .xlsx có dung lượng ${size} byte. Có dòng 2 theo BASE nếu file còn đọc được.`, STEP,
      'Ghi nhận hệ thống nhận hay từ chối, kèm thông báo. Chưa chấm vì đơn vị 200 MB chưa được chốt. Nếu từ chối thì thông báo phải rõ, không hiện 413 hoặc 500 trần.',
      'Câu 26. Quan sát.');
  }
}
add('KB_IMP_B22', 'File có 22 cột', 'Boundary', 'P3', PRE,
  'Thêm cột V «Cột thêm». Dòng 2 theo BASE, V=giá trị thêm.', STEP,
  'Ghi nhận cột thứ 22 bị bỏ qua hay làm file bị từ chối.', '[CHỐT]. P5.3.');
add('KB_IMP_B22', 'File có 257 cột', 'Boundary', 'P3', PRE,
  'File có 257 cột, 21 cột đầu đúng header. Dòng 2 theo BASE.', STEP,
  'Ghi nhận file được đọc hay bị từ chối.', '[CHỐT]. P5.3.');
add('KB_IMP_B22', 'File có 16384 cột', 'Boundary', 'P3', PRE,
  'File có 16384 cột, 21 cột đầu đúng header. Dòng 2 theo BASE.', STEP,
  'Ghi nhận file được đọc hay bị từ chối. Hệ thống không được treo.', '[CHỐT]. P5.3.');
add('KB_IMP_B23', 'Tên file có dấu tiếng Việt', 'Positive', 'P2', PRE,
  'File tên «QA-AUTOTEST hồ sơ.xlsx». Dòng 2 theo BASE.', STEP,
  'File được nhận. Dòng hợp lệ tạo 1 hồ sơ.', 'P6.3.');
add('KB_IMP_B23', 'Tên file có ký tự đặc biệt', 'Negative', 'P2', PRE,
  'Các file tên chứa #, %, &, khoảng trắng. Dòng 2 theo BASE.', STEP,
  'Ghi nhận từng tên file được nhận hay bị từ chối.', '[CHỐT]. P6.3.');
add('KB_IMP_B23', 'Tên file không có đuôi', 'Negative', 'P2', PRE,
  'File workbook hợp lệ, tên QA-AUTOTEST-khong-duoi, không có .xlsx.', STEP,
  `Ghi nhận file bị từ chối vì không có đuôi .xlsx. ${ERR}`, 'P6.3. [CHỐT].');
add('KB_IMP_B23', 'Tên file rất dài', 'Boundary', 'P3', PRE,
  'Tên file dài 200 ký tự, đuôi .xlsx. Dòng 2 theo BASE.', STEP,
  'Ghi nhận file được nhận hay bị từ chối.', '[CHỐT]. P6.3.');
add('KB_IMP_B23', 'Tên file có emoji', 'Negative', 'P3', PRE,
  'Tên file «QA-AUTOTEST-😀.xlsx». Dòng 2 theo BASE.', STEP,
  'Ghi nhận file được nhận hay bị từ chối.', '[CHỐT]. P6.3.');
add('KB_IMP_B23', 'Upload lại file trùng tên', 'Positive', 'P2', PRE,
  'Hai lần chọn file cùng tên QA-AUTOTEST-trung-ten.xlsx. Lần hai đổi L=QA-AUTOTEST Nội dung lần hai.', STEP,
  'Ghi nhận lần hai được nhận. Kết quả trùng thuộc nhóm K, chỉ quan sát.', 'P6.3. Câu 11.');

const required = [
  ['F', 'Bạn thuộc đối tượng *'],
  ['G', 'Nguồn hồ sơ *'],
  ['I', 'Ngày tiếp nhận *'],
  ['K', 'Lĩnh vực *'],
  ['L', 'Nội dung kiến nghị *'],
  ['S', 'Tình trạng import  *'],
];
for (const [c, name] of required) {
  add('KB_IMP_C01', `Bỏ trống cột ${c}`, 'Negative', 'P1', PRE,
    `${BASE} Riêng cột ${c} để trống.`, STEP,
    `Theo đề xuất câu 1, dòng 2 bị từ chối. ${ERR} Cột được nêu là '${name}'.`,
    'Câu 1. Dev xác nhận từng cột.');
  add('KB_IMP_C04', `Cột ${c} chỉ có dấu cách`, 'Negative', 'P1', PRE,
    `${BASE} Riêng cột ${c} = "   ".`, STEP,
    `Theo đề xuất câu 1, ô bị coi là trống sau trim và dòng bị từ chối. ${ERR}`,
    'Câu 1.');
  add('KB_IMP_C04', `Cột ${c} chỉ có Tab`, 'Negative', 'P1', PRE,
    `${BASE} Riêng cột ${c} chỉ chứa ký tự Tab.`, STEP,
    `Theo đề xuất câu 1, dòng bị từ chối. ${ERR}`, 'Câu 1.');
  add('KB_IMP_C04', `Cột ${c} chỉ có xuống dòng`, 'Negative', 'P1', PRE,
    `${BASE} Riêng cột ${c} chỉ chứa ký tự xuống dòng.`, STEP,
    `Theo đề xuất câu 1, dòng bị từ chối. ${ERR}`, 'Câu 1.');
  add('KB_IMP_C04', `Cột ${c} chỉ có NBSP`, 'Negative', 'P1', PRE,
    `${BASE} Riêng cột ${c} chỉ chứa ký tự NBSP.`, STEP,
    `Theo đề xuất câu 1, dòng bị từ chối. ${ERR}`, 'Câu 1.');
}
add('KB_IMP_C02', 'Bỏ trống F và G trên cùng dòng', 'Negative', 'P1', PRE,
  `${BASE} F=trống, G=trống.`, STEP,
  `Theo đề xuất câu 1, dòng bị từ chối. Ghi nhận báo đủ hai cột hay chỉ cột đầu. ${ERR}`,
  'Câu 1, câu 16.');
add('KB_IMP_C02', 'Bỏ trống I, K và L trên cùng dòng', 'Negative', 'P1', PRE,
  `${BASE} I=trống, K=trống, L=trống.`, STEP,
  `Theo đề xuất câu 1, dòng bị từ chối. Ghi nhận số lỗi được báo. ${ERR}`,
  'Câu 16.');
add('KB_IMP_C03', 'Bỏ trống cả sáu cột bắt buộc', 'Negative', 'P1', PRE,
  `${BASE} F, G, I, K, L, S đều trống.`, STEP,
  `Theo đề xuất câu 1, dòng bị từ chối. Ghi nhận có báo đủ sáu cột. ${ERR}`,
  'Câu 1, câu 16.');
for (const val of ['-', 'N/A', 'null', 'NULL', 'undefined', '0', '.']) {
  add('KB_IMP_C05', `Cột L chứa ${val}`, 'Negative', 'P1', PRE,
    `${BASE} L=${val}.`, STEP,
    `Ghi nhận giá trị ${val} bị coi là trống hay được lưu như nội dung.`,
    'P4.2. [CHỐT].');
}
add('KB_IMP_C06', 'Một dòng thiếu nhiều trường bắt buộc', 'Negative', 'P1', PRE,
  `${BASE} F=trống, L=trống, S=trống.`, STEP,
  'Ghi nhận hệ thống báo đủ lỗi của dòng hay dừng ở lỗi đầu.',
  'Câu 16. [CHỐT].');

const textCols = [
  ['B', 'Tên người kiến nghị'],
  ['E', 'Địa chỉ'],
  ['H', 'Ghi chú nguồn'],
  ['L', 'Nội dung kiến nghị *'],
  ['M', 'Đề xuất'],
  ['N', 'Nội dung kết quả/trả lời'],
  ['O', 'Số văn bản trả lời'],
  ['R', 'Ghi chú nội bộ'],
];
const lengths = [1, 255, 256, 500, 1000, 2000, 4000, 4001, 32767];
for (const [c, name] of textCols) {
  for (const len of lengths) {
    add('KB_IMP_D01', `Đo độ dài ${len} tại cột ${c} bằng tiếng Việt có dấu`, 'Boundary', 'P2', PRE,
      `${BASE} Cột ${c} ('${name}') là chuỗi «ă» lặp lại đủ ${len} ký tự. Với cột B, chuỗi bắt đầu bằng QA-AUTOTEST và phần còn lại là «ă».`,
      STEP,
      `Ghi độ dài đã nhập, hệ thống nhận hay từ chối, và độ dài lưu lại nếu tạo hồ sơ. Không chấm đạt/không đạt theo mốc độ dài.`,
      'Câu 13. Chỉ ghi nhận.');
  }
  add('KB_IMP_D01', `Đo độ dài 256 tại cột ${c} bằng emoji`, 'Boundary', 'P2', PRE,
    `${BASE} Cột ${c} là 128 ký tự «ă» và các emoji để tổng độ dài chuỗi là 256 theo cách đếm ký tự của file.`,
    STEP,
    'Ghi độ dài đã nhập và hành vi quan sát. Không chấm theo mốc độ dài.',
    'Câu 13. Chỉ ghi nhận.');
}
add('KB_IMP_D01', 'Đo nội dung kiến nghị dài 10000 ký tự', 'Boundary', 'P2', PRE,
  `${BASE} L là chuỗi «ă» dài 10000 ký tự, mở đầu bằng QA-AUTOTEST.`, STEP,
  'Ghi hành vi quan sát và độ dài lưu lại nếu tạo hồ sơ.', 'Câu 13. P4.3.');
add('KB_IMP_D01', 'Cột L dài 0 ký tự đã nằm ở case bỏ trống', 'Boundary', 'P2', PRE,
  `${BASE} L=trống.`, STEP,
  'Theo đề xuất câu 1, dòng bị từ chối vì L bắt buộc.', 'Câu 1. Câu 13.');

const typeCases = [
  ['A', 'STT kiểu số 1'],
  ['B', 'Tên kiểu số 12345'],
  ['C', 'Điện thoại kiểu số 912345678'],
  ['D', 'Email kiểu boolean TRUE'],
  ['E', 'Địa chỉ kiểu số 100'],
  ['F', 'Đối tượng kiểu số 1'],
  ['G', 'Nguồn kiểu số 1'],
  ['H', 'Ghi chú nguồn kiểu phần trăm 10%'],
  ['I', 'Ngày tiếp nhận kiểu chữ «hôm nay»'],
  ['J', 'Xã/phường kiểu số 1'],
  ['K', 'Lĩnh vực kiểu số 0'],
  ['L', 'Nội dung kiểu số 999'],
  ['M', 'Đề xuất kiểu boolean FALSE'],
  ['N', 'Nội dung kết quả kiểu tiền tệ'],
  ['O', 'Số văn bản kiểu khoa học 1E+10'],
  ['P', 'Ngày nộp kiểu chữ «ngày mai»'],
  ['Q', 'Công khai kiểu số 1'],
  ['R', 'Ghi chú nội bộ kiểu phần trăm'],
  ['S', 'Tình trạng kiểu số 1'],
  ['T', 'Đơn vị xử lý chính kiểu số 1'],
  ['U', 'Đơn vị phối hợp kiểu số 1'],
];
for (const [c, desc] of typeCases) {
  add('KB_IMP_D02', `Kiểu ô lệch tại cột ${c}`, 'Negative', 'P2', PRE,
    `${BASE} Cột ${c}: ${desc}.`, STEP,
    'Ghi nhận hệ thống đọc giá trị hiển thị, từ chối, hay đổi kiểu.',
    `[CHỐT]. P4.9. Cột ${c}.`);
}
add('KB_IMP_D03', 'Điện thoại và email để trống', 'Positive', 'P2', PRE,
  `${BASE} C=trống, D=trống.`, STEP,
  'Theo đề xuất câu 14, dòng được nhận vì hai cột không bắt buộc. Tạo 1 hồ sơ.',
  'Câu 14.');
for (const [phone, dau] of [['0312345678', '03'], ['0512345678', '05'], ['0712345678', '07'], ['0812345678', '08'], ['0912345678', '09']]) {
  add('KB_IMP_D04', `Điện thoại 10 số đầu ${dau}`, 'Positive', 'P2', PRE,
    `${BASE} C=${phone}. L=QA-AUTOTEST Điện thoại đầu ${dau}.`, STEP,
    'Theo đề xuất câu 14, số điện thoại được nhận. Tạo 1 hồ sơ và giữ số 0 đầu.',
    'Câu 14.');
}
const badPhones = [
  ['09123456', '8 số'],
  ['091234567', '9 số'],
  ['09123456789', '11 số'],
  ['091234567890', '12 số'],
  ['091234567a', 'có chữ'],
  ['+84912345678', '+84'],
  ['84912345678', '84'],
  ['091 234 5678', 'có dấu cách'],
  ['091-234-5678', 'có gạch'],
  ['091.234.5678', 'có chấm'],
  ['0912345678;0987654321', 'nhiều số'],
  ['02123456789', 'số bàn 11 số'],
  ['0000000000', 'toàn số 0'],
  ['١٢٣٤٥٦٧٨٩٠', 'chữ số Ả Rập'],
];
for (const [phone, desc] of badPhones) {
  const chot = ['+84', '84', 'có dấu cách', 'nhiều số', 'số bàn 11 số'].includes(desc);
  add('KB_IMP_D05', `Điện thoại ${desc}`, 'Negative', 'P2', PRE,
    `${BASE} C=${phone}.`, STEP,
    chot ? 'Ghi nhận hệ thống nhận hay từ chối.' : `Theo đề xuất câu 14, giá trị không thuộc nhóm 10 số đầu 03/05/07/08/09 bị từ chối. ${ERR}`,
    chot ? 'Câu 14. [CHỐT].' : 'Câu 14.');
}
add('KB_IMP_D06', 'Điện thoại mất số 0 đầu do ô kiểu Number', 'Negative', 'P2', PRE,
  `${BASE} C là ô Number có giá trị 912345678.`, STEP,
  'Ghi nhận hệ thống từ chối, tự thêm số 0, hay lưu 912345678.',
  'Câu 14. [CHỐT].');
const emails = [
  ['vanaemail.com', 'thiếu @'],
  ['vana@', 'thiếu domain'],
  ['vana@@email.com', 'hai @'],
  ['van a@email.com', 'có khoảng trắng'],
  ['vana@email,com', 'có dấu phẩy'],
  ['vana@email.com;other@email.com', 'nhiều email'],
  ['VANA@EMAIL.COM', 'chữ hoa'],
  ['văna@email.com', 'có dấu tiếng Việt'],
  ['a@b', 'dạng a@b'],
  ['a@b.c', 'dạng a@b.c'],
  ['.@x.com', 'bắt đầu bằng dấu chấm'],
];
for (const [email, desc] of emails) {
  add('KB_IMP_D07', `Email ${desc}`, 'Negative', 'P2', PRE,
    `${BASE} D=${email}.`, STEP,
    `Ghi nhận hệ thống nhận hay từ chối email ${desc}. ${ERR}`,
    'P4.12. [CHỐT] vì quy tắc email chưa được chốt.');
}
add('KB_IMP_D07', 'Email dài hơn 254 ký tự', 'Boundary', 'P2', PRE,
  `${BASE} D=` + 'a'.repeat(250) + '@x.com.', STEP,
  'Ghi độ dài email và hành vi quan sát.', 'Câu 13. P4.12.');
add('KB_IMP_D08', 'Tiếng Việt dạng NFC', 'Positive', 'P2', PRE,
  `${BASE} B=QA-AUTOTEST Nguyễn Văn Ánh, dạng NFC. L=QA-AUTOTEST Nội dung có dấu.`, STEP,
  'Nếu dòng hợp lệ thì tạo hồ sơ và hiển thị đúng dấu.', 'P4.4.');
add('KB_IMP_D08', 'Tiếng Việt dạng NFD', 'Positive', 'P2', PRE,
  `${BASE} B=QA-AUTOTEST Nguyễn, viết dạng tổ hợp NFD. L=QA-AUTOTEST Nội dung NFD.`, STEP,
  'Ghi nhận dấu hiển thị đúng hay bị tách.', '[CHỐT]. P4.4.');
add('KB_IMP_D09', 'Nội dung có emoji', 'Negative', 'P2', PRE,
  `${BASE} L=QA-AUTOTEST Nội dung có emoji 😀.`, STEP,
  'Ghi nhận emoji được lưu và hiển thị lại hay bị từ chối.', '[CHỐT]. P4.4.');
add('KB_IMP_D09', 'Nội dung có chữ Ả Rập', 'Negative', 'P3', PRE,
  `${BASE} L=QA-AUTOTEST Nội dung مرحبا.`, STEP,
  'Ghi nhận nội dung được lưu và hiển thị lại hay bị từ chối.', '[CHỐT]. P4.4.');
add('KB_IMP_D09', 'Nội dung có ký tự full-width', 'Negative', 'P3', PRE,
  `${BASE} B=QA-AUTOTEST Ｎｇｕｙｅｎ.`, STEP,
  'Ghi nhận giá trị được lưu nguyên hay bị đổi.', '[CHỐT]. P4.4.');
add('KB_IMP_D09', 'Nội dung có zero-width space', 'Negative', 'P3', PRE,
  `${BASE} L=QA-AUTOTEST Nội dung có ký tự U+200B ở giữa.`, STEP,
  'Ghi nhận giá trị được lưu hay bị từ chối.', '[CHỐT]. P4.4.');
add('KB_IMP_D10', 'Nội dung có xuống dòng trong ô', 'Negative', 'P2', PRE,
  `${BASE} L chứa hai dòng: QA-AUTOTEST dòng một và QA-AUTOTEST dòng hai.`, STEP,
  'Ghi nhận xuống dòng được giữ khi hiển thị lại.', '[CHỐT]. P4.4.');
add('KB_IMP_D10', 'Nội dung có ký tự điều khiển', 'Negative', 'P2', PRE,
  `${BASE} L=QA-AUTOTEST Nội dung có ký tự U+0001.`, STEP,
  `Ghi nhận hệ thống từ chối hay loại ký tự điều khiển. ${ERR}`, 'P4.4. [CHỐT].');
add('KB_IMP_D10', 'Nội dung có null byte', 'Security', 'P2', PRE,
  `${BASE} L=QA-AUTOTEST Nội dung có ký tự U+0000.`, STEP,
  `Ghi nhận hệ thống từ chối. ${ERR}`, 'P4.4.');
const injections = [
  ['<script>alert(1)</script>', 'script'],
  ['<img src=x onerror=alert(1)>', 'img onerror'],
  ["' OR 1=1 --", 'SQL OR'],
  ["'; DROP TABLE x;--", 'SQL DROP'],
  ['${7*7}', 'template dollar'],
  ['{{7*7}}', 'template ngoặc'],
  ['../../etc/passwd', 'path'],
  ['%00', 'null byte dạng %00'],
];
for (const [payload, desc] of injections) {
  add('KB_IMP_D11', `Nội dung chứa ${desc}`, 'Security', 'P1', PRE,
    `${BASE} L=QA-AUTOTEST ${payload}`, STEP,
    'Nếu dòng được lưu, mở danh sách và chi tiết để kiểm tra nội dung không bị thực thi. Không lộ lỗi nội bộ. Ghi nhận giá trị được lưu nguyên văn hay bị đổi.',
    'P4.5. Câu 27 nếu nội dung bắt đầu bằng ký tự công thức thì áp thêm case công thức.');
}
for (const payload of ['=HYPERLINK("http://x")', "=cmd|' /C calc'!A0", '+QA-AUTOTEST', '-QA-AUTOTEST', '@QA-AUTOTEST', '=1+1']) {
  add('KB_IMP_D12', `Nội dung bắt đầu bằng ký tự công thức: ${payload}`, 'Security', 'P1', PRE,
    `${BASE} L được ghi dạng chuỗi bằng script, giá trị ${payload}.`, STEP,
    'Theo đề xuất câu 27, giá trị được lưu nguyên văn và không bị thực thi khi hiển thị. Nếu có xuất Excel, ô phải được escape.',
    'Câu 27. P4.6.');
}
add('KB_IMP_D13', 'Ô có ghi chú', 'Positive', 'P3', PRE,
  `${BASE} Ô L có comment «ghi chú kiểm thử».`, STEP,
  'Ghi nhận comment không làm dòng bị từ chối. Dòng hợp lệ tạo 1 hồ sơ.', 'P4.8.');
add('KB_IMP_D13', 'Ô có hyperlink', 'Positive', 'P3', PRE,
  `${BASE} Ô B là hyperlink tới https://example.com, chữ hiển thị QA-AUTOTEST Nguyễn Văn A.`, STEP,
  'Ghi nhận hệ thống lưu chữ hiển thị hay địa chỉ liên kết.', '[CHỐT]. P4.8.');
add('KB_IMP_D13', 'Ảnh đè lên ô dữ liệu', 'Negative', 'P3', PRE,
  `${BASE} Chèn một ảnh đè lên vùng dòng 2.`, STEP,
  'Ghi nhận dữ liệu ô vẫn được đọc.', '[CHỐT]. P4.8.');
add('KB_IMP_D14', 'Đối tượng có khoảng trắng đầu cuối', 'Positive', 'P2', PRE,
  `${BASE} F=" Công nhân ".`, STEP,
  'Theo đề xuất câu 4, khoảng trắng đầu cuối được trim và giá trị được nhận.',
  'Câu 4. P4.10.');
add('KB_IMP_D14', 'Đối tượng có khoảng trắng đôi ở giữa', 'Negative', 'P2', PRE,
  `${BASE} F="Công  nhân".`, STEP,
  'Ghi nhận hệ thống từ chối hay vẫn nhận.', '[CHỐT]. P4.10.');
add('KB_IMP_D14', 'Tên có khoảng trắng đầu cuối', 'Positive', 'P2', PRE,
  `${BASE} B="  QA-AUTOTEST Nguyễn Văn A  ".`, STEP,
  'Ghi nhận khoảng trắng được trim hay được giữ khi lưu.', '[CHỐT]. P4.10.');
for (const [stt, desc] of [['1', 'trùng'], ['a', 'chữ'], ['0', 'số 0'], ['-1', 'số âm'], ['', 'rỗng'], ['1.5', 'thập phân']]) {
  add('KB_IMP_D15', `STT ${desc}`, 'Negative', 'P2', PRE,
    `Dòng 2 và dòng 3 theo BASE, L khác nhau: QA-AUTOTEST STT dòng 2 và QA-AUTOTEST STT dòng 3. ${desc === 'trùng' ? 'Cả hai dòng A=1.' : `Dòng 3 A=${stt || 'trống'}.`}`,
    STEP,
    'Theo đề xuất câu 19, STT không làm đổi kết quả import. Ghi nhận nếu hệ thống lưu hoặc từ chối theo STT.',
    'Câu 19. [CHỐT] nếu hành vi khác đề xuất.');
}
add('KB_IMP_D16', 'Các cột không bắt buộc có nội dung', 'Positive', 'P2', PRE,
  `${BASE} H=Ghi chú nguồn kiểm thử; M=Đề xuất kiểm thử; R=Ghi chú nội bộ kiểm thử; E=Xóm 3, Phường Thục Phán; B=QA-AUTOTEST Nguyễn Văn A.`,
  STEP, 'Tạo 1 hồ sơ. Các cột H, M, R, E, B được lưu đúng giá trị đã nhập.', 'Phủ cột tùy chọn.');
add('KB_IMP_D16', 'Các cột không bắt buộc để trống', 'Positive', 'P2', PRE,
  `${BASE} B=trống; E=trống; H=trống; M=trống; R=trống; L=QA-AUTOTEST Nội dung các cột tùy chọn trống.`,
  STEP, 'Ghi nhận dòng được nhận khi B, E, H, M, R trống. Nếu được nhận thì tạo 1 hồ sơ.',
  '[CHỐT] vì cột B không có dấu * nhưng chưa được xác nhận là tùy chọn phía máy chủ.');
add('KB_IMP_D17', 'Số văn bản trả lời có giá trị', 'Positive', 'P2', PRE,
  `${BASE} S=Đã giải quyết tại xã/phường; N=HĐND xã đã xem xét.; O=QĐ số 12/2026; P=2026-05-10; Q=Có.`,
  STEP, 'Ghi nhận hồ sơ được tạo và số văn bản được lưu là QĐ số 12/2026.',
  'Câu 6 còn [CHỐT] với trạng thái này.');
add('KB_IMP_D17', 'Số văn bản trả lời để trống', 'Positive', 'P2', PRE,
  `${BASE} O=trống.`, STEP,
  'Với trạng thái Mới tiếp nhận, ghi nhận dòng được nhận khi O trống.', '[CHỐT].');

add('KB_IMP_E01', 'Ngày dạng text YYYY-MM-DD', 'Positive', 'P1', PRE,
  `${BASE} I=2026-04-10 dạng text.`, STEP,
  'Theo đề xuất câu 10, ngày được nhận. Ngày lưu là 10/04/2026.', 'Câu 10.');
add('KB_IMP_E02', 'Ngày kiểu Date thật', 'Positive', 'P1', PRE,
  `${BASE} I là ô Date ngày 2026-04-10.`, STEP,
  'Theo đề xuất câu 10, ngày được nhận. Ngày lưu là 10/04/2026.', 'Câu 10.');
add('KB_IMP_E03', 'Ngày dạng text DD/MM/YYYY', 'Positive', 'P1', PRE,
  `${BASE} I=10/04/2026 dạng text.`, STEP,
  'Theo đề xuất câu 10, ngày được nhận là 10/04/2026.', 'Câu 10.');
add('KB_IMP_E04', 'Ngày mơ hồ 03/04/2026', 'Negative', 'P1', PRE,
  `${BASE} I=03/04/2026 dạng text.`, STEP,
  'Ghi nhận hệ thống lưu 03/04/2026 hay 04/03/2026.', 'Câu 10. Ghi nhận thực tế.');
add('KB_IMP_E05', 'Ngày dạng số 46000', 'Negative', 'P2', PRE,
  `${BASE} I là ô General chứa số 46000.`, STEP,
  'Ghi nhận hệ thống đổi 46000 thành ngày hay từ chối.', 'Câu 10. [CHỐT].');
for (const d of ['31/04/2026', '30/02/2026', '29/02/2025', '00/00/0000', '2026-13-45']) {
  add('KB_IMP_E06', `Ngày không tồn tại ${d}`, 'Negative', 'P1', PRE,
    `${BASE} I=${d}.`, STEP,
    `Ngày bị từ chối. ${ERR} Cột 'Ngày tiếp nhận *'.`, 'P4.13.');
}
add('KB_IMP_E07', 'Ngày tiếp nhận sau ngày máy chủ', 'Negative', 'P1', PRE,
  `${BASE} I=2026-12-12. Ngày chạy dự kiến 2026-12-11; khi chạy thật lấy ngày máy chủ và đặt I là ngày kế tiếp.`, STEP,
  'Theo đề xuất câu 9, ngày tiếp nhận tương lai bị từ chối.', 'Câu 9.');
add('KB_IMP_E08', 'Ngày tiếp nhận đúng ngày máy chủ', 'Boundary', 'P1', PRE,
  `${BASE} I bằng ngày máy chủ lúc chạy, dạng YYYY-MM-DD.`, STEP,
  'Ghi nhận ngày bằng hôm nay được nhận. Theo đề xuất câu 9, chỉ ngày tương lai bị từ chối.',
  'Câu 9. Biên ngày hiện tại.');
add('KB_IMP_E08', 'Ngày tiếp nhận trước ngày máy chủ một ngày', 'Boundary', 'P1', PRE,
  `${BASE} I bằng ngày máy chủ trừ 1, dạng YYYY-MM-DD.`, STEP,
  'Ngày quá khứ gần được nhận nếu các cột khác hợp lệ.', 'Câu 9.');
for (const d of ['-1', '0', '1/1/1900', '1899-12-31', '9999-12-31', '10/04/26', '10-04-2026', 'April 10', 'hôm nay']) {
  add('KB_IMP_E09', `Ngày tiếp nhận ${d}`, 'Negative', 'P2', PRE,
    `${BASE} I=${d}.`, STEP,
    `Ghi nhận hệ thống nhận hay từ chối giá trị ${d}. ${ERR}`,
    'P4.13. [CHỐT].');
}
add('KB_IMP_E10', 'Ngày nộp nhỏ hơn ngày tiếp nhận', 'Negative', 'P1', PRE,
  `${BASE} S=Đã giải quyết tại xã/phường; I=2026-05-10; N=Nội dung kết quả; O=QĐ số 12/2026; P=2026-04-10.`,
  STEP, 'Theo đề xuất câu 9, dòng bị từ chối vì ngày nộp nhỏ hơn ngày tiếp nhận.', 'Câu 9.');
add('KB_IMP_E11', 'Ngày nộp bằng ngày tiếp nhận', 'Boundary', 'P1', PRE,
  `${BASE} S=Đã giải quyết tại xã/phường; I=2026-05-10; N=Nội dung kết quả; O=QĐ số 12/2026; P=2026-05-10.`,
  STEP, 'Theo đề xuất câu 9, ngày nộp bằng ngày tiếp nhận được nhận.', 'Câu 9.');
add('KB_IMP_E11', 'Ngày nộp sau ngày tiếp nhận một ngày', 'Boundary', 'P1', PRE,
  `${BASE} S=Đã giải quyết tại xã/phường; I=2026-05-10; N=Nội dung kết quả; O=QĐ số 12/2026; P=2026-05-11.`,
  STEP, 'Theo đề xuất câu 9, ngày nộp sau ngày tiếp nhận được nhận.', 'Câu 9.');
add('KB_IMP_E12', 'Ngày nộp ở tương lai', 'Negative', 'P2', PRE,
  `${BASE} S=Đã giải quyết tại xã/phường; I=2026-04-10; N=Nội dung kết quả; O=QĐ số 12/2026; P=2026-12-31.`,
  STEP, 'Ghi nhận hệ thống nhận hay từ chối ngày nộp tương lai.', 'Câu 9. [CHỐT].');
for (const t of ['00:00', '00:30', '23:30', '23:59:59']) {
  add('KB_IMP_E13', `Ngày tiếp nhận kèm giờ ${t}`, 'Boundary', 'P2', PRE,
    `${BASE} I=2026-04-10 ${t}.`, STEP,
    'Theo đề xuất câu 28, ngày lưu vẫn là 10/04/2026, không bị lùi thành 09/04/2026.',
    'Câu 28.');
}
add('KB_IMP_E13', 'Ngày serial có phần thập phân', 'Boundary', 'P2', PRE,
  `${BASE} I là số serial của 2026-04-10 kèm phần giờ 00:30.`, STEP,
  'Theo đề xuất câu 28, ngày lưu vẫn là 10/04/2026. Ghi nhận nếu serial bị từ chối.',
  'Câu 28. Câu 10 với serial còn [CHỐT].');
add('KB_IMP_E14', 'Có ngày nộp nhưng ngày tiếp nhận trống', 'Negative', 'P2', PRE,
  `${BASE} I=trống; P=2026-05-10.`, STEP,
  `Theo đề xuất câu 1, dòng bị từ chối vì thiếu ngày tiếp nhận. ${ERR}`, 'P4.13. Câu 1.');
add('KB_IMP_E14', 'Có ngày nộp nhưng không có nội dung trả lời', 'Negative', 'P2', PRE,
  `${BASE} P=2026-05-10; N=trống.`, STEP,
  'Ghi nhận hệ thống nhận hay từ chối tổ hợp này.', '[CHỐT]. P4.13.');

nguon.forEach((v, i) => {
  add('KB_IMP_F01', `Nguồn hợp lệ: ${v}`, 'Positive', 'P1', PRE,
    `${BASE} G=${v}. L=QA-AUTOTEST Nguồn ${i + 1}.`, STEP,
    `Dòng được nhận. Cột nguồn lưu đúng «${v}».`, 'Phủ đủ 5 nguồn.');
});
tinhTrang.forEach((v) => {
  const resolved = v === 'Đã giải quyết tại xã/phường';
  const assigned = v === 'Đã giao sở/ngành';
  add('KB_IMP_F02', `Tình trạng hợp lệ: ${v}`, 'Positive', 'P1', PRE,
    `${BASE} S=${v}. L=QA-AUTOTEST Tình trạng ${v}. ${resolved ? 'N=HĐND xã đã xem xét.; O=QĐ số 12/2026; P=2026-05-10; Q=Có.' : ''} ${assigned ? 'T=Sở Xây dựng; U=Sở Nội vụ.' : ''}`,
    STEP,
    `Dòng được nhận với tình trạng «${v}». Bước xử lý và đơn vị giữ ghi nhận, chờ bảng BA câu 8.`,
    'Phủ đủ 8 tình trạng. Câu 8.');
});
doiTuong.forEach((v, i) => {
  add('KB_IMP_F03', `Đối tượng hợp lệ: ${v}`, 'Positive', 'P1', PRE,
    `${BASE} F=${v}. L=QA-AUTOTEST Đối tượng ${i + 1}.`, STEP,
    `Dòng được nhận. Đối tượng lưu đúng «${v}».`, 'Phủ đủ 9 đối tượng.');
});
congKhai.forEach((v) => {
  add('KB_IMP_F04', `Công khai Dashboard hợp lệ: ${v}`, 'Positive', 'P1', PRE,
    `${BASE} Q=${v}. L=QA-AUTOTEST Công khai ${v}.`, STEP,
    `Dòng được nhận. Giá trị công khai lưu là «${v}». Việc hiện Dashboard kiểm ở nhóm J.`,
    'Phủ Có và Không.');
});
linhVuc.forEach((v, i) => {
  add('KB_IMP_F05', `Lĩnh vực hợp lệ: ${v}`, 'Positive', 'P1', PRE,
    `${BASE} K=${v}. L=QA-AUTOTEST Lĩnh vực ${i + 1}.`, STEP,
    `Theo đề xuất câu 3, chuỗi đầy đủ được nhận. Lĩnh vực lưu đúng «${v}».`,
    'Phủ LV00–LV16 trên mẫu production.');
});
xa.forEach((v, i) => {
  add('KB_IMP_F06', `Xã/phường hợp lệ: ${v}`, 'Positive', 'P2', PRE,
    `${BASE} J=${v}. L=QA-AUTOTEST Xã ${i + 1}.`, STEP,
    `Dòng được nhận. Xã/phường lưu đúng «${v}».`, 'Phủ đủ 56 giá trị.');
});
donVi.forEach((v, i) => {
  add('KB_IMP_F07', `Đơn vị xử lý chính hợp lệ: ${v}`, 'Positive', 'P2', PRE,
    `${BASE} S=Đã giao sở/ngành; T=${v}; L=QA-AUTOTEST Đơn vị ${i + 1}.`, STEP,
    `Dòng được nhận. Đơn vị xử lý chính lưu đúng «${v}».`, 'Phủ đủ 189 giá trị.');
});
add('KB_IMP_F08', 'Đối tượng viết thường', 'Positive', 'P1', PRE,
  `${BASE} F=công nhân.`, STEP,
  'Theo đề xuất câu 4, giá trị được nhận vì không phân biệt hoa/thường. Ghi nhận hành vi thực tế.',
  'Câu 4. Bẫy 1.');
add('KB_IMP_F08', 'Nguồn viết thường', 'Positive', 'P1', PRE,
  `${BASE} G=công dân gửi trực tiếp.`, STEP,
  'Theo đề xuất câu 4, giá trị được nhận sau khi bỏ phân biệt hoa/thường. Ghi nhận hành vi thực tế.',
  'Câu 4.');
add('KB_IMP_F09', 'Đối tượng thiếu dấu tiếng Việt', 'Negative', 'P1', PRE,
  `${BASE} F=Cong nhan.`, STEP,
  'Theo đề xuất câu 4, giá trị thiếu dấu bị từ chối.', 'Câu 4.');
add('KB_IMP_F10', 'Nguồn không có trong danh mục', 'Negative', 'P1', PRE,
  `${BASE} G=Nguồn không tồn tại.`, STEP,
  `Dòng bị từ chối. ${ERR} Cột 'Nguồn hồ sơ *'.`, 'P4.15.');
add('KB_IMP_F10', 'Tình trạng gần giống nhưng sai một ký tự', 'Negative', 'P1', PRE,
  `${BASE} S=Mới tiếp nhậnn.`, STEP,
  `Dòng bị từ chối. ${ERR}`, 'P4.15.');
add('KB_IMP_F10', 'Lĩnh vực không có trong danh mục', 'Negative', 'P1', PRE,
  `${BASE} K=LV99 - Không tồn tại.`, STEP,
  `Dòng bị từ chối. ${ERR}`, 'P4.15.');
add('KB_IMP_F11', 'Lĩnh vực a - a', 'Negative', 'P1', PRE,
  `${BASE} K=a - a.`, STEP,
  'Ghi nhận hệ thống nhận hay từ chối, và đối chiếu danh mục hệ thống trên môi trường chạy. Không ghi kết quả này là dữ liệu đạt.',
  'Bẫy 3. Câu 22.');
add('KB_IMP_F11', 'Lĩnh vực aaa - aaa', 'Negative', 'P1', PRE,
  `${BASE} K=aaa - aaa.`, STEP,
  'Ghi nhận hệ thống nhận hay từ chối. Không ghi kết quả này là dữ liệu đạt.',
  'Bẫy 3. Câu 22.');
add('KB_IMP_F12', 'Tên đơn vị trùng nếu danh mục lúc chạy có tên trùng', 'Negative', 'P2', PRE,
  'Đọc danh mục đơn vị lúc chạy. Nếu có hai đơn vị cùng tên thì nhập đúng tên đó vào cột T.', STEP,
  'Nếu không có tên trùng thì ghi N/A, không bịa tên. Nếu có, ghi nhận hệ thống map vào đơn vị nào.',
  '[CHỐT].');
add('KB_IMP_F13', 'Import mẫu đã tải trước khi danh mục đổi', 'Negative', 'P2', PRE,
  'Chỉ thực hiện khi môi trường test cho phép đổi danh mục và người chạy có quyền. Nếu không, ghi BLOCKED.',
  STEP,
  'Ghi nhận file cũ còn được nhận theo danh mục hiện tại hay bị từ chối.',
  'Không tự đổi dữ liệu dùng chung khi chưa được phép.');
add('KB_IMP_F14', 'Mẫu công nhân;phụ nữ viết thường', 'Negative', 'P1', PRE,
  `${BASE} F=công nhân;phụ nữ.`, STEP,
  'Theo đề xuất câu 4 và câu 5, dấu ; được tách và từng giá trị được nhận nếu không phân biệt hoa/thường. Ghi nhận hành vi thực tế.',
  'Bẫy 1. Câu 4.');
add('KB_IMP_F14', 'Mẫu nông dân viết thường', 'Negative', 'P1', PRE,
  `${BASE} F=nông dân.`, STEP,
  'Theo đề xuất câu 4, giá trị được nhận nếu không phân biệt hoa/thường. Ghi nhận hành vi thực tế.',
  'Bẫy 1.');
add('KB_IMP_F14', 'Mẫu Người cao tuổi;cựu chiến binh', 'Negative', 'P1', PRE,
  `${BASE} F=Người cao tuổi;cựu chiến binh.`, STEP,
  'Theo đề xuất câu 4, giá trị được nhận nếu không phân biệt hoa/thường. Ghi nhận hành vi thực tế.',
  'Bẫy 1.');
add('KB_IMP_F14', 'Xã/phường HĐND Phường Thục Phán', 'Negative', 'P1', PRE,
  `${BASE} J=HĐND Phường Thục Phán.`, STEP,
  `Giá trị không có trong danh mục xã/phường thụ lý nên bị từ chối. ${ERR}`,
  'Bẫy 1.');
add('KB_IMP_F14', 'Đơn vị phối hợp Sở Tài nguyên và Môi trường Cao Bằng', 'Negative', 'P1', PRE,
  `${BASE} U=Sở Tài nguyên và Môi trường Cao Bằng.`, STEP,
  'Theo đề xuất câu 23, giá trị bị từ chối vì không khớp danh mục và không tự bỏ hậu tố.',
  'Bẫy 1. Câu 23. [CHỐT] hành vi thực tế.');
add('KB_IMP_F15', 'Lĩnh vực CHƯA PHÂN LOẠI', 'Negative', 'P1', PRE,
  `${BASE} K=CHƯA PHÂN LOẠI.`, STEP,
  'Ghi nhận hệ thống map sang LV00 hay từ chối.', 'Bẫy 2. Câu 3. [CHỐT].');
add('KB_IMP_F15', 'Lĩnh vực tên viết hoa không kèm mã', 'Negative', 'P1', PRE,
  `${BASE} K=SẢN XUẤT NÔNG, LÂM NGHIỆP VÀ XÂY DỰNG NÔNG THÔN MỚI.`, STEP,
  'Ghi nhận hệ thống map sang LV01 hay từ chối.', 'Bẫy 2. Câu 3. [CHỐT].');
for (const v of ['LV00', 'Chưa phân loại', 'CHƯA PHÂN LOẠI', 'chưa phân loại', 'LV00 -  Chưa phân loại']) {
  add('KB_IMP_F16', `Biến thể lĩnh vực ${v}`, 'Negative', 'P1', PRE,
    `${BASE} K=${v}. L=QA-AUTOTEST Biến thể ${v}.`, STEP,
    'Ghi nhận hệ thống nhận hay từ chối biến thể này.', 'Câu 3. [CHỐT].');
}
add('KB_IMP_F17', 'Lĩnh vực LV04 có dấu phẩy và chấm phẩy', 'Positive', 'P1', PRE,
  `${BASE} K=LV04 - Cải cách hành chính; cải thiện, nâng cao năng lực cạnh tranh và khuyến khích phát triển kinh tế tư nhân, kinh tế tập thể.`,
  STEP, 'Lĩnh vực được nhận nguyên một giá trị, không bị tách theo dấu , hoặc ;.', 'Câu 3.');
add('KB_IMP_F17', 'Lĩnh vực LV14 có dấu phẩy và chấm phẩy', 'Positive', 'P1', PRE,
  `${BASE} K=LV14 - Quản lý tài nguyên, môi trường; phòng chống thiên tai, ứng phó với biến đổi khí hậu.`,
  STEP, 'Lĩnh vực được nhận nguyên một giá trị, không bị tách theo dấu , hoặc ;.', 'Câu 3.');
for (const [c, v] of [['G', 'TXCT'], ['K', 'LV01'], ['K', 'LV00'], ['S', 'NEW']]) {
  add('KB_IMP_F18', `Ghi mã ${v} tại cột ${c}`, 'Negative', 'P2', PRE,
    `${BASE} Cột ${c}=${v}.`, STEP,
    `Ghi nhận hệ thống nhận mã hay từ chối. ${ERR}`, '[CHỐT]. P4.15.');
}
for (const v of ['Yes', '1', 'true', 'có ', 'CÓ']) {
  add('KB_IMP_F19', `Công khai Dashboard = ${v}`, 'Negative', 'P2', PRE,
    `${BASE} Q=${v}.`, STEP,
    `Ghi nhận hệ thống nhận hay từ chối giá trị ${v}.`, '[CHỐT]. P4.15.');
}
add('KB_IMP_F20', 'Giá trị giả thêm vào sheet DanhMuc', 'Negative', 'P1', PRE,
  'Thêm «QA-AUTOTEST Lĩnh vực giả» vào cột DM_LINH_VUC. Dòng 2 theo BASE, K=QA-AUTOTEST Lĩnh vực giả.',
  STEP, 'Theo đề xuất câu 22, giá trị giả bị từ chối vì không có trong danh mục hệ thống.', 'Câu 22.');
add('KB_IMP_F21', 'Mẫu production không chứa a - a', 'Positive', 'P1', PRE,
  'Mẫu production tải ngày 2026-12-11 và mẫu production tải lúc chạy.',
  '1. Mở sheet DanhMuc. 2. Tìm «a - a» và «aaa - aaa».',
  'Không có hai giá trị này trên mẫu production.', 'Câu 22.');
for (const v of ['Sở Tài chính Cao Bằng', 'Sở Xây dựng Cao Bằng', 'Sở Nội vụ Cao Bằng', 'Sở Tài nguyên và Môi trường Cao Bằng']) {
  add('KB_IMP_F22', `Đơn vị có hậu tố: ${v}`, 'Negative', 'P1', PRE,
    `${BASE} S=Đã giao sở/ngành; T=${v}.`, STEP,
    'Theo đề xuất câu 23, giá trị bị từ chối vì không tự bỏ hậu tố. Ghi nhận hành vi thực tế.',
    'Câu 23. [CHỐT]. Bẫy 1.');
}
add('KB_IMP_F23', 'Sao chép 5 dòng mẫu sang sheet import', 'Negative', 'P2', PRE,
  'Chép 5 dòng TinhHuong_Mau vào HoSo_Import, giữ nguyên giá trị mẫu.', STEP,
  'Ghi nhận từng dòng được nhận hay bị từ chối vì giá trị lệch danh mục. Validation #REF! thuộc sheet mẫu, không phải điều kiện để dòng được lưu.',
  'Bẫy 5.');
add('KB_IMP_F24', 'STT và ngày dạng chuỗi như mẫu', 'Positive', 'P1', PRE,
  `${BASE} A là text 1. I là text 2026-04-10.`, STEP,
  'Dòng được nhận khi các cột bắt buộc hợp lệ. Ngày lưu là 10/04/2026.', 'Bẫy 4.');

add('KB_IMP_G01', 'Một đối tượng và một đơn vị phối hợp', 'Positive', 'P1', PRE,
  `${BASE} F=Công nhân; U=Sở Nội vụ.`, STEP,
  'Dòng được nhận. F lưu Công nhân. U lưu Sở Nội vụ.', 'Bẫy 6.');
add('KB_IMP_G02', 'Nhiều đối tượng cách nhau bằng dấu chấm phẩy không có khoảng trắng', 'Positive', 'P1', PRE,
  `${BASE} F=Công nhân;Phụ nữ.`, STEP,
  'Theo đề xuất câu 5, hai giá trị được nhận.', 'Câu 5.');
add('KB_IMP_G03', 'Nhiều đơn vị phối hợp cách nhau bằng dấu chấm phẩy có khoảng trắng', 'Positive', 'P1', PRE,
  `${BASE} U=Sở Nội vụ; Sở Tài chính.`, STEP,
  'Theo đề xuất câu 5, hai giá trị được nhận sau trim.', 'Câu 5.');
add('KB_IMP_G04', 'Nhiều đối tượng cách nhau bằng dấu phẩy', 'Negative', 'P1', PRE,
  `${BASE} F=Công nhân,Phụ nữ.`, STEP,
  'Theo đề xuất câu 5, dấu phẩy không phải dấu phân tách hợp lệ nên dòng bị từ chối.', 'Câu 5.');
add('KB_IMP_G04', 'Nhiều đối tượng cách nhau bằng dấu gạch đứng', 'Negative', 'P1', PRE,
  `${BASE} F=Công nhân|Phụ nữ.`, STEP,
  'Theo đề xuất câu 5, dấu | bị coi là sai. Ghi nhận nếu hệ thống nhận dấu này theo gợi ý trên file.',
  'Câu 5.');
add('KB_IMP_G05', 'Đối tượng bị lặp', 'Negative', 'P2', PRE,
  `${BASE} F=Nông dân;Nông dân.`, STEP,
  'Ghi nhận hệ thống nhận một lần, giữ hai lần, hay từ chối.', '[CHỐT]. P4.15.');
add('KB_IMP_G06', 'Một đối tượng đúng và một đối tượng sai', 'Negative', 'P1', PRE,
  `${BASE} F=Công nhân;Không tồn tại.`, STEP,
  `Dòng bị từ chối vì một giá trị sai. ${ERR}`, 'Bẫy 6.');
add('KB_IMP_G07', 'Đối tượng cắt cụt phụ n', 'Negative', 'P1', PRE,
  `${BASE} F=công nhân;phụ n.`, STEP,
  `Dòng bị từ chối vì «phụ n» không có trong danh mục. ${ERR}`, 'Bẫy 1. Bẫy 6.');
add('KB_IMP_G08', 'Hai dấu chấm phẩy liên tiếp', 'Negative', 'P2', PRE,
  `${BASE} F=Công nhân;;Phụ nữ.`, STEP,
  'Ghi nhận hệ thống bỏ phần rỗng hay từ chối.', '[CHỐT]. P4.15.');
add('KB_IMP_G08', 'Dấu chấm phẩy ở đầu', 'Negative', 'P2', PRE,
  `${BASE} F=;Công nhân.`, STEP,
  'Ghi nhận hệ thống bỏ dấu đầu hay từ chối.', '[CHỐT].');
add('KB_IMP_G08', 'Dấu chấm phẩy ở cuối', 'Negative', 'P2', PRE,
  `${BASE} F=Công nhân;.`, STEP,
  'Ghi nhận hệ thống bỏ dấu cuối hay từ chối.', '[CHỐT].');
add('KB_IMP_G09', 'Nhiều đối tượng cách nhau bằng dấu gạch chéo', 'Negative', 'P2', PRE,
  `${BASE} F=Công nhân/Phụ nữ.`, STEP,
  `Theo đề xuất câu 5, dấu này không được tách thành hai giá trị hợp lệ. ${ERR}`, 'P4.15.');
add('KB_IMP_G09', 'Nhiều đối tượng cách nhau bằng xuống dòng', 'Negative', 'P2', PRE,
  `${BASE} F gồm Công nhân, xuống dòng, Phụ nữ.`, STEP,
  'Ghi nhận hệ thống nhận hay từ chối.', '[CHỐT]. P4.15.');
add('KB_IMP_G10', 'Cả 9 đối tượng trong một ô', 'Boundary', 'P2', PRE,
  `${BASE} F=${doiTuong.join(';')}.`, STEP,
  'Theo đề xuất câu 5, cả 9 giá trị được nhận.', 'Câu 5.');
add('KB_IMP_G10', '50 đơn vị phối hợp trong một ô', 'Boundary', 'P2', PRE,
  `${BASE} U gồm 50 tên đầu tiên của danh mục đơn vị, cách nhau bằng dấu chấm phẩy.`, STEP,
  'Ghi nhận hệ thống nhận hay từ chối 50 giá trị.', '[CHỐT].');
add('KB_IMP_G10', 'Ô phối hợp rất dài', 'Boundary', 'P2', PRE,
  `${BASE} U là chuỗi Sở Nội vụ lặp lại đến 4000 ký tự, cách nhau bằng dấu chấm phẩy.`, STEP,
  'Ghi độ dài và hành vi quan sát.', 'Câu 13.');
add('KB_IMP_G11', 'Đơn vị phối hợp trùng đơn vị xử lý chính', 'Negative', 'P2', PRE,
  `${BASE} S=Đã giao sở/ngành; T=Sở Xây dựng; U=Sở Xây dựng.`, STEP,
  'Ghi nhận hệ thống nhận hay từ chối khi U chứa chính T.', '[CHỐT]. P4.16.');

const happy = [
  ['Mới tiếp nhận', `${BASE}`],
  ['Đang xử lý tại xã/phường', `${BASE} F=Công nhân;Phụ nữ; G=Công dân gửi trực tiếp; H=TXCT phiên 15/05/2026; I=2026-05-15; J=Ủy ban MTTQ Việt Nam Phường Thục Phán; K=LV01 - Sản xuất nông, lâm nghiệp và xây dựng nông thôn mới; L=QA-AUTOTEST Khu vực gần nhà máy có mùi hôi nặng ảnh hưởng sức khỏe người dân.; M=trống; Q=Không; R=Cần phối hợp Sở TN&MT; S=Đang xử lý tại xã/phường; U=Sở Nông nghiệp và Môi trường.`],
  ['Đã giải quyết tại xã/phường', `${BASE} F=Công nhân;Phụ nữ; K=LV00 - Chưa phân loại; N=HĐND xã đã xem xét và đề nghị UBND cấp GCN.; O=QĐ số 12/2026; P=2026-05-10; Q=Có; S=Đã giải quyết tại xã/phường.`],
  ['MTTQ tỉnh tiếp nhận', `${BASE} S=MTTQ tỉnh tiếp nhận; L=QA-AUTOTEST Hồ sơ MTTQ tỉnh tiếp nhận.`],
  ['Đã nộp lên HĐND tỉnh', `${BASE} F=Công nhân;Phụ nữ; H=TXCT phiên 20/05/2026; I=2026-05-20; M=Bồi thường đầy đủ; Q=Không; R=Phức tạp, cần cấp tỉnh xử lý; S=Đã nộp lên HĐND tỉnh; L=QA-AUTOTEST Đề nghị xem xét mức hỗ trợ thiệt hại do thiên tai năm 2025.`],
  ['Đã trình UBND tỉnh', `${BASE} F=Nông dân; G=Công dân gửi trực tiếp; I=2026-05-25; J=trống; K=LV01 - Sản xuất nông, lâm nghiệp và xây dựng nông thôn mới; L=QA-AUTOTEST Đề nghị xem xét chính sách hỗ trợ doanh nghiệp vừa và nhỏ trên địa bàn tỉnh.; Q=Không; R=Hồ sơ cấp tỉnh; S=Đã trình UBND tỉnh; U=Sở Tài chính.`],
  ['Đã giao sở/ngành', `${BASE} F=Người cao tuổi;Cựu chiến binh; I=2026-06-01; J=trống; K=LV00 - Chưa phân loại; L=QA-AUTOTEST Kiến nghị về quy hoạch sử dụng đất vùng biên giới tại xã Quảng Hưng.; Q=Không; R=Giao đa ngành; S=Đã giao sở/ngành; T=Sở Xây dựng; U=Sở Nông nghiệp và Môi trường; Sở Nội vụ.`],
  ['Đã trình trung ương', `${BASE} S=Đã trình trung ương; L=QA-AUTOTEST Hồ sơ đã trình trung ương.`],
];
happy.forEach(([st, data], i) => {
  add('KB_IMP_H01', `Luồng thành công tình trạng ${st}`, 'Positive', 'P1', PRE, data, STEP,
    `Tạo 1 hồ sơ từ dòng hợp lệ. Tình trạng nhập là «${st}». Bước xử lý, đơn vị đang giữ và trạng thái trên danh sách được ghi lại, chờ bảng BA câu 8.`,
    `Hạnh phúc ${i + 1}/8. Giá trị mẫu đã sửa cho khớp danh mục.`);
});
const missingSets = [
  ['N', 'N=trống; O=QĐ số 12/2026; P=2026-05-10'],
  ['O', 'N=Nội dung kết quả; O=trống; P=2026-05-10'],
  ['P', 'N=Nội dung kết quả; O=QĐ số 12/2026; P=trống'],
  ['N và O', 'N=trống; O=trống; P=2026-05-10'],
  ['N và P', 'N=trống; O=QĐ số 12/2026; P=trống'],
  ['O và P', 'N=Nội dung kết quả; O=trống; P=trống'],
  ['N, O và P', 'N=trống; O=trống; P=trống'],
];
for (const [name, data] of missingSets) {
  add('KB_IMP_H02', `Đã giải quyết tại xã/phường thiếu ${name}`, 'Negative', 'P1', PRE,
    `${BASE} S=Đã giải quyết tại xã/phường; ${data}.`, STEP,
    'Ghi nhận dòng được nhận hay bị từ chối.', 'Câu 6. [CHỐT].');
}
add('KB_IMP_H03', 'Mới tiếp nhận nhưng có kết quả, số văn bản và ngày nộp', 'Negative', 'P2', PRE,
  `${BASE} S=Mới tiếp nhận; N=Nội dung kết quả; O=QĐ số 12/2026; P=2026-05-10.`, STEP,
  'Ghi nhận dòng được nhận hay bị từ chối.', 'Câu 6. [CHỐT].');
add('KB_IMP_H04', 'Đã giao sở/ngành để trống đơn vị xử lý chính', 'Negative', 'P1', PRE,
  `${BASE} S=Đã giao sở/ngành; T=trống.`, STEP,
  'Theo đề xuất câu 7, dòng bị từ chối vì thiếu cột T.', 'Câu 7.');
add('KB_IMP_H04', 'Đã giao sở/ngành có đơn vị xử lý chính', 'Positive', 'P1', PRE,
  `${BASE} S=Đã giao sở/ngành; T=Sở Xây dựng.`, STEP,
  'Dòng được nhận. Đơn vị xử lý chính là Sở Xây dựng.', 'Câu 7.');
for (const st of ['Đã trình UBND tỉnh', 'Đã trình trung ương']) {
  add('KB_IMP_H05', `${st} để trống đơn vị xử lý chính`, 'Negative', 'P2', PRE,
    `${BASE} S=${st}; T=trống.`, STEP, 'Ghi nhận dòng được nhận hay bị từ chối.', 'Câu 7. [CHỐT].');
  add('KB_IMP_H05', `${st} có đơn vị xử lý chính`, 'Positive', 'P2', PRE,
    `${BASE} S=${st}; T=UBND tỉnh Cao Bằng.`, STEP, 'Ghi nhận dòng được nhận hay bị từ chối.', 'Câu 7. [CHỐT].');
}
add('KB_IMP_H06', 'Đã nộp lên HĐND tỉnh để trống đơn vị xử lý chính', 'Positive', 'P2', PRE,
  `${BASE} S=Đã nộp lên HĐND tỉnh; T=trống.`, STEP,
  'Ghi nhận dòng được nhận hay bị từ chối.', '[CHỐT].');
for (const st of tinhTrang) {
  for (const field of ['J', 'U']) {
    add('KB_IMP_H07', `${st} để trống cột ${field}`, 'Negative', 'P2', PRE,
      `${BASE} S=${st}; ${field}=trống. ${st === 'Đã giao sở/ngành' ? 'T=Sở Xây dựng.' : ''} ${st === 'Đã giải quyết tại xã/phường' ? 'N=Nội dung kết quả; O=QĐ số 12/2026; P=2026-05-10.' : ''}`,
      STEP, 'Ghi nhận dòng được nhận hay bị từ chối.', 'Bảng quyết định. [CHỐT] nếu chưa có đề xuất.');
  }
}
add('KB_IMP_H08', 'Mới tiếp nhận đã có đủ kết quả', 'Negative', 'P2', PRE,
  `${BASE} S=Mới tiếp nhận; N=Nội dung kết quả; O=QĐ số 12/2026; P=2026-05-10.`, STEP,
  'Ghi nhận dòng được nhận hay bị từ chối.', '[CHỐT]. P4.17.');
add('KB_IMP_H09', 'Đang xử lý tại xã/phường để trống xã/phường thụ lý', 'Negative', 'P2', PRE,
  `${BASE} S=Đang xử lý tại xã/phường; J=trống.`, STEP,
  'Ghi nhận dòng được nhận hay bị từ chối.', '[CHỐT]. P4.17.');
add('KB_IMP_H10', 'Địa chỉ và xã/phường thụ lý khác nhau', 'Negative', 'P3', PRE,
  `${BASE} E=Xã Đình Phong; J=Ủy ban MTTQ Việt Nam Phường Thục Phán.`, STEP,
  'Ghi nhận dòng được nhận hay bị từ chối.', '[CHỐT]. P4.17.');
add('KB_IMP_H11', 'Nguồn TXCT và ghi chú nguồn trống', 'Positive', 'P3', PRE,
  `${BASE} G=Tiếp xúc cử tri (TXCT); H=trống.`, STEP,
  'Ghi nhận dòng được nhận khi ghi chú nguồn trống.', '[CHỐT]. P4.17.');
add('KB_IMP_H12', 'Đơn vị phối hợp toàn giá trị sai', 'Negative', 'P2', PRE,
  `${BASE} U=Đơn vị không tồn tại; Đơn vị sai thứ hai.`, STEP,
  `Dòng bị từ chối. ${ERR}`, 'P4.16.');
add('KB_IMP_H12', 'Có đơn vị xử lý chính khi trạng thái mới tiếp nhận', 'Positive', 'P2', PRE,
  `${BASE} S=Mới tiếp nhận; T=Sở Xây dựng.`, STEP,
  'Ghi nhận dòng được nhận hay bị từ chối.', '[CHỐT]. P4.16.');

add('KB_IMP_I01', 'File toàn dòng hợp lệ', 'Positive', 'P1', PRE,
  'Dòng 2 theo BASE, L=QA-AUTOTEST Hợp lệ 1. Dòng 3 theo BASE, B=QA-AUTOTEST Trần Thị B, L=QA-AUTOTEST Hợp lệ 2.',
  STEP, 'Theo đề xuất câu 2, tạo 2 hồ sơ. Số lỗi bằng 0.', 'Câu 2.');
add('KB_IMP_I02', 'File toàn dòng lỗi', 'Negative', 'P1', PRE,
  'Dòng 2 theo BASE nhưng F=trống, L=QA-AUTOTEST Lỗi 1. Dòng 3 theo BASE nhưng K=trống, L=QA-AUTOTEST Lỗi 2.',
  STEP, 'Không tạo hồ sơ. Báo lỗi cho dòng 2 và dòng 3 theo đề xuất câu 15.', 'Câu 2, câu 15.');
add('KB_IMP_I03', 'File lẫn dòng hợp lệ và dòng lỗi', 'Negative', 'P1', PRE,
  'Dòng 2 theo BASE, L=QA-AUTOTEST Hợp lệ lẫn lỗi. Dòng 3 theo BASE nhưng G=trống, L=QA-AUTOTEST Dòng lỗi lẫn.',
  STEP,
  'Theo đề xuất câu 2, tạo hồ sơ từ dòng 2 và báo lỗi dòng 3. Nếu đổi đề xuất thành từ chối cả file thì kết quả mong đợi của nhóm này đổi thành không tạo hồ sơ nào.',
  'Câu 2.');
add('KB_IMP_I04', 'Thông báo lỗi nêu số dòng thật', 'Negative', 'P1', PRE,
  'Dòng 2 theo BASE nhưng L=trống.', STEP,
  'Ghi nhận thông báo dùng số dòng 2 hay cách đánh số khác. Đối chiếu với dòng Excel.',
  'Câu 15. [CHỐT].');
add('KB_IMP_I05', 'Tải file lỗi nếu hệ thống có', 'Negative', 'P2', PRE,
  'Dòng 2 theo BASE nhưng S=trống.', STEP,
  'Ghi nhận có file lỗi để tải hay không. Nếu có, kiểm tra dòng lỗi được đánh dấu.',
  'Câu 16.');
add('KB_IMP_I06', 'Tổng thành công, lỗi và bỏ qua', 'Negative', 'P1', PRE,
  'Dòng 2 hợp lệ L=QA-AUTOTEST Tổng 1. Dòng 3 trống. Dòng 4 lỗi vì F=trống, L=QA-AUTOTEST Tổng lỗi.',
  STEP, 'Ghi các số tổng, thành công, lỗi, bỏ qua. Tổng phải bằng thành công cộng lỗi cộng bỏ qua nếu màn hình có các số này.',
  'Câu 15.');
add('KB_IMP_I07', 'Dòng lỗi không để lại dữ liệu nửa vời', 'Negative', 'P1', PRE,
  `${BASE} F=trống; L=QA-AUTOTEST Không lưu nửa vời.`, STEP,
  'Không có hồ sơ nào mang nội dung QA-AUTOTEST Không lưu nửa vời.', 'Câu 2.');
add('KB_IMP_I08', 'Sửa file lỗi rồi import lại', 'Positive', 'P1', PRE,
  'Lần 1: dòng 2 theo BASE nhưng I=trống, L=QA-AUTOTEST Sửa rồi import. Lần 2: cùng nội dung, I=2026-04-10.',
  STEP, 'Lần 1 không tạo hồ sơ từ dòng lỗi. Lần 2 tạo 1 hồ sơ nếu dòng đã hợp lệ.', 'P6.7.');
add('KB_IMP_I09', 'Dòng lỗi sau dòng trống phải báo đúng dòng Excel', 'Negative', 'P1', PRE,
  'Dòng 2 hợp lệ L=QA-AUTOTEST Trước dòng trống. Dòng 3 trống. Dòng 4 theo BASE nhưng K=trống, L=QA-AUTOTEST Lỗi dòng 4.',
  STEP, 'Ghi nhận thông báo ghi dòng 4 hay dòng 3.', 'Câu 15. [CHỐT]. P2.1.');
add('KB_IMP_I10', 'Nhiều dòng lỗi trong một file', 'Negative', 'P1', PRE,
  'Dòng 2 lỗi vì F=trống. Dòng 3 lỗi vì G=trống. Dòng 4 lỗi vì I=trống. Mỗi dòng có L riêng mang QA-AUTOTEST.',
  STEP, 'Ghi nhận hệ thống báo đủ ba dòng hay dừng ở dòng đầu. Nếu danh sách bị giới hạn thì ghi nhận có câu còn lỗi khác hay không.',
  'Câu 16. [CHỐT].');
add('KB_IMP_I11', 'Một dòng có nhiều lỗi', 'Negative', 'P1', PRE,
  `${BASE} F=trống; K=trống; S=trống.`, STEP,
  'Ghi nhận hệ thống báo đủ lỗi của dòng hay chỉ một lỗi.', 'Câu 16. [CHỐT].');
add('KB_IMP_I12', 'Thông báo nhiều lỗi không lộ thông tin nội bộ', 'Negative', 'P2', PRE,
  '20 dòng, mỗi dòng thiếu một cột bắt buộc khác nhau theo vòng F, G, I, K, L, S. Nội dung mang QA-AUTOTEST.',
  STEP, 'Thông báo không chứa đường dẫn máy chủ, câu SQL, tên bảng hay stack trace.', 'P7.');
add('KB_IMP_I13', 'Sửa ô bắt buộc thành rỗng trên lưới xem trước', 'Negative', 'P1', PRE,
  `${BASE} L=QA-AUTOTEST Sửa thành rỗng.`,
  '1. Chọn file. 2. Bấm kiểm tra xem trước. 3. Sửa nội dung kiến nghị của dòng 2 thành rỗng. 4. Bấm lưu. 5. Ghi thông báo.',
  'Theo đề xuất câu 24, dòng đã sửa bị kiểm tra lại và không được lưu khi nội dung bắt buộc rỗng.',
  'Câu 24.');
add('KB_IMP_I13', 'Sửa ngày sai trên lưới xem trước', 'Negative', 'P1', PRE,
  `${BASE} L=QA-AUTOTEST Sửa ngày sai.`,
  '1. Xem trước. 2. Sửa ngày tiếp nhận thành 31/04/2026. 3. Bấm lưu.',
  'Theo đề xuất câu 24, dòng đã sửa bị kiểm tra lại và không được lưu với ngày không tồn tại.',
  'Câu 24.');
add('KB_IMP_I14', 'Xóa một dòng trên lưới xem trước rồi lưu', 'Positive', 'P1', PRE,
  'Dòng 2 L=QA-AUTOTEST Giữ lại. Dòng 3 L=QA-AUTOTEST Sẽ xóa, B=QA-AUTOTEST Dòng xóa.',
  '1. Xem trước. 2. Xóa dòng có nội dung QA-AUTOTEST Sẽ xóa. 3. Bấm lưu.',
  'Theo đề xuất câu 24, không tạo hồ sơ QA-AUTOTEST Sẽ xóa. Hồ sơ QA-AUTOTEST Giữ lại được tạo.',
  'Câu 24.');
add('KB_IMP_I15', 'Lưu hai lần liên tiếp cùng một lần xem trước', 'Negative', 'P1', PRE,
  `${BASE} L=QA-AUTOTEST Lưu hai lần.`,
  '1. Xem trước. 2. Bấm lưu. 3. Bấm lưu lần nữa nếu nút còn dùng được.',
  'Ghi nhận số hồ sơ được tạo sau hai lần bấm.', 'Câu 24. Quan sát trùng thuộc câu 11.');
add('KB_IMP_I16', 'Xem trước rồi dừng, chưa lưu', 'Positive', 'P1', PRE,
  `${BASE} L=QA-AUTOTEST Chỉ xem trước.`,
  '1. Chọn file. 2. Bấm kiểm tra xem trước. 3. Không bấm lưu. 4. Tìm hồ sơ QA-AUTOTEST Chỉ xem trước.',
  'Chưa có hồ sơ mới từ file này.', 'Xem trước chưa ghi hồ sơ.');
add('KB_IMP_I17', 'Thông báo lỗi bằng tiếng Việt', 'Negative', 'P2', PRE,
  `${BASE} G=trống; L=QA-AUTOTEST Thông báo tiếng Việt.`, STEP,
  'Thông báo hiển thị bằng tiếng Việt. Ghi nguyên văn thông báo.', 'P7.');

add('KB_IMP_J01', 'Đối chiếu đủ 21 cột sau import', 'Positive', 'P1', PRE,
  'Dòng 2: A=1; B=QA-AUTOTEST Nguyễn Văn A; C=0912345678; D=vana@email.com; E=Xóm 3, Phường Thục Phán; F=Công nhân;Phụ nữ; G=Tiếp xúc cử tri (TXCT); H=Ghi chú nguồn đối chiếu; I=2026-04-10; J=Ủy ban MTTQ Việt Nam Phường Thục Phán; K=LV00 - Chưa phân loại; L=QA-AUTOTEST Đối chiếu đủ cột; M=Đề xuất đối chiếu; N=trống; O=trống; P=trống; Q=Không; R=Ghi chú nội bộ đối chiếu; S=Mới tiếp nhận; T=Sở Nội vụ; U=Sở Tài chính.',
  STEP + ' 7. Mở hồ sơ vừa tạo và đối chiếu từng cột.',
  'Các cột đã nhập hiện đúng giá trị trên hồ sơ. Cột trống giữ trống hoặc giá trị mặc định, ghi nhận giá trị thực tế.',
  'J01.');
add('KB_IMP_J02', 'Đối chiếu mã danh mục sau import', 'Positive', 'P1', PRE,
  `${BASE} L=QA-AUTOTEST Đối chiếu mã. G=Tiếp xúc cử tri (TXCT); K=LV00 - Chưa phân loại; S=Mới tiếp nhận; J=Ủy ban MTTQ Việt Nam Phường Thục Phán; T=Sở Nội vụ.`,
  STEP + ' 7. Đối chiếu mã lưu với TXCT, LV00, NEW, thucphan.mttq, sonoivu.ubnd nếu màn hình hoặc dữ liệu trả về có mã.',
  'Mã lưu khớp mã trên sheet DanhMuc của mẫu production. Nếu màn hình không hiện mã thì ghi nhận phần quan sát được, không suy ra mã.',
  'J02.');
happy.forEach(([st]) => {
  add('KB_IMP_J03', `Dữ liệu sau import của tình trạng ${st}`, 'Positive', 'P1', PRE,
    `Dùng lại hồ sơ tạo từ luồng thành công của «${st}», hoặc tạo mới với nội dung QA-AUTOTEST Sau import ${st}.`,
    '1. Mở danh sách và chi tiết hồ sơ vừa import. 2. Ghi bước xử lý, đơn vị đang giữ, trạng thái hiển thị.',
    'Ghi nhận ba thông tin trên. Chưa đối chiếu đạt/không đạt.',
    'Chờ bảng BA câu 8.');
});
add('KB_IMP_J04', 'Hồ sơ vừa import hiện trên danh sách và chi tiết', 'Positive', 'P1', PRE,
  `${BASE} L=QA-AUTOTEST Hiện trên danh sách.`, STEP + ' 7. Mở danh sách hồ sơ và màn chi tiết.',
  'Hồ sơ có nội dung QA-AUTOTEST Hiện trên danh sách xuất hiện và mở được chi tiết.', 'J04.');
for (const st of ['Mới tiếp nhận', 'Đã giải quyết tại xã/phường', 'Đã trình trung ương']) {
  add('KB_IMP_J05', `Công khai Dashboard = Có với ${st}`, 'Security', 'P1', PRE,
    `${BASE} S=${st}; Q=Có; L=QA-AUTOTEST Dashboard ${st}. ${st === 'Đã giải quyết tại xã/phường' ? 'N=Nội dung kết quả; O=QĐ số 12/2026; P=2026-05-10.' : ''}`,
    STEP + ' 7. Mở Dashboard công khai và tìm nội dung vừa import.',
    'Ghi nhận hồ sơ có hiện trên Dashboard công khai hay không.',
    'Câu 18. [CHỐT].');
}
add('KB_IMP_J06', 'Công khai Dashboard để trống', 'Positive', 'P1', PRE,
  `${BASE} Q=trống; L=QA-AUTOTEST Dashboard mặc định.`,
  STEP + ' 7. Ghi giá trị công khai trên hồ sơ và kiểm tra Dashboard công khai.',
  'Ghi nhận giá trị mặc định và việc hồ sơ có hiện Dashboard hay không.',
  'Câu 18. [CHỐT].');
add('KB_IMP_J07', 'Người tạo và thời điểm tạo', 'Positive', 'P2', PRE,
  `${BASE} I=2026-04-10; L=QA-AUTOTEST Người tạo.`,
  STEP + ' 7. Mở chi tiết và nhật ký nếu có.',
  'Theo đề xuất câu 25, người tạo là tài khoản đang đăng nhập, thời điểm tạo là giờ máy chủ, ngày tiếp nhận là 10/04/2026. Ghi nhận hành vi thực tế.',
  'Câu 25. [CHỐT].');
add('KB_IMP_J08', 'STT có được lưu hay không', 'Positive', 'P3', PRE,
  `${BASE} A=9; L=QA-AUTOTEST Lưu STT.`,
  STEP + ' 7. Mở chi tiết và tìm giá trị STT.',
  'Ghi nhận STT 9 có được lưu hay không.', 'Câu 19. [CHỐT].');

add('KB_IMP_K01', 'Import cùng file hai lần', 'Negative', 'P1', PRE,
  `${BASE} L=QA-AUTOTEST Import hai lần.`,
  STEP + ' 7. Import lại đúng file đó.',
  'Ghi nhận lần hai tạo thêm, bỏ qua, hay báo trùng. Không chấm.',
  'Câu 11. Blocked/Pending Q-MTTQ-107.');
add('KB_IMP_K02', 'Hai dòng giống hệt trong một file', 'Negative', 'P1', PRE,
  'Dòng 2 và dòng 3 giống nhau, L=QA-AUTOTEST Trùng trong file.', STEP,
  'Ghi nhận tạo 2 hồ sơ, tạo 1 hồ sơ, hay báo trùng. Không chấm.',
  'Câu 12. Blocked/Pending Q-MTTQ-107.');
add('KB_IMP_K03', 'Trùng tên, điện thoại và ngày tiếp nhận với hồ sơ đã có', 'Negative', 'P1', PRE,
  'Tạo trước hồ sơ QA-AUTOTEST Trùng A, C=0912345678, I=2026-04-10, L=QA-AUTOTEST Nội dung gốc. File mới giữ tên, điện thoại, ngày đó, L=QA-AUTOTEST Nội dung khác.',
  STEP, 'Ghi nhận hành vi trùng theo tiêu chí tên + điện thoại + ngày tiếp nhận. Không chấm.',
  'Câu 11 phương án a. Q-MTTQ-107.');
add('KB_IMP_K03', 'Trùng tên và nội dung với hồ sơ đã có', 'Negative', 'P1', PRE,
  'Tạo trước hồ sơ B=QA-AUTOTEST Trùng B, L=QA-AUTOTEST Cùng nội dung. File mới giữ tên và nội dung đó, I=2026-04-11.',
  STEP, 'Ghi nhận hành vi trùng theo tiêu chí tên + nội dung. Không chấm.',
  'Câu 11 phương án b. Q-MTTQ-107.');
add('KB_IMP_K04', 'Hai tài khoản import cùng dữ liệu cùng lúc', 'Negative', 'P1', PRE,
  'Hai phiên đăng nhập cùng import file có L=QA-AUTOTEST Import đồng thời.',
  '1. Chuẩn bị hai phiên. 2. Cùng gửi file. 3. Đếm hồ sơ được tạo.',
  'Ghi nhận số hồ sơ được tạo và thông báo. Không chấm trùng.',
  'Câu 11. Q-MTTQ-107.');
add('KB_IMP_K05', 'Hai dòng chỉ khác hoa thường', 'Negative', 'P2', PRE,
  'Dòng 2 B=QA-AUTOTEST Nguyễn Văn A, L=QA-AUTOTEST Khác hoa thường. Dòng 3 B=qa-autotest nguyễn văn a, L=QA-AUTOTEST Khác hoa thường.',
  STEP, 'Ghi nhận hệ thống coi là trùng hay tạo hai hồ sơ. Không chấm.',
  'P4.18. Q-MTTQ-107.');
add('KB_IMP_K06', 'Cùng người, cùng nội dung, khác ngày', 'Negative', 'P2', PRE,
  'Dòng 2 I=2026-04-10, L=QA-AUTOTEST Cùng nội dung khác ngày. Dòng 3 I=2026-04-11, cùng tên và cùng nội dung.',
  STEP, 'Ghi nhận tạo hai hồ sơ hay báo trùng. Không chấm.',
  'P4.18. Q-MTTQ-107.');
add('KB_IMP_K07', 'Hai dòng trùng STT nhưng khác nội dung', 'Negative', 'P2', PRE,
  'Dòng 2 A=1, L=QA-AUTOTEST STT trùng 1. Dòng 3 A=1, L=QA-AUTOTEST STT trùng 2.',
  STEP, 'Theo đề xuất câu 19, STT trùng không làm đổi kết quả. Ghi nhận nếu hệ thống từ chối.',
  'Câu 19.');
add('KB_IMP_K08', 'Import trong lúc danh mục đang được sửa', 'Negative', 'P2', PRE,
  'Chỉ chạy khi được phép sửa danh mục trên môi trường test. Nếu không, ghi BLOCKED.',
  STEP, 'Ghi nhận import dùng danh mục tại thời điểm nào.',
  'Không tự sửa dữ liệu dùng chung khi chưa được phép.');

for (const n of [1, 2, 10, 100, 999, 1000]) {
  add('KB_IMP_L01', `File ${n} dòng hợp lệ`, 'Performance', n >= 999 ? 'P1' : 'P2', PRE,
    `${n} dòng, từ dòng 2 đến dòng ${n + 1}. Mỗi dòng theo BASE, L=QA-AUTOTEST Quy mô ${n} dòng số thứ tự riêng, B=QA-AUTOTEST Người ${n}.`,
    STEP, `Ghi số hồ sơ được tạo và thời gian xử lý quan sát được. Không đặt ngưỡng thời gian. Với ${n} dòng hợp lệ, đề xuất là tạo đủ ${n} hồ sơ nếu không vượt giới hạn khác.`,
    n >= 999 ? 'Câu 20.' : 'Chỉ đo.');
}
add('KB_IMP_L02', 'File 999 dòng hợp lệ', 'Boundary', 'P1', PRE,
  '999 dòng hợp lệ từ dòng 2 đến dòng 1000. L=QA-AUTOTEST 999 dòng kèm số thứ tự.',
  STEP, 'Theo đề xuất câu 20, 999 dòng được đọc hết. Ghi số hồ sơ tạo được.',
  'Câu 20.');
add('KB_IMP_L03', 'File 1001 dòng hợp lệ', 'Boundary', 'P1', PRE,
  '1001 dòng hợp lệ từ dòng 2 đến dòng 1002. L=QA-AUTOTEST 1001 dòng kèm số thứ tự.',
  STEP, 'Ghi số hồ sơ được tạo và thông báo. Nếu có dòng bị bỏ mà không báo thì ghi nhận là bỏ dòng im lặng.',
  'Câu 20. Bẫy 7.');
for (const n of [2000, 5000, 10000, 100000]) {
  add('KB_IMP_L04', `File ${n} dòng`, 'Performance', 'P2', PRE,
    `${n} dòng hợp lệ. L=QA-AUTOTEST Quy mô ${n} kèm số thứ tự.`,
    STEP, 'Ghi nhận hệ thống nhận, từ chối, hay dừng giữa chừng, kèm thời gian quan sát được. Không đặt ngưỡng thời gian.',
    'P5.1. Chỉ ghi nhận.');
}
for (const row of [1001, 1002, 5000]) {
  add('KB_IMP_L05', `Chỉ có dữ liệu ở dòng ${row}`, 'Boundary', 'P1', PRE,
    `Các dòng trước dòng ${row} để trống. Dòng ${row} theo BASE, L=QA-AUTOTEST Chỉ dòng ${row}.`,
    STEP, 'Ghi nhận dòng được đọc hay bị bỏ qua. Nếu bị bỏ mà không báo thì ghi nhận là bỏ dòng im lặng.',
    'P2.5. Bẫy 7. Câu 20.');
}
add('KB_IMP_L06', 'Dữ liệu ở dòng 600 và dòng 1001', 'Boundary', 'P1', PRE,
  'Dòng 2 theo BASE, L=QA-AUTOTEST Dòng 2 mốc xa. Dòng 3 đến 599 trống. Dòng 600 theo BASE, L=QA-AUTOTEST Dòng 600. Dòng 1001 theo BASE, L=QA-AUTOTEST Dòng 1001.',
  STEP, 'Ghi nhận các dòng có dữ liệu có được đọc đủ hay không.', 'P2.4.');
add('KB_IMP_L07', 'Một dòng lỗi trong file 1000 dòng', 'Negative', 'P1', PRE,
  '1000 dòng từ dòng 2 đến dòng 1001. Dòng 500 để F=trống, L=QA-AUTOTEST Lỗi dòng 500. Các dòng còn lại hợp lệ, L=QA-AUTOTEST 1000 dòng kèm số thứ tự.',
  STEP, 'Theo đề xuất câu 2, dòng lỗi được báo đúng dòng 500 và các dòng hợp lệ được lưu. Ghi số hồ sơ thực tế.',
  'P5.5. Câu 2, câu 15.');
add('KB_IMP_L08', 'Cả 1000 dòng đều lỗi', 'Performance', 'P2', PRE,
  '1000 dòng từ dòng 2 đến dòng 1001, mỗi dòng để L=trống và mang dấu hiệu QA-AUTOTEST.',
  STEP, 'Không tạo hồ sơ. Ghi thời gian hiện báo cáo và việc danh sách lỗi có bị cắt hay không.',
  'P5.4.');
add('KB_IMP_L09', 'Nhiều dòng có nội dung dài', 'Performance', 'P2', PRE,
  '10 dòng theo BASE. L dài 10000 ký tự, mở đầu QA-AUTOTEST Nội dung dài.',
  STEP, 'Ghi thời gian quan sát được và số hồ sơ tạo được.', 'Chỉ đo.');
add('KB_IMP_L10', 'Tải lại trang khi đang kiểm tra file', 'Negative', 'P2', PRE,
  `${BASE} L=QA-AUTOTEST Tải lại trang.`,
  '1. Chọn file. 2. Bấm kiểm tra xem trước. 3. Bấm F5 khi đang xử lý. 4. Tìm hồ sơ QA-AUTOTEST Tải lại trang.',
  'Ghi nhận hồ sơ có bị tạo dở hay không.', 'P6.5.');
add('KB_IMP_L10', 'Đóng tab khi đang lưu', 'Negative', 'P2', PRE,
  `${BASE} L=QA-AUTOTEST Đóng tab.`,
  '1. Xem trước. 2. Bấm lưu. 3. Đóng tab ngay. 4. Đăng nhập lại và tìm hồ sơ.',
  'Ghi nhận hồ sơ được tạo đủ, không được tạo, hay bị tạo một phần.', 'P6.5.');
add('KB_IMP_L10', 'Mất mạng khi đang lưu', 'Negative', 'P2', PRE,
  `${BASE} L=QA-AUTOTEST Mất mạng.`,
  '1. Xem trước. 2. Bấm lưu. 3. Ngắt mạng. 4. Nối lại và tìm hồ sơ.',
  'Ghi nhận trạng thái hồ sơ sau khi mất mạng.', 'P6.5.');
add('KB_IMP_L11', 'Ghi thời gian nếu lần import kéo dài', 'Performance', 'P3', PRE,
  'Dùng file 1000 dòng hợp lệ.', STEP,
  'Nếu có thông báo hết thời gian chờ thì ghi nguyên văn và thời gian quan sát được. Không đặt ngưỡng.',
  'Chỉ ghi nhận.');

add('KB_IMP_M01', 'Tài khoản không có quyền import', 'Security', 'P1', 'Đăng nhập tài khoản không có quyền import.',
  `${BASE} L=QA-AUTOTEST Không có quyền.`, STEP,
  'Không tạo hồ sơ. Người dùng không vào được chức năng hoặc bị từ chối khi gửi file.',
  'Phân quyền. Ghi nhận vai thực tế.');
add('KB_IMP_M02', 'Gửi file khi chưa đăng nhập', 'Security', 'P1', 'Không đăng nhập.',
  `${BASE} L=QA-AUTOTEST Chưa đăng nhập.`,
  '1. Mở /admin/Petitions/Import khi chưa đăng nhập. 2. Thử gửi file.',
  'Không tạo hồ sơ. Hệ thống yêu cầu đăng nhập.', 'P6.8.');
add('KB_IMP_M02', 'Gửi file khi phiên đã hết', 'Security', 'P1', PRE,
  `${BASE} L=QA-AUTOTEST Hết phiên.`,
  '1. Mở màn import. 2. Làm hết phiên. 3. Gửi file.',
  'Không tạo hồ sơ. Hệ thống yêu cầu đăng nhập lại.', 'P6.8.');
add('KB_IMP_M02', 'Tài khoản bị khóa sau khi đã mở màn import', 'Security', 'P1', PRE,
  `${BASE} L=QA-AUTOTEST Tài khoản bị khóa.`,
  '1. Mở màn import. 2. Khóa tài khoản từ phiên quản trị khác nếu được phép. 3. Gửi file.',
  'Ghi nhận file bị từ chối và không tạo hồ sơ. Nếu không được phép khóa tài khoản thì ghi BLOCKED.',
  'P6.8.');
add('KB_IMP_M03', 'Tài khoản phường import hồ sơ phường khác', 'Security', 'P1', 'Đăng nhập tài khoản gắn Phường Thục Phán, nếu có tài khoản này. Nếu chưa có thì ghi BLOCKED, không dùng tài khoản khác để thay.',
  `${BASE} J=Ủy ban MTTQ Việt Nam Phường Nùng Trí Cao; L=QA-AUTOTEST Khác phường.`,
  STEP, 'Theo đề xuất câu 17, dòng bị chặn hoặc bị ép về đơn vị của tài khoản. Ghi nhận hành vi thực tế.',
  'Câu 17. [CHỐT].');
add('KB_IMP_M03', 'Tài khoản phường import dòng để trống xã/phường', 'Security', 'P1', 'Đăng nhập tài khoản gắn Phường Thục Phán, nếu có. Nếu chưa có thì ghi BLOCKED.',
  `${BASE} J=trống; L=QA-AUTOTEST Trống xã phường.`,
  STEP, 'Theo đề xuất câu 17, hệ thống chặn hoặc gán đơn vị của tài khoản. Ghi nhận hành vi thực tế.',
  'Câu 17. [CHỐT].');
add('KB_IMP_M04', 'File xlsm có macro', 'Security', 'P1', PRE,
  'QA-AUTOTEST-macro.xlsm có macro, đổi hoặc giữ đuôi theo từng lần: một lần giữ .xlsm, một lần đổi thành .xlsx.',
  STEP, 'File có macro không được thực thi. Ghi nhận bị từ chối hay bị loại macro.',
  'P6.2.');
add('KB_IMP_M04', 'File có liên kết ngoài', 'Security', 'P1', PRE,
  'Workbook có liên kết tới file ngoài. Dòng 2 theo BASE, L=QA-AUTOTEST Liên kết ngoài.',
  STEP, 'Hệ thống không lấy dữ liệu từ liên kết ngoài. Ghi nhận file được nhận hay bị từ chối.',
  'P6.2.');
add('KB_IMP_M05', 'Tên file chứa đường dẫn đi lên', 'Security', 'P1', PRE,
  'Tên file khi gửi chứa ../ hoặc ..\\. Nội dung dòng 2 theo BASE, L=QA-AUTOTEST Path traversal.',
  STEP, 'File không được ghi ra ngoài thư mục nhận file. Ghi nhận thông báo.',
  'P6.3.');
add('KB_IMP_M06', 'Công thức đã lưu không bị thực thi khi mở lại', 'Security', 'P1', PRE,
  `${BASE} L được ghi dạng chuỗi =1+1, nội dung nhận diện QA-AUTOTEST Công thức.`,
  STEP + ' 7. Mở lại hồ sơ nếu đã được tạo.',
  'Theo đề xuất câu 27, giá trị hiển thị lại không bị tính thành 2.',
  'Câu 27.');
add('KB_IMP_M07', 'Gửi file trực tiếp tới địa chỉ upload', 'Security', 'P1', PRE,
  'Gửi multipart tới địa chỉ upload của màn import, đã đăng nhập.',
  '1. Lấy địa chỉ upload từ màn hình. 2. Gửi file hợp lệ. 3. Gửi lại khi bỏ field file. 4. Gửi multipart rỗng. 5. Đổi content-type.',
  'Ghi nhận từng lần bị từ chối hay được xử lý như gửi từ màn hình. Không tạo hồ sơ từ request thiếu file.',
  'P6.8.');
add('KB_IMP_M08', 'Các vai được ghi là có quyền import', 'Security', 'P1', 'Chuẩn bị tài khoản theo vai. Nếu thiếu tài khoản thì case của vai đó BLOCKED.',
  `${BASE} L=QA-AUTOTEST Quyền theo vai.`,
  '1. Đăng nhập từng vai. 2. Mở màn import. 3. Gửi file hợp lệ nếu vào được.',
  'Ghi nhận vai nào vào được và tạo được hồ sơ. Không chấm theo một nguồn tài liệu vì các nguồn đang lệch.',
  'Quan sát quyền.');
add('KB_IMP_M09', 'Mở lại hồ sơ có nội dung script', 'Security', 'P1', PRE,
  `${BASE} L=QA-AUTOTEST <script>alert(1)</script>`,
  STEP + ' 7. Mở danh sách và chi tiết.',
  'Script không được thực thi. Nội dung hiển thị dạng chữ.',
  'P4.5.');
add('KB_IMP_M10', 'File XML có thực thể ngoài', 'Security', 'P1', PRE,
  'File .xlsx chứa tham chiếu thực thể ngoài trong XML.',
  STEP, 'Hệ thống không đọc thực thể ngoài, không treo, không trả lỗi 500.',
  'P6.2.');

add('KB_IMP_N01', 'Thông báo màn import bằng tiếng Việt', 'Positive', 'P2', PRE,
  'Không cần file. Quan sát chữ trên màn hình.',
  '1. Mở màn import. 2. Ghi các nhãn và thông báo.',
  'Chữ trên màn hình bằng tiếng Việt. Ghi nguyên văn các thông báo nhìn thấy.',
  'N01.');
add('KB_IMP_N02', 'Các nút trên luồng import', 'Positive', 'P2', PRE,
  `${BASE} L=QA-AUTOTEST Các nút.`,
  '1. Quan sát nút tải mẫu, chọn file, kiểm tra xem trước, sửa, xóa, lưu. 2. Thực hiện đủ luồng với file hợp lệ.',
  'Các nút cần cho luồng đều thao tác được. Ghi nhận chỉ báo đang xử lý nếu có.',
  'N02.');
add('KB_IMP_N03', 'Màn import ở chiều rộng hẹp', 'Positive', 'P3', PRE,
  'Mở màn import ở chiều rộng khoảng 390px và khoảng 1366px.',
  '1. Mở màn hình ở hai chiều rộng. 2. Kiểm tra nút tải mẫu và chọn file còn dùng được.',
  'Nút chính còn nhìn thấy và bấm được. Ghi nhận phần bị che nếu có.',
  'N03.');
for (const br of ['Chrome', 'Edge', 'Firefox', 'Safari']) {
  add('KB_IMP_N04', `Import trên ${br}`, 'Positive', 'P3', PRE,
    `${BASE} L=QA-AUTOTEST Trình duyệt ${br}.`, STEP,
    `Ghi nhận luồng xem trước và lưu chạy được trên ${br}. Nếu không có máy chạy ${br} thì ghi BLOCKED.`,
    'P6.9.');
}
add('KB_IMP_N05', 'Tiếng Việt có dấu hiển thị đúng sau import', 'Positive', 'P2', PRE,
  `${BASE} B=QA-AUTOTEST Nguyễn Văn Ánh; E=Phường Thục Phán, tỉnh Cao Bằng; L=QA-AUTOTEST Nội dung có dấu: đường, phường, kiến nghị.`,
  STEP + ' 7. Mở chi tiết.',
  'Tên, địa chỉ và nội dung hiển thị đủ dấu.', 'N05.');
add('KB_IMP_N06', 'Bấm kiểm tra khi chưa chọn file', 'Negative', 'P2', PRE,
  'Không chọn file.',
  '1. Mở màn import. 2. Bấm kiểm tra xem trước khi chưa chọn file.',
  'Hệ thống báo chưa chọn file. Không tạo hồ sơ.', 'P6.1.');
add('KB_IMP_N06', 'Chọn file rồi bỏ chọn', 'Negative', 'P2', PRE,
  `${BASE} L=QA-AUTOTEST Bỏ chọn file.`,
  '1. Chọn file. 2. Bỏ chọn nếu màn hình cho phép. 3. Bấm kiểm tra.',
  'Không tạo hồ sơ từ file đã bỏ chọn.', 'P6.1.');
add('KB_IMP_N06', 'Chọn nhiều file cùng lúc', 'Negative', 'P2', PRE,
  'Hai file hợp lệ, L lần lượt là QA-AUTOTEST Nhiều file 1 và QA-AUTOTEST Nhiều file 2.',
  '1. Chọn nhiều file nếu hộp thoại cho phép. 2. Kiểm tra xem trước.',
  'Ghi nhận hệ thống nhận một file hay báo chỉ được chọn một file.', '[CHỐT]. P6.1.');
add('KB_IMP_N06', 'Kéo thả một thư mục', 'Negative', 'P3', PRE,
  'Kéo một thư mục vào vùng chọn file.',
  '1. Kéo thả thư mục. 2. Ghi thông báo.',
  'Thư mục không được nhận như file import. Không tạo hồ sơ.', 'P6.1.');
add('KB_IMP_N07', 'File đang mở trong Excel', 'Negative', 'P2', PRE,
  'Mở file trong Excel rồi chọn file đó để upload. L=QA-AUTOTEST File đang mở.',
  STEP, 'Ghi nhận file được đọc hay bị báo đang bị khóa.', '[CHỐT]. P6.4.');
add('KB_IMP_N07', 'File bị sửa sau khi chọn', 'Negative', 'P2', PRE,
  'Chọn file, sau đó sửa nội dung file trước khi bấm kiểm tra. L ban đầu là QA-AUTOTEST Trước khi sửa.',
  '1. Chọn file. 2. Sửa file trên đĩa. 3. Bấm kiểm tra.',
  'Ghi nhận hệ thống đọc nội dung lúc chọn hay lúc gửi.', '[CHỐT]. P6.4.');
add('KB_IMP_N08', 'Bấm lưu nhiều lần liên tiếp', 'Negative', 'P1', PRE,
  `${BASE} L=QA-AUTOTEST Bấm lưu nhiều lần.`,
  '1. Xem trước. 2. Bấm lưu hai lần liên tiếp.',
  'Ghi nhận số hồ sơ được tạo.', 'P6.5.');
add('KB_IMP_N08', 'Hai tab cùng import một file', 'Negative', 'P1', PRE,
  `${BASE} L=QA-AUTOTEST Hai tab.`,
  '1. Mở hai tab cùng tài khoản. 2. Cùng xem trước và lưu.',
  'Ghi nhận số hồ sơ được tạo. Không chấm trùng.', 'P6.5. Câu 11.');
add('KB_IMP_N09', 'Ngắt mạng giữa lúc upload', 'Negative', 'P3', PRE,
  `${BASE} L=QA-AUTOTEST Ngắt mạng upload.`,
  '1. Bắt đầu gửi file. 2. Ngắt mạng khi đang gửi. 3. Ghi thông báo.',
  'Không tạo hồ sơ dở. Ghi nhận thông báo.', 'P6.9.');
add('KB_IMP_N10', 'Mở màn import trên trình duyệt điện thoại', 'Positive', 'P3', PRE,
  'Mở màn import trên trình duyệt điện thoại.',
  '1. Đăng nhập. 2. Mở màn import. 3. Thử chọn file.',
  'Ghi nhận màn hình dùng được hay không.', 'P6.9.');
add('KB_IMP_N11', 'Hết phiên khi đang xem trước rồi bấm lưu', 'Security', 'P1', PRE,
  `${BASE} L=QA-AUTOTEST Hết phiên khi xem trước.`,
  '1. Xem trước. 2. Làm hết phiên. 3. Bấm lưu.',
  'Không tạo hồ sơ sau khi phiên đã hết. Hệ thống yêu cầu đăng nhập lại.',
  'P6.5.');

for (const [kb, ten] of [['KB_IMP_O01', 'Excel 2016'], ['KB_IMP_O01', 'Excel 365'], ['KB_IMP_O02', 'LibreOffice'], ['KB_IMP_O03', 'Google Sheets'], ['KB_IMP_O04', 'Excel trên Mac'], ['KB_IMP_O05', 'WPS']]) {
  add(kb, `File lưu từ ${ten}`, 'Positive', 'P3', PRE,
    `File lưu từ ${ten}, dòng 2 theo BASE, L=QA-AUTOTEST Nguồn ${ten}.`, STEP,
    `Ghi nhận file từ ${ten} được đọc và tạo 1 hồ sơ nếu dòng hợp lệ. Nếu không có công cụ đó thì ghi BLOCKED.`,
    'P6.10.');
}
add('KB_IMP_O05', 'File script không có style và shared strings', 'Positive', 'P3', PRE,
  'File do script ghi, không có style, không có shared strings. Dòng 2 theo BASE, L=QA-AUTOTEST File script.',
  STEP, 'Ghi nhận file được đọc và tạo 1 hồ sơ nếu dòng hợp lệ.', 'P6.10.');
add('KB_IMP_O05', 'File script không có dimension', 'Positive', 'P3', PRE,
  'File do script ghi, không có thuộc tính dimension. Dòng 2 theo BASE, L=QA-AUTOTEST Không dimension.',
  STEP, 'Ghi nhận file được đọc hay bị từ chối.', '[CHỐT]. P6.10.');
add('KB_IMP_O06', 'File 1000 dòng tạo bằng Excel và bằng script', 'Boundary', 'P1', PRE,
  'Hai file 1000 dòng hợp lệ, một file lưu từ Excel, một file ghi bằng script. L=QA-AUTOTEST 1000 dòng nguồn kèm số thứ tự.',
  STEP, 'Ghi số hồ sơ tạo được từ từng file. Không được bỏ dòng mà không báo.',
  'Bẫy 7. Câu 20.');

const lines = [];
lines.push('# PHẦN 3 – Testcase chi tiết import hồ sơ từ Excel');
lines.push('');
lines.push('- Ngày: 2026-12-11');
lines.push('- Số case: ' + cases.length);
lines.push('- Thông báo lỗi chính xác chưa biết nên ghi [CẦN XÁC NHẬN].');
lines.push('- Hồ sơ tạo ra mang tiền tố QA-AUTOTEST và phải được dọn sau case.');
lines.push('');
lines.push('| Mã TC | Mã kịch bản | Tiêu đề | Loại | Mức ưu tiên | Điều kiện tiên quyết | Dữ liệu test | Các bước thực hiện | Kết quả mong đợi | Ghi chú/Giả định |');
lines.push('|---|---|---|---|---|---|---|---|---|---|');
const esc = (s) => String(s).replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
cases.forEach((c, i) => {
  const id = 'TC_IMP_' + String(i + 1).padStart(3, '0');
  c.id = id;
  lines.push('| ' + [id, c.kb, c.title, c.type, c.pri, c.pre, c.data, c.steps, c.expect, c.note].map(esc).join(' | ') + ' |');
});
fs.writeFileSync('projects/MTTQ/testcases/import-excel/phan-3-testcase-20261211.md', lines.join('\n'));
fs.writeFileSync('projects/MTTQ/testcases/import-excel/phan-3-testcase-20261211.json', JSON.stringify(cases, null, 2));
console.log('cases', cases.length);
const byPri = {};
const byType = {};
for (const c of cases) {
  byPri[c.pri] = (byPri[c.pri] || 0) + 1;
  byType[c.type] = (byType[c.type] || 0) + 1;
}
console.log(byPri, byType);
console.log('first', cases[0].id, 'last', cases[cases.length - 1].id);

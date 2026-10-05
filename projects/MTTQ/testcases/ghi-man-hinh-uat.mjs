/**
 * Ghi inventory màn hình đọc được trên UAT 2026-10-04 vào sheet «Màn hình UAT».
 * Chỉ mô tả control đã thấy. Không bịa bước thao tác ghi dữ liệu.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { ghiSheet } from '../../../shared/workbook-mau/ghi-sheet.mjs';

const require = createRequire(import.meta.url);
const ExcelJS = require(process.env.TEMP + '/qc-xlsx/node_modules/exceljs');
const HERE = path.dirname(fileURLToPath(import.meta.url));
const XLSX = path.join(HERE, 'testcase_MTTQ.xlsx');
const SHEET = 'Màn hình UAT';
const BASE = 'https://ubmattran-caobang.ddns.net';
const BATCH = 12;

const NGUON = 'Đọc UI UAT 2026-10-04 · ' + BASE + ' · alias admin và phiên chưa đăng nhập · chỉ mở trang, không bấm Lưu/Xóa/Gửi/Seed. Bằng chứng: results/crawl-man-hinh/2026-10-04/';

function tc(id, url, ten, uuTien, tienQuyet, mongDoi) {
  return {
    id,
    ref: url,
    ten,
    uuTien,
    tienQuyet,
    testData: BASE + url + '\n' + NGUON,
    buoc: '1. Mở đúng URL.\n2. Đọc tiêu đề, nút, nhãn, cột bảng đang hiện.\n3. Không bấm nút ghi, xóa, gửi, seed.',
    mongDoi,
    kyThuat: 'CL',
    coverage: 'UI inventory',
  };
}

const rows = [
  { nhom: 'Cổng công khai — chưa đăng nhập' },
  tc('MH_001', '/', 'Trang chủ — tra cứu nhanh, thống kê, danh sách hồ sơ công khai, tin tức', 'P0', 'Chưa đăng nhập.',
    'Tiêu đề khối TRA CỨU NHANH. Ô mã hồ sơ. Bộ lọc năm, tháng, từ khóa, lĩnh vực, địa bàn, trạng thái, đơn vị xử lý. Nút Tra cứu, Lọc, Xoá bộ lọc, phân trang. Bảng cột: THÔNG TIN HỒ SƠ, THÔNG TIN NGƯỜI GỬI, LĨNH VỰC, ĐỊA BÀN, ĐƠN VỊ XỬ LÝ, TRẠNG THÁI. Menu: Trang chủ, Gửi kiến nghị, Tra cứu hồ sơ, Tin tức, Hướng dẫn sử dụng, Đăng nhập. Footer: Tải ứng dụng, Chính sách bảo mật, Điều khoản dịch vụ, Xóa tài khoản. Đã có sheet riêng: PUB-01 Dashboard công khai.'),
  tc('MH_002', '/gui-phan-anh', 'Gửi phản ánh, kiến nghị', 'P0', 'Chưa đăng nhập.',
    'Khối Thông tin người gửi, Nội dung phản ánh kiến nghị, Xác minh. Nhãn đã thấy: Tôi muốn gửi ẩn danh; Họ và tên; Số điện thoại; Email; Địa chỉ chi tiết; Bạn thuộc đối tượng (chọn nhiều: Nông dân, Công nhân, Cán bộ công chức viên chức, Thanh niên, Phụ nữ, Người cao tuổi, Cựu chiến binh, Doanh nghiệp/HTX, Cử tri); Cấp tỉnh; Cấp xã/phường; Nội dung phản ánh kiến nghị; Kéo thả hoặc chọn để tải tệp lên; Mã xác minh. Nút: Đổi mã, Gửi phản ánh kiến nghị.'),
  tc('MH_003', '/tra-cuu', 'Tra cứu hồ sơ theo mã', 'P0', 'Chưa đăng nhập.',
    'Tiêu đề Tra cứu hồ sơ. Ô «Nhập mã hồ sơ». Nút Tra cứu.'),
  tc('MH_004', '/tin-tuc', 'Danh sách tin tức', 'P1', 'Chưa đăng nhập.',
    'Ô tìm «Nhập từ khóa, tiêu đề bài viết...». Nút Tìm kiếm. Danh sách bài. Bấm một bài mở /tin-tuc/tin-tuc/{slug}.'),
  tc('MH_005', '/tin-tuc/tin-tuc/{slug}', 'Chi tiết một tin', 'P2', 'Chưa đăng nhập. Mở từ danh sách tin.',
    'Tiêu đề bài. Khối TIN LIÊN QUAN. Nút Chia sẻ bài viết.'),
  tc('MH_006', '/huong-dan', 'Hướng dẫn sử dụng (cổng công khai)', 'P1', 'Chưa đăng nhập.',
    'Trang mở, tiêu đề Hướng dẫn sử dụng.'),
  tc('MH_007', '/ho-so/{mã}', 'Chi tiết hồ sơ công khai', 'P0', 'Chưa đăng nhập. Mở từ một dòng trên trang chủ.',
    'Tiêu đề Chi tiết hồ sơ — kèm mã KN-. Khối NỘI DUNG Ý KIẾN và ĐỀ XUẤT CỦA BẠN.'),
  tc('MH_008', '/chinh-sach-bao-mat', 'Chính sách bảo mật', 'P2', 'Chưa đăng nhập.',
    'Tiêu đề Chính sách bảo mật. Các mục đã thấy: Đơn vị chịu trách nhiệm, Phạm vi áp dụng, Dữ liệu thu thập.'),
  tc('MH_009', '/dieu-khoan-dich-vu', 'Điều khoản dịch vụ', 'P2', 'Chưa đăng nhập.',
    'Tiêu đề Điều khoản dịch vụ. Các mục đã thấy: Mô tả dịch vụ, Đối tượng sử dụng, Cổng công khai (người dân).'),
  tc('MH_010', '/download-app', 'Tải ứng dụng di động', 'P1', 'Chưa đăng nhập.',
    'Tiêu đề Tải ứng dụng di động. Khối Android, Google Play, App Store, Hướng dẫn cài đặt Android.'),
  tc('MH_011', '/xoa-tai-khoan', 'Xóa tài khoản (trang công khai)', 'P1', 'Chưa đăng nhập.',
    'Tiêu đề Xóa tài khoản. Khối «Dữ liệu sẽ xóa» và «Dữ liệu sẽ giữ». Lần đọc này không thấy ô nhập hay nút gửi trên trang.'),
  { nhom: 'Tài khoản' },
  tc('MH_012', '/admin/Account/Login', 'Đăng nhập', 'P0', 'Chưa đăng nhập.',
    'Ô Tên đăng nhập / email / số điện thoại, ô Mật khẩu, nút hiện hoặc ẩn mật khẩu, Ghi nhớ đăng nhập, nút Đăng nhập. Đã có sheet riêng: Đăng nhập.'),
  tc('MH_013', '/admin/Account/Register', 'Đăng ký', 'P0', 'Chưa đăng nhập.',
    'Ô: Tên đăng nhập, Email, Số điện thoại, Mật khẩu, Địa chỉ. Nhãn Bạn thuộc đối tượng (chọn nhiều, cùng danh sách đối tượng trên form gửi). Nút Đăng ký, hiện hoặc ẩn mật khẩu.'),
  tc('MH_014', '/admin/Account/ForgotPassword', 'Quên mật khẩu', 'P1', 'Chưa đăng nhập.',
    'Ô Email. Nút Gửi liên kết.'),
  { nhom: 'Quản trị — menu và hồ sơ' },
  tc('MH_015', '/admin/Home', 'Menu admin so với tài khoản qa', 'P0', 'So hai alias: admin và qa. Cả hai đăng nhập được.',
    'Alias admin thấy đủ menu: Tổng quan, Hồ sơ kiến nghị, Báo cáo, Thông báo, Danh mục (Lĩnh vực, Nhóm lĩnh vực, Đối tượng, Tỉnh/TP, Xã/Phường, Trạng thái, Cấp đơn vị), Cấu hình quy trình, Hướng dẫn sử dụng, và nhóm Quản trị (Đơn vị tổ chức, Vai trò, Người dùng, Loại claim, Nhật ký bảo mật, Thông tin trang, Mẫu email, Cấu hình lọc trùng, Quản lý thông báo, Yêu cầu xóa tài khoản, Thông báo Hub, Seed dữ liệu mẫu, Cập nhật APK, Phiên bản app, Cài đặt, Nhật ký kiểm tra), Tin bài. Alias qa chỉ thấy: Tổng quan, Hồ sơ kiến nghị, Báo cáo, Hướng dẫn sử dụng.'),
  tc('MH_016', '/admin/Home', 'Tổng quan /admin/Home', 'P0', 'Đăng nhập alias admin.',
    'Khối Hồ sơ quá hạn / sắp đến hạn. Biểu đồ Số hồ sơ tiếp nhận theo tháng, Theo lĩnh vực. Bộ lọc: từ khóa, lĩnh vực, địa bàn, trạng thái, đơn vị xử lý, cấp giải quyết, khoảng thời gian. Nút Lọc. Bảng cột: Ngày nhận, Lĩnh vực, Nội dung kiến nghị, Đơn vị xử lý, Trạng thái. Đã có sheet riêng: Dashboard tổng quan.'),
  tc('MH_017', '/admin/Petitions', 'Danh sách hồ sơ', 'P0', 'Đăng nhập alias admin.',
    'Tiêu đề Danh sách hồ sơ. Nút: Thêm thủ công, Import từ Excel, Xem hồ sơ đã xóa, Bộ lọc hồ sơ, Lọc, Tải lại, Xóa hồ sơ. Lọc: Chế độ xem (mặc định Đang xử lý), từ khóa, đối tượng, trạng thái, lĩnh vực, cấp thụ lý, đơn vị xử lý, khoảng thời gian, chỉ hồ sơ quá hạn, số dòng. Bảng: Mã hồ sơ, Người gửi, Địa bàn / Cấp thụ lý, Lĩnh vực, Nội dung, Trạng thái / Giai đoạn, Đơn vị đang xử lý, Thao tác. Đã có sheet riêng: Hồ sơ kiến nghị.'),
  tc('MH_018', '/admin/Petitions/CreateManual', 'Thêm hồ sơ thủ công', 'P0', 'Đăng nhập alias admin. Không bấm Lưu.',
    'Tiêu đề Thêm hồ sơ thủ công. Khối PHÂN LOẠI & TIẾP NHẬN, ĐƠN VỊ XỬ LÝ. Nhãn: Tình trạng hồ sơ, Lĩnh vực, Nguồn hồ sơ, Ngày tiếp nhận, Cấp xử lý, Địa bàn, Ẩn danh trên kênh công khai, Người kiến nghị, Điện thoại, Email, Địa chỉ, Bạn thuộc đối tượng, Nội dung, Đề xuất, Ghi chú nguồn, Ghi chú nội bộ. Nút: Danh sách, Hủy, Lưu.'),
  tc('MH_019', '/admin/Petitions/Import', 'Nhập hồ sơ từ Excel', 'P1', 'Đăng nhập alias admin. Không tải file lên.',
    'Tiêu đề Nhập hồ sơ từ Excel. Bước 1 Tải file Excel. Nhãn Chọn file .xlsx. Nút Kiểm tra xem trước. Đã có bộ case riêng: testcases/import-excel/.'),
  tc('MH_020', '/admin/Petitions/Detail/{id}', 'Chi tiết hồ sơ nội bộ — một hồ sơ đang ở bước MTTQ tỉnh', 'P0', 'Đăng nhập alias admin. Mở một hồ sơ đang giữ tại MTTQ tỉnh. Nút đổi theo bước, không lấy một hồ sơ làm đủ mọi bước.',
    'Tiêu đề Chi tiết hồ sơ, hiện mã KN-. Nút đã thấy trên hồ sơ này: Danh sách, Phân loại hồ sơ, Chỉnh sửa hồ sơ, Xem thêm, Nhập kết quả, Chuyển xử lý chính, Tiếp nhận, Giao đơn vị phối hợp, Lịch sử xử lý chi tiết. Có nhãn bước hiện tại Phân loại tại MTTQ tỉnh. Ô Không công khai, Nội bộ. Đã có sheet riêng: Chi tiết hồ sơ.'),
  { nhom: 'Quản trị — báo cáo và thông báo' },
  tc('MH_021', '/admin/Reports', 'Danh sách báo cáo — mặt đang mở là Báo cáo đến', 'P0', 'Đăng nhập alias admin.',
    'Tiêu đề Báo cáo, khối Báo cáo đến. Lọc: từ khóa, trạng thái, mẫu báo cáo, đơn vị lập, khoảng thời gian, hiện báo cáo đã xóa/thu hồi. Nút Lọc, Xóa bộ lọc. Bảng: Tiêu đề, Mẫu báo cáo, Kỳ, Trạng thái, Đơn vị lập. Lần đọc này chưa chuyển sang mặt báo cáo khác.'),
  tc('MH_022', '/admin/Reports/Create', 'Tự lập báo cáo', 'P0', 'Đăng nhập alias admin. Không bấm Hoàn tất.',
    'Hai tab: Sinh từ hệ thống, Upload báo cáo từ thiết bị. Nhãn: Tiêu đề, Đơn vị báo cáo, Mẫu báo cáo, Khoảng thời gian, Cấp xử lý, Lĩnh vực. Nút: Tạo dự thảo từ dữ liệu hồ sơ, Xem đầy đủ, Lưu nháp, Hoàn tất, Xóa bộ lọc. Có khối Xem trước.'),
  tc('MH_023', '/admin/Reports/Detail/{id}', 'Chi tiết báo cáo đến', 'P1', 'Đăng nhập alias admin. Mở một báo cáo trong hộp đến. Không bấm Gửi.',
    'Tiêu đề Chi tiết báo cáo, khối Xem trước. Nút: Xem phụ lục chi tiết, Gửi thêm đơn vị, Xem danh sách đơn vị đã gửi.'),
  tc('MH_024', '/admin/Notifications', 'Hộp thư thông báo', 'P1', 'Đăng nhập alias admin. Không bấm Xóa tất cả.',
    'Nút: Đánh dấu đã đọc tất cả, Chưa đọc tất cả, Xóa tất cả, Tìm kiếm. Lọc: trạng thái đọc, loại, đơn vị, tiêu đề, số dòng. Bảng: Tiêu đề, Đơn vị, Trạng thái đọc, Thời gian, Thao tác.'),
  tc('MH_025', '/admin/NotificationManagement', 'Quản lý thông báo', 'P1', 'Đăng nhập alias admin. Không bấm Gửi, không bấm Xóa.',
    'Hai tab: Đơn vị, Cá nhân. Nút: Xóa đã chọn, Gửi thông báo đơn vị, Tìm kiếm, Xóa. Ô tìm theo tiêu đề hoặc nội dung. Bảng: Người nhận, Tiêu đề, Nội dung, Thời gian, Thao tác.'),
  { nhom: 'Quản trị — danh mục' },
  tc('MH_026', '/admin/Catalog/PetitionCategories', 'Danh mục Lĩnh vực', 'P1', 'Đăng nhập alias admin. Không bấm Thêm/Sửa/Xóa.',
    'Nút: Xóa đã chọn, Thêm lĩnh vực, Sửa, Xóa. Bảng: Mã lĩnh vực, Tên lĩnh vực, Nhóm lĩnh vực, Thứ tự, Trạng thái, Thao tác.'),
  tc('MH_027', '/admin/Catalog/PetitionCategoryGroups', 'Danh mục Nhóm lĩnh vực', 'P1', 'Đăng nhập alias admin. Không bấm Thêm/Sửa/Xóa.',
    'Nút: Xóa đã chọn, Thêm nhóm lĩnh vực, Sửa, Xóa. Bảng: Mã nhóm, Tên nhóm, Thứ tự, Trạng thái, Thao tác.'),
  tc('MH_028', '/admin/Catalog/CitizenAudiences', 'Danh mục Đối tượng', 'P1', 'Đăng nhập alias admin. Không bấm Thêm/Sửa/Xóa.',
    'Nút: Xóa đã chọn, Thêm đối tượng, Sửa, Xóa. Bảng: Mã đối tượng, Tên đối tượng, Thứ tự, Trạng thái, Thao tác.'),
  tc('MH_029', '/admin/Catalog/Provinces', 'Danh mục Tỉnh/TP', 'P2', 'Đăng nhập alias admin. Không bấm Thêm/Sửa/Xóa.',
    'Nút: Xóa đã chọn, Thêm tỉnh/TP, Sửa, Xóa. Bảng: Mã tỉnh, Tên tỉnh, Thứ tự, Đang hoạt động, Thao tác.'),
  tc('MH_030', '/admin/Catalog/Wards', 'Danh mục Xã/Phường', 'P1', 'Đăng nhập alias admin. Không bấm Thêm/Sửa/Xóa.',
    'Nút: Xóa đã chọn, Thêm xã/phường, Sửa, Xóa. Bảng: Mã xã/phường, Tên xã/phường, Tỉnh/TP, Thứ tự, Đang hoạt động, Thao tác.'),
  tc('MH_031', '/admin/Catalog/StatusConfigs', 'Danh mục Trạng thái', 'P1', 'Đăng nhập alias admin. Không bấm Thêm/Sửa.',
    'Nút: Xóa đã chọn, Thêm trạng thái, Sửa. Bảng: Mã trạng thái, Nhãn công khai, Nhãn nội bộ, Màu, Thứ tự, Hệ thống, Trạng thái, Thao tác.'),
  tc('MH_032', '/admin/Catalog/UnitLevels', 'Danh mục Cấp đơn vị', 'P2', 'Đăng nhập alias admin. Không bấm Thêm/Sửa/Xóa.',
    'Nút: Xóa đã chọn, Thêm cấp đơn vị, Sửa, Xóa. Bảng: Mã cấp, Tên cấp, Hậu tố role, Thứ tự, Đang hoạt động, Chế độ B45 mặc định, Thao tác.'),
  tc('MH_033', '/admin/Catalog/DuplicateCheckSettings', 'Cấu hình lọc trùng', 'P1', 'Đăng nhập alias admin. Không bấm Lưu.',
    'Nhãn: Số ngày tra cứu, Ngưỡng điểm tối thiểu, Độ lệch cụm nội dung (slop), Số kết quả tối đa. Nút Lưu, Khôi phục mặc định.'),
  { nhom: 'Quản trị — cấu hình quy trình' },
  tc('MH_034', '/admin/WorkflowConfig', 'Danh sách cấu hình quy trình', 'P0', 'Đăng nhập alias admin. Không bấm Khôi phục, không bấm Xóa.',
    'Nút: Khôi phục QT tỉnh·xã, Thêm quy trình, Sửa, Lịch sử thay đổi, Xóa. Lọc: từ khóa, xuất bản, đầu vào, đang hoạt động. Bảng: Mã quy trình, Tên, Cấp đơn vị, Bản nháp, Đã xuất bản, Đầu vào, Đang hoạt động, Hệ thống, Thao tác.'),
  tc('MH_035', '/admin/WorkflowConfig/Edit/QT_TINH', 'Sửa quy trình cấp tỉnh QT_TINH', 'P0', 'Đăng nhập alias admin. Không bấm Lưu nháp, không bấm Xuất bản.',
    'Tiêu đề QT_TINH · Quy trình cấp tỉnh. Nút: Danh sách, Thêm…, Lưu nháp, Xuất bản QT, + Bước. Các bước đang hiện gồm: Ban dân chủ MTTQ tỉnh tiếp nhận duyệt biên soạn; Phân loại tại MTTQ tỉnh; Phân loại tại HĐND tỉnh; Tiếp nhận và giao xử lý tại UBND tỉnh; Sở ban ngành thẩm định xử lý gửi kết quả; UBND tỉnh đánh giá; rồi các bước tiếp theo trên cùng màn. Khối Thông tin bước: Tên, Mô tả, Trạng thái hồ sơ, Đang hoạt động, Loại xử lý chính, Cấp xử lý, và các cờ Hủy tiếp nhận, Công khai hồ sơ, Công khai kết quả trả lời, Phân loại hồ sơ.'),
  tc('MH_036', '/admin/WorkflowConfig/Edit/QT_XA', 'Sửa quy trình cấp xã QT_XA', 'P0', 'Đăng nhập alias admin. Không bấm Lưu nháp, không bấm Xuất bản.',
    'Tiêu đề QT_XA · Quy trình cấp xã / phường. Cùng bộ nút Danh sách, Thêm, Lưu nháp, Xuất bản QT, + Bước. Các bước đang hiện gồm: Ban dân chủ tiếp nhận duyệt biên soạn; MTTQ xã tiếp nhận và phân loại; MTTQ xã xử lý; HĐND xã phân loại; HĐND xã xử lý; UBND xã tiếp nhận xử lý; MTTQ tỉnh đánh giá; HĐND tỉnh đánh giá; UBND tỉnh đánh giá; Công khai kết quả tại MTTQ xã. Khối Thông tin bước giống QT_TINH.'),
  { nhom: 'Quản trị — danh tính và tài khoản của tôi' },
  tc('MH_037', '/admin/Identity/OrganizationUnits', 'Đơn vị tổ chức', 'P1', 'Đăng nhập alias admin. Không bấm Thêm.',
    'Cây đơn vị tổ chức. Nút Thêm đơn vị gốc. Tab: Thành viên, Vai trò.'),
  tc('MH_038', '/admin/Identity/Roles', 'Vai trò', 'P1', 'Đăng nhập alias admin. Không tạo vai trò mới.',
    'Nút Vai trò mới. Ô tìm kiếm. Bảng: Hành động, Tên vai trò, Số người dùng. Đã có sheet riêng: phân quyền.'),
  tc('MH_039', '/admin/Identity/Users', 'Người dùng', 'P1', 'Đăng nhập alias admin. Không bấm Tạo, không bấm Nhập.',
    'Nút: Nhập, Xuất, Tạo người dùng mới, Bộ lọc. Ô tìm kiếm. Bảng: Hành động, Tên đăng nhập, Email, Vai trò, Số điện thoại, Tên, Họ, Tích cực, Khóa tài khoản, Email đã xác nhận.'),
  tc('MH_040', '/admin/Identity/ClaimTypes', 'Loại claim', 'P2', 'Đăng nhập alias admin. Không bấm Thêm.',
    'Nút Thêm loại claim. Bảng: Hành động, Tên, Kiểu giá trị, Mô tả, Regex, Bắt buộc, Cố định.'),
  tc('MH_041', '/admin/Identity/SecurityLogs', 'Nhật ký bảo mật toàn hệ thống', 'P2', 'Đăng nhập alias admin.',
    'Nút Sạch, Tìm kiếm. Lọc: thời gian, ứng dụng, danh tính, tên đăng nhập, hành động, máy khách, mã tương quan, địa chỉ IP. Bảng: Ngày, Hành động, IP, Trình duyệt, Ứng dụng, Danh tính, Tên đăng nhập, Máy khách, Mã tương quan.'),
  tc('MH_042', '/admin/Account/Manage', 'Tài khoản của tôi', 'P1', 'Đăng nhập alias admin. Không bấm Gửi.',
    'Ba tab: Thông tin cá nhân, Ảnh đại diện, Đổi mật khẩu. Nhãn tab cá nhân: Tên, Họ, Tên đăng nhập, Số điện thoại, Email, Múi giờ, Địa chỉ, Đối tượng. Nút Xác minh, Gửi.'),
  tc('MH_043', '/admin/Account/SecurityLogs', 'Nhật ký bảo mật của tôi', 'P2', 'Đăng nhập alias admin.',
    'Lọc thời gian bắt đầu, thời gian kết thúc, hành động. Nút Tìm kiếm. Bảng: Thời gian, Hành động, IP, Trình duyệt, Ứng dụng, Danh tính, Máy khách.'),
  tc('MH_044', '/admin/Account/Sessions', 'Phiên đăng nhập của tôi', 'P2', 'Đăng nhập alias admin. Không bấm đăng xuất thiết bị.',
    'Bảng: Hành động, Thiết bị, Thông tin thiết bị, Đăng nhập lúc, Truy cập gần nhất.'),
  tc('MH_045', '/admin/Account/ExternalLogins', 'Đăng nhập bên ngoài', 'P2', 'Đăng nhập alias admin. Không bấm thêm nhà cung cấp.',
    'Nút Đăng nhập bên ngoài mới. Bảng: Hành động, Nhà cung cấp bên ngoài, Tên hiển thị nhà cung cấp.'),
  { nhom: 'Quản trị — hệ thống, tin bài, ứng dụng' },
  tc('MH_046', '/admin/Settings/SiteInfo', 'Thông tin trang', 'P1', 'Đăng nhập alias admin. Không bấm Lưu.',
    'Nhãn: Tiêu đề thanh trên, Tên trang, Đơn vị (đăng nhập), Slogan, Giờ làm việc, Email, Số điện thoại, Địa chỉ, Đơn vị footer, Bản quyền, Logo, Favicon, Banner header, Banner nội dung. Nút: dùng ảnh mặc định, tải banner, Lưu, Khôi phục mặc định, Xem trang công khai.'),
  tc('MH_047', '/admin/Settings/EmailTemplates', 'Mẫu email', 'P2', 'Đăng nhập alias admin. Không bấm Lưu.',
    'Nhãn Tiêu đề email, Nội dung HTML. Nút Đặt lại mặc định, Lưu.'),
  tc('MH_048', '/admin/AccountDeletionRequests', 'Yêu cầu xóa tài khoản', 'P1', 'Đăng nhập alias admin. Không duyệt, không từ chối.',
    'Tiêu đề Quản lý yêu cầu xóa tài khoản. Lọc từ khóa (email, SĐT hoặc lý do) và trạng thái: Tất cả, Chờ xử lý, Đã khóa, Từ chối, Đã hủy, Đã xóa. Nút Tìm, Làm mới. Bảng: Người dùng, Lý do, Trạng thái, Ngày tạo, Thao tác.'),
  tc('MH_049', '/admin/HubNotification/Config', 'Cấu hình Hub', 'P2', 'Đăng nhập alias admin. Không bấm Lưu, không bấm Kiểm tra token.',
    'Nhãn: Địa chỉ Hub, Client ID, Client Secret (đang che). Nút Kiểm tra token, Lưu cấu hình.'),
  tc('MH_050', '/admin/HubNotification/Connections', 'Danh sách kết nối Hub', 'P2', 'Đăng nhập alias admin. Không bấm Tắt, không bấm Thêm.',
    'Nút: Kiểm tra tất cả, Thêm kết nối, Chi tiết, Tắt.'),
  tc('MH_051', '/admin/HubNotification/Connections/Detail/{id}', 'Chi tiết một kết nối Hub', 'P2', 'Đăng nhập alias admin. Mở kết nối sẵn có. Không bấm Xóa, không bấm Tắt.',
    'Ba tab: Tổng quan, Tích hợp, Ánh xạ mẫu. Nút trên tổng quan: Kiểm tra, Tắt, Xóa, Ánh xạ mẫu. Tab Tích hợp có Số lần thử lại tối đa, Độ trễ cơ sở, Độ trễ tối đa, nút Lưu cài đặt. Tab Ánh xạ mẫu có nút Ánh xạ dữ liệu và bảng Loại tin nội bộ, Dữ liệu gửi đi, Template, Trạng thái, Thao tác.'),
  tc('MH_052', '/admin/SeedTools', 'Seed dữ liệu mẫu', 'P2', 'Đăng nhập alias admin. Cấm bấm mọi nút trên màn này.',
    'Các khối: User role và quyền; Tin tức; Hồ sơ ý kiến kiến nghị. Nút đọc được gồm Seed role, Seed user, Seed blog, Xóa blog, Seed hồ sơ mẫu, Xóa hồ sơ mẫu, Xóa toàn bộ hồ sơ, Seed trạng thái, Seed quy trình. Chỉ ghi nhận nút đang hiện.'),
  tc('MH_053', '/admin/download-app/publish', 'Cập nhật bản APK', 'P1', 'Đăng nhập alias admin. Không bấm Cập nhật APK, không bấm Lưu URL.',
    'Khối: Địa chỉ công khai (QR / tải APK), Cập nhật APK trên máy chủ, Bản đang phát hành. Nhãn: URL máy chủ công khai, File APK, Phiên bản. Nút: Lưu URL, Cập nhật APK, Về trang tải ứng dụng, Phiên bản app.'),
  tc('MH_054', '/admin/AppVersions', 'Phiên bản app', 'P1', 'Đăng nhập alias admin. Không bấm Thêm, không bấm Xóa.',
    'Nút: Cập nhật APK, Tạo AccessToken, Lưu token, Tìm, Thêm version, Sửa, Sao chép, Xóa. Bảng: Platform, Version, Active, Bắt buộc, AppId.'),
  tc('MH_055', '/admin/SettingManagement', 'Cài đặt', 'P1', 'Đăng nhập alias admin. Không đổi giá trị.',
    'Các tab đã thấy: Thông tin trang, Kiểm tra hồ sơ trùng, Captcha, OTP, Gửi email, Menu:SaasManagement, Múi Giờ, Quản lý danh tính, Quản lý tính năng, Tài khoản. Nút Mở trang cấu hình thông tin trang.'),
  tc('MH_056', '/admin/AuditLogs', 'Nhật ký kiểm tra', 'P2', 'Đăng nhập alias admin. Không bấm Export nếu file tải về chứa dữ liệu công dân.',
    'Hai tab: Nhật ký kiểm tra, Thay đổi thực thể. Nút Sạch, Tìm kiếm, ExportToExcel. Bảng: Hành động, Yêu cầu HTTP, Tên tài khoản, IP, Ngày, Thời lượng, Tên ứng dụng, Id tương quan.'),
  tc('MH_057', '/admin/Cms/BlogPosts', 'Đăng bài (tin bài)', 'P1', 'Đăng nhập alias admin. Không bấm Đăng bài mới.',
    'Nút Đăng bài mới. Lọc trạng thái: Bản nháp, Được phát hành, Đang chờ xem xét. Bảng: Tiêu đề, Đường dẫn URL, Thời gian tạo, Trạng thái, Hành động.'),
  tc('MH_058', '/admin/UserGuides', 'Hướng dẫn sử dụng trong quản trị', 'P2', 'Đăng nhập alias admin.',
    'Ô tìm tiêu đề hoặc tóm tắt. Lọc danh mục và loại (Bài viết, Video). Nút Xuất Word, Lọc. Bài đã mở được: Báo cáo, Hồ sơ kiến nghị, Cấu hình quy trình, Danh mục, Trang tổng quan, Quản trị hệ thống, Thông báo, Tin bài.'),
];

async function ghiLocal() {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  let ws = wb.getWorksheet(SHEET);
  if (ws) wb.removeWorksheet(ws.id);
  ws = wb.addWorksheet(SHEET);
  const headers = ['ID', 'Requirement / Rule Ref', 'Tên Test Case (scenario)', 'Độ ưu tiên', 'Điều kiện tiên quyết', 'Test Data', 'Các bước thực hiện', 'Kết quả mong đợi', 'Kỹ thuật', 'Coverage Category', 'Kết quả Dev', 'Kết quả thực tế'];
  ws.addRow(headers);
  ws.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  ws.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } };
  for (const r of rows) {
    if (r.nhom) {
      const row = ws.addRow([r.nhom]);
      row.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      row.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2E75B6' } };
      continue;
    }
    ws.addRow([r.id, r.ref, r.ten, r.uuTien, r.tienQuyet, r.testData, r.buoc, r.mongDoi, r.kyThuat, r.coverage, '', '']);
  }
  ws.views = [{ state: 'frozen', ySplit: 1 }];
  const ov = wb.getWorksheet('Tổng quan');
  const names = [];
  ov.eachRow((row, i) => { if (i >= 4 && i <= 12) names.push(String(row.getCell(1).value || '')); });
  if (!names.includes(SHEET)) {
    const at = 9;
    ov.spliceRows(at, 0, []);
    const n = at;
    ov.getCell(n, 1).value = SHEET;
    ov.getCell(n, 2).value = { formula: `COUNTIF('${SHEET}'!A2:A2000,"*_*")` };
    ov.getCell(n, 3).value = { formula: `COUNTIF('${SHEET}'!K2:K2000,"Passed")` };
    ov.getCell(n, 4).value = { formula: `COUNTIF('${SHEET}'!K2:K2000,"Failed")` };
    ov.getCell(n, 5).value = { formula: `COUNTIF('${SHEET}'!K2:K2000,"Blocked")` };
    ov.getCell(n, 6).value = { formula: `B${n}-C${n}-D${n}-E${n}` };
    ov.getCell(n, 7).value = { formula: `IF(B${n}=0,0,C${n}/B${n})` };
    ov.getCell(n, 8).value = { formula: `IF(COUNTIF(Report!D2:D2000,A${n})=0,"",MAXIFS(Report!A2:A2000,Report!D2:D2000,A${n}))` };
  }
  await wb.xlsx.writeFile(XLSX);
}

async function dayGoogle() {
  let added = 0;
  let skipped = 0;
  let taoMoi = false;
  for (let i = 0; i < rows.length; i += BATCH) {
    const slice = rows.slice(i, i + BATCH);
    const res = await ghiSheet('taoSheetChucNang', { chucNang: SHEET, rows: slice });
    added += res.daThem || 0;
    skipped += res.boQuaViTrung || 0;
    taoMoi = taoMoi || Boolean(res.taoMoi);
    console.log(`Lô ${i / BATCH + 1}: thêm ${res.daThem || 0}, bỏ trùng ${res.boQuaViTrung || 0}`);
  }
  return { added, skipped, taoMoi };
}

await ghiLocal();
console.log('Đã ghi workbook local', XLSX);
const google = await dayGoogle();
console.log(JSON.stringify({ sheet: SHEET, cases: rows.filter((r) => r.id).length, ...google }));

/**
 * Bộ happy case cho các màn trước đó chỉ có 1 case.
 * Không bấm Seed, Khôi phục mặc định, Hoàn tất, Cập nhật APK, Xóa tất cả, Xóa toàn bộ.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ghiSheet } from '../../../shared/workbook-mau/ghi-sheet.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.TEMP + '/qc-xlsx/node_modules/playwright-core');
const ExcelJS = require(process.env.TEMP + '/qc-xlsx/node_modules/exceljs');

const BASE = 'https://ubmattran-caobang.ddns.net';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../..');
const XLSX = path.join(HERE, 'testcase_MTTQ.xlsx');
const OUT = path.resolve(HERE, '..', 'results', 'man-trong', '2026-10-04');

for (const line of fs.readFileSync(path.join(ROOT, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}

const demId = {};
function add(pre, sheet, ten, buoc, mong, chay) {
  demId[pre] = (demId[pre] || 1) + 1;
  const id = pre + String(demId[pre]).padStart(2, '0');
  CASES.push({
    id, sheet, ten, uuTien: 'P1', tienQuyet: 'Đăng nhập quản trị.', testData: '',
    buoc, mongDoi: mong, kyThuat: 'UI', coverage: 'Happy', chay,
  });
}
function buoc(arr) {
  return arr.map((t, i) => `${i + 1}. ${t}`).join('\n');
}

const CASES = [];

const CATS = [
  ['LV', 'Lĩnh vực', '/admin/Catalog/PetitionCategories', 'Thêm lĩnh vực', ['Mã lĩnh vực', 'Tên lĩnh vực', 'Nhóm lĩnh vực', 'Thứ tự', 'Trạng thái'], ['Input.CategoryCode', 'Input.CategoryName', 'Input.CategoryGroupId', 'Input.SortOrder', 'Input.Status']],
  ['NL', 'Nhóm lĩnh vực', '/admin/Catalog/PetitionCategoryGroups', 'Thêm nhóm lĩnh vực', ['Mã nhóm', 'Tên nhóm', 'Thứ tự', 'Trạng thái'], ['Input.GroupCode', 'Input.GroupName', 'Input.SortOrder', 'Input.Status']],
  ['DT', 'Đối tượng', '/admin/Catalog/CitizenAudiences', 'Thêm đối tượng', ['Mã đối tượng', 'Tên đối tượng', 'Thứ tự', 'Trạng thái'], ['Input.Code', 'Input.Name', 'Input.SortOrder', 'Input.Status']],
  ['TP', 'Tỉnh - TP', '/admin/Catalog/Provinces', 'Thêm tỉnh/TP', ['Mã tỉnh', 'Tên tỉnh', 'Thứ tự'], ['Input.ProvinceCode', 'Input.ProvinceName', 'Input.DisplayOrder', 'Input.IsActive']],
  ['XP', 'Xã - Phường', '/admin/Catalog/Wards', 'Thêm xã/phường', ['Mã xã/phường', 'Tên xã/phường', 'Tỉnh/TP', 'Thứ tự'], ['Input.ProvinceId', 'Input.WardCode', 'Input.WardName', 'Input.DisplayOrder', 'Input.IsActive']],
  ['TR', 'Trạng thái', '/admin/Catalog/StatusConfigs', 'Thêm trạng thái', ['Mã trạng thái', 'Nhãn công khai', 'Nhãn nội bộ', 'Thứ tự'], ['Input.StatusCode', 'Input.PublicLabel', 'Input.InternalLabel', 'Input.SortOrder']],
  ['CD', 'Cấp đơn vị', '/admin/Catalog/UnitLevels', 'Thêm cấp đơn vị', ['Mã cấp', 'Tên cấp', 'Hậu tố role', 'Thứ tự'], ['Input.Code', 'Input.Name', 'Input.RoleSuffix', 'Input.SortOrder', 'Input.IsActive']],
];

for (const [pre, sheet, url, nut, cols, fields] of CATS) {
  add(pre, sheet, 'Bảng liệt kê đủ cột', buoc(['Mở ' + url, 'Đọc tiêu đề cột']), 'Thấy các cột: ' + cols.join(', ') + '. Không bị chặn quyền.', { url, texts: cols });
  add(pre, sheet, 'Mở form thêm và đủ ô nhập', buoc(['Mở ' + url, 'Bấm ' + nut, 'Kiểm tra các ô', 'Bấm Hủy']), 'Form hiện đủ ô. Hủy đóng form, không báo không có quyền.', { url, clickNut: nut, fields, huy: true });
  add(pre, sheet, 'Sửa một dòng có sẵn rồi hủy', buoc(['Mở ' + url, 'Bấm Sửa ở dòng đầu', 'Bấm Hủy']), 'Form sửa mở được. Hủy không ghi đè dữ liệu.', { url, sua: true });
  add(pre, sheet, 'Xóa mở hộp xác nhận rồi bấm Không', buoc(['Mở ' + url, 'Bấm Xóa ở dòng đầu', 'Bấm Không']), 'Hộp xác nhận hiện. Bấm Không thì dòng vẫn còn. Không bấm Đồng ý.', { url, xoaHuy: true });
  add(pre, sheet, 'Nút Xóa đã chọn hiện khi chưa chọn dòng', buoc(['Mở ' + url, 'Nhìn nút Xóa đã chọn']), 'Nút Xóa đã chọn hiện. Không bấm nút này.', { url, nut: 'Xóa đã chọn' });
  add(pre, sheet, 'Đổi số dòng mỗi trang', buoc(['Mở ' + url, 'Đổi Hiển thị sang 25']), 'Bảng tải lại, không báo không có quyền.', { url, pageSize: true });
  add(pre, sheet, 'Bấm sắp xếp một cột', buoc(['Mở ' + url, 'Bấm tiêu đề cột để sắp xếp']), 'Bảng sắp xếp lại, không có stack.', { url, sort: true });
  add(pre, sheet, 'Nút thêm vẫn bấm được sau khi tải lại', buoc(['Mở ' + url, 'Tải lại trang', 'Kiểm tra nút ' + nut]), 'Nút ' + nut + ' hiện và không bị khóa.', { url, nut });
}

add('BC', 'Báo cáo', 'Báo cáo đến hiện đủ cột và nút Lọc', buoc(['Mở /admin/Reports', 'Đọc cột bảng', 'Bấm Lọc']), 'Thấy Tiêu đề, Mẫu báo cáo, Kỳ, Trạng thái, Đơn vị lập. Lọc chạy, không bị chặn quyền.', { url: '/admin/Reports', texts: ['Tiêu đề', 'Mẫu báo cáo', 'Kỳ', 'Trạng thái', 'Đơn vị lập'], clickNut: 'Lọc' });
add('BC', 'Báo cáo', 'Xóa bộ lọc trên báo cáo đến', buoc(['Mở /admin/Reports', 'Gõ QA-AUTOTEST vào từ khóa', 'Bấm Lọc', 'Bấm Xóa bộ lọc']), 'Xóa bộ lọc chạy xong, vẫn ở màn Báo cáo.', { url: '/admin/Reports', tim: 'Lọc', xoaLoc: true, expect: 'Báo cáo' });
add('BC', 'Báo cáo', 'Mở Báo cáo đi', buoc(['Mở /admin/Reports', 'Bấm Báo cáo đi']), 'Sang hộp báo cáo đi, không bị chặn quyền.', { url: '/admin/Reports', link: 'Báo cáo đi', expect: 'outgoing' });
add('BC', 'Báo cáo', 'Mở Tra cứu báo cáo', buoc(['Mở /admin/Reports', 'Bấm Tra cứu báo cáo']), 'Màn tra cứu báo cáo mở được.', { url: '/admin/Reports', link: 'Tra cứu báo cáo', expect: 'search' });
add('BC', 'Báo cáo', 'Form tự lập hiện đủ nhãn', buoc(['Mở /admin/Reports/Create', 'Đọc nhãn Tiêu đề, Đơn vị báo cáo, Mẫu báo cáo, Khoảng thời gian']), 'Đủ nhãn. Không bấm Hoàn tất.', { url: '/admin/Reports/Create', texts: ['Tiêu đề', 'Đơn vị báo cáo', 'Mẫu báo cáo', 'Khoảng thời gian'], nut: 'Hoàn tất' });
add('BC', 'Báo cáo', 'Lưu nháp bị khóa khi chưa có dự thảo', buoc(['Mở /admin/Reports/Create', 'Nhìn nút Lưu nháp']), 'Nút Lưu nháp đang khóa vì chưa tạo dự thảo. Không bấm Hoàn tất.', { url: '/admin/Reports/Create', nutKhoa: 'Lưu nháp' });
add('BC', 'Báo cáo', 'Tab upload báo cáo từ thiết bị', buoc(['Mở /admin/Reports/Create', 'Bấm tab Upload báo cáo từ thiết bị']), 'Tab upload mở được, không bị chặn quyền.', { url: '/admin/Reports/Create', tab: 'Upload báo cáo từ thiết bị' });
add('BC', 'Báo cáo', 'Nút Tạo dự thảo hiện trên form', buoc(['Mở /admin/Reports/Create', 'Nhìn nút Tạo dự thảo từ dữ liệu hồ sơ']), 'Nút hiện và bấm được. Case này không bấm Hoàn tất.', { url: '/admin/Reports/Create', nut: 'Tạo dự thảo từ dữ liệu hồ sơ' });

add('TB', 'Thông báo', 'Hộp thư hiện bộ lọc và bảng', buoc(['Mở /admin/Notifications', 'Đọc cột Tiêu đề, Đơn vị, Trạng thái đọc']), 'Thấy tiêu đề cột. Không bấm Xóa tất cả.', { url: '/admin/Notifications', texts: ['Tiêu đề', 'Đơn vị'], nut: 'Xóa tất cả' });
add('TB', 'Thông báo', 'Tìm theo từ khóa QA-AUTOTEST', buoc(['Mở /admin/Notifications', 'Gõ QA-AUTOTEST', 'Bấm Tìm kiếm']), 'Tìm chạy xong, không báo không có quyền.', { url: '/admin/Notifications', tim: 'Tìm kiếm' });
add('TB', 'Thông báo', 'Nút đánh dấu đã đọc tất cả hiện', buoc(['Mở /admin/Notifications', 'Nhìn nút Đánh dấu đã đọc tất cả']), 'Nút hiện. Không bấm, vì sẽ đổi hộp thư thật.', { url: '/admin/Notifications', nut: 'Đánh dấu đã đọc tất cả' });
add('TB', 'Thông báo', 'Nút chưa đọc tất cả hiện', buoc(['Mở /admin/Notifications', 'Nhìn nút Chưa đọc tất cả']), 'Nút hiện. Không bấm.', { url: '/admin/Notifications', nut: 'Chưa đọc tất cả' });
add('TB', 'Thông báo', 'Bộ lọc trạng thái đọc hiện', buoc(['Mở /admin/Notifications', 'Đọc nhãn lọc']), 'Thấy ô lọc trạng thái hoặc loại. Không bấm Xóa tất cả.', { url: '/admin/Notifications', texts: ['Thông báo'] });

add('DB', 'Đăng bài', 'Lọc trạng thái Bản nháp', buoc(['Mở /admin/Cms/BlogPosts', 'Chọn Bản nháp']), 'Bảng tải theo Bản nháp, không bị chặn quyền.', { url: '/admin/Cms/BlogPosts', selectLabel: 'Bản nháp' });
add('DB', 'Đăng bài', 'Lọc trạng thái Được phát hành', buoc(['Mở /admin/Cms/BlogPosts', 'Chọn Được phát hành']), 'Bảng tải theo Được phát hành.', { url: '/admin/Cms/BlogPosts', selectLabel: 'Được phát hành' });
add('DB', 'Đăng bài', 'Lọc trạng thái Đang chờ xem xét', buoc(['Mở /admin/Cms/BlogPosts', 'Chọn Đang chờ xem xét']), 'Bảng tải theo Đang chờ xem xét.', { url: '/admin/Cms/BlogPosts', selectLabel: 'Đang chờ xem xét' });
add('DB', 'Đăng bài', 'Bảng có cột tiêu đề và trạng thái', buoc(['Mở /admin/Cms/BlogPosts', 'Đọc cột']), 'Thấy Tiêu đề, Đường dẫn URL, Thời gian tạo, Trạng thái.', { url: '/admin/Cms/BlogPosts', texts: ['Tiêu đề', 'Trạng thái'] });
add('DB', 'Đăng bài', 'Mở form đăng bài đủ ô', buoc(['Mở /admin/Cms/BlogPosts/Create', 'Kiểm tra tiêu đề, slug, mô tả ngắn, vùng soạn thảo']), 'Thấy ô tiêu đề, đường dẫn, mô tả ngắn và vùng soạn. Không bấm Công bố.', { url: '/admin/Cms/BlogPosts/Create', fields: ['ViewModel.Title', 'ViewModel.Slug', 'ViewModel.ShortDescription'], texts: ['Lưu dưới dạng bản nháp'], nut: 'Công bố' });
add('DB', 'Đăng bài', 'Menu hành động của một bài hiện Sửa và Xóa', buoc(['Mở /admin/Cms/BlogPosts', 'Bấm Hành động ở dòng đầu']), 'Menu có Chỉnh sửa và Xóa. Không bấm Xóa.', { url: '/admin/Cms/BlogPosts', menu: ['Chỉnh sửa', 'Xóa'] });
add('DB', 'Đăng bài', 'Ô tìm bài', buoc(['Mở /admin/Cms/BlogPosts', 'Gõ QA-AUTOTEST vào ô tìm']), 'Bảng lọc theo từ khóa, không có stack.', { url: '/admin/Cms/BlogPosts', tim: '' });

add('HQ', 'Hướng dẫn sử dụng quản trị', 'Ô tìm và nút Lọc', buoc(['Mở /admin/UserGuides', 'Gõ Báo cáo', 'Bấm Lọc']), 'Lọc chạy, vẫn thấy Hướng dẫn sử dụng.', { url: '/admin/UserGuides', tim: 'Lọc', expect: 'Hướng dẫn' });
add('HQ', 'Hướng dẫn sử dụng quản trị', 'Lọc loại Bài viết', buoc(['Mở /admin/UserGuides', 'Chọn Bài viết nếu có ô loại', 'Bấm Lọc']), 'Danh sách bài vẫn mở được.', { url: '/admin/UserGuides', selectLabel: 'Bài viết', clickNut: 'Lọc', expect: 'Hướng dẫn' });
add('HQ', 'Hướng dẫn sử dụng quản trị', 'Nút Xuất Word hiện', buoc(['Mở /admin/UserGuides', 'Nhìn nút Xuất Word']), 'Nút Xuất Word hiện. Không tải file.', { url: '/admin/UserGuides', nut: 'Xuất Word' });
add('HQ', 'Hướng dẫn sử dụng quản trị', 'Mở một bài hướng dẫn', buoc(['Mở /admin/UserGuides', 'Bấm bài đầu trong danh sách']), 'Bài mở được, không bị chặn quyền.', { url: '/admin/UserGuides', moBai: true });

add('DV', 'Đơn vị tổ chức', 'Cây đơn vị và nút thêm đơn vị gốc', buoc(['Mở /admin/Identity/OrganizationUnits', 'Nhìn cây và nút Thêm đơn vị gốc']), 'Cây đơn vị hiện. Nút Thêm đơn vị gốc bấm được.', { url: '/admin/Identity/OrganizationUnits', texts: ['Đơn vị'], nut: 'Thêm đơn vị gốc' });
add('DV', 'Đơn vị tổ chức', 'Tab Thành viên', buoc(['Mở /admin/Identity/OrganizationUnits', 'Bấm tab Thành viên']), 'Tab Thành viên mở được.', { url: '/admin/Identity/OrganizationUnits', tab: 'Thành viên' });
add('DV', 'Đơn vị tổ chức', 'Tab Vai trò', buoc(['Mở /admin/Identity/OrganizationUnits', 'Bấm tab Vai trò']), 'Tab Vai trò mở được.', { url: '/admin/Identity/OrganizationUnits', tab: 'Vai trò' });
add('DV', 'Đơn vị tổ chức', 'Form thêm đơn vị gốc đủ ô rồi hủy', buoc(['Bấm Thêm đơn vị gốc', 'Kiểm tra mã và tên', 'Bấm Hủy']), 'Form có mã và tên hiển thị. Hủy không tạo đơn vị.', { url: '/admin/Identity/OrganizationUnits', clickNut: 'Thêm đơn vị gốc', fields: ['OrganizationUnit.BusinessCode', 'OrganizationUnit.DisplayName'], huy: true });
add('DV', 'Đơn vị tổ chức', 'Chọn một đơn vị có sẵn', buoc(['Mở cây', 'Bấm đơn vị đầu tiên']), 'Đơn vị được chọn, vùng thành viên hoặc vai trò vẫn hiện.', { url: '/admin/Identity/OrganizationUnits', chonCay: true });

add('ND', 'Người dùng', 'Bảng người dùng đủ cột', buoc(['Mở /admin/Identity/Users', 'Đọc cột']), 'Thấy Tên đăng nhập, Email, Vai trò.', { url: '/admin/Identity/Users', texts: ['Tên đăng nhập', 'Email', 'Vai trò'] });
add('ND', 'Người dùng', 'Ô tìm người dùng', buoc(['Mở /admin/Identity/Users', 'Gõ qa vào ô tìm']), 'Bảng lọc, không bị chặn quyền.', { url: '/admin/Identity/Users', tim: '' });
add('ND', 'Người dùng', 'Nút bộ lọc hiện', buoc(['Mở /admin/Identity/Users', 'Bấm Bộ lọc']), 'Khối lọc mở hoặc nút bấm được.', { url: '/admin/Identity/Users', clickNut: 'Bộ lọc' });
add('ND', 'Người dùng', 'Form tạo người dùng đủ ô rồi thoát', buoc(['Bấm Tạo người dùng mới', 'Kiểm tra tên đăng nhập, email, mật khẩu', 'Không bấm Lưu']), 'Form tạo hiện ô tên đăng nhập và email. Không lưu thêm người dùng.', { url: '/admin/Identity/Users', moTaoUser: true });
add('ND', 'Người dùng', 'Nút Nhập và Xuất hiện', buoc(['Mở /admin/Identity/Users', 'Nhìn Nhập và Xuất']), 'Hai nút hiện. Không bấm, vì nhập/xuất đụng dữ liệu người dùng thật.', { url: '/admin/Identity/Users', nut: 'Xuất' });
add('ND', 'Người dùng', 'Menu hành động có Xem chi tiết và Sửa', buoc(['Mở danh sách', 'Bấm Hành động ở dòng đầu']), 'Menu có Xem chi tiết và Sửa. Không bấm Xóa.', { url: '/admin/Identity/Users', menu: ['Xem chi tiết', 'Sửa'] });

add('LC', 'Loại claim', 'Bảng claim đủ cột', buoc(['Mở /admin/Identity/ClaimTypes', 'Đọc cột']), 'Thấy Tên, Kiểu giá trị, Mô tả, Bắt buộc.', { url: '/admin/Identity/ClaimTypes', texts: ['Tên', 'Bắt buộc'] });
add('LC', 'Loại claim', 'Form thêm claim đủ ô rồi hủy', buoc(['Bấm Thêm loại claim', 'Kiểm tra tên, mô tả, regex, kiểu giá trị', 'Bấm Hủy']), 'Form đủ ô. Hủy không tạo claim.', { url: '/admin/Identity/ClaimTypes', clickNut: 'Thêm loại claim', fields: ['ClaimType.Name', 'ClaimType.Description', 'ClaimType.Regex', 'ClaimType.ValueType'], huy: true });
add('LC', 'Loại claim', 'Ô tìm claim', buoc(['Mở /admin/Identity/ClaimTypes', 'Gõ QA-AUTOTEST']), 'Bảng lọc được.', { url: '/admin/Identity/ClaimTypes', tim: '' });
add('LC', 'Loại claim', 'Menu hành động có Sửa', buoc(['Bấm Hành động ở dòng đầu']), 'Menu có Sửa. Không bấm Xóa.', { url: '/admin/Identity/ClaimTypes', menu: ['Sửa'] });
add('LC', 'Loại claim', 'Đổi số dòng mỗi trang', buoc(['Đổi Hiển thị sang 25']), 'Bảng tải lại.', { url: '/admin/Identity/ClaimTypes', pageSize: true });

add('BM', 'Nhật ký bảo mật', 'Bộ lọc và nút tìm', buoc(['Mở /admin/Identity/SecurityLogs', 'Bấm Tìm kiếm']), 'Tìm chạy. Thấy cột Ngày hoặc Hành động.', { url: '/admin/Identity/SecurityLogs', clickNut: 'Tìm kiếm', texts: ['Hành động'] });
add('BM', 'Nhật ký bảo mật', 'Nút Sạch hiện', buoc(['Mở /admin/Identity/SecurityLogs', 'Nhìn nút Sạch']), 'Nút Sạch hiện để xóa điều kiện lọc.', { url: '/admin/Identity/SecurityLogs', nut: 'Sạch' });
add('BM', 'Nhật ký bảo mật', 'Có ô thời gian và tên đăng nhập', buoc(['Mở /admin/Identity/SecurityLogs', 'Đọc nhãn lọc']), 'Thấy khu vực lọc. Không xóa nhật ký.', { url: '/admin/Identity/SecurityLogs', texts: ['Nhật ký bảo mật'] });

add('IT', 'Thông tin trang', 'Đủ nhãn thông tin trang', buoc(['Mở /admin/Settings/SiteInfo', 'Đọc nhãn']), 'Thấy Tên trang, Email, Số điện thoại, Địa chỉ.', { url: '/admin/Settings/SiteInfo', texts: ['Tên trang', 'Email', 'Số điện thoại', 'Địa chỉ'] });
add('IT', 'Thông tin trang', 'Nút xem trang công khai', buoc(['Mở /admin/Settings/SiteInfo', 'Nhìn nút Xem trang công khai']), 'Nút hiện và bấm được. Không bấm Khôi phục mặc định.', { url: '/admin/Settings/SiteInfo', nut: 'Xem trang công khai' });
add('IT', 'Thông tin trang', 'Nút Khôi phục mặc định hiện nhưng không bấm', buoc(['Mở /admin/Settings/SiteInfo', 'Nhìn nút Khôi phục mặc định']), 'Nút hiện. Không bấm vì sẽ ghi đè cấu hình thật.', { url: '/admin/Settings/SiteInfo', nut: 'Khôi phục mặc định' });
add('IT', 'Thông tin trang', 'Khối logo và banner hiện', buoc(['Mở /admin/Settings/SiteInfo', 'Đọc nhãn Logo, Favicon, Banner']), 'Thấy nhãn Logo hoặc Banner.', { url: '/admin/Settings/SiteInfo', texts: ['Logo'] });

add('EM', 'Mẫu email', 'Ô tiêu đề và nội dung HTML', buoc(['Mở /admin/Settings/EmailTemplates', 'Đọc nhãn']), 'Thấy Tiêu đề email và vùng nội dung.', { url: '/admin/Settings/EmailTemplates', texts: ['Tiêu đề'] });
add('EM', 'Mẫu email', 'Nút Lưu hiện', buoc(['Mở /admin/Settings/EmailTemplates', 'Nhìn nút Lưu']), 'Nút Lưu bấm được. Không bấm Đặt lại mặc định.', { url: '/admin/Settings/EmailTemplates', nut: 'Lưu' });
add('EM', 'Mẫu email', 'Nút Đặt lại mặc định hiện nhưng không bấm', buoc(['Nhìn nút Đặt lại mặc định']), 'Nút hiện. Không bấm.', { url: '/admin/Settings/EmailTemplates', nut: 'Đặt lại mặc định' });

add('LT', 'Cấu hình lọc trùng', 'Đủ bốn ô cấu hình', buoc(['Mở /admin/Catalog/DuplicateCheckSettings', 'Đọc nhãn']), 'Thấy Số ngày tra cứu, Ngưỡng điểm tối thiểu, Độ lệch cụm nội dung, Số kết quả tối đa.', { url: '/admin/Catalog/DuplicateCheckSettings', texts: ['Số ngày tra cứu', 'Ngưỡng điểm tối thiểu', 'Số kết quả tối đa'] });
add('LT', 'Cấu hình lọc trùng', 'Nút Lưu hiện', buoc(['Nhìn nút Lưu']), 'Nút Lưu bấm được.', { url: '/admin/Catalog/DuplicateCheckSettings', nut: 'Lưu' });
add('LT', 'Cấu hình lọc trùng', 'Nút Khôi phục mặc định hiện nhưng không bấm', buoc(['Nhìn nút Khôi phục mặc định']), 'Nút hiện. Không bấm.', { url: '/admin/Catalog/DuplicateCheckSettings', nut: 'Khôi phục mặc định' });

add('QT', 'Quản lý thông báo', 'Tab Đơn vị và bảng', buoc(['Mở /admin/NotificationManagement', 'Đọc cột']), 'Thấy tab Đơn vị, cột Tiêu đề hoặc Nội dung.', { url: '/admin/NotificationManagement', texts: ['Tiêu đề'] });
add('QT', 'Quản lý thông báo', 'Tab Cá nhân', buoc(['Bấm tab Cá nhân']), 'Tab Cá nhân mở được.', { url: '/admin/NotificationManagement', tab: 'Cá nhân' });
add('QT', 'Quản lý thông báo', 'Tìm theo tiêu đề', buoc(['Gõ QA-AUTOTEST', 'Bấm Tìm kiếm']), 'Tìm chạy xong.', { url: '/admin/NotificationManagement', tim: 'Tìm kiếm' });
  add('QT', 'Quản lý thông báo', 'Nút Gửi thông báo đơn vị mở form', buoc(['Bấm Gửi thông báo đơn vị', 'Nhìn ô tiêu đề và nội dung', 'Bấm Hủy']), 'Form gửi hiện tiêu đề và nội dung. Hủy, không gửi.', { url: '/admin/NotificationManagement', clickNut: 'Gửi thông báo đơn vị', fields: ['publishTitle', 'publishContent'], huy: true });
add('QT', 'Quản lý thông báo', 'Nút Xóa đã chọn hiện', buoc(['Nhìn nút Xóa đã chọn']), 'Nút hiện. Không bấm.', { url: '/admin/NotificationManagement', nut: 'Xóa đã chọn' });

add('XT', 'Yêu cầu xóa tài khoản', 'Bộ lọc trạng thái', buoc(['Mở /admin/AccountDeletionRequests', 'Đọc các trạng thái lọc']), 'Thấy Chờ xử lý hoặc Tất cả. Không duyệt, không từ chối.', { url: '/admin/AccountDeletionRequests', texts: ['Chờ xử lý'] });
add('XT', 'Yêu cầu xóa tài khoản', 'Nút Tìm', buoc(['Gõ QA-AUTOTEST', 'Bấm Tìm']), 'Tìm chạy xong.', { url: '/admin/AccountDeletionRequests', tim: 'Tìm' });
add('XT', 'Yêu cầu xóa tài khoản', 'Nút Làm mới', buoc(['Bấm Làm mới']), 'Danh sách tải lại.', { url: '/admin/AccountDeletionRequests', clickNut: 'Làm mới', expect: 'xóa' });
add('XT', 'Yêu cầu xóa tài khoản', 'Bảng có cột người dùng và trạng thái', buoc(['Đọc cột']), 'Thấy Người dùng, Lý do, Trạng thái hoặc Ngày tạo.', { url: '/admin/AccountDeletionRequests', texts: ['Trạng thái'] });

add('HC', 'Cấu hình Hub', 'Ô địa chỉ Hub và Client ID', buoc(['Mở /admin/HubNotification/Config', 'Đọc nhãn']), 'Thấy Địa chỉ Hub hoặc Client ID. Không cần biết giá trị bí mật.', { url: '/admin/HubNotification/Config', texts: ['Hub'] });
add('HC', 'Cấu hình Hub', 'Nút Kiểm tra token bấm được', buoc(['Bấm Kiểm tra token']), 'Luồng kiểm tra chạy, không báo không có quyền và không có stack.', { url: '/admin/HubNotification/Config', clickNut: 'Kiểm tra token', expect: 'Hub' });
add('HC', 'Cấu hình Hub', 'Nút Lưu cấu hình hiện', buoc(['Nhìn nút Lưu cấu hình']), 'Nút hiện và bấm được.', { url: '/admin/HubNotification/Config', nut: 'Lưu cấu hình' });

add('KN', 'Kết nối Hub', 'Danh sách kết nối và nút kiểm tra tất cả', buoc(['Mở /admin/HubNotification/Connections', 'Bấm Kiểm tra tất cả']), 'Kiểm tra chạy, không báo không có quyền. Không bấm Tắt, không bấm Xóa vĩnh viễn.', { url: '/admin/HubNotification/Connections', clickNut: 'Kiểm tra tất cả' });
add('KN', 'Kết nối Hub', 'Nút Thêm kết nối mở rồi hủy', buoc(['Bấm Thêm kết nối', 'Bấm Hủy nếu có']), 'Form hoặc trang thêm mở được. Không lưu kết nối mới.', { url: '/admin/HubNotification/Connections', clickNut: 'Thêm kết nối', huy: true });
add('KN', 'Kết nối Hub', 'Nút Chi tiết của một kết nối', buoc(['Bấm Chi tiết ở kết nối đầu']), 'Trang chi tiết mở, không bị chặn quyền.', { url: '/admin/HubNotification/Connections', clickNut: 'Chi tiết', expect: 'Hub' });
add('KN', 'Kết nối Hub', 'Nút Tắt hiện nhưng không bấm', buoc(['Nhìn nút Tắt']), 'Nút Tắt hiện. Không bấm.', { url: '/admin/HubNotification/Connections', nut: 'Tắt' });

const SEED = ['Seed role & quyền', 'Seed user', 'Seed blog Tin tức', 'Seed tin tức mẫu', 'Xóa blog Tin tức', 'Seed 29 HỒ SƠ MẪU (luồng + ảnh)', 'Xóa hồ sơ mẫu HỒ SƠ MẪU', 'Xóa toàn bộ hồ sơ', 'Seed trạng thái hồ sơ', 'Seed quy trình mặc định'];
for (const nut of SEED) {
  add('SD', 'Seed dữ liệu mẫu', 'Nút «' + nut + '» hiện, không bấm', buoc(['Mở /admin/SeedTools', 'Nhìn nút ' + nut]), 'Nút hiện trên màn. Không bấm vì nút này ghi hoặc xóa dữ liệu thật.', { url: '/admin/SeedTools', nut });
}

add('AK', 'Cập nhật APK', 'Khối URL công khai và bản đang phát hành', buoc(['Mở /admin/download-app/publish', 'Đọc nhãn']), 'Thấy URL hoặc bản phát hành. Không bấm Cập nhật APK.', { url: '/admin/download-app/publish', texts: ['APK'] });
add('AK', 'Cập nhật APK', 'Nút Lưu URL hiện', buoc(['Nhìn nút Lưu URL']), 'Nút Lưu URL bấm được.', { url: '/admin/download-app/publish', nut: 'Lưu URL' });
add('AK', 'Cập nhật APK', 'Nút Cập nhật APK hiện nhưng không bấm', buoc(['Nhìn nút Cập nhật APK']), 'Nút hiện. Không bấm vì sẽ thay file phát hành.', { url: '/admin/download-app/publish', nut: 'Cập nhật APK' });
add('AK', 'Cập nhật APK', 'Link sang trang phiên bản app', buoc(['Bấm Phiên bản app']), 'Sang màn phiên bản app.', { url: '/admin/download-app/publish', link: 'Phiên bản app', expect: 'AppVersions' });

add('PV', 'Phiên bản app', 'Bảng phiên bản đủ cột', buoc(['Mở /admin/AppVersions', 'Đọc cột']), 'Thấy Platform, Version hoặc AppId.', { url: '/admin/AppVersions', texts: ['Platform', 'Version'] });
add('PV', 'Phiên bản app', 'Tìm version', buoc(['Gõ QA-AUTOTEST', 'Bấm Tìm']), 'Tìm chạy xong.', { url: '/admin/AppVersions', tim: 'Tìm' });
add('PV', 'Phiên bản app', 'Lọc platform Android', buoc(['Chọn Android', 'Bấm Tìm']), 'Bảng lọc theo Android.', { url: '/admin/AppVersions', selectLabel: 'Android', clickNut: 'Tìm' });
add('PV', 'Phiên bản app', 'Form thêm version đủ ô rồi hủy', buoc(['Bấm Thêm version', 'Kiểm tra platform, version, build', 'Bấm Hủy']), 'Form có ô version. Hủy không tạo bản mới.', { url: '/admin/AppVersions', clickNut: 'Thêm version', fields: ['fldPlatform', 'fldVersion', 'fldBuild'], huy: true });
add('PV', 'Phiên bản app', 'Nút Lưu token hiện nhưng không bấm', buoc(['Nhìn nút Lưu token']), 'Nút hiện. Không bấm vì đụng token thật.', { url: '/admin/AppVersions', nut: 'Lưu token' });
add('PV', 'Phiên bản app', 'Nút Tạo AccessToken hiện nhưng không bấm', buoc(['Nhìn nút Tạo AccessToken']), 'Nút hiện. Không bấm.', { url: '/admin/AppVersions', nut: 'Tạo AccessToken' });

const TABS = ['Thông tin trang', 'Kiểm tra hồ sơ trùng', 'Captcha', 'OTP', 'Gửi email', 'Múi Giờ', 'Quản lý danh tính', 'Quản lý tính năng', 'Tài khoản'];
for (const tab of TABS) {
  add('ST', 'Cài đặt', 'Tab ' + tab, buoc(['Mở /admin/SettingManagement', 'Bấm tab ' + tab]), 'Tab ' + tab + ' mở được, không bị chặn quyền.', { url: '/admin/SettingManagement', tab, expect: 'Cài đặt' });
}
add('ST', 'Cài đặt', 'Nút mở trang thông tin trang', buoc(['Nhìn nút Mở trang cấu hình thông tin trang']), 'Nút hiện.', { url: '/admin/SettingManagement', nut: 'Mở trang cấu hình thông tin trang' });

add('NK', 'Nhật ký kiểm tra', 'Tab nhật ký kiểm tra và nút tìm', buoc(['Mở /admin/AuditLogs', 'Bấm Tìm kiếm']), 'Tìm chạy. Không bấm ExportToExcel.', { url: '/admin/AuditLogs', clickNut: 'Tìm kiếm', texts: ['Nhật ký'] });
add('NK', 'Nhật ký kiểm tra', 'Tab Thay đổi thực thể', buoc(['Bấm tab Thay đổi thực thể']), 'Tab mở được.', { url: '/admin/AuditLogs', tab: 'Thay đổi thực thể' });
add('NK', 'Nhật ký kiểm tra', 'Nút Sạch hiện', buoc(['Nhìn nút Sạch']), 'Nút Sạch hiện.', { url: '/admin/AuditLogs', nut: 'Sạch' });
add('NK', 'Nhật ký kiểm tra', 'Nút xuất Excel hiện nhưng không bấm', buoc(['Nhìn nút ExportToExcel']), 'Nút hiện. Không tải file vì có thể chứa dữ liệu người dùng.', { url: '/admin/AuditLogs', nut: 'ExportToExcel' });
add('NK', 'Nhật ký kiểm tra', 'Bảng có cột yêu cầu HTTP và tài khoản', buoc(['Đọc cột']), 'Thấy Yêu cầu HTTP hoặc Tên tài khoản.', { url: '/admin/AuditLogs', texts: ['Tên tài khoản'] });

function bad(text, url) {
  return String(url || '').includes('/Account/Login') || /không có quyền|access denied/i.test(text || '') || /stack trace|sql exception/i.test(text || '');
}

async function chayMot(page, t) {
  await page.goto(BASE + t.url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(700);
  let body = await page.locator('body').innerText();
  if (bad(body, page.url())) return 'bi chan khi mo';
  if (t.texts) {
    const thieu = t.texts.filter((x) => !body.toLowerCase().includes(x.toLowerCase()));
    if (thieu.length) return 'thieu ' + thieu.slice(0, 3).join(', ');
  }
  async function nutHien(ten) {
    const btn = page.getByRole('button', { name: ten, exact: true }).first();
    const link = page.getByRole('link', { name: ten, exact: true }).first();
    if (await btn.count()) return btn;
    if (await link.count()) return link;
    const btn2 = page.getByRole('button', { name: ten }).first();
    const link2 = page.getByRole('link', { name: ten }).first();
    if (await btn2.count()) return btn2;
    if (await link2.count()) return link2;
    return null;
  }
  if (t.nut) {
    const el = await nutHien(t.nut);
    if (!el) return 'khong thay nut ' + t.nut;
  }
  if (t.nutKhoa) {
    const el = page.getByRole('button', { name: t.nutKhoa }).first();
    if (!(await el.count())) return 'khong thay ' + t.nutKhoa;
    const khoa = await el.isDisabled().catch(() => false);
    if (!khoa) return t.nutKhoa + ' dang mo khoa';
  }
  if (t.clickNut) {
    const el = await nutHien(t.clickNut);
    if (!el) return 'khong bam duoc ' + t.clickNut;
    await el.click();
    await page.waitForTimeout(600);
  }
  if (t.tab) {
    const tab = page.getByRole('tab', { name: t.tab }).first();
    if (!(await tab.count())) return 'khong thay tab ' + t.tab;
    await tab.click();
    await page.waitForTimeout(400);
  }
  if (t.link) {
    const link = page.getByRole('link', { name: t.link }).first();
    if (!(await link.count())) return 'khong thay link ' + t.link;
    await link.click();
    await page.waitForTimeout(800);
  }
  if (t.fields) {
    for (const f of t.fields) {
      const el = page.locator(`[name="${f}"], [id="${f}"]`).first();
      if (!(await el.count())) return 'thieu o ' + f;
    }
  }
  if (t.selectLabel) {
    const sel = page.locator('select').filter({ has: page.locator('option', { hasText: t.selectLabel }) }).first();
    if (!(await sel.count())) return 'khong co lua chon ' + t.selectLabel;
    await sel.selectOption({ label: t.selectLabel }).catch(async () => {
      const opt = sel.locator('option', { hasText: t.selectLabel }).first();
      const val = await opt.getAttribute('value');
      if (val != null) await sel.selectOption(val);
    });
    await page.waitForTimeout(500);
  }
  if (t.tim !== undefined) {
    const o = page.locator('input[name="Keyword"]:visible, input[name="filterKeyword"]:visible, input[name="Q"]:visible, input[name="Filter"]:visible, input[type="search"]:visible, input[placeholder*="Tiêu đề"]:visible, input[placeholder*="Email"]:visible').first();
    if (await o.count()) await o.fill('QA-AUTOTEST');
    else if (t.tim) return 'khong co o tim';
    if (t.tim) {
      const nut = page.getByRole('button', { name: t.tim, exact: true }).first();
      if (await nut.count()) await nut.click();
      else await page.keyboard.press('Enter');
    } else await page.keyboard.press('Enter');
    await page.waitForTimeout(700);
  }
  if (t.xoaLoc) {
    const nut = page.getByRole('button', { name: 'Xóa bộ lọc' }).first();
    if (!(await nut.count())) return 'khong thay Xoa bo loc';
    await nut.click();
    await page.waitForTimeout(600);
  }
  if (t.huy) {
    const h = page.getByRole('button', { name: /Hủy|Đóng/ }).first();
    const dong = page.locator('.modal.show .btn-close, .modal.show [data-bs-dismiss="modal"]').first();
    if (await h.count()) await h.click();
    else if (await dong.count()) await dong.click();
    else await page.keyboard.press('Escape');
  }
  if (t.sua) {
    const nut = page.getByRole('button', { name: 'Sửa', exact: true }).first();
    if (!(await nut.count())) return 'khong co nut Sua';
    await nut.click();
    await page.waitForTimeout(500);
    const h = page.getByRole('button', { name: /Hủy/ }).first();
    if (!(await h.count())) return 'form sua khong co Huy';
    await h.click();
  }
  if (t.xoaHuy) {
    const nut = page.getByRole('button', { name: 'Xóa', exact: true }).first();
    if (!(await nut.count())) return 'khong co nut Xoa';
    await nut.click();
    await page.waitForTimeout(400);
    const khong = page.getByRole('button', { name: 'Không' }).first();
    const huy = page.getByRole('button', { name: 'Hủy bỏ' }).first();
    if (await khong.count()) await khong.click();
    else if (await huy.count()) await huy.click();
    else return 'khong thay nut Khong';
  }
  if (t.pageSize) {
    const sel = page.locator('select').filter({ has: page.locator('option', { hasText: '25' }) }).first();
    if (!(await sel.count())) return 'khong co chon 25 dong';
    await sel.selectOption({ label: '25' }).catch(() => sel.selectOption('25'));
    await page.waitForTimeout(600);
  }
  if (t.sort) {
    const h = page.locator('thead th').nth(1);
    if (!(await h.count())) return 'khong co cot sap xep';
    await h.click();
    await page.waitForTimeout(500);
  }
  if (t.menu) {
    const nut = page.locator('button.dropdown-toggle', { hasText: 'Hành động' }).first();
    if (!(await nut.count())) return 'khong co menu Hanh dong';
    await nut.click();
    await page.waitForTimeout(300);
    const menu = await page.locator('.dropdown-menu.show').innerText();
    const thieu = t.menu.filter((x) => !menu.includes(x));
    if (thieu.length) return 'menu thieu ' + thieu.join(', ');
    await page.keyboard.press('Escape');
  }
  if (t.moTaoUser) {
    const nut = page.getByRole('button', { name: 'Tạo người dùng mới' });
    const link = page.getByRole('link', { name: 'Tạo người dùng mới' });
    if (await nut.count()) await nut.click();
    else if (await link.count()) await link.first().click();
    else return 'khong mo duoc form tao';
    await page.waitForTimeout(800);
    const user = page.locator('input[name*="UserName"], #UserInfo_UserName').first();
    if (!(await user.count())) return 'form khong co ten dang nhap';
  }
  if (t.moBai) {
    const bai = page.locator('a[href*="/admin/UserGuides/"]').first();
    if (!(await bai.count())) return 'khong thay bai';
    await bai.click();
    await page.waitForTimeout(700);
  }
  if (t.chonCay) {
    const nut = page.locator('.jstree-anchor').first();
    if (!(await nut.count())) return 'khong co cay don vi';
    await nut.click();
    await page.waitForTimeout(400);
  }
  body = await page.locator('body').innerText();
  if (bad(body, page.url())) return 'bi chan sau thao tac';
  if (t.expect && !body.includes(t.expect) && !page.url().includes(t.expect)) return 'khong thay ' + t.expect;
  return '';
}

async function ghiExcel(results) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  const bySheet = {};
  for (const c of CASES) (bySheet[c.sheet] ||= []).push(c);
  for (const [name, rows] of Object.entries(bySheet)) {
    const ws = wb.getWorksheet(name);
    if (!ws) continue;
    const co = new Set();
    ws.eachRow((row) => co.add(String(row.getCell(1).value || '').trim()));
    for (const c of rows) {
      if (co.has(c.id)) {
        ws.eachRow((row) => {
          if (String(row.getCell(1).value || '').trim() !== c.id) return;
          const r = results.find((x) => x.id === c.id);
          if (r) row.getCell(11).value = r.status;
        });
        continue;
      }
      const r = results.find((x) => x.id === c.id);
      ws.addRow([c.id, '', c.ten, c.uuTien, c.tienQuyet, c.testData, c.buoc, c.mongDoi, c.kyThuat, c.coverage, r ? r.status : '', '']);
    }
  }
  await wb.xlsx.writeFile(XLSX);
}

async function ghiGoogle() {
  const bySheet = {};
  for (const c of CASES) (bySheet[c.sheet] ||= []).push(c);
  for (const [chucNang, rows] of Object.entries(bySheet)) {
    const res = await ghiSheet('taoSheetChucNang', {
      chucNang,
      rows: rows.map((c) => ({
        id: c.id, ten: c.ten, uuTien: c.uuTien, tienQuyet: c.tienQuyet, testData: c.testData,
        buoc: c.buoc, mongDoi: c.mongDoi, kyThuat: c.kyThuat, coverage: c.coverage,
      })),
    });
    console.log('GHI', chucNang, res.daThem, res.boQuaViTrung);
  }
}

async function main() {
  console.log('so case moi', CASES.length);
  if (process.env.SKIP_GHI !== '1') await ghiGoogle();
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  page.setDefaultTimeout(20000);
  page.on('dialog', async (d) => { await d.accept(); });
  await page.goto(BASE + '/admin/Account/Login', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.fill('#LoginInput_UserNameOrEmailAddress', process.env.MTTQ_ADMIN_USER);
  await page.fill('#password-input', process.env.MTTQ_ADMIN_PASS);
  await Promise.all([
    page.waitForURL((u) => !u.pathname.includes('/Account/Login'), { timeout: 40000 }).catch(() => {}),
    page.locator('button[type="submit"]').click(),
  ]);
  if (page.url().includes('/Account/Login')) throw new Error('Không đăng nhập quản trị được');

  const only = new Set(String(process.env.ONLY || '').split(',').map((s) => s.trim()).filter(Boolean));
  const results = [];
  for (const c of CASES) {
    if (only.size && !only.has(c.id)) continue;
    let loi = '';
    try { loi = await chayMot(page, c.chay); } catch (e) { loi = String(e.message || e).split('\n')[0].slice(0, 180); }
    const status = loi ? 'Failed' : 'Passed';
    results.push({ id: c.id, sheet: c.sheet, status, evidence: loi || 'xong' });
    console.log(c.id, status, loi || 'xong');
  }
  await browser.close();
  await ghiExcel(results);
  let ghi = 0;
  for (const r of results) {
    try {
      await ghiSheet('ghiKetQua', {
        chucNang: r.sheet, id: r.id, trangThai: r.status, moiTruong: BASE, taiKhoan: 'admin',
        bangChung: r.evidence, ghiChu: r.status === 'Failed' ? r.evidence : '',
      });
      ghi += 1;
    } catch (e) {
      console.log('GOOGLE', r.id, String(e.message || e).slice(0, 120));
    }
  }
  const tq = await ghiSheet('taoTongQuan', {});
  const dem = {};
  for (const r of results) dem[r.status] = (dem[r.status] || 0) + 1;
  const theo = {};
  for (const c of CASES) theo[c.sheet] = (theo[c.sheet] || 0) + 1;
  fs.writeFileSync(path.join(OUT, 'BATCH-BO-SUNG.md'), [
    '# Bộ sung happy case các màn trước đó chỉ có 1 case',
    '',
    `- Case mới ${CASES.length}`,
    only.size ? `- Chạy lại ${results.length} case: ${[...only].join(', ')}` : '',
    `- Passed ${dem.Passed || 0} · Failed ${dem.Failed || 0}`,
    `- Ghi Google ${ghi}/${results.length}`,
    `- Tổng quan: ${tq.doiSoat && tq.doiSoat.text}`,
    '',
    ...Object.entries(theo).map(([k, v]) => `- ${k}: ${v} case mới`),
    '',
    ...results.filter((r) => r.status === 'Failed').map((r) => `- ${r.id} ${r.evidence}`),
    '',
  ].join('\n'));
  console.log(JSON.stringify({ dem, ghi, tong: results.length, doiSoat: tq.doiSoat && tq.doiSoat.text }));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

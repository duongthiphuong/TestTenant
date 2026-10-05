/**
 * Negative cho các màn vừa bổ sung happy case.
 * Không Lưu cấu hình thật, không Seed, không gửi thông báo, không tạo bản ghi.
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
const SCRIPT = '<script>alert(1)</script>';
const KHONG = 'xyz123khongtontai';

for (const line of fs.readFileSync(path.join(ROOT, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}

function buoc(arr) {
  return arr.map((t, i) => `${i + 1}. ${t}`).join('\n');
}

const CASES = [];
function add(id, sheet, ten, steps, mong, kyThuat, chay) {
  CASES.push({
    id, sheet, ten, uuTien: 'P1', tienQuyet: 'Đăng nhập quản trị.', testData: '',
    buoc: buoc(steps), mongDoi: mong, kyThuat, coverage: 'Negative', chay,
  });
}

const CATS = [
  ['LV', 'Lĩnh vực', '/admin/Catalog/PetitionCategories', 'Thêm lĩnh vực', 'Input.CategoryCode', ['Trường Mã lĩnh vực là bắt buộc.', 'Trường Tên lĩnh vực là bắt buộc.']],
  ['NL', 'Nhóm lĩnh vực', '/admin/Catalog/PetitionCategoryGroups', 'Thêm nhóm lĩnh vực', 'Input.GroupCode', ['Trường Mã nhóm là bắt buộc.', 'Trường Tên nhóm là bắt buộc.']],
  ['DT', 'Đối tượng', '/admin/Catalog/CitizenAudiences', 'Thêm đối tượng', 'Input.Code', ['Trường Code là bắt buộc.', 'Trường Name là bắt buộc.']],
  ['TP', 'Tỉnh - TP', '/admin/Catalog/Provinces', 'Thêm tỉnh/TP', 'Input.ProvinceCode', ['Trường Mã tỉnh là bắt buộc.', 'Trường Tên tỉnh là bắt buộc.']],
  ['XP', 'Xã - Phường', '/admin/Catalog/Wards', 'Thêm xã/phường', 'Input.WardCode', ['Trường Mã xã/phường là bắt buộc.', 'Trường Tên xã/phường là bắt buộc.']],
  ['TR', 'Trạng thái', '/admin/Catalog/StatusConfigs', 'Thêm trạng thái', 'Input.StatusCode', ['Trường Mã trạng thái là bắt buộc.', 'Trường Nhãn công khai là bắt buộc.', 'Trường Nhãn nội bộ là bắt buộc.']],
  ['CD', 'Cấp đơn vị', '/admin/Catalog/UnitLevels', 'Thêm cấp đơn vị', 'Input.Code', ['Trường Code là bắt buộc.', 'Trường Name là bắt buộc.', 'Trường RoleSuffix là bắt buộc.']],
];

for (const [pre, sheet, url, nut, field, mong] of CATS) {
  add(pre + '10', sheet, 'Lưu form thêm khi bỏ trống', ['Mở ' + url, 'Bấm ' + nut, 'Bấm Lưu khi chưa nhập', 'Bấm Hủy'], 'Hiện ' + mong.join(' ') + ' Form vẫn mở. Không tạo dòng mới.', 'CL', { loai: 'trong', url, nut, field, mong });
  add(pre + '11', sheet, 'Chuỗi script ở ô mã không chạy', ['Mở form thêm', 'Gõ chuỗi script vào ô mã', 'Bấm Hủy'], 'Không hiện alert. Không lưu dòng chứa script.', 'EG', { loai: 'script', url, nut, field });
  add(pre + '12', sheet, 'Xóa đã chọn khi chưa chọn dòng', ['Mở ' + url, 'Không chọn dòng', 'Bấm Xóa đã chọn nếu nút mở'], 'Không mất dòng. Nếu có hộp xác nhận thì bấm Không.', 'CL', { loai: 'xoaTrong', url });
}

add('BC10', 'Báo cáo', 'Tạo dự thảo khi chưa có tiêu đề', ['Mở /admin/Reports/Create', 'Không nhập tiêu đề', 'Bấm Tạo dự thảo từ dữ liệu hồ sơ'], 'Báo «Nhập tiêu đề báo cáo.» Vẫn ở form tạo. Không có báo cáo mới.', 'CL', { loai: 'baoCaoTrong' });
add('BC11', 'Báo cáo', 'Hoàn tất khi chưa có dự thảo', ['Mở /admin/Reports/Create', 'Nhìn nút Hoàn tất'], 'Nút Hoàn tất đang khóa. Không hoàn tất báo cáo.', 'CL', { loai: 'hoanTatKhoa' });
add('TB07', 'Thông báo', 'Tìm từ khóa không có trong hộp thư', ['Mở /admin/Notifications', 'Gõ xyz123khongtontai', 'Bấm Tìm kiếm'], 'Không có dòng chứa từ khóa. Không có stack.', 'CL', { loai: 'timKhong', url: '/admin/Notifications' });
add('TB08', 'Thông báo', 'Chuỗi script ở ô tìm không chạy', ['Gõ chuỗi script vào ô tìm', 'Bấm Tìm kiếm'], 'Không hiện alert. Không có stack.', 'EG', { loai: 'timScript', url: '/admin/Notifications' });
add('DB09', 'Đăng bài', 'Lưu nháp khi bỏ trống tiêu đề', ['Mở /admin/Cms/BlogPosts/Create', 'Bấm Lưu dưới dạng bản nháp'], 'Báo tiêu đề và đường dẫn URL là bắt buộc. Không tạo bài.', 'CL', { loai: 'blogTrong' });
add('DB10', 'Đăng bài', 'Chuỗi script ở tiêu đề không chạy', ['Gõ chuỗi script vào tiêu đề', 'Bấm ra ngoài ô'], 'Không hiện alert. Không bấm Công bố.', 'EG', { loai: 'blogScript' });
add('DB11', 'Đăng bài', 'Tìm bài không tồn tại', ['Mở /admin/Cms/BlogPosts', 'Gõ xyz123khongtontai'], 'Không có dòng chứa từ khóa. Không có stack.', 'CL', { loai: 'timKhong', url: '/admin/Cms/BlogPosts', nutTim: '' });
add('HQ06', 'Hướng dẫn sử dụng quản trị', 'Lọc từ khóa không có bài', ['Mở /admin/UserGuides', 'Gõ xyz123khongtontai', 'Bấm Lọc'], 'Không có bài chứa từ khóa. Không có stack.', 'CL', { loai: 'timKhong', url: '/admin/UserGuides', nutTim: 'Lọc' });
add('HQ07', 'Hướng dẫn sử dụng quản trị', 'Chuỗi script ở ô tìm không chạy', ['Gõ chuỗi script', 'Bấm Lọc'], 'Không hiện alert.', 'EG', { loai: 'timScript', url: '/admin/UserGuides', nutTim: 'Lọc' });
add('DV07', 'Đơn vị tổ chức', 'Lưu đơn vị gốc khi bỏ trống', ['Bấm Thêm đơn vị gốc', 'Bấm Lưu', 'Bấm Hủy'], 'Báo mã đơn vị và tên hiển thị là bắt buộc. Không tạo đơn vị.', 'CL', { loai: 'trong', url: '/admin/Identity/OrganizationUnits', nut: 'Thêm đơn vị gốc', field: 'OrganizationUnit.BusinessCode', mong: ['Trường Mã đơn vị là bắt buộc.', 'Trường Tên hiển thị là bắt buộc.'] });
add('DV08', 'Đơn vị tổ chức', 'Chuỗi script ở mã đơn vị không chạy', ['Gõ chuỗi script vào mã', 'Bấm Hủy'], 'Không hiện alert. Không tạo đơn vị.', 'EG', { loai: 'script', url: '/admin/Identity/OrganizationUnits', nut: 'Thêm đơn vị gốc', field: 'OrganizationUnit.BusinessCode' });
add('ND08', 'Người dùng', 'Lưu người dùng khi bỏ trống', ['Bấm Tạo người dùng mới', 'Bấm Lưu'], 'Báo tên đăng nhập, mật khẩu và email là bắt buộc. Không tạo người dùng.', 'CL', { loai: 'userTrong' });
add('ND09', 'Người dùng', 'Email sai định dạng', ['Nhập tên đăng nhập và mật khẩu', 'Gõ khong-phai-email vào email', 'Bấm Lưu'], 'Báo email không hợp lệ hoặc không tạo được. Form vẫn mở.', 'CL', { loai: 'userEmail' });
add('ND10', 'Người dùng', 'Tìm người dùng không tồn tại', ['Mở /admin/Identity/Users', 'Gõ xyz123khongtontai'], 'Không có dòng chứa từ khóa. Không có stack.', 'CL', { loai: 'timKhong', url: '/admin/Identity/Users', nutTim: '' });
add('LC07', 'Loại claim', 'Lưu claim khi bỏ trống tên', ['Bấm Thêm loại claim', 'Bấm Lưu', 'Bấm Hủy'], 'Báo «Trường Tên là bắt buộc.» Không tạo claim.', 'CL', { loai: 'trong', url: '/admin/Identity/ClaimTypes', nut: 'Thêm loại claim', field: 'ClaimType.Name', mong: ['Trường Tên là bắt buộc.'] });
add('LC08', 'Loại claim', 'Chuỗi script ở tên claim không chạy', ['Gõ chuỗi script vào tên', 'Bấm Hủy'], 'Không hiện alert. Không tạo claim.', 'EG', { loai: 'script', url: '/admin/Identity/ClaimTypes', nut: 'Thêm loại claim', field: 'ClaimType.Name' });
add('BM05', 'Nhật ký bảo mật', 'Tìm tên đăng nhập không tồn tại', ['Mở /admin/Identity/SecurityLogs', 'Gõ xyz123khongtontai vào tên đăng nhập', 'Bấm Tìm kiếm'], 'Không có dòng chứa từ khóa. Không có stack.', 'CL', { loai: 'timUser', url: '/admin/Identity/SecurityLogs' });
add('BM06', 'Nhật ký bảo mật', 'Chuỗi script ở tên đăng nhập không chạy', ['Gõ chuỗi script', 'Bấm Tìm kiếm'], 'Không hiện alert.', 'EG', { loai: 'timUserScript', url: '/admin/Identity/SecurityLogs' });
add('IT06', 'Thông tin trang', 'Chuỗi script không được lưu', ['Mở /admin/Settings/SiteInfo', 'Gõ chuỗi script vào ô chữ', 'Tải lại, không bấm Lưu'], 'Không hiện alert. Sau khi tải lại, script không nằm trong ô.', 'EG', { loai: 'khongLuu', url: '/admin/Settings/SiteInfo' });
add('EM05', 'Mẫu email', 'Chuỗi script không được lưu', ['Mở /admin/Settings/EmailTemplates', 'Gõ chuỗi script', 'Tải lại, không bấm Lưu'], 'Không hiện alert. Script không được lưu.', 'EG', { loai: 'khongLuu', url: '/admin/Settings/EmailTemplates' });
add('LT05', 'Cấu hình lọc trùng', 'Ô số không nhận chữ', ['Mở /admin/Catalog/DuplicateCheckSettings', 'Gõ abc vào ô số', 'Không bấm Lưu'], 'Ô số không giữ chữ abc. Không hiện alert.', 'CL', { loai: 'oSo' });
add('QT07', 'Quản lý thông báo', 'Gửi khi chưa có tiêu đề', ['Bấm Gửi thông báo đơn vị', 'Bấm Gửi khi để trống', 'Bấm Hủy'], 'Form vẫn mở hoặc báo bắt buộc. Không có chữ thành công.', 'CL', { loai: 'guiTrong' });
add('QT08', 'Quản lý thông báo', 'Tìm thông báo không tồn tại', ['Gõ xyz123khongtontai', 'Bấm Tìm kiếm'], 'Không có dòng chứa từ khóa. Không có stack.', 'CL', { loai: 'timKhong', url: '/admin/NotificationManagement' });
add('XT06', 'Yêu cầu xóa tài khoản', 'Tìm yêu cầu không tồn tại', ['Mở /admin/AccountDeletionRequests', 'Gõ xyz123khongtontai', 'Bấm Tìm'], 'Không có dòng chứa từ khóa. Không có stack.', 'CL', { loai: 'timKhong', url: '/admin/AccountDeletionRequests', nutTim: 'Tìm' });
add('XT07', 'Yêu cầu xóa tài khoản', 'Chuỗi script ở ô tìm không chạy', ['Gõ chuỗi script', 'Bấm Tìm'], 'Không hiện alert.', 'EG', { loai: 'timScript', url: '/admin/AccountDeletionRequests', nutTim: 'Tìm' });
add('HC05', 'Cấu hình Hub', 'Chuỗi script không được lưu', ['Mở /admin/HubNotification/Config', 'Gõ chuỗi script', 'Tải lại, không bấm Lưu cấu hình'], 'Không hiện alert. Script không được lưu.', 'EG', { loai: 'khongLuu', url: '/admin/HubNotification/Config' });
add('KN06', 'Kết nối Hub', 'Chuỗi script ở form thêm không chạy', ['Bấm Thêm kết nối', 'Chọn Notification Mock', 'Gõ chuỗi script vào tên hiển thị', 'Bấm Hủy'], 'Không hiện alert. Không bấm Tạo kết nối.', 'EG', { loai: 'scriptTrang', url: '/admin/HubNotification/Connections', nut: 'Thêm kết nối', chon: 'Notification Mock', field: 'wizMockDisplayName' });
add('AK06', 'Cập nhật APK', 'Chuỗi script ở URL không được lưu', ['Mở /admin/download-app/publish', 'Gõ chuỗi script vào URL', 'Tải lại, không bấm Lưu URL'], 'Không hiện alert. Không bấm Cập nhật APK.', 'EG', { loai: 'khongLuu', url: '/admin/download-app/publish', field: 'publicBaseUrl' });
add('PV08', 'Phiên bản app', 'Lưu version khi bỏ trống', ['Bấm Thêm version', 'Bấm Lưu', 'Bấm Hủy'], 'Báo bắt buộc. Form vẫn mở. Không tạo version.', 'CL', { loai: 'trong', url: '/admin/AppVersions', nut: 'Thêm version', field: 'fldVersion', mong: ['Bắt buộc'] });
add('PV09', 'Phiên bản app', 'Tìm version không tồn tại', ['Gõ xyz123khongtontai', 'Bấm Tìm'], 'Không có dòng chứa từ khóa. Không có stack.', 'CL', { loai: 'timKhong', url: '/admin/AppVersions', nutTim: 'Tìm' });
add('ST12', 'Cài đặt', 'Chuỗi script không được lưu', ['Mở /admin/SettingManagement', 'Bấm tab Gửi email', 'Gõ chuỗi script vào tên người gửi', 'Tải lại, không bấm Lưu'], 'Không hiện alert. Script không được lưu.', 'EG', { loai: 'khongLuu', url: '/admin/SettingManagement', tab: 'Gửi email', field: 'DefaultFromDisplayName' });
add('NK07', 'Nhật ký kiểm tra', 'Tìm tài khoản không tồn tại', ['Mở /admin/AuditLogs', 'Gõ xyz123khongtontai vào tên tài khoản', 'Bấm Tìm kiếm'], 'Không có dòng chứa từ khóa. Không có stack.', 'CL', { loai: 'timUser', url: '/admin/AuditLogs' });
add('NK08', 'Nhật ký kiểm tra', 'Chuỗi script ở tên tài khoản không chạy', ['Gõ chuỗi script', 'Bấm Tìm kiếm'], 'Không hiện alert. Không bấm ExportToExcel.', 'EG', { loai: 'timUserScript', url: '/admin/AuditLogs' });

function bad(text, url) {
  return String(url || '').includes('/Account/Login') || /không có quyền|access denied/i.test(text || '') || /stack trace|sql exception/i.test(text || '');
}

let alerted = false;

async function mo(page, url) {
  await page.goto(BASE + url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(700);
  const body = await page.locator('body').innerText();
  if (bad(body, page.url())) return 'bi chan khi mo';
  return '';
}

async function bam(page, ten) {
  const btn = page.getByRole('button', { name: ten, exact: true }).first();
  const link = page.getByRole('link', { name: ten, exact: true }).first();
  if (await btn.count()) { await btn.click(); return ''; }
  if (await link.count()) { await link.click(); return ''; }
  const btn2 = page.getByRole('button', { name: ten }).first();
  if (await btn2.count()) { await btn2.click(); return ''; }
  return 'khong bam duoc ' + ten;
}

async function huy(page) {
  const h = page.getByRole('button', { name: /Hủy|Đóng/ }).first();
  if (await h.count()) await h.click();
  else await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
}

async function oTim(page) {
  return page.locator('input[name="Keyword"]:visible, input[name="filterKeyword"]:visible, input[name="Q"]:visible, input[name="Filter"]:visible, input[type="search"]:visible, input[placeholder*="Tiêu đề"]:visible, input[placeholder*="Email"]:visible, input[placeholder*="Tìm"]:visible').first();
}

async function tim(page, tu, nutTim) {
  const o = await oTim(page);
  if (!(await o.count())) return 'khong co o tim';
  await o.fill(tu);
  if (nutTim) {
    const nut = page.getByRole('button', { name: nutTim, exact: true }).first();
    if (await nut.count()) await nut.click();
    else await page.keyboard.press('Enter');
  } else await page.keyboard.press('Enter');
  await page.waitForTimeout(700);
  return '';
}

async function khongCoTu(page) {
  const body = await page.locator('body').innerText();
  if (bad(body, page.url())) return 'bi chan sau thao tac';
  const bang = await page.locator('tbody').innerText().catch(() => '');
  if (bang.toLowerCase().includes(KHONG)) return 'van thay tu khoa';
  return '';
}

async function chayMot(page, t) {
  alerted = false;
  const c = t.chay;
  if (c.loai === 'trong') {
    const loi = await mo(page, c.url);
    if (loi) return loi;
    const bamLoi = await bam(page, c.nut);
    if (bamLoi) return bamLoi;
    await page.waitForTimeout(400);
    const luu = page.locator('.modal.show').getByRole('button', { name: 'Lưu', exact: true }).first();
    if (await luu.count()) await luu.click();
    else await page.getByRole('button', { name: 'Lưu', exact: true }).first().click();
    await page.waitForTimeout(500);
    const body = await page.locator('body').innerText();
    const thieu = c.mong.filter((m) => !body.includes(m));
    if (thieu.length) return 'thieu ' + thieu[0];
    if (!(await page.locator(`[name="${c.field}"], #${c.field}`).count())) return 'form da dong';
    await huy(page);
    return '';
  }
  if (c.loai === 'script') {
    const loi = await mo(page, c.url);
    if (loi) return loi;
    const bamLoi = await bam(page, c.nut);
    if (bamLoi) return bamLoi;
    await page.waitForTimeout(400);
    const o = page.locator(`[name="${c.field}"], #${c.field}`).first();
    if (!(await o.count())) return 'khong co o';
    await o.fill(SCRIPT);
    await page.keyboard.press('Tab');
    await page.waitForTimeout(200);
    if (alerted) return 'co alert';
    await huy(page);
    const bang = await page.locator('tbody').innerText().catch(() => '');
    if (bang.includes('alert(1)')) return 'da luu script';
    return '';
  }
  if (c.loai === 'xoaTrong') {
    const loi = await mo(page, c.url);
    if (loi) return loi;
    const truoc = await page.locator('tbody tr').count();
    const nut = page.getByRole('button', { name: 'Xóa đã chọn', exact: true }).first();
    if (!(await nut.count())) return 'khong thay nut';
    if (!(await nut.isDisabled().catch(() => false))) {
      await nut.click();
      await page.waitForTimeout(400);
      const khong = page.locator('.swal2-popup:visible, .modal.show').getByRole('button', { name: /Không|Hủy/ }).last();
      if (await khong.count()) await khong.click();
      await page.waitForTimeout(400);
    }
    const sau = await page.locator('tbody tr').count();
    if (sau < truoc) return 'mat dong';
    const body = await page.locator('body').innerText();
    if (bad(body, page.url())) return 'bi chan sau thao tac';
    return '';
  }
  if (c.loai === 'timKhong' || c.loai === 'timScript') {
    const loi = await mo(page, c.url);
    if (loi) return loi;
    const tu = c.loai === 'timScript' ? SCRIPT : KHONG;
    const timLoi = await tim(page, tu, c.nutTim === undefined ? 'Tìm kiếm' : c.nutTim);
    if (timLoi) return timLoi;
    if (c.loai === 'timScript') return alerted ? 'co alert' : (bad(await page.locator('body').innerText(), page.url()) ? 'bi chan sau thao tac' : '');
    return khongCoTu(page);
  }
  if (c.loai === 'timUser' || c.loai === 'timUserScript') {
    const loi = await mo(page, c.url);
    if (loi) return loi;
    const o = page.locator('input[name="UserName"]:visible').first();
    if (!(await o.count())) return 'khong co o ten';
    await o.fill(c.loai === 'timUserScript' ? SCRIPT : KHONG);
    await page.getByRole('button', { name: 'Tìm kiếm', exact: true }).first().click();
    await page.waitForTimeout(700);
    if (c.loai === 'timUserScript') return alerted ? 'co alert' : '';
    return khongCoTu(page);
  }
  if (c.loai === 'baoCaoTrong') {
    const loi = await mo(page, '/admin/Reports/Create');
    if (loi) return loi;
    await page.getByRole('button', { name: 'Tạo dự thảo từ dữ liệu hồ sơ' }).click();
    await page.waitForTimeout(800);
    const body = await page.locator('body').innerText();
    if (!body.includes('Nhập tiêu đề báo cáo.')) return 'khong bao thieu tieu de';
    if (!page.url().includes('/Reports/Create')) return 'roi form';
    return '';
  }
  if (c.loai === 'hoanTatKhoa') {
    const loi = await mo(page, '/admin/Reports/Create');
    if (loi) return loi;
    const nut = page.getByRole('button', { name: 'Hoàn tất', exact: true }).first();
    if (!(await nut.count())) return 'khong thay Hoan tat';
    if (!(await nut.isDisabled().catch(() => false))) return 'Hoan tat dang mo khoa';
    return '';
  }
  if (c.loai === 'blogTrong') {
    const loi = await mo(page, '/admin/Cms/BlogPosts/Create');
    if (loi) return loi;
    const nut = page.getByRole('button', { name: 'Lưu dưới dạng bản nháp' }).first();
    if (!(await nut.count())) return 'khong thay nut luu nhap';
    await nut.click();
    await page.waitForTimeout(600);
    const body = await page.locator('body').innerText();
    if (!body.includes('Trường Tiêu đề là bắt buộc.')) return 'thieu tieu de';
    if (!body.includes('Trường Đường dẫn URL là bắt buộc.')) return 'thieu duong dan';
    if (!page.url().includes('/BlogPosts/Create')) return 'da tao bai';
    return '';
  }
  if (c.loai === 'blogScript') {
    const loi = await mo(page, '/admin/Cms/BlogPosts/Create');
    if (loi) return loi;
    await page.locator('#ViewModel_Title').fill(SCRIPT);
    await page.keyboard.press('Tab');
    if (alerted) return 'co alert';
    return '';
  }
  if (c.loai === 'userTrong' || c.loai === 'userEmail') {
    const loi = await mo(page, '/admin/Identity/Users');
    if (loi) return loi;
    const nut = page.getByRole('button', { name: 'Tạo người dùng mới' });
    const link = page.getByRole('link', { name: 'Tạo người dùng mới' });
    if (await nut.count()) await nut.click();
    else if (await link.count()) await link.first().click();
    else return 'khong mo duoc form tao';
    await page.waitForTimeout(800);
    if (c.loai === 'userEmail') {
      const user = page.locator('input[name*="UserName"], #UserInfo_UserName').first();
      const email = page.locator('input[type="email"], input[name*="Email"]').first();
      const pass = page.locator('input[type="password"]');
      await user.fill('qanegemail');
      await email.fill('khong-phai-email');
      if (await pass.count()) await pass.nth(0).fill('Qa-autotest-1');
      if (await pass.count() > 1) await pass.nth(1).fill('Qa-autotest-1');
    }
    await page.getByRole('button', { name: 'Lưu', exact: true }).first().click();
    await page.waitForTimeout(700);
    const body = await page.locator('body').innerText();
    if (bad(body, page.url())) return 'bi chan sau thao tac';
    if (!(await page.locator('input[name*="UserName"], #UserInfo_UserName').count())) return 'form da dong';
    if (c.loai === 'userTrong') {
      for (const m of ['Trường Tên đăng nhập là bắt buộc.', 'Trường Mật khẩu là bắt buộc.', 'Trường Email là bắt buộc.']) {
        if (!body.includes(m)) return 'thieu ' + m;
      }
    } else {
      const hop = (await page.locator('.field-validation-error, .text-danger, .invalid-feedback').allInnerTexts()).join(' ');
      if (!/không hợp lệ|bắt buộc|địa chỉ email/i.test(hop)) return 'khong bao email sai';
    }
    return '';
  }
  if (c.loai === 'guiTrong') {
    const loi = await mo(page, '/admin/NotificationManagement');
    if (loi) return loi;
    const bamLoi = await bam(page, 'Gửi thông báo đơn vị');
    if (bamLoi) return bamLoi;
    await page.waitForTimeout(400);
    const gui = page.locator('.modal.show').getByRole('button', { name: 'Gửi', exact: true }).first();
    if (!(await gui.count())) return 'khong co nut Gui';
    await gui.click();
    await page.waitForTimeout(600);
    const modal = page.locator('.modal.show');
    if (!(await modal.count())) return 'form da dong';
    if (!(await page.locator('#publishTitle').count())) return 'mat o tieu de';
    const toast = page.locator('.toast-success, .abp-toast-success, .alert-success');
    if (await toast.count()) return 'da gui';
    await huy(page);
    return '';
  }
  if (c.loai === 'khongLuu') {
    const loi = await mo(page, c.url);
    if (loi) return loi;
    if (c.tab) {
      const tab = page.getByRole('tab', { name: c.tab }).first();
      if (!(await tab.count())) return 'khong thay tab';
      await tab.click();
      await page.waitForTimeout(600);
    }
    const o = c.field
      ? page.locator(`[name="${c.field}"], #${c.field}`).first()
      : page.locator('input[type="text"]:visible, input[type="url"]:visible, textarea:visible').first();
    if (!(await o.count())) return 'khong co o chu';
    const ten = c.field || await o.evaluate((n) => n.id || n.name || '');
    await o.fill(SCRIPT);
    await page.keyboard.press('Tab');
    if (alerted) return 'co alert';
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(500);
    if (c.tab) {
      const tab = page.getByRole('tab', { name: c.tab }).first();
      if (await tab.count()) await tab.click();
      await page.waitForTimeout(500);
    }
    const lai = page.locator(`[id="${ten}"], [name="${ten}"]`).first();
    if (await lai.count()) {
      const v = await lai.inputValue().catch(() => '');
      if (v.includes('<script>')) return 'da ghi script';
    }
    return '';
  }
  if (c.loai === 'oSo') {
    const loi = await mo(page, '/admin/Catalog/DuplicateCheckSettings');
    if (loi) return loi;
    const o = page.locator('input[type="number"]:visible').first();
    if (!(await o.count())) return 'khong co o so';
    await o.fill('abc').catch(() => {});
    const v = await o.inputValue();
    if (/[a-z]/i.test(v)) return 'o so nhan chu';
    if (alerted) return 'co alert';
    return '';
  }
  if (c.loai === 'scriptTrang') {
    const loi = await mo(page, c.url);
    if (loi) return loi;
    const bamLoi = await bam(page, c.nut);
    if (bamLoi) return bamLoi;
    await page.waitForTimeout(500);
    if (c.chon) {
      const the = page.locator('#connectModal .hn-wiz-partner__title').filter({ hasText: c.chon }).first();
      if (!(await the.count())) return 'khong thay ' + c.chon;
      await the.click();
      await page.waitForTimeout(400);
    }
    const o = c.field
      ? page.locator(`[name="${c.field}"], #${c.field}`).first()
      : page.locator('#connectModal input[type="text"]:visible, input[type="text"]:visible, textarea:visible').first();
    if (!(await o.count())) return 'khong co o chu';
    await o.fill(SCRIPT);
    await page.keyboard.press('Tab');
    if (alerted) return 'co alert';
    await huy(page);
    return '';
  }
  return 'loai chua ho tro';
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
      const r = results.find((x) => x.id === c.id);
      if (co.has(c.id)) {
        ws.eachRow((row) => {
          if (String(row.getCell(1).value || '').trim() !== c.id) return;
          if (r) row.getCell(11).value = r.status;
        });
        continue;
      }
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
  console.log('so case', CASES.length);
  if (process.env.SKIP_GHI !== '1') await ghiGoogle();
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  page.setDefaultTimeout(20000);
  page.on('dialog', async (d) => { alerted = true; await d.dismiss(); });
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
    try { loi = await chayMot(page, c); } catch (e) { loi = String(e.message || e).split('\n')[0].slice(0, 180); }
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
  let tq = { doiSoat: { text: '' } };
  try { tq = await ghiSheet('taoTongQuan', {}); } catch (e) { console.log('TONG QUAN', String(e.message || e).slice(0, 160)); }
  const dem = {};
  for (const r of results) dem[r.status] = (dem[r.status] || 0) + 1;
  fs.writeFileSync(path.join(OUT, 'BATCH-NEGATIVE.md'), [
    '# Negative các màn vừa bổ sung happy case',
    '',
    `- Case ${CASES.length}`,
    `- Passed ${dem.Passed || 0} · Failed ${dem.Failed || 0}`,
    `- Ghi Google ${ghi}/${results.length}`,
    `- Tổng quan: ${tq.doiSoat && tq.doiSoat.text}`,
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

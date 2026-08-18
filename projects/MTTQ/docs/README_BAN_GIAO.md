# BỘ BÀN GIAO CỔNG “LẮNG NGHE DÂN NÓI” — APPS SCRIPT V4

## 1. Bản được xác định

- Web App đang tham chiếu:
  `https://script.google.com/macros/s/AKfycbzzHkHmdgp1T7VgQv2LJXr5QyRtNsby_mewdN-pj2Or0vUTGYCAJWbs5VCHp6eUhdvi/exec`
- Trang quản trị:
  `https://script.google.com/macros/s/AKfycbzzHkHmdgp1T7VgQv2LJXr5QyRtNsby_mewdN-pj2Or0vUTGYCAJWbs5VCHp6eUhdvi/exec?page=admin`
- Apps Script Project ID:
  `1WFGeqU5uxVaSyzCnCqnK9l4yL91SUs2nIijHiLbFy5fCZ23WJ_WXJxks`
- Google Sheets database ID:
  `1sjD0Rm0ZTqiM7aI935bmZR5Mv6BcM6-oF92ibrzTLu4`
- Tên database:
  `BẢN V4 CỔNG CƯ TRI`
- Google Drive folder lưu tệp theo cấu hình V4:
  `1Su9hlpL0MGlEnGVUzWbchtjYTdG1Megw`

Các giá trị trên được đối chiếu trực tiếp từ `00_Config.gs` và `.clasp.json` của source V4.

## 2. Thành phần

### 01_UI
- `Admin.html`: giao diện nội bộ/quản trị.
- `Dashboard.html`: dashboard và tra cứu công khai.
- `MobileForm.html`: biểu mẫu gửi kiến nghị trên điện thoại.

### 02_SOURCE_APPS_SCRIPT
- 13 file `.gs` gồm cấu hình, database, auth, public API, admin API, workflow, báo cáo, backup, wrapper, email, router và test.
- `appsscript.json`.
- `.clasp.json` dùng để nhận diện Apps Script Project gốc.

### 03_DOCUMENTATION
Tài liệu kiến trúc, workflow, phân quyền, schema, báo cáo, triển khai, kiểm thử và bàn giao V4.

## 3. Mục đích bàn giao cho đơn vị viễn thông

Bản Apps Script V4 là bản mẫu tham chiếu nghiệp vụ và giao diện để xây dựng lại hệ thống chính thức trên hạ tầng HTTPS của tỉnh. Đơn vị tiếp nhận cần:

1. Giữ nguyên bản chất nghiệp vụ, workflow, phân quyền và phạm vi dữ liệu.
2. Xây backend/API và database chính thức trên hạ tầng tỉnh.
3. Không dùng Google Sheets/Drive/Apps Script làm nền tảng production mới nếu hồ sơ thiết kế đã chốt xây lại.
4. Bàn giao lại toàn bộ source code, tài liệu API, tài liệu triển khai, backup/restore và vận hành.
5. Migration dữ liệu phải chạy thử, đối soát và được MTTQ phê duyệt trước khi ghi dữ liệu thật.

## 4. Cách tham chiếu source bằng clasp

Không được tự ý push hoặc redeploy vào Apps Script hiện hành. Để đọc source trong môi trường tách biệt:

```bash
npm install -g @google/clasp
clasp login
clasp clone 1WFGeqU5uxVaSyzCnCqnK9l4yL91SUs2nIijHiLbFy5fCZ23WJ_WXJxks
```

Chỉ thực hiện khi tài khoản đã được chủ sở hữu cấp quyền. Khi xây lại hệ thống mới, nên tạo repository và môi trường TEST riêng, không sửa trực tiếp bản đang chạy.

## 5. Database

Database được xuất thành file riêng `04_LNDN_V4_DATABASE_NHAY_CAM.xlsx`, không đặt trong ZIP bàn giao thông thường vì chứa dữ liệu người dùng, mật khẩu băm/salt và lịch sử hồ sơ. Chỉ chuyển file này qua kênh được phê duyệt.

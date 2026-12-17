# Crawl toàn bộ menu — SmartAttend

## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://i-attendance.ddns.net/sgddtlangson`
- **Thời điểm:** 2026-12-16T07:43:54.376Z
- **Tài khoản:** admin_A
- **Run ID:** `menu-crawl-2026-12-16T07-39-45`
- **Phạm vi:** mở mọi mục menu + tab; thử Lưu trên màn Ngày nghỉ / Nghỉ phép (bắt 403)

- **Tiến độ:** 15 màn · PASS 14 · WARN 0 · FAIL 1
- **Có HTTP 403:** 1 màn

## Sitemap

- `/bao-cao/diem-danh` — Lịch sử điểm danh
- `/bao-cao/theo-buoi` — Chi tiết →
- `/dashboard` — Thống kê
- `/giam-sat` — Giám sát →
- `/khai-bao/chua-anh-xa` — Xem →
- `/khai-bao/danh-muc` — Năm học, khối, lớp
- `/khai-bao/khuon-mat` — Khai báo →
- `/khai-bao/lich-hoc` — Lịch học, ngày nghỉ
- `/khai-bao/nghi-phep` — Nghỉ phép, bỏ tiết
- `/khai-bao/nhan-vien` — Nhân viên
- `/thiet-lap/ca` — Thời gian điểm danh
- `/thiet-lap/khu-vuc` — Khu vực
- `/thiet-lap/lich-bao-cao` — Lập lịch báo cáo
- `/thiet-lap/thiet-bi` — Thiết bị
- `/thiet-lap/truong` — Xem →

## Phát hiện 403

### Nhân viên (`/khai-bao/nhan-vien`)
- 403 GET https://attendance-api.ddns.net/api/app/student/next-code?schoolId=3a258f3c-71bf-9026-250b-42a75339827c&personKind=1
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\menu-crawl-2026-12-16T07-39-45\evidence\Nhan-vien__khai-bao-nhan-vien.png

## FAIL / WARN

### [FAIL] Nhân viên — `/khai-bao/nhan-vien`
- H1: Nhân viên
- URL cuối: https://i-attendance.ddns.net/sgddtlangson/khai-bao/nhan-vien
- HTTP 403 GET https://attendance-api.ddns.net/api/app/student/next-code?schoolId=3a258f3c-71bf-9026-250b-42a75339827c&personKind=1
- Console: Failed to load resource: the server responded with a status of 403 ()
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\menu-crawl-2026-12-16T07-39-45\evidence\Nhan-vien__khai-bao-nhan-vien.png

## Tất cả màn (PASS)

- **Lịch sử điểm danh** `/bao-cao/diem-danh` · H1=`Lịch sử điểm danh` · table=true · tabs=—
- **Chi tiết →** `/bao-cao/theo-buoi` · H1=`Điểm danh theo buổi` · table=true · tabs=—
- **Thống kê** `/dashboard` · H1=`Xin chào, admin@gmail.com` · table=false · tabs=Tất cả 72|Kết nối 11|Mất kết nối 17|Đồng bộ 6|Sự kiện 38
- **Giám sát →** `/giam-sat` · H1=`Giám sát thiết bị` · table=true · tabs=—
- **Xem →** `/khai-bao/chua-anh-xa` · H1=`Định danh chưa ánh xạ` · table=true · tabs=—
- **Năm học, khối, lớp** `/khai-bao/danh-muc` · H1=`Năm học, khối, lớp` · table=false · tabs=—
- **Khai báo →** `/khai-bao/khuon-mat` · H1=`Học sinh` · table=true · tabs=—
- **Lịch học, ngày nghỉ** `/khai-bao/lich-hoc` · H1=`?` · table=false · tabs=—
- **Nghỉ phép, bỏ tiết** `/khai-bao/nghi-phep` · H1=`Nghỉ phép, bỏ tiết` · table=true · tabs=Nghỉ phép|Bỏ tiết
- **Thời gian điểm danh** `/thiet-lap/ca` · H1=`Thời gian điểm danh` · table=true · tabs=—
- **Khu vực** `/thiet-lap/khu-vuc` · H1=`Khu vực điểm danh` · table=false · tabs=—
- **Lập lịch báo cáo** `/thiet-lap/lich-bao-cao` · H1=`Lập lịch báo cáo` · table=true · tabs=—
- **Thiết bị** `/thiet-lap/thiet-bi` · H1=`Thiết bị` · table=true · tabs=—
- **Xem →** `/thiet-lap/truong` · H1=`Trường học` · table=true · tabs=—

## Liên kết

- Bug ngày nghỉ 403: SA-001 / ADO #9286 trong `defects/BUG-LIST.md`
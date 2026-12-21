# Báo cáo kiểm thử — SmartAttend danh sách chức năng

## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://i-attendance.ddns.net/sgddtlangson`
- **Commit:** `2a21980` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-12-21T04:05:09.654Z
- **Tài khoản:** adm***
- **Run ID:** `fn-list-2026-12-21T04-05-08`
- **Ghi chú:** fn-list SmartAttend a+b · eAuth ngoài phạm vi Q-SA-01 · giả lập D-02

- Nguồn: `docs/Danh_sach_chuc_nang_QC_eAuth_QC_SmartAttend.xlsx` · `sha256:4e04bb52cd5467ab4e61c30a21e597aecfd146d9b52ba193ec888617356c5956`
- Phạm vi: SmartAttend thành phần (a) STT 1–13 và (b) STT 1–23. QC eAuth **không** chạy (Q-SA-01).
- Tiến độ: 13 check · PASS 12 · FAIL 0 · BLOCKED 1
- Cổng dụng cụ đo: ĐẠT — self-test 29/29 · Vệ sinh dữ liệu: SẠCH
- Canary chấm công sáng nay: PIN lạ lên «Định danh chưa ánh xạ» (`canary-satck-2026-12-21T03-54-31`).

## Giới hạn của phép đo này
- Đây là kiểm **luồng chính từng chức năng** trên danh sách, không phải chạy hết 617 TC.
- HW thẻ = Not test (D-03). Không gửi reboot/firmware lên máy lab.
- API IOC / PM trường chưa có tài liệu endpoint trong kho → BLOCKED SPEC.
- Expected vòng đời / «bất thường» còn Q-SA-06 — không tự bịa nhãn.

## FAIL
## BLOCKED
### RUN — Lượt chạy bị dừng · cause TOOL
- screenCheck is not defined
- Bằng chứng: (không)

## PASS
GATE Canary dashboard sau login
A11 a.11 Bảng điều khiển thời gian thực
B01L b.1 Mở danh sách trường
B01C b.1 Thêm rồi xóa trường
B12 b.12 Năm học — màn danh mục
B13 b.13 Khối lớp — tab Khối
B14 b.14 Lớp — thêm/xóa
B16L b.16 Mở thời gian điểm danh
B16C b.16 Thêm/xóa buổi điểm danh
B03L b.3 Mở danh sách học sinh
B11 b.11 Khai báo khuôn mặt — cột/trạng thái trên lưới HS
B03C b.3 Thêm/xóa học sinh

## Bảng chức năng
| ID | Chức năng | Kết quả | Thực tế |
|---|---|---|---|
| GATE | Canary dashboard sau login | PASS | len=16943; có TỔNG QUAN |
| A11 | a.11 Bảng điều khiển thời gian thực | PASS | Điểm danh thông minh Điểm danh nhà trường TỔNG QUAN Thống kê DANH MỤC NHÀ TRƯỜNG HỌC SINH GIÁO VIÊN/ NHÂN VIÊN THIẾT BỊ  |
| B01L | b.1 Mở danh sách trường | PASS | H1="Trường học"; len=1089; url=https://i-attendance.ddns.net/sgddtlangson/thiet-lap/truong |
| B01C | b.1 Thêm rồi xóa trường | PASS | Tạo+xóa 25908814 |
| B12 | b.12 Năm học — màn danh mục | PASS | H1 năm học; Điểm danh thông minh Điểm danh nhà trường TỔNG QUAN DANH MỤC NHÀ TRƯỜNG Trường học Năm học, khối, lớp Thời g |
| B13 | b.13 Khối lớp — tab Khối | PASS | Điểm danh thông minh Điểm danh nhà trường TỔNG QUAN DANH MỤC NHÀ TRƯỜNG Trường học Năm học, khối, lớp Thời gian điểm dan |
| B14 | b.14 Lớp — thêm/xóa | PASS | Tạo+xóa QA-AUTOTEST-FN-LOP-1797825908814 |
| B16L | b.16 Mở thời gian điểm danh | PASS | H1="Thời gian điểm danh"; len=1069; url=https://i-attendance.ddns.net/sgddtlangson/thiet-lap/ca |
| B16C | b.16 Thêm/xóa buổi điểm danh | PASS | Tạo+xóa QA-AUTOTEST-FN-CA-1797825908814 |
| B03L | b.3 Mở danh sách học sinh | PASS | H1="Học sinh"; len=1327; url=https://i-attendance.ddns.net/sgddtlangson/khai-bao/khuon-mat |
| B11 | b.11 Khai báo khuôn mặt — cột/trạng thái trên lưới HS | PASS | Lưới HS có cột/trạng thái khuôn mặt |
| B03C | b.3 Thêm/xóa học sinh | PASS | Tạo+xóa QAHS25908814 |
| RUN | Lượt chạy bị dừng | BLOCKED | ReferenceError: screenCheck is not defined
    at file:///C:/Users/qctec/Downloads/QC/projects/SmartAttend/automation/ru |

## Dọn dẹp
- Đã thử xóa: 5 · còn sót: 5
- Chi tiết sót: [{"path":"/thiet-lap/truong","key":"QA-AUTOTEST-FN-TRUONG-1797825908814"},{"path":"/thiet-lap/truong","key":"25908814"},{"path":"/khai-bao/danh-muc","key":"QA-AUTOTEST-FN-LOP-1797825908814"},{"path":"/thiet-lap/ca","key":"QA-AUTOTEST-FN-CA-1797825908814"},{"path":"/khai-bao/khuon-mat","key":"QAHS25908814"}]

## API ≥400 quan sát được
- 401 POST https://attendance-api.ddns.net/hubs/attendance/negotiate?__tenant=3a25858e-d044-4638-d76f-e1f1142f5717&negotiateVersion=1

## Bài học UI / TC đề xuất
| # | Quan sát | Đề xuất |
|---|---|---|
| L1 | Dashboard cần chờ hết spinner trước khi chấm KPI | Giữ waitReady trước assert |
| Lx | PIN canary chưa ánh xạ không hiện trên lịch sử HS | TC: PIN lạ → chưa ánh xạ; lịch sử chỉ HS đã map |
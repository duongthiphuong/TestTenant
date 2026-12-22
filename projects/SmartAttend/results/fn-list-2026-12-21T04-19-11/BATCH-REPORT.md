# Báo cáo kiểm thử — SmartAttend danh sách chức năng

## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://i-attendance.ddns.net/sgddtlangson`
- **Commit:** `2a21980` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-12-21T04:19:12.403Z
- **Tài khoản:** adm***
- **Run ID:** `fn-list-2026-12-21T04-19-11`
- **Ghi chú:** fn-list SmartAttend a+b · eAuth ngoài phạm vi Q-SA-01 · giả lập D-02

- Nguồn: `docs/Danh_sach_chuc_nang_QC_eAuth_QC_SmartAttend.xlsx` · `sha256:4e04bb52cd5467ab4e61c30a21e597aecfd146d9b52ba193ec888617356c5956`
- Phạm vi: SmartAttend thành phần (a) STT 1–13 và (b) STT 1–23. QC eAuth **không** chạy (Q-SA-01).
- Tiến độ: 42 check · PASS 35 · FAIL 4 · BLOCKED 3
- Cổng dụng cụ đo: ĐẠT — self-test 29/29 · Vệ sinh dữ liệu: SẠCH
- Canary chấm công sáng nay: PIN lạ lên «Định danh chưa ánh xạ» (`canary-satck-2026-12-21T03-54-31`).

## Giới hạn của phép đo này
- Đây là kiểm **luồng chính từng chức năng** trên danh sách, không phải chạy hết 617 TC.
- HW thẻ = Not test (D-03). Không gửi reboot/firmware lên máy lab.
- API IOC / PM trường chưa có tài liệu endpoint trong kho → BLOCKED SPEC.
- Expected vòng đời / «bất thường» còn Q-SA-06 — không tự bịa nhãn.

## FAIL
### B03C — b.3 Thêm học sinh
- Thực tế: Không thấy QAHS26751371 sau Lưu
- Bằng chứng: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\fn-list-2026-12-21T04-19-11\evidence\B03C\B03C__sau-luu.png

### B06D — b.6 Tải file sao lưu
- Thực tế: Bấm nút tải nhưng không nhận được file trong 8s
- Bằng chứng: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\fn-list-2026-12-21T04-19-11\evidence\B06D\B06D__sau-bam.png

### A03 — a.3 Cấu hình từ xa trên UI thiết bị
- Thực tế: Không thấy lệnh khởi động lại / đồng bộ giờ / firmware. Điểm danh thông minh Điểm danh nhà trường TỔNG QUAN DANH MỤC NHÀ TRƯỜNG HỌC SINH GIÁO VIÊN/ NHÂN VIÊN THIẾT BỊ Khai báo, cấu hình thiết bị Khu vực điểm danh Đồng bộ giữa thiết bị Giám sát thiết bị GIÁ
- Bằng chứng: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\fn-list-2026-12-21T04-19-11\evidence\A03\A03__tb-detail.png

### SA001 — Recheck SA-001 lưu ngày nghỉ
- Thực tế: Không thấy bản ghi sau Lưu; 403=false; Điểm danh thông minh Điểm danh nhà trường TỔNG QUAN DANH MỤC NHÀ TRƯỜNG Trường học Năm học, khối, lớp Thời gian điểm danh Lịch học, ngày nghỉ HỌC SINH GIÁO VIÊN/ NHÂN VIÊN THIẾT BỊ
- Bằng chứng: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\fn-list-2026-12-21T04-19-11\evidence\SA001\SA001__sau-luu.png

## BLOCKED
### B15 — b.15 / b.19 Lịch sử đồng bộ học sinh / điểm danh · cause SPEC
- Danh sách chức năng không ghi path; UI chưa lộ mục này
- Bằng chứng: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\fn-list-2026-12-21T04-19-11\evidence\A09\A09__ket-noi.png

### B23 — b.23 Cung cấp dữ liệu điểm danh theo mã HS cho PM trường / IOC EDU · cause SPEC
- Thiếu endpoint + credential IOC/PM trường
- Bằng chứng: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\fn-list-2026-12-21T04-19-11\evidence\A09\A09__ket-noi.png

### RUN — Lượt chạy bị dừng · cause TOOL
- locator.click: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('.ant-layout-header .ant-select, header .ant-select').first()
    - locator resolved to <div class="ant-select ant-select-outlined stitch-top-scope css-wsfbgt ant-select-single ant-select-show-arrow ant-select-show-search">…</div>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <div tabindex="-1" class="ant-modal-wrap">…</div> from <div>…</div> subtree intercepts pointer events
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <div tabindex="-1" class="ant-modal-wrap">…</div> from <div>…</div> subtree intercepts pointer events
    - retrying click action
      - waiting 100ms
    51 × waiting for element to be visible, enabled and stable
       - element is visible, enabled and stable
       - scrolling into view if needed
       - done scrolling
       - <div tabindex="-1" class="ant-modal-wrap">…</div> from <div>…</div> subtree intercepts pointer events
     - retrying click action
       - waiting 500ms
    - waiting for element to be visible, enabled and stable
    - element is visible, enabled and stable
    - scrolling into view if needed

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
B04 b.4 Quản lý người dùng — màn Nhân viên
B04Q b.4 Quản trị người dùng (menu QUẢN TRỊ)
B05 b.5 Đồng bộ cấu hình giữa thiết bị — UI
B06 b.6 Sao lưu / khôi phục khuôn mặt — UI
B07 b.7 Giám sát nhập dữ liệu
A01L a.1 / b.8 Mở khai báo thiết bị
B09 b.9 Cài đặt, cấu hình thiết bị — lưới/cột
A02 a.2 / b.10 Theo dõi trạng thái thiết bị
A07 a.7 / a.10 Khu vực điểm danh
A08T a.8 Thẻ RFID (UI; HW thẻ Not test D-03)
A08U a.8 Định danh chưa ánh xạ
A04 a.4 Nhận dữ liệu điểm danh từ thiết bị
A05 a.5 Chuẩn hóa theo mã học sinh / mã thẻ
A06 a.6 Giờ vào/ra, đi muộn, về sớm theo buổi
A09 a.9 / b.22 Màn kết nối / đồng bộ
A12 a.12 Cảnh báo mất kết nối / bất thường — địa chỉ nhận
B18 b.18 Báo cáo lịch sử điểm danh
A13B a.13 Điểm danh theo buổi
A13T a.13 Hoạt động thiết bị
B20 b.20 Tìm kiếm theo trường, theo học sinh
B21 b.21 Lọc báo cáo theo trường, lớp, học sinh, mã HS
B17 b.17 Lập lịch báo cáo
B17S b.17 Báo cáo đã lưu
LH Lịch học, ngày nghỉ — màn mở

## Bảng chức năng
| ID | Chức năng | Kết quả | Thực tế |
|---|---|---|---|
| GATE | Canary dashboard sau login | PASS | len=16876; có TỔNG QUAN |
| A11 | a.11 Bảng điều khiển thời gian thực | PASS | Điểm danh thông minh Điểm danh nhà trường TỔNG QUAN Thống kê DANH MỤC NHÀ TRƯỜNG HỌC SINH GIÁO VIÊN/ NHÂN VIÊN THIẾT BỊ  |
| B01L | b.1 Mở danh sách trường | PASS | H1="Trường học"; len=1089; url=https://i-attendance.ddns.net/sgddtlangson/thiet-lap/truong |
| B01C | b.1 Thêm rồi xóa trường | PASS | Tạo+xóa 26751371 |
| B12 | b.12 Năm học — màn danh mục | PASS | H1 năm học; Điểm danh thông minh Điểm danh nhà trường TỔNG QUAN DANH MỤC NHÀ TRƯỜNG Trường học Năm học, khối, lớp Thời g |
| B13 | b.13 Khối lớp — tab Khối | PASS | Điểm danh thông minh Điểm danh nhà trường TỔNG QUAN DANH MỤC NHÀ TRƯỜNG Trường học Năm học, khối, lớp Thời gian điểm dan |
| B14 | b.14 Lớp — thêm/xóa | PASS | Tạo+xóa QA-AUTOTEST-FN-LOP-1797826751371 |
| B16L | b.16 Mở thời gian điểm danh | PASS | H1="Thời gian điểm danh"; len=1166; url=https://i-attendance.ddns.net/sgddtlangson/thiet-lap/ca |
| B16C | b.16 Thêm/xóa buổi điểm danh | PASS | Tạo+xóa QA-AUTOTEST-FN-CA-1797826751371 |
| B03L | b.3 Mở danh sách học sinh | PASS | H1="Học sinh"; len=2582; url=https://i-attendance.ddns.net/sgddtlangson/khai-bao/khuon-mat |
| B11 | b.11 Khai báo khuôn mặt — cột/trạng thái trên lưới HS | PASS | Lưới HS có cột/trạng thái khuôn mặt |
| B03C | b.3 Thêm học sinh | FAIL | Không thấy QAHS26751371 sau Lưu |
| B04 | b.4 Quản lý người dùng — màn Nhân viên | PASS | H1="Nhân viên"; len=985; url=https://i-attendance.ddns.net/sgddtlangson/khai-bao/nhan-vien |
| B04Q | b.4 Quản trị người dùng (menu QUẢN TRỊ) | PASS | Điểm danh thông minh Điểm danh nhà trường TỔNG QUAN DANH MỤC NHÀ TRƯỜNG HỌC SINH GIÁO VIÊN/ NHÂN VIÊN Giáo viên/ nhân vi |
| B05 | b.5 Đồng bộ cấu hình giữa thiết bị — UI | PASS | Điểm danh thông minh Điểm danh nhà trường TỔNG QUAN DANH MỤC NHÀ TRƯỜNG HỌC SINH GIÁO VIÊN/ NHÂN VIÊN THIẾT BỊ Khai báo, |
| B06 | b.6 Sao lưu / khôi phục khuôn mặt — UI | PASS | Điểm danh thông minh Điểm danh nhà trường TỔNG QUAN DANH MỤC NHÀ TRƯỜNG HỌC SINH Học sinh 0% Nghỉ phép, bỏ tiết Thẻ RFID |
| B06D | b.6 Tải file sao lưu | FAIL | Bấm nút tải nhưng không nhận được file trong 8s |
| B07 | b.7 Giám sát nhập dữ liệu | PASS | H1="Giám sát nhập dữ liệu"; len=1021; url=https://i-attendance.ddns.net/sgddtlangson/quan-ly/giam-sat-nhap-lieu |
| A01L | a.1 / b.8 Mở khai báo thiết bị | PASS | H1="Thiết bị"; len=1123; url=https://i-attendance.ddns.net/sgddtlangson/thiet-lap/thiet-bi |
| B09 | b.9 Cài đặt, cấu hình thiết bị — lưới/cột | PASS | Điểm danh thông minh Điểm danh nhà trường TỔNG QUAN DANH MỤC NHÀ TRƯỜNG HỌC SINH GIÁO VIÊN/ NHÂN VIÊN THIẾT BỊ Khai báo, |
| A03 | a.3 Cấu hình từ xa trên UI thiết bị | FAIL | Không thấy lệnh khởi động lại / đồng bộ giờ / firmware. Điểm danh thông minh Điểm danh nhà trường TỔNG QUAN DANH MỤC NHÀ |
| A02 | a.2 / b.10 Theo dõi trạng thái thiết bị | PASS | Điểm danh thông minh Điểm danh nhà trường TỔNG QUAN DANH MỤC NHÀ TRƯỜNG HỌC SINH GIÁO VIÊN/ NHÂN VIÊN THIẾT BỊ Khai báo, |
| A07 | a.7 / a.10 Khu vực điểm danh | PASS | H1="Khu vực điểm danh"; len=510; url=https://i-attendance.ddns.net/sgddtlangson/thiet-lap/khu-vuc |
| A08T | a.8 Thẻ RFID (UI; HW thẻ Not test D-03) | PASS | H1="Thẻ RFID"; len=552; url=https://i-attendance.ddns.net/sgddtlangson/khai-bao/hoc-sinh-the |
| A08U | a.8 Định danh chưa ánh xạ | PASS | Điểm danh thông minh Điểm danh nhà trường TỔNG QUAN DANH MỤC NHÀ TRƯỜNG HỌC SINH Học sinh 0% Nghỉ phép, bỏ tiết Thẻ RFID |
| A04 | a.4 Nhận dữ liệu điểm danh từ thiết bị | PASS | Lịch sử có lượt điểm danh. Điểm danh thông minh Điểm danh nhà trường TỔNG QUAN DANH MỤC NHÀ TRƯỜNG HỌC SINH GIÁO VIÊN/ N |
| A05 | a.5 Chuẩn hóa theo mã học sinh / mã thẻ | PASS | Lịch sử hiện mã học sinh / phương thức |
| A06 | a.6 Giờ vào/ra, đi muộn, về sớm theo buổi | PASS | Nhãn thấy: Đúng giờ, Muộn, Về sớm |
| A09 | a.9 / b.22 Màn kết nối / đồng bộ | PASS | Điểm danh thông minh Điểm danh nhà trường TỔNG QUAN DANH MỤC NHÀ TRƯỜNG HỌC SINH GIÁO VIÊN/ NHÂN VIÊN THIẾT BỊ GIÁM SÁT  |
| B15 | b.15 / b.19 Lịch sử đồng bộ học sinh / điểm danh | BLOCKED | Không thấy «Lịch sử đồng bộ» trên /ket-noi — cần xác nhận path |
| B23 | b.23 Cung cấp dữ liệu điểm danh theo mã HS cho PM trường / IOC EDU | BLOCKED | Không có tài liệu API / tài khoản hệ nhận trong kho |
| A12 | a.12 Cảnh báo mất kết nối / bất thường — địa chỉ nhận | PASS | Điểm danh thông minh Điểm danh nhà trường TỔNG QUAN DANH MỤC NHÀ TRƯỜNG HỌC SINH GIÁO VIÊN/ NHÂN VIÊN THIẾT BỊ GIÁM SÁT  |
| B18 | b.18 Báo cáo lịch sử điểm danh | PASS | H1="Lịch sử điểm danh"; len=3152; url=https://i-attendance.ddns.net/sgddtlangson/bao-cao/diem-danh |
| A13B | a.13 Điểm danh theo buổi | PASS | H1="Điểm danh theo buổi"; len=2466; url=https://i-attendance.ddns.net/sgddtlangson/bao-cao/theo-buoi |
| A13T | a.13 Hoạt động thiết bị | PASS | H1="Hoạt động thiết bị"; len=1426; url=https://i-attendance.ddns.net/sgddtlangson/bao-cao/hoat-dong-thiet-bi |
| B20 | b.20 Tìm kiếm theo trường, theo học sinh | PASS | Đã lọc mã HS. Điểm danh thông minh Điểm danh nhà trường TỔNG QUAN DANH MỤC NHÀ TRƯỜNG HỌC SINH GIÁO VIÊN/ NHÂN VIÊN THIẾ |
| B21 | b.21 Lọc báo cáo theo trường, lớp, học sinh, mã HS | PASS | Bộ lọc có lớp / mã HS; phạm vi trường trên topbar |
| B17 | b.17 Lập lịch báo cáo | PASS | H1="Lập lịch báo cáo"; len=758; url=https://i-attendance.ddns.net/sgddtlangson/thiet-lap/lich-bao-cao |
| B17S | b.17 Báo cáo đã lưu | PASS | H1="Báo cáo đã lưu"; len=648; url=https://i-attendance.ddns.net/sgddtlangson/bao-cao/da-luu |
| LH | Lịch học, ngày nghỉ — màn mở | PASS | Điểm danh thông minh Điểm danh nhà trường TỔNG QUAN DANH MỤC NHÀ TRƯỜNG Trường học Năm học, khối, lớp Thời gian điểm dan |
| SA001 | Recheck SA-001 lưu ngày nghỉ | FAIL | Không thấy bản ghi sau Lưu; 403=false; Điểm danh thông minh Điểm danh nhà trường TỔNG QUAN DANH MỤC NHÀ TRƯỜNG Trường họ |
| RUN | Lượt chạy bị dừng | BLOCKED | locator.click: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('.ant-layout-header .ant-select, header .ant- |

## Dọn dẹp
- Đã thử xóa: 0 · còn sót: 0
- Chi tiết sót: không
- Lỗi cleanup: locator.waitFor: Timeout 25000ms exceeded.
Call log:
  - waiting for locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first() to be visible


## API ≥400 quan sát được
- 401 POST https://attendance-api.ddns.net/hubs/attendance/negotiate?__tenant=3a25858e-d044-4638-d76f-e1f1142f5717&negotiateVersion=1

## Bài học UI / TC đề xuất
| # | Quan sát | Đề xuất |
|---|---|---|
| L1 | Dashboard cần chờ hết spinner trước khi chấm KPI | Giữ waitReady trước assert |
| Lx | PIN canary chưa ánh xạ không hiện trên lịch sử HS | TC: PIN lạ → chưa ánh xạ; lịch sử chỉ HS đã map |
# Báo cáo kiểm thử — SmartAttend

## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://i-attendance.ddns.net/sgddtlangson`
- **Commit:** `ae0aa543` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-12-24T08:46:53.945Z
- **Tài khoản:** adm***
- **Run ID:** `r97-filter-reset-v3-2026-12-24T08-46-53`
- **Ghi chú:** R-97 vòng 3 menu accordion

- Run ID: `r97-filter-reset-v3-2026-12-24T08-46-53` | Môi trường: stag / giả lập
- Tiến độ: 24/24  ·  PASS 5 · FAIL 11 · BLOCKED 0 · NOT_TEST 8
- Hiệu chỉnh: R97_M30 Người dùng vòng 3 đo parent DOM nên NOT_TEST sai; retest iframe → PASS.
- Cổng dụng cụ đo: ĐẠT — self-test 29/29  ·  Cổng môi trường: ĐẠT. Canary open_admin_page — 7210ms  ·  Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 Playwright
- Lane: ui
- Kỳ vọng: R-97 / checklist 13.2 #16 — lọc ở A, sang B, về A thì bộ lọc về mặc định

## Giới hạn
- Chỉ đo rời màn bằng menu sidebar: A → Thống kê → A. Không đo Back từ chi tiết, F5, hay phân trang.
- Màn không có ô tìm/bộ lọc thì NOT_TEST.
- Keyword thăm dò `R97KHONGCO`.
- Vòng 1/2 trước đó không dùng làm phán quyết cuối: vòng 1 có case về A bằng URL; vòng 2 hỏng locator menu.

## FAIL
Nhiều màn cùng pattern: sau khi lọc/search rồi sang Thống kê và về lại bằng menu, ô tìm vẫn giữ `R97KHONGCO` và danh sách vẫn lọc.

### R97_M03 — Trường học
- Expected: Về A: ô tìm trống, bộ lọc về mặc định, danh sách chưa lọc, trang 1
- Actual: Về Trường học vẫn còn từ khóa lọc. search về=«R97KHONGCO»; rows mặc định=8, về=0
- Điều hướng: A=menu · B=menu · về A=menu
- Bằng chứng: results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M03/R97_M03__1-mac-dinh.png · results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M03/R97_M03__2-sau-loc.png · results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M03/R97_M03__3-man-B.png · results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M03/R97_M03__4-ve-A.png · results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M03/R97_M03__4-ve-A-full.png

### R97_M24 — Lịch học, ngày nghỉ
- Expected: Về A: ô tìm trống, bộ lọc về mặc định, danh sách chưa lọc, trang 1
- Actual: Về Lịch học, ngày nghỉ bộ lọc chưa về mặc định. def={"inputs":[],"selects":["Tất cả các trường"],"pickers":[],"rows":8,"pager":"1","keyword":false} ; về={"inputs":[],"selects":["hthvietteltest"],"pickers":[],"rows":3,"pager":"1","keyword":false} ; lọc=select
- Điều hướng: A=menu · B=menu · về A=menu
- Bằng chứng: results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M24/R97_M24__1-mac-dinh.png · results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M24/R97_M24__2-sau-loc.png · results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M24/R97_M24__3-man-B.png · results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M24/R97_M24__4-ve-A.png · results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M24/R97_M24__4-ve-A-full.png

### R97_M07 — Học sinh
- Expected: Về A: ô tìm trống, bộ lọc về mặc định, danh sách chưa lọc, trang 1
- Actual: Về Học sinh vẫn còn từ khóa lọc. search về=«R97KHONGCO»; rows mặc định=10, về=0
- Điều hướng: A=menu · B=menu · về A=menu
- Bằng chứng: results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M07/R97_M07__1-mac-dinh.png · results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M07/R97_M07__2-sau-loc.png · results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M07/R97_M07__3-man-B.png · results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M07/R97_M07__4-ve-A.png · results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M07/R97_M07__4-ve-A-full.png

### R97_M25 — Giáo viên / nhân viên
- Expected: Về A: ô tìm trống, bộ lọc về mặc định, danh sách chưa lọc, trang 1
- Actual: Về Giáo viên / nhân viên vẫn còn từ khóa lọc. search về=«R97KHONGCO»; rows mặc định=0, về=0
- Điều hướng: A=menu · B=menu · về A=menu
- Bằng chứng: results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M25/R97_M25__1-mac-dinh.png · results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M25/R97_M25__2-sau-loc.png · results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M25/R97_M25__3-man-B.png · results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M25/R97_M25__4-ve-A.png · results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M25/R97_M25__4-ve-A-full.png

### R97_M04 — Thiết bị
- Expected: Về A: ô tìm trống, bộ lọc về mặc định, danh sách chưa lọc, trang 1
- Actual: Về Thiết bị vẫn còn từ khóa lọc. search về=«R97KHONGCO»; rows mặc định=1, về=0
- Điều hướng: A=menu · B=menu · về A=menu
- Bằng chứng: results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M04/R97_M04__1-mac-dinh.png · results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M04/R97_M04__2-sau-loc.png · results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M04/R97_M04__3-man-B.png · results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M04/R97_M04__4-ve-A.png · results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M04/R97_M04__4-ve-A-full.png

### R97_M11 — Giám sát thiết bị
- Expected: Về A: ô tìm trống, bộ lọc về mặc định, danh sách chưa lọc, trang 1
- Actual: Về Giám sát thiết bị vẫn còn từ khóa lọc. search về=«R97KHONGCO»; rows mặc định=1, về=0
- Điều hướng: A=menu · B=menu · về A=menu
- Bằng chứng: results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M11/R97_M11__1-mac-dinh.png · results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M11/R97_M11__2-sau-loc.png · results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M11/R97_M11__3-man-B.png · results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M11/R97_M11__4-ve-A.png · results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M11/R97_M11__4-ve-A-full.png

### R97_M15 — Điểm danh theo buổi
- Expected: Về A: ô tìm trống, bộ lọc về mặc định, danh sách chưa lọc, trang 1
- Actual: Về Điểm danh theo buổi vẫn còn từ khóa lọc. search về=«R97KHONGCO»; rows mặc định=2, về=0
- Điều hướng: A=menu · B=menu · về A=menu
- Bằng chứng: results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M15/R97_M15__1-mac-dinh.png · results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M15/R97_M15__2-sau-loc.png · results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M15/R97_M15__3-man-B.png · results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M15/R97_M15__4-ve-A.png · results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M15/R97_M15__4-ve-A-full.png

### R97_M16 — Hoạt động thiết bị
- Expected: Về A: ô tìm trống, bộ lọc về mặc định, danh sách chưa lọc, trang 1
- Actual: Về Hoạt động thiết bị bộ lọc chưa về mặc định. def={"inputs":["Ngày bắt đầu=18/12/2026","Ngày kết thúc=24/12/2026"],"selects":["hthvietteltest"],"pickers":["18/12/2026","24/12/2026"],"rows":1,"pager":"1","keyword":false} ; về={"inputs":["Ngày bắt đầu=18/12/2026","Ngày kết thúc=24/12/2026"],"selects":["mới"],"pickers":["18/12/2026","24/12/2026"],"rows":0,"pager":"1","keyword":false} ; lọc=select
- Điều hướng: A=menu · B=menu · về A=menu
- Bằng chứng: results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M16/R97_M16__1-mac-dinh.png · results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M16/R97_M16__2-sau-loc.png · results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M16/R97_M16__3-man-B.png · results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M16/R97_M16__4-ve-A.png · results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M16/R97_M16__4-ve-A-full.png

### R97_M17 — Báo cáo đã lưu
- Expected: Về A: ô tìm trống, bộ lọc về mặc định, danh sách chưa lọc, trang 1
- Actual: Về Báo cáo đã lưu bộ lọc chưa về mặc định. def={"inputs":[],"selects":["mới"],"pickers":[],"rows":0,"pager":"1","keyword":false} ; về={"inputs":[],"selects":["hthvietteltest"],"pickers":[],"rows":0,"pager":"1","keyword":false} ; lọc=select
- Điều hướng: A=menu · B=menu · về A=menu
- Bằng chứng: results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M17/R97_M17__1-mac-dinh.png · results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M17/R97_M17__2-sau-loc.png · results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M17/R97_M17__3-man-B.png · results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M17/R97_M17__4-ve-A.png · results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M17/R97_M17__4-ve-A-full.png

### R97_M06 — Lập lịch báo cáo
- Expected: Về A: ô tìm trống, bộ lọc về mặc định, danh sách chưa lọc, trang 1
- Actual: Về Lập lịch báo cáo bộ lọc chưa về mặc định. def={"inputs":[],"selects":["hthvietteltest"],"pickers":[],"rows":2,"pager":"1","keyword":false} ; về={"inputs":[],"selects":["mới"],"pickers":[],"rows":2,"pager":"1","keyword":false} ; lọc=select
- Điều hướng: A=menu · B=menu · về A=menu
- Bằng chứng: results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M06/R97_M06__1-mac-dinh.png · results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M06/R97_M06__2-sau-loc.png · results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M06/R97_M06__3-man-B.png · results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M06/R97_M06__4-ve-A.png · results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M06/R97_M06__4-ve-A-full.png

### R97_M29 — Nhật ký đồng bộ
- Expected: Về A: ô tìm trống, bộ lọc về mặc định, danh sách chưa lọc, trang 1
- Actual: Về Nhật ký đồng bộ bộ lọc chưa về mặc định. def={"inputs":[],"selects":["mới"],"pickers":[],"rows":0,"pager":"1","keyword":false} ; về={"inputs":[],"selects":["hthvietteltest"],"pickers":[],"rows":0,"pager":"1","keyword":false} ; lọc=select
- Điều hướng: A=menu · B=menu · về A=menu
- Bằng chứng: results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M29/R97_M29__1-mac-dinh.png · results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M29/R97_M29__2-sau-loc.png · results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M29/R97_M29__3-man-B.png · results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M29/R97_M29__4-ve-A.png · results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M29/R97_M29__4-ve-A-full.png

## PASS
- **R97_M23** Thời gian điểm danh: Về Thời gian điểm danh: bộ lọc về mặc định. rows 4; fingerprint khớp trạng thái đầu. lọc=select
- **R97_M09** Nghỉ phép, bỏ tiết: Về Nghỉ phép, bỏ tiết: bộ lọc về mặc định. rows 0; fingerprint khớp trạng thái đầu. lọc=select
- **R97_M10** Thẻ RFID: Về Thẻ RFID: bộ lọc về mặc định. rows 10; fingerprint khớp trạng thái đầu. lọc=search
- **R97_M14** Lịch sử điểm danh: Về Lịch sử điểm danh: bộ lọc về mặc định. rows 3; fingerprint khớp trạng thái đầu. lọc=search
- **R97_M30** Người dùng: Về Người dùng: ô tìm iframe trống, rows 7 (mặc định 7). Bằng chứng retest: evidence/R97_M30/R97_M30__retest-1-mac-dinh.png · retest-2-sau-loc.png · retest-3-man-B.png · retest-4-ve-A.png

## NOT_TEST
- **R97_M22** Năm học, khối, lớp: Màn Năm học, khối, lớp không có ô tìm/bộ lọc trên UI. R-97 không áp dụng.
- **R97_M08** Định danh chưa ánh xạ: Màn Định danh chưa ánh xạ không có ô tìm/bộ lọc trên UI. R-97 không áp dụng.
- **R97_M20** Giám sát nhập dữ liệu: Màn Giám sát nhập dữ liệu không có ô tìm/bộ lọc trên UI. R-97 không áp dụng.
- **R97_M28** Phòng ban, tổ bộ môn: Màn Phòng ban, tổ bộ môn không có ô tìm/bộ lọc trên UI. R-97 không áp dụng.
- **R97_M05** Khu vực điểm danh: Màn Khu vực điểm danh không có ô tìm/bộ lọc trên UI. R-97 không áp dụng.
- **R97_M12** Giám sát sĩ số: Màn Giám sát sĩ số không có ô tìm/bộ lọc trên UI. R-97 không áp dụng.
- **R97_M26** Các kết nối: Màn Các kết nối không có ô tìm/bộ lọc trên UI. R-97 không áp dụng.
- **R97_M31** Nhật ký vận hành: Màn Nhật ký vận hành không có ô tìm/bộ lọc trên UI. R-97 không áp dụng.

## Dọn dẹp
- Không tạo dữ liệu `QA-AUTOTEST`. Chỉ đọc/lọc trên danh sách sẵn có.
- Vệ sinh: SẠCH

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Nhiều màn danh sách giữ ô tìm sau khi rời menu rồi quay lại | R-97 trên từng màn có Bộ lọc | chưa |
| L2 | Menu sidebar là accordion `aside.stitch-sider`; TỔNG QUAN phải mở mới thấy Thống kê | locator menu replay | rồi trong script vòng 3 |
| L3 | Người dùng nhúng iframe; ô tìm không nằm trên parent DOM | đo iframe khi replay M30 | rồi trong retest |
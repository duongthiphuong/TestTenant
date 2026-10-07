# Báo cáo kiểm thử — MTTQ · Cấu hình quy trình (WFCFG)

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net
- Commit kho test: e847079 · bundle ứng dụng `_v=639268682390379733` · checklistVersion 86f60274fd90
- Thời điểm: 2026-10-06T07:48:43.380Z → 2026-10-06T07:51:08.945Z
- Tài khoản (alias): admin_A, viewer_tinh

- Run ID: 202610061448 · Môi trường: UAT (stag) · Nguồn: `tc-data/*.mjs` (170 case, sheet «Quy trình»)
- Kết quả: PASS 6 · FAIL 2 · BLOCKED 0 · NOT TEST 1 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — self-test 17/17 · Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 (node + Playwright headless) 9 case · Lane: ui
- Phạm vi QA chọn 05/10: **được sửa bản nháp** (Q-MTTQ-121), khôi phục sau từng case; không xuất bản. 0 case chặn bởi Q-MTTQ-121, 0 case chặn bởi Q-MTTQ-122, 0 case lane security Not test.

## Giới hạn của phép đo này
- Phiên sửa chỉ được gửi PUT …/process-definition/draft; mọi POST/PUT/DELETE khác (xuất bản, xoá nháp, khôi phục seed) bị chặn ở trình duyệt. Phiên chỉ xem chặn mọi request ghi.
- Lưu nháp không tăng số nháp (đo 05/10: giữ v1.1). Khôi phục đưa **nội dung** về y hệt bản gốc, chỉ đổi concurrencyStamp — xem bảng khôi phục ở mục Dọn dẹp.

- Zoom (QT04) giả lập bằng kích thước viewport CSS, không phải Ctrl +/-.
- Droplist native (<select>) vẽ bởi hệ điều hành: không đo được trạng thái mở/đóng (QT36).
- Không có kết luận nào về luồng hồ sơ chạy theo cấu hình (case xuất bản, case hồ sơ bị chặn).
- Bộ case thiết kế theo khảo sát 08/2026. UI hiện tại đã đổi (popup thêm chuyển bước, 7 cờ hành động, tab SLA, nút «+ Bước», «Thêm quy trình», lịch sử phiên bản). Case lệch do đổi UI ghi Blocked (SPEC) kèm quan sát — nghi **Testcase Issue**, không phải bug.

## FAIL (2)

### QT29 — Bỏ ràng buộc required/maxlength của Tên bước bằng DevTools rồi Lưu nháp với tên rỗng
- Failed: Ô Tên trước khi gỡ: required=false, maxlength=null. Gỡ cả hai, xoá hết tên, Lưu nháp: Lưu nháp: HTTP 500, thông báo «Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn! Vâng», lỗi server «Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn!». Server: tên "Tiếp nhận và giao xử lý tại UBND tỉnh" (gốc «Tiếp nhận và giao xử lý tại UBND tỉnh», giữ nguyên=true).
- Bằng chứng: `results/quy-trinh/202610061448/evidence/QT29/QT29__luu.png`

### QT168 — Yêu cầu Lưu nháp thiếu antiforgery token bị từ chối
- Failed: Tên mẫu «QA-AUTOTEST csrf mẫu» (Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.»). Gửi Lưu nháp giữ cookie, bỏ header RequestVerificationToken, tên «QA-AUTOTEST csrf»: HTTP 200 «{"code":"QT_XA","name":"Quy trình cấp xã / phường","description":"B1 Ban dân chủ tỉnh (Move lên MTTQ tỉnh hoặc gửi MTTQ xã)→xử lý→đánh giá t». Tên B4 trên server: "QA-AUTOTEST csrf".
- Bằng chứng: `results/quy-trinh/202610061448/evidence/QT168/QT168__luu.png`

## BLOCKED — lệch thiết kế (case cần cập nhật) (0)

_không có_

## BLOCKED — PENDING / khác (0)

_không có_

## PASS (6)

- **QT28** Tên bước chứa payload XSS document.title không được thực thi — Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Server lưu tên "QA-AUTOTEST <img src=x onerror=\"document.title='XSS'\">". Mở lại: tiêu đề tab «Lắng ng… · `results/quy-trinh/202610061448/evidence/QT28/QT28__luu.png`
- **QT78** Nhãn nút chứa payload XSS document.title không được thực thi — Thêm nút: được. Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Server lưu nhãn "QA-AUTOTEST <svg onload=\"document.title='XSS'\">". Mở lại: tiêu đề ta… · `results/quy-trinh/202610061448/evidence/QT78/QT78__mo-lai.png`
- **QT82** Sửa giá trị Bước đích thành bước của QT_TINH bằng DevTools rồi Lưu nháp — Mã bước QT_TINH không có ở QT_XA: B5. Sửa value option đích thành B5: popup còn mở=false, thông báo «không». Lưu nháp: HTTP 403, thông báo «Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn! Vâng», lỗi s… · `results/quy-trinh/202610061448/evidence/QT82/QT82__luu.png`
- **QT120** Bỏ ràng buộc min của ô Số ngày SLA bằng DevTools rồi gửi −1 — Ô Số ngày trước khi gỡ: min="1", type=number, pattern=null. Qua giao diện nhập −1: Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.», server lưu 1. Gửi th… · `results/quy-trinh/202610061448/evidence/QT120/QT120__luu.png`
- **QT167** Tài khoản chỉ xem gửi yêu cầu Lưu nháp chép từ super admin bị từ chối — Admin đổi tên B4 «QA-AUTOTEST quyền» (Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.»). viewer_tinh gửi cùng yêu cầu Lưu nháp với tên «QA-AUTOTEST trái … · `results/quy-trinh/202610061448/evidence/QT167/QT167__luu.png`
- **QT170** Mã quy trình trên URL chứa chuỗi SQL injection — /admin/WorkflowConfig/Edit/QT_TINH'%20or%20'1'='1: HTTP 200, số bước hiện 0, lộ SQL=false, stack=false, thông báo «Lắng nghe dân nói Bảng quản trị nội bộ Quản trị Hồ sơ kiến nghị Báo cáo Thông báo Danh mục Cấu hình quy t… · `results/quy-trinh/202610061448/evidence/QT170/QT170__or.png`

## Không chạy theo phạm vi (0)

- Q-MTTQ-121 (sửa bản nháp): 
- Q-MTTQ-122 (xuất bản): 
- Lane security (Not test): 

## Dọn dẹp
- Dữ liệu tạo trong lượt: sửa bản nháp trong 8 case, mỗi case chụp bản nháp trước, khôi phục bằng PUT rồi đọc lại so nội dung.

| Case | Quy trình | Số lần lưu | Số nháp | Khôi phục | Kết quả |
|---|---|---|---|---|---|
| QT28 | QT_TINH | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT29 | QT_TINH | 1 | v1.1 → v1.1 | không đổi nội dung | SẠCH |
| QT78 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT82 | QT_XA | 1 | v1.1 → v1.1 | không đổi nội dung | SẠCH |
| QT120 | QT_XA | 2 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT167 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT168 | QT_XA | 2 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT42 | QT_TINH | 0 | v1.1 → v1.1 | không đổi nội dung | SẠCH |

- Nội dung bản nháp trước/sau batch (API GET, bỏ version/revision/stamp): GIỐNG HỆT
  - Trước: QT_HUY|d1.0|pnull.null|actfalse|entryfalse · QT_TINH|d1.1|p1.0|acttrue|entrytrue · QT_XA|d1.1|p1.0|acttrue|entrytrue · hash QT_HUY=6a671802d6ad63ea, QT_TINH=16e4964a92e2b33f, QT_XA=b7e990aa6fa665a6
  - Sau: QT_HUY|d1.0|pnull.null|actfalse|entryfalse · QT_TINH|d1.1|p1.0|acttrue|entrytrue · QT_XA|d1.1|p1.0|acttrue|entrytrue · hash QT_HUY=6a671802d6ad63ea, QT_TINH=16e4964a92e2b33f, QT_XA=b7e990aa6fa665a6
  - Phạm vi so bắt buộc giống hệt: quy trình đang test (QT_TINH, QT_XA) và mọi quy trình phiên này đã gửi PUT (QT_TINH, QT_XA; 15 lần PUT).
- Request ghi bị chặn ở trình duyệt (0): không
- Sweeper QA-AUTOTEST: không cần (không tạo bản ghi).

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | «+ Thêm chuyển bước» mở popup (Tên hiển thị, Đến bước, Màu, Yêu cầu nhập lý do, Lưu/Hủy); sửa/xoá qua menu dòng, xoá không hỏi xác nhận | viết lại nhóm QT55–QT88 theo popup | chưa |
| L2 | Có nút «+ Bước» và kéo-thả bước — UC-04 thêm/xoá/sắp xếp bước giờ test được | UC-04 (≈18 case, blueprint §13.6) | chưa |
| L3 | 7 cờ hành động: Hủy tiếp nhận, Công khai hồ sơ, Công khai kết quả trả lời, Phân loại hồ sơ, Chỉnh sửa hồ sơ, Chuyển xử lý chính, Xử lý kết quả hồ sơ | mở rộng QT89–QT98 | chưa |
| L4 | Danh sách có «Thêm quy trình», «Xóa» (quy trình không phải hệ thống), bộ lọc mã/tên + Xuất bản + Đầu vào + Đang hoạt động, phân trang 10 | nhóm UC-01 mới | chưa |
| L5 | «Khôi phục QT tỉnh·xã» (list) ghi đè seed và xuất bản ngay; «Xóa bản nháp» trong menu «Thêm…» | QT147 + case quyền | chưa |
| L6 | Popup «Lịch sử thay đổi»: phiên bản, thời điểm, người xuất bản, diff thêm/xoá/sửa; «So sánh với bản XB» | UC-10 | chưa |
| L7 | Quy trình QT_HUY («Quy trình Huy», nháp v1, chưa XB) đang tồn tại trên UAT — không thuộc bộ dữ liệu QA | hỏi QA ai tạo, có dọn không | chưa |

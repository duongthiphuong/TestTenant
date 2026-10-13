# Báo cáo kiểm thử — HKG wave 6 (w6-sdc-p1)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: c933c09 · bundle app-DGInWKRp.js   | Tài khoản: admin_A
- Thời điểm: 2026-10-13T06:46:12.277Z → 2026-10-13T06:49:45.166Z

- Run ID: 202610131346 | Môi trường: stag
- Tiến độ: 22 case · PASS 2 · FAIL 1 · BLOCKED 19 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu, trang Phòng họp, fixture PNG  ·  Vệ sinh dữ liệu: —

## FAIL
### HKG_SDC_14 — Mặc định popup Sắp xếp: thống kê, chưa có sơ đồ, hai danh sách, tìm, lọc, Lưu/Hủy
- Priority: P1 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Thống kê «Tổng: 4|Đã xếp chỗ: 0/4|Chưa xếp chỗ: 4/4»; kiểm: {"chưa có sơ đồ":true,"Chọn sơ đồ phòng họp":true,"Danh sách chưa xếp chỗ":true,"Chọn tất cả":true,"Danh sách đã xếp chỗ":true,"Bỏ chọn tất cả":true,"Tìm kiếm theo tên":true,"Lọc theo vai trò":false}.
- Bằng chứng: evidence/HKG_SDC_14/HKG_SDC_14__popup.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «»

## BLOCKED
### HKG_SDC_41 — Danh sách chưa xếp: 4 thành phần kèm vai trò, nút Chọn tất cả
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.goto: Target page, context or browser has been closed
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «»

### HKG_SDC_08 — admin_A có quyền quản lý phòng → popup chọn sơ đồ có «Quản lý phòng họp»
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.goto: Target page, context or browser has been closed
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «»

### HKG_SDC_45 — Thêm 2 cá nhân → 2 avatar, thống kê 2/4
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.goto: Target page, context or browser has been closed
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «»

### HKG_SDC_46 — Chọn tất cả → Thêm → 4 lên sơ đồ, danh sách chưa xếp trống
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.goto: Target page, context or browser has been closed
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «»

### HKG_SDC_49 — Tìm tên đầy đủ «QA-AUTOTEST Thư ký» → chỉ thu_ky
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.goto: Target page, context or browser has been closed
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «»

### HKG_SDC_52 — Tìm tên không có → «Không có dữ liệu phù hợp»
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.goto: Target page, context or browser has been closed
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «»

### HKG_SDC_57 — Lọc vai trò (chưa xếp): mặc định «Lọc tất cả», có mục thư ký
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.goto: Target page, context or browser has been closed
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «»

### HKG_SDC_58 — Lọc «Chủ trì» → chỉ chu_tri
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.goto: Target page, context or browser has been closed
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «»

### HKG_SDC_65 — Bỏ chọn 1 người đã xếp → avatar mất, về chưa xếp
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.goto: Target page, context or browser has been closed
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «»

### HKG_SDC_66 — Bỏ chọn tất cả → mọi người về chưa xếp
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.goto: Target page, context or browser has been closed
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «»

### HKG_SDC_67 — Icon X trên avatar → người đó về chưa xếp
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.goto: Target page, context or browser has been closed
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «»

### HKG_SDC_69 — Tìm tên không có trong danh sách đã xếp → «Không có dữ liệu phù hợp»
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.goto: Target page, context or browser has been closed
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «»

### HKG_SDC_72 — Danh sách đã xếp: lọc vai trò mặc định «Lọc tất cả», có mục thư ký
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.goto: Target page, context or browser has been closed
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «»

### HKG_SDC_73 — Danh sách đã xếp: lọc «Thư ký» → chỉ thu_ky
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.goto: Target page, context or browser has been closed
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «»

### HKG_SDC_81 — Chọn sơ đồ, không xếp ai → Lưu → mở lại có sơ đồ, 0/4
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.evaluate: Target page, context or browser has been closed

### HKG_SDC_85 — Xếp chỗ → Hủy popup → Lưu phiên → mở lại không có sơ đồ
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.evaluate: Target page, context or browser has been closed

### HKG_SDC_88 — Xếp chỗ → Lưu popup → Đóng form (không Lưu phiên) → mở lại không có sơ đồ
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.evaluate: Target page, context or browser has been closed

### HKG_SDC_92 — Bỏ 1 người bằng X → Lưu → mở lại người đó ở chưa xếp
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.evaluate: Target page, context or browser has been closed

### HKG_SDC_122 — Hai phiên cùng phòng: sơ đồ phiên A không ghi sang phiên B
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.evaluate: Target page, context or browser has been closed

## PASS
### HKG_SDC_01 — admin_A: tab Sơ đồ → popup Sắp xếp có Lưu · Hủy bấm được
- Priority: P1
- Thực tế: Nút ở tab = true; thống kê «Tổng: 4|Đã xếp chỗ: 0/4|Chưa xếp chỗ: 4/4»; Lưu bấm được = true; Hủy bấm được = true.
- Bằng chứng: evidence/HKG_SDC_01/HKG_SDC_01__popup.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «»

### HKG_SDC_19 — Phòng chưa có ảnh sơ đồ → popup «Phòng họp chưa được cấu hình sơ đồ» + Quản lý phòng họp + Xác nhận
- Priority: P1
- Thực tế: Chữ popup: «Chọn sơ đồ phòng họp Phòng họp chưa được cấu hình sơ đồ Quản lý phòng họp Xác nhận»; «Quản lý phòng họp» = true; «Xác nhận» = true.
- Bằng chứng: evidence/HKG_SDC_19/HKG_SDC_19__popup-chon.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «»

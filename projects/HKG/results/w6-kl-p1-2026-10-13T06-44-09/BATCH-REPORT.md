# Báo cáo kiểm thử — HKG wave 6 (w6-kl-p1)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: c933c09 · bundle app-DGInWKRp.js   | Tài khoản: admin_A, chu_tri, thu_ky, thanh_vien
- Thời điểm: 2026-10-13T06:44:09.451Z → 2026-10-13T06:49:46.608Z

- Run ID: 202610131344 | Môi trường: stag
- Tiến độ: 24 case · PASS 3 · FAIL 0 · BLOCKED 13 · INVALIDATED 0 · NOT-RUN 8
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu  ·  Vệ sinh dữ liệu: SẠCH

- Dọn phiên chung (A+B): phiên 2e46243a: ERR page.evaluate: Target page, context or browser has been closed; còn ? phiên «QA-AUTOTEST KLP1 202610131344» sau dọn (đọc lại OData) · phiên 2e46243a: ERR page.evaluate: Target page, context or browser has been closed; còn ? phiên «QA-AUTOTEST KLP1 B 202610131344» sau dọn (đọc lại OData)

## BLOCKED
### HKG_KL_28 — chu_tri sửa kết luận → lưu → nội dung mới, còn sau F5
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.waitForTimeout: Target page, context or browser has been closed
- Bằng chứng: evidence/HKG_KL_28/HKG_KL_28__buoc-sua.png · evidence/HKG_KL_28/HKG_KL_28__sau-sua.png
- Dọn: CLEANUP_FAILED page.evaluate: Target page, context or browser has been closed

### HKG_KL_29 — Sửa, xóa trống → lưu bị chặn, giữ nội dung cũ
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.count: Target page, context or browser has been closed
- Dọn: CLEANUP_FAILED page.evaluate: Target page, context or browser has been closed

### HKG_KL_33 — chu_tri xóa kết luận → dòng mất, F5 không còn; đối chứng còn
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.count: Target page, context or browser has been closed
- Dọn: CLEANUP_FAILED page.evaluate: Target page, context or browser has been closed

### HKG_KL_35 — Sau khi chu_tri xóa, thanh_vien không còn thấy kết luận
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.count: Target page, context or browser has been closed
- Dọn: CLEANUP_FAILED page.evaluate: Target page, context or browser has been closed

### HKG_KL_38 — Tìm «ngân sách» → chỉ kết luận chứa từ khóa
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.count: Target page, context or browser has been closed
- Dọn: CLEANUP_FAILED page.evaluate: Target page, context or browser has been closed

### HKG_KL_39 — Tìm KẾT LUẬN ALPHA / kết luận alpha → cùng kết quả
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.count: Target page, context or browser has been closed
- Dọn: CLEANUP_FAILED page.evaluate: Target page, context or browser has been closed

### HKG_KL_12 — Chọn Nội dung = ND1 rồi tạo → kết luận thuộc ND1
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.waitForTimeout: Target page, context or browser has been closed
- Dọn: CLEANUP_FAILED page.evaluate: Target page, context or browser has been closed

### HKG_KL_50 — Chọn Nội dung = ND1 → chỉ kết luận của ND1
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.count: Target page, context or browser has been closed
- Dọn: CLEANUP_FAILED page.evaluate: Target page, context or browser has been closed

### HKG_KL_53 — Chọn ND1 + từ khóa Alpha → chỉ kết luận ND1 chứa từ khóa
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.count: Target page, context or browser has been closed
- Dọn: CLEANUP_FAILED page.evaluate: Target page, context or browser has been closed

### HKG_KL_88 — Đang diễn ra: chu_tri tạo kết luận → thanh_vien thấy
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.count: Target page, context or browser has been closed
- Dọn: CLEANUP_FAILED page.evaluate: Target page, context or browser has been closed

### HKG_KL_02 — thu_ky vào phòng: tạo được kết luận
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.count: Target page, context or browser has been closed
- Dọn: CLEANUP_FAILED page.evaluate: Target page, context or browser has been closed

### HKG_KL_98 — thu_ky sửa và xóa kết luận của chính mình
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.count: Target page, context or browser has been closed
- Dọn: CLEANUP_FAILED page.evaluate: Target page, context or browser has been closed

### HKG_KL_97 — Kết luận tạo ở phiên A không hiện ở phiên B
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.count: Target page, context or browser has been closed
- Dọn: CLEANUP_FAILED page.evaluate: Target page, context or browser has been closed

## NOT-RUN
### HKG_KL_04 — (TC dính câu hỏi chưa chốt)
- Priority: P1 · blockedCause: SPEC
- Thực tế: Kỳ vọng còn [PENDING Q-HKG (ho_tro xem kết luận?)] — K-01, chưa chấm; chưa thao tác UI.

### HKG_KL_09 — (TC dính câu hỏi chưa chốt)
- Priority: P1 · blockedCause: SPEC
- Thực tế: Kỳ vọng còn [PENDING Q-HKG (toast «Không thể tải danh sách biểu mẫu»)] — K-01, chưa chấm; chưa thao tác UI.

### HKG_KL_13 — (TC dính câu hỏi chưa chốt)
- Priority: P1 · blockedCause: SPEC
- Thực tế: Kỳ vọng còn [PENDING Q-HKG (lưu kết luận trống)] — K-01, chưa chấm; chưa thao tác UI.

### HKG_KL_90 — [security]
- Priority: P1 · blockedCause: GATE
- Thực tế: Lane `security` chưa được gọi tên trong lượt yêu cầu này.

### HKG_KL_92 — [security]
- Priority: P1 · blockedCause: GATE
- Thực tế: Lane `security` chưa được gọi tên trong lượt yêu cầu này.

### HKG_KL_94 — [security]
- Priority: P1 · blockedCause: GATE
- Thực tế: Lane `security` chưa được gọi tên trong lượt yêu cầu này.

### HKG_KL_96 — [security]
- Priority: P1 · blockedCause: GATE
- Thực tế: Lane `security` chưa được gọi tên trong lượt yêu cầu này.

### HKG_KL_102 — [security]
- Priority: P1 · blockedCause: GATE
- Thực tế: Lane `security` chưa được gọi tên trong lượt yêu cầu này.

## PASS
### HKG_KL_01 — chu_tri: tab «Kết luận» đủ nút/ô theo spec
- Priority: P1
- Thực tế: Control thấy (UI 13/10: «Lọc kết luận» và «Tạo văn bản kết luận» là nút icon, không chữ): {"Lọc kết luận":true,"Tạo văn bản kết luận":true,"Tạo kết luận":true,"Chọn biểu mẫu văn bản kết luận":true,"Tìm kiếm kết luận":true,"Nhập kết luận...":true,"Nội dung:":true}.
- Bằng chứng: evidence/HKG_KL_01/HKG_KL_01__tab-ket-luan.png
- Dọn: QA-AUTOTEST KL_01 202610131344…: không có; còn 0 dòng

### HKG_KL_14 — 5 khoảng trắng → bị chặn như trống
- Priority: P1
- Thực tế: Nút gửi disabled = true; toast «»; request ghi: không có; dòng mới chứa khoảng trắng: không kiểm được bằng chữ (không có chữ) — dựa vào request.
- Bằng chứng: evidence/HKG_KL_14/HKG_KL_14__sau-gui.png
- Dọn: QA-AUTOTEST KL_14 202610131344…: không có; còn 0 dòng

### HKG_KL_18 — Thẻ HTML hiện nguyên văn, không in đậm
- Priority: P1
- Thực tế: Dòng hiển thị: «QA-AUTOTEST KL_18 202610131344 <b>đậm</b> <i>nghiêng</i>»; có thẻ b/i thật trong DOM = false; request: POST 200.
- Bằng chứng: evidence/HKG_KL_18/HKG_KL_18__sau-tao.png
- Dọn: QA-AUTOTEST KL_18 202610131344…: xóa 1; còn 0 dòng

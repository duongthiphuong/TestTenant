# Báo cáo kiểm thử — HKG · Ghi chú & Tài liệu cá nhân (GCN_61–118)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: bddf120
- Tài khoản: admin_A, chu_tri, thu_ky, thanh_vien, ho_tro
- Thời điểm: 2026-10-14T08:37:37.543Z → 2026-10-14T08:38:09.589Z
- Run ID: 202610141537 | Môi trường: stag
- Tiến độ: 19 case · PASS 0 · FAIL 0 · BLOCKED 11 · NOT-RUN 8 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — measurement-integrity 29/29 + tự kiểm vệ sinh/fixture/alias/guard · Vệ sinh dữ liệu: chưa chấm
- Cổng môi trường: KHÔNG ĐẠT — page.waitForTimeout: Page crashed
- Phân tầng: T2 (Playwright). Lane: ui. security không chạy.

## Giới hạn của phép đo này
- Không bấm «Bắt đầu phiên». Không đổi vai trò. Không đụng GCN_01–60 và không xóa dữ liệu agent khác.
- Case ghi «thanh_vien trong phòng / Đang diễn ra» không vào được khi phiên còn Công bố. Panel Ghi chú đo trên `chu_tri` đã «Tham gia phiên họp» (Công bố). Kết quả đó không kết luận quyền của thanh_vien.
- HKG_GCN_116 chỉ ghi nhận (Q-HKG-26 chưa chốt ngưỡng) — không chấm Pass/Fail.
- FAIL là Potential Failure. Không tạo bug ticket.

## BLOCKED
### HKG_GCN_61 — Trong phòng: xóa CN1 Bị từ chối → CN1 mất khỏi Tài liệu cá nhân
- Ưu tiên: P2 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_61: dừng batch — page.waitForTimeout: Page crashed

### HKG_GCN_62 — Trong phòng: xóa nhóm tài liệu cá nhân có 2 file chưa gửi → nhóm và cả 2 file mất
- Ưu tiên: P2 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_62: dừng batch — page.waitForTimeout: Page crashed

### HKG_GCN_63 — Trong phòng: popup xác nhận xóa tài liệu cá nhân → Hủy → tài liệu còn nguyên
- Ưu tiên: P2 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_63: dừng batch — page.waitForTimeout: Page crashed

### HKG_GCN_64 — Trong phòng: popup xác nhận xóa tài liệu cá nhân → X → tài liệu còn nguyên
- Ưu tiên: P3 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_64: dừng batch — page.waitForTimeout: Page crashed

### HKG_GCN_65 — Trong phòng: popup xác nhận xóa tài liệu cá nhân → Esc / bấm ra ngoài — ghi nhận
- Ưu tiên: P3 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_65: dừng batch — page.waitForTimeout: Page crashed

### HKG_GCN_66 — Trong phòng: nội dung popup xóa nêu đúng tên tài liệu đang xóa; ghi nhận chính tả «chắc chắc»
- Ưu tiên: P3 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_66: dừng batch — page.waitForTimeout: Page crashed

### HKG_GCN_67 — thanh_vien trong phòng mở panel «Ghi chú»: chép nguyên văn ô tìm, Tiêu đề, Nội dung, nút gửi và hành động Xem · Chỉnh sửa · Xóa của ghi chú
- Ưu tiên: P0 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_67: dừng batch — page.waitForTimeout: Page crashed

### HKG_GCN_68 — Trong phòng: thêm ghi chú «… ghi chú 1» bằng nút Gửi → hiện ở danh sách; F5 vẫn còn
- Ưu tiên: P0 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_68: dừng batch — page.waitForTimeout: Page crashed

### HKG_GCN_69 — Trong phòng: nhập nội dung ghi chú rồi nhấn Enter → thêm như bấm Gửi
- Ưu tiên: P2 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_69: dừng batch — page.waitForTimeout: Page crashed

### HKG_GCN_70 — chu_tri, thu_ky, ho_tro mỗi người thêm 1 ghi chú → mỗi người chỉ thấy ghi chú của mình
- Ưu tiên: P1 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_70: dừng batch — page.waitForTimeout: Page crashed

### HKG_GCN_71 — Trong phòng: ghi chú 1.000 ký tự → danh sách rút gọn kèm «Xem thêm», bấm hiện đủ
- Ưu tiên: P3 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_71: dừng batch — page.waitForTimeout: Page crashed

## NOT-RUN
### HKG_GCN_107 — thanh_vien gọi API đọc / sửa / xóa ghi chú của ho_tro → 4xx (kỳ vọng 403), KHÔNG 2xx
- Ưu tiên: P0 · nguyên nhân: GATE
- Thực tế: HKG_GCN_107: lane security / XSS — lượt này không gọi tên lane security.

### HKG_GCN_108 — thanh_vien gọi API tải tài liệu cá nhân chưa gửi của ho_tro → 4xx, KHÔNG 2xx
- Ưu tiên: P0 · nguyên nhân: GATE
- Thực tế: HKG_GCN_108: lane security / XSS — lượt này không gọi tên lane security.

### HKG_GCN_109 — thanh_vien gọi API Thu hồi / Xóa tài liệu cá nhân Chờ duyệt của ho_tro → 4xx; lỡ 2xx thì Failed
- Ưu tiên: P0 · nguyên nhân: GATE
- Thực tế: HKG_GCN_109: lane security / XSS — lượt này không gọi tên lane security.

### HKG_GCN_110 — thanh_vien gọi API Gửi duyệt tài liệu cá nhân vào phiên mình không là thành phần → 4xx
- Ưu tiên: P1 · nguyên nhân: GATE
- Thực tế: HKG_GCN_110: lane security / XSS — lượt này không gọi tên lane security.

### HKG_GCN_111 — Nội dung ghi chú chứa payload XSS → title không đổi khi hiện ở danh sách và khi «Xem thêm»
- Ưu tiên: P1 · nguyên nhân: GATE
- Thực tế: HKG_GCN_111: lane security / XSS — lượt này không gọi tên lane security.

### HKG_GCN_112 — Tên tài liệu cá nhân chứa payload XSS → không thực thi ở màn chờ, trong phòng và ở panel phiên của chu_tri sau khi gửi duyệt
- Ưu tiên: P1 · nguyên nhân: GATE
- Thực tế: HKG_GCN_112: lane security / XSS — lượt này không gọi tên lane security.

### HKG_GCN_113 — Chưa đăng nhập gọi API danh sách ghi chú → 401 / chuyển đăng nhập, không lộ dữ liệu
- Ưu tiên: P1 · nguyên nhân: GATE
- Thực tế: HKG_GCN_113: lane security / XSS — lượt này không gọi tên lane security.

### HKG_GCN_117 — thanh_vien gọi API đổi tên tài liệu cá nhân của ho_tro → 4xx (kỳ vọng 403), KHÔNG 2xx; tên của ho_tro giữ nguyên
- Ưu tiên: P0 · nguyên nhân: GATE
- Thực tế: HKG_GCN_117: lane security / XSS — lượt này không gọi tên lane security.

## Dọn dẹp
- (chưa)
- Sweeper: chưa

## Bài học UI / TC đề xuất
- Không thấy control mới ngoài bước đã có trong case.

## Sổ câu hỏi
- Không phát sinh câu mới ngoài Q đã ghi trong case.
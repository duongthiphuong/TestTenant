# Báo cáo kiểm thử — HKG · Trong phiên - Tài liệu (nửa sau)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: ?   | Tài khoản: admin_A, chu_tri, thu_ky, thanh_vien, ho_tro
- Thời điểm: 2026-10-14T08:17:09.427Z → 2026-10-14T08:18:13.756Z
- Run ID: 202610141517 | Môi trường: stag
- Tiến độ: 0 case · PASS 0 · FAIL 0 · BLOCKED 0 · NOT-RUN 0 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — self-test 10/10  ·  Vệ sinh dữ liệu: —  ·  Cổng môi trường: KHÔNG ĐẠT — không thêm được chủ đề
- Phân tầng: T2 (Playwright) · Lane: ui · security không chạy

## Giới hạn của phép đo này
- Không gồm HKG_TLP_01–70. Không bấm «Bắt đầu phiên». Không đổi vai trò. Không tạo bug ticket.
- ID đã có kết quả đo mới nhất: NOT-RUN, không đo lại.
- Case lane security / XSS / SQLi / IDOR và TLP_131, 132, 133, 134, 137: NOT-RUN.
- TLP_84 (100MB) và TLP_118 (Word 45–50MB): NOT-RUN — tải nặng lên server dùng chung, lượt này chưa được gọi tên.
- Case bắt buộc phiên «Đang diễn ra» (tiên quyết PRE_P / Q-HKG-106): BLOCKED, không đưa phiên sang trạng thái không xóa được.

## Dọn dẹp
- Phiên đã dọn: 3 · sạch 3 · CLEANUP_FAILED 0
- QA-AUTOTEST CANARY <RUN_ID>: sạch (deletes:403 → cancel:200 → deletes:204) left=0
- QA-AUTOTEST QTP_56 <RUN_ID>: sạch (deletes:403 → cancel:200 → deletes:204) left=0
- QA-AUTOTEST QTP_57 <RUN_ID>: sạch (deletes:403 → cancel:200 → deletes:204) left=0
- File thư viện QA-AUTOTEST đúng RUN_ID còn lại: chưa quét
- Phiên QA-AUTOTEST đúng RUN_ID còn lại (đọc lại): chưa quét

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Thư viện cá nhân dùng «Tài liệu của tôi», spec ghi «Thư mục gốc» | đối chiếu TLP_87, 120–123, 139 | chưa (chỉ ghi ở báo cáo lượt này) |
| L2 | Upload tệp trong phòng qua FileOperations trả 415 nếu còn — dựng tệp tiên quyết bằng form admin | TLP nửa sau | chưa |
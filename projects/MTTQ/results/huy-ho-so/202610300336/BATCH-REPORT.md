# Báo cáo kiểm thử — MTTQ · INT-07 Hủy hồ sơ nhập sai

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net (HTTP 200)
- Commit / phiên bản: kho QA `d36e2d4` + thay đổi chưa commit; phiên bản app không đọc được từ UI
- Thời điểm: 2026-10-30T03:36:32.975Z → 2026-10-30T03:37:55.084Z
- Tài khoản (alias): QA-AUTOTEST-ban-tinh (người hủy, D-09) · QA-AT-mttq-tinh (tạo hồ sơ) · các QA-AT-* trong case · admin_A (dọn)

- Run ID: 202610300336 | Môi trường: stag (UAT)
- Tiến độ: 2/2 · PASS 1 · FAIL 1 · BLOCKED 0 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — self-test 7/7 · canary API hủy: ĐẠT (HTTP 200 → /admin/Petitions/Detail/{id})
- Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 2 · Lane: ui 2 · security 0 (tắt — README §6)

## Giới hạn của phép đo này
- Người hủy là Ban dân chủ MTTQ theo D-09 (QA chốt 2026-10-02). Kết luận không áp cho cách hiểu «Ủy ban MTTQ hủy».
- Case «ghi nhận» (PENDING) để Blocked · SPEC kèm hành vi quan sát; sàn bị vi phạm thì Failed.
- Không chạy lane security (24–31) và case đổi cấu hình (39) trên UAT.
- «Lịch sử» đọc từ thân trang chi tiết + popup «Lịch sử xử lý chi tiết».

## FAIL
### INT07_18 — Không hủy được khi để trống ô Lý do; thông báo lỗi tiếng Việt
- Thực tế: Để trống: không hủy (đạt), nhưng trang KHÔNG có thông báo riêng — chỉ có bong bóng kiểm tra mặc định của trình duyệt (thuộc tính required). Chữ bong bóng do ngôn ngữ trình duyệt quyết định; Chromium headless hiện «(không có)». · hồ sơ KN-20261030-40693848
- Quan sát: Popup còn mở: true; request hủy gửi đi: 0; thông báo: «(không có)» (thông báo kiểm tra của trình duyệt)
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610300336/evidence/INT07_18/INT07_18__sau-bam-xac-nhan.png`

## BLOCKED

## PASS
### INT07_01 — MTTQ tỉnh hủy hồ sơ QT_TINH ở B1 với lý do «Nhập sai Cấp thụ lý, hồ sơ thuộc cấp xã»
- Thực tế: Ban DC tỉnh có nút «Hủy tiếp nhận» ở B1; hủy xong trạng thái «Đã hủy tiếp nhận», hồ sơ vẫn mở được, lịch sử có lý do nguyên văn. · hồ sơ KN-20261030-CCE8D439
- Quan sát: Nhãn nút xác nhận «Xác nhận hủy». Thông báo: «Lý do hủy: Nhập sai Cấp thụ lý, hồ sơ thuộc cấp xã». Sau hủy: Trạng thái «Đã hủy tiếp nhận», Giai đoạn «Đã hủy tiếp nhận», Đơn vị giữ «Ban dân chủ MTTQ tỉnh Cao Bằng». Có mặt trong danh sách: {"admin_Processing":true,"admin_Processing_daXoa":false,"admin_Following":false,"admin_Following_daXoa":false,"admin_All":true,"admin_All_daXoa":false,"ban_Processing":false,"ban_Processing_daXoa":false,"ban_Following":true,"ban_Following_daXoa":false,"ban_All":false,"ban_All_daXoa":false}
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610300336/evidence/INT07_01/INT07_01__sau-huy.png`

## Dọn dẹp
- Đã xóa sau từng case: 4 hồ sơ · xác minh sạch (có trong «đã xóa», không còn ở danh sách thường): 0 · CLEANUP_FAILED: [{"id":"3a249d0e-7c04-55ad-ae1f-f7a19b3901f3","del":404,"sach":false},{"id":"3a249d0f-4877-2692-7118-f1cbbc079652","del":404,"sach":false},{"id":"3a249d0e-7c04-55ad-ae1f-f7a19b3901f3","del":404,"sach":false},{"id":"3a249d0e-bf0b-4c07-f5f9-1cdfe10d5010","del":404,"sach":false}]
- Sweeper theo RUN_ID dọn thêm: 3 (có case dọn hụt) · còn sót: 3
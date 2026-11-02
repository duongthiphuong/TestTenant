# Báo cáo kiểm thử — MTTQ · INT-07 Hủy hồ sơ nhập sai

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net (HTTP 200)
- Commit / phiên bản: kho QA `d36e2d4` + thay đổi chưa commit; phiên bản app không đọc được từ UI
- Thời điểm: 2026-10-30T03:38:53.051Z → 2026-10-30T03:39:40.449Z
- Tài khoản (alias): QA-AUTOTEST-ban-tinh (người hủy, D-09) · QA-AT-mttq-tinh (tạo hồ sơ) · các QA-AT-* trong case · admin_A (dọn)

- Run ID: 202610300338 | Môi trường: stag (UAT)
- Tiến độ: 1/1 · PASS 0 · FAIL 1 · BLOCKED 0 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — self-test 7/7 · canary API hủy: ĐẠT (HTTP 200 → /admin/Petitions/Detail/{id})
- Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 1 · Lane: ui 1 · security 0 (tắt — README §6)

## Giới hạn của phép đo này
- Người hủy là Ban dân chủ MTTQ theo D-09 (QA chốt 2026-10-02). Kết luận không áp cho cách hiểu «Ủy ban MTTQ hủy».
- Case «ghi nhận» (PENDING) để Blocked · SPEC kèm hành vi quan sát; sàn bị vi phạm thì Failed.
- Không chạy lane security (24–31) và case đổi cấu hình (39) trên UAT.
- «Lịch sử» đọc từ thân trang chi tiết + popup «Lịch sử xử lý chi tiết».

## FAIL
### INT07_18 — Không hủy được khi để trống ô Lý do; thông báo lỗi tiếng Việt
- Thực tế: Để trống: không hủy (đạt), nhưng trang KHÔNG có thông báo riêng — chỉ có bong bóng kiểm tra mặc định của trình duyệt (thuộc tính required). Chữ bong bóng do ngôn ngữ trình duyệt quyết định; Chromium headless hiện «(không có)». · hồ sơ KN-20261030-86C961E2
- Quan sát: Popup còn mở: true; request hủy gửi đi: 0; thông báo: «(không có)» (thông báo kiểm tra của trình duyệt)
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610300338/evidence/INT07_18/INT07_18__sau-bam-xac-nhan.png`

## BLOCKED

## PASS

## Dọn dẹp
- Đã xóa sau từng case: 3 hồ sơ · xác minh sạch (có trong «đã xóa», không còn ở danh sách thường): 0 · CLEANUP_FAILED: [{"id":"3a249d10-9eb8-c870-4c1b-ec5c3f463ee8","del":404,"sach":false},{"id":"3a249d10-e19d-b67c-38af-ced95d0fbefa","del":404,"sach":false},{"id":"3a249d10-9eb8-c870-4c1b-ec5c3f463ee8","del":404,"sach":false}]
- Sweeper theo RUN_ID dọn thêm: 4 (có case dọn hụt) · còn sót: 4
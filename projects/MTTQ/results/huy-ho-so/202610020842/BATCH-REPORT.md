# Báo cáo kiểm thử — MTTQ · INT-07 Hủy hồ sơ nhập sai

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net (HTTP 200)
- Commit / phiên bản: kho QA `d36e2d4` + thay đổi chưa commit; phiên bản app không đọc được từ UI
- Thời điểm: 2026-10-02T08:42:03.276Z → 2026-10-02T08:43:48.734Z
- Tài khoản (alias): QA-AUTOTEST-ban-tinh (người hủy, D-09) · QA-AT-mttq-tinh (tạo hồ sơ) · các QA-AT-* trong case · admin_A (dọn)

- Run ID: 202610020842 | Môi trường: stag (UAT)
- Tiến độ: 5/5 · PASS 3 · FAIL 1 · BLOCKED 1 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — self-test 6/6 · canary API hủy: ĐẠT (HTTP 200 → /admin/Petitions/Detail/{id})
- Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 5 · Lane: ui 5 · security 0 (tắt — README §6)

## Giới hạn của phép đo này
- Người hủy là Ban dân chủ MTTQ theo D-09 (QA chốt 2026-10-02). Kết luận không áp cho cách hiểu «Ủy ban MTTQ hủy».
- Case «ghi nhận» (PENDING) để Blocked · SPEC kèm hành vi quan sát; sàn bị vi phạm thì Failed.
- Không chạy lane security (24–31) và case đổi cấu hình (39) trên UAT.
- «Lịch sử» đọc từ thân trang chi tiết + popup «Lịch sử xử lý chi tiết».

## FAIL
### INT07_18 — Không hủy được khi để trống ô Lý do; thông báo lỗi tiếng Việt
- Thực tế: Thông báo khi để trống không phải tiếng Việt: «Please fill out this field.»
- Quan sát: Popup còn mở: true; request hủy gửi đi: 0; thông báo: «Please fill out this field.» (thông báo kiểm tra của trình duyệt)
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020842/evidence/INT07_18/INT07_18__sau-bam-xac-nhan.png`

## BLOCKED
### INT07_62 · SPEC — Hồ sơ đã hủy ở danh sách nội bộ: duyệt đủ hai chế độ xem, «Xem hồ sơ đã xóa» và lọc trạng thái
- Thực tế: Hồ sơ đã hủy (INT07_01) có mặt: {"admin_Processing":true,"admin_Processing_daXoa":false,"admin_Following":false,"admin_Following_daXoa":false,"admin_All":true,"admin_All_daXoa":false,"ban_Processing":false,"ban_Processing_daXoa":false,"ban_Following":true,"ban_Following_daXoa":false,"ban_All":false,"ban_All_daXoa":false} — sàn đạt (còn trong hệ thống); vị trí chờ Q-MTTQ-108

## PASS
### INT07_01 — MTTQ tỉnh hủy hồ sơ QT_TINH ở B1 với lý do «Nhập sai Cấp thụ lý, hồ sơ thuộc cấp xã»
- Thực tế: Ban DC tỉnh có nút «Hủy tiếp nhận» ở B1; hủy xong trạng thái «Đã hủy tiếp nhận», hồ sơ vẫn mở được, lịch sử có lý do nguyên văn.
- Quan sát: Nhãn nút xác nhận «Xác nhận hủy». Thông báo: «Lý do hủy: Nhập sai Cấp thụ lý, hồ sơ thuộc cấp xã». Sau hủy: Trạng thái «Đã hủy tiếp nhận», Giai đoạn «Đã hủy tiếp nhận», Đơn vị giữ «Ban dân chủ MTTQ tỉnh Cao Bằng». Có mặt trong danh sách: {"admin_Processing":true,"admin_Processing_daXoa":false,"admin_Following":false,"admin_Following_daXoa":false,"admin_All":true,"admin_All_daXoa":false,"ban_Processing":false,"ban_Processing_daXoa":false,"ban_Following":true,"ban_Following_daXoa":false,"ban_All":false,"ban_All_daXoa":false}
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020842/evidence/INT07_01/INT07_01__sau-huy.png`
### INT07_08 — Popup hủy mở ra: ô Lý do ở trạng thái mặc định
- Thực tế: Ô Lý do trống, enable, nhập được; đóng popup hồ sơ giữ trạng thái cũ.
- Quan sát: Nhãn: ["Lý do hủy","Chi tiết lý do *"]; focus mặc định: DIV#modalCancel; nút xác nhận khi ô trống: enable; ô nhiều dòng (textarea); required=true [ASSUMPTION dấu *; PENDING Q-MTTQ-117, 111]
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020842/evidence/INT07_08/INT07_08__popup-mac-dinh.png`
### INT07_21 — Server từ chối request hủy có lý do rỗng khi bỏ qua kiểm tra giao diện [api-friendly]
- Thực tế: Gửi lý do rỗng: HTTP 200 → /admin/Petitions/Detail/{id}?handler=Cancel; trạng thái sau: «Mới tiếp nhận» — server từ chối, hồ sơ không đổi.
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020842/results.json`

## Dọn dẹp
- Đã xóa sau từng case: 6 hồ sơ · xác minh sạch (có trong «đã xóa», không còn ở danh sách thường): 6
- Sweeper theo RUN_ID dọn thêm: 0 · còn sót: 0
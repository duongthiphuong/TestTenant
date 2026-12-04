# Báo cáo kiểm thử — HKG Phiếu danh sách và form (nửa đầu)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net/admin/votings/surveys · bundle: https://imeeting.ddns.net/assets/app-D2NDhJPC.js · repo d9d803e
- Tài khoản (alias): admin_A, chu_tri · RUN_ID 202612032002
- Thời điểm: 2026-12-03T13:02:58.138Z → 2026-12-03T13:06:15.180Z
- Cổng dụng cụ đo: ĐẠT — self-test 29/29 · Cổng môi trường: ĐẠT — đăng nhập admin_A và chu_tri, mở danh sách phiếu, OData SurveyList 2xx
- Script: projects/HKG/run-w5-plq-b.js + w5-handlers-plq-b.js + w5-lib.js
- Vệ sinh dữ liệu: vệ sinh dữ liệu: SẠCH (5 mẫu)

- Tiến độ: 5 case · PASS 1 · FAIL 0 · BLOCKED 4 · OBSERVED 0 · NOT-RUN 0

## Giới hạn của phép đo này
- Phạm vi: HKG_PLQ_01…60. Lane security không chạy.
- Không bấm «Bắt đầu phiên». Không đổi vai trò trên UI. Đăng nhập sẵn admin_A và chu_tri.
- ID đã có handler chỗ khác hoặc đã có kết quả đo mới nhất thì không chạy lại trong lượt này.
- FAIL là Potential Failure (E-05), chưa phải bug. Không tạo ticket.

## FAIL (0)
## BLOCKED (4)
### HKG_PLQ_77 (P2) — File .mp4 trên form phiếu → bị chặn, không thêm vào danh sách
- blockedCause: TOOL
- Thiếu fixture valid/valid_mp4_dummy.mp4 và máy không có ffmpeg
- Bằng chứng: results/w5-plq-b-2026-12-03T13-02-58/evidence/PLQ_77/PLQ_77__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên còn 0

### HKG_PLQ_82 (P2) — Vừa tải file là xem/tải được; tải từ danh sách và trình xem → đúng tên, mở được
- blockedCause: TOOL
- ✓ Hoàn thành được — Tạo phiếu lấy ý kiến thành công
- Lỗi dụng cụ đo: The "path" argument must be of type string. Received undefined
- Bằng chứng: results/w5-plq-b-2026-12-03T13-02-58/evidence/PLQ_82/PLQ_82__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

### HKG_PLQ_83 (P3) — Trình xem có nút X; Toàn màn hình → Thu nhỏ → X đóng được
- blockedCause: TOOL
- ✗ Có nút «Toàn màn hình» — (không nút)
- ✗ Có «Thu nhỏ»
- ✓ Đóng trình xem, form phiếu còn
- Lỗi dụng cụ đo: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: results/w5-plq-b-2026-12-03T13-02-58/evidence/PLQ_83/PLQ_83__xem.png ; results/w5-plq-b-2026-12-03T13-02-58/evidence/PLQ_83/PLQ_83__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên còn 0

### HKG_PLQ_87 (P3) — Thêm / nhân bản / xóa vấn đề trong form phiếu được như form mẫu (smoke)
- blockedCause: TOOL
- ✓ Có Vấn đề 2
- ✗ Nhân bản ra Vấn đề 3
- ✓ Xóa vấn đề giữa, còn 2 vấn đề — đếm nhãn 2
- Lỗi dụng cụ đo: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: results/w5-plq-b-2026-12-03T13-02-58/evidence/PLQ_87/PLQ_87__con-2.png ; results/w5-plq-b-2026-12-03T13-02-58/evidence/PLQ_87/PLQ_87__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên còn 0

## OBSERVED (0)
## PASS (1)
PLQ_81

## NOT-RUN (0)

## Bài học UI / TC đề xuất
| L1 | Nút «Thêm mới» có aria-label «Thêm»; «Tìm kiếm nâng cao» có aria-label «Lọc». | | chưa |
| L2 | Dropdown trạng thái hiện «Bản Nháp» và «Công bố», không phải «Bản nháp» / «Đã công bố». | | chưa |
| L3 | Thanh danh sách không có nút «Xóa» riêng; Xóa nằm trên từng dòng. | | chưa |
## Dọn dẹp
- Đã chạy sweeper theo RUN_ID 202612032002 sau từng case và cuối batch.
- Đọc lại còn: phiếu 0 · mẫu 0 · phiên 0

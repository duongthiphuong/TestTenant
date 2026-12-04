# Báo cáo kiểm thử — HKG Phiếu danh sách và form (nửa đầu)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net/admin/votings/surveys · bundle: https://imeeting.ddns.net/assets/app-D2NDhJPC.js · repo c76397d
- Tài khoản (alias): admin_A, chu_tri · RUN_ID 202612041307
- Thời điểm: 2026-12-04T06:07:18.571Z → 2026-12-04T06:09:20.132Z
- Cổng dụng cụ đo: ĐẠT — self-test 29/29 · Cổng môi trường: ĐẠT — đăng nhập admin_A và chu_tri, mở danh sách phiếu, OData SurveyList 2xx
- Script: projects/HKG/run-w5-plq-a.js + w5-handlers-plq-a.js + w5-lib.js
- Vệ sinh dữ liệu: vệ sinh dữ liệu: SẠCH (1 mẫu)

- Tiến độ: 1 case · PASS 0 · FAIL 0 · BLOCKED 1 · OBSERVED 0 · NOT-RUN 0

## Giới hạn của phép đo này
- Phạm vi: HKG_PLQ_01…60. Lane security không chạy.
- Không bấm «Bắt đầu phiên». Không đổi vai trò trên UI. Đăng nhập sẵn admin_A và chu_tri.
- ID đã có handler chỗ khác hoặc đã có kết quả đo mới nhất thì không chạy lại trong lượt này.
- FAIL là Potential Failure (E-05), chưa phải bug. Không tạo ticket.

## FAIL (0)
## BLOCKED (1)
### HKG_PLQ_28 (P2) — Nơi sử dụng «Độc lập» / theo tên phiên → đúng phiếu
- blockedCause: TOOL
- Lỗi dụng cụ đo: locator.fill: Timeout 30000ms exceeded.
- Bằng chứng: results/w5-plq-a-2026-12-04T06-07-18/evidence/PLQ_28/PLQ_28__sau-gan.png ; results/w5-plq-a-2026-12-04T06-07-18/evidence/PLQ_28/PLQ_28__loi.png
- Dọn dẹp: phiếu/mẫu xóa 3, còn 0; phiên còn 0

## OBSERVED (0)
## PASS (0)
—

## NOT-RUN (0)

## Bài học UI / TC đề xuất
| L1 | Nút «Thêm mới» có aria-label «Thêm»; «Tìm kiếm nâng cao» có aria-label «Lọc». | | chưa |
| L2 | Dropdown trạng thái hiện «Bản Nháp» và «Công bố», không phải «Bản nháp» / «Đã công bố». | | chưa |
| L3 | Thanh danh sách không có nút «Xóa» riêng; Xóa nằm trên từng dòng. | | chưa |
## Dọn dẹp
- Đã chạy sweeper theo RUN_ID 202612041307 sau từng case và cuối batch.
- Đọc lại còn: phiếu 0 · mẫu 0 · phiên 0

# Báo cáo kiểm thử — HKG Phiếu danh sách và form (nửa đầu)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net/admin/votings/surveys · bundle: https://hopkhonggiay.ddns.net/assets/app-BSwNv51O.js · repo 0e6f1b3
- Tài khoản (alias): admin_A, chu_tri · RUN_ID 202610221615
- Thời điểm: 2026-10-22T09:15:37.276Z → 2026-10-22T09:16:41.616Z
- Cổng dụng cụ đo: ĐẠT — self-test 29/29 · Cổng môi trường: ĐẠT — đăng nhập admin_A và chu_tri, mở danh sách phiếu, OData SurveyList 2xx
- Script: projects/HKG/run-w5-plq-a.js + w5-handlers-plq-a.js + w5-lib.js
- Vệ sinh dữ liệu: vệ sinh dữ liệu: SẠCH (1 mẫu)

- Tiến độ: 1 case · PASS 0 · FAIL 1 · BLOCKED 0 · OBSERVED 0 · NOT-RUN 0

## Giới hạn của phép đo này
- Phạm vi: HKG_PLQ_01…60. Lane security không chạy.
- Không bấm «Bắt đầu phiên». Không đổi vai trò trên UI. Đăng nhập sẵn admin_A và chu_tri.
- ID đã có handler chỗ khác hoặc đã có kết quả đo mới nhất thì không chạy lại trong lượt này.
- FAIL là Potential Failure (E-05), chưa phải bug. Không tạo ticket.

## FAIL (1)
### HKG_PLQ_121 (P1) — Sau Hoàn thành (form ở `command=Edit`) bấm «Hủy» → form đóng, phiếu vẫn «Hoạt động», dữ liệu giữ nguyên
- ✓ Hoàn thành tạo phiếu — Tạo phiếu biểu quyết thành công
- ✓ Form đóng và không có request sửa/xóa phiếu sau Hủy — không có request survey
- ✓ Một dòng Độc lập và Hoạt động —  | QA-AUTOTEST PLQ_121 202610221615 | admin | 22/10/2026 16:16 | Độc lập | Hoạt động | 
- ✗ Mở lại giữ tiêu đề, 1 giờ 0 phút, vấn đề 1, chủ trì và thành viên — tiêu đề «QA-AUTOTEST PLQ_121 202610221615» · 1 giờ  phút · «QA vấn đề 1 PLQ_121»
- Bằng chứng: results/w5-plq-a-2026-10-22T09-15-37/evidence/PLQ_121/PLQ_121__sau-hoan-thanh.png ; results/w5-plq-a-2026-10-22T09-15-37/evidence/PLQ_121/PLQ_121__sau-huy.png ; results/w5-plq-a-2026-10-22T09-15-37/evidence/PLQ_121/PLQ_121__danh-sach.png ; results/w5-plq-a-2026-10-22T09-15-37/evidence/PLQ_121/PLQ_121__mo-lai.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

## BLOCKED (0)
## OBSERVED (0)
## PASS (0)
—

## NOT-RUN (0)

## Bài học UI / TC đề xuất
| L1 | Nút «Thêm mới» có aria-label «Thêm»; «Tìm kiếm nâng cao» có aria-label «Lọc». | | chưa |
| L2 | Dropdown trạng thái hiện «Bản Nháp» và «Công bố», không phải «Bản nháp» / «Đã công bố». | | chưa |
| L3 | Thanh danh sách không có nút «Xóa» riêng; Xóa nằm trên từng dòng. | | chưa |
## Dọn dẹp
- Đã chạy sweeper theo RUN_ID 202610221615 sau từng case và cuối batch.
- Đọc lại còn: phiếu 0 · mẫu 0 · phiên 0

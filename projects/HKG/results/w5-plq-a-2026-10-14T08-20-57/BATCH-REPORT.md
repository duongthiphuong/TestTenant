# Báo cáo kiểm thử — HKG Phiếu danh sách và form (nửa đầu) (đang chạy)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net/admin/votings/surveys · bundle: https://hopkhonggiay.ddns.net/assets/app-DGInWKRp.js · repo bddf120
- Tài khoản (alias): admin_A, chu_tri · RUN_ID 202610141520
- Thời điểm: 2026-10-14T08:20:57.832Z → 2026-10-14T08:38:11.104Z
- Cổng dụng cụ đo: ĐẠT — self-test 29/29 · Cổng môi trường: ĐẠT — đăng nhập admin_A và chu_tri, mở danh sách phiếu, OData SurveyList 2xx
- Script: projects/HKG/run-w5-plq-a.js + w5-handlers-plq-a.js + w5-lib.js
- Vệ sinh dữ liệu: ?

- Tiến độ: 18 case · PASS 8 · FAIL 5 · BLOCKED 5 · OBSERVED 0 · NOT-RUN 0

## Giới hạn của phép đo này
- Phạm vi: HKG_PLQ_01…60. Lane security không chạy.
- Không bấm «Bắt đầu phiên». Không đổi vai trò trên UI. Đăng nhập sẵn admin_A và chu_tri.
- ID đã có handler chỗ khác hoặc đã có kết quả đo mới nhất thì không chạy lại trong lượt này.
- FAIL là Potential Failure (E-05), chưa phải bug. Không tạo ticket.
- Để ngoài lượt: HKG_PLQ_01 (đã có handler) · HKG_PLQ_02 (đã có handler) · HKG_PLQ_03 (đã có handler) · HKG_PLQ_09 (đã có handler) · HKG_PLQ_11 (đã có handler) · HKG_PLQ_12 (đã có handler) · HKG_PLQ_14 (đã có handler) · HKG_PLQ_15 (đã có handler) · HKG_PLQ_16 (đã có handler) · HKG_PLQ_42 (đã có handler)

## FAIL (5)
### HKG_PLQ_08 (P2) — Mặc định lưới: cột, nút, ô «Tìm theo tiêu đề phiếu», lọc Trạng thái, «Tìm kiếm nâng cao»
- ✓ Tiêu đề trang «Danh sách phiếu lấy ý kiến» — admin | [email] | Danh sách phiếu lấy ý kiến
- ✓ Cột Tiêu đề · Người tạo · Thời gian tạo · Nơi sử dụng · Trạng thái · Hành động — ["Tiêu đề","Người tạo","Thời gian tạo","Nơi sử dụng","Trạng thái","Hành động"]
- ✓ Nút «Làm mới», «Thêm mới», «Tìm kiếm nâng cao» — Đăng xuất · Đóng menu · Thông báo · Làm mới · Thêm mới · Tìm kiếm nâng cao
- ✗ Nút «Xóa» trên thanh (ngoài nút từng dòng) — Đăng xuất · Đóng menu · Thông báo · Làm mới · Thêm mới · Tìm kiếm nâng cao
- ✓ Ô «Tìm theo tiêu đề phiếu» và ô lọc «Trạng thái»
- · Lọc trạng thái chọn nhiều giá trị (chưa chấm — chưa có trong khảo sát) — ô #statuses là select thường, chưa thấy chọn nhiều ở bước này
- Bằng chứng: results/w5-plq-a-2026-10-14T08-20-57/evidence/PLQ_08/PLQ_08__luoi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

### HKG_PLQ_17 (P1) — chu_tri là người điều hành phiếu Hoạt động độc lập do admin_A tạo: ghi nhận nút ở lưới của chu_tri (spec: Xem 
- ✗ chu_tri thấy phiếu mình điều hành — không có dòng
- · Nút dòng của người điều hành (Q-HKG-180 — chép, không chấm lệch spec) — không có dòng
- Bằng chứng: results/w5-plq-a-2026-10-14T08-20-57/evidence/PLQ_17/PLQ_17__chu-tri.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

### HKG_PLQ_20 (P2) — Tìm chuỗi con «<RUN_ID>» → mọi phiếu chứa chuỗi
- ✗ Có cả A và B — 0 dòng
- ✗ Mọi dòng chứa chuỗi tìm — 0 dòng lạ
- Bằng chứng: results/w5-plq-a-2026-10-14T08-20-57/evidence/PLQ_20/PLQ_20__chuoi-con.png
- Dọn dẹp: phiếu/mẫu xóa 2, còn 0; phiên còn 0

### HKG_PLQ_24 (P1) — Lọc Trạng thái «Đang biểu quyết» → chỉ phiếu đang biểu quyết; thêm «Hoạt động» → hợp hai trạng thái
- ✗ Lọc Đang biểu quyết: chỉ B — QA-AUTOTEST PLQ_24 202610141520 B admin 14/10/2026 15:36 Độc || QA-AUTOTEST PLQ_24 202610141520 A admin 14/10/2026 15:36 Độc
- · Chọn thêm «Hoạt động» (chưa chấm — khảo sát chưa thấy chọn nhiều) — multiple=true · đang chọn ["Hoạt động","Đang biểu quyết","+ 1 ..."] · 2 dòng
- Bằng chứng: results/w5-plq-a-2026-10-14T08-20-57/evidence/PLQ_24/PLQ_24__dang.png ; results/w5-plq-a-2026-10-14T08-20-57/evidence/PLQ_24/PLQ_24__them-hoat-dong.png
- Dọn dẹp: phiếu/mẫu xóa 3, còn 0; phiên còn 0

### HKG_PLQ_26 (P2) — Tìm kiếm nâng cao: Người tạo = admin_A → chỉ phiếu admin_A tạo
- ✗ Có phiếu vừa tạo
- ✗ Mọi dòng cùng Người tạo với phiếu vừa tạo — 0 dòng · người tạo QA-AUTOTEST PLQ_26 202610141520
- Bằng chứng: results/w5-plq-a-2026-10-14T08-20-57/evidence/PLQ_26/PLQ_26__loc-nguoi-tao.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

## BLOCKED (5)
### HKG_PLQ_04 (P1) — Người tạo phiếu không có quyền Xem tất cả → chỉ thấy phiếu mình tạo hoặc được gán điều hành
- blockedCause: ACCOUNT
- Chưa có tài khoản bị bỏ đúng một quyền phiếu (Q-HKG-167). Các alias đang có: admin_A, chu_tri, ho_tro, thu_ky, thanh_vien, quan_ly — không tài khoản nào khớp tiên quyết «có quyền này, thiếu đúng quyền kia». Không bịa tài khoản.
- Bằng chứng: results/w5-plq-a-2026-10-14T08-20-57/evidence/PLQ_04/PLQ_04__khong-co-tai-khoan-chia-quyen.png ; results/w5-plq-a-2026-10-14T08-20-57/evidence/PLQ_04/PLQ_04__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên còn 0

### HKG_PLQ_05 (P2) — Không có quyền Tạo phiếu → không có Thêm mới / Sao chép
- blockedCause: ACCOUNT
- Chưa có tài khoản bị bỏ đúng một quyền phiếu (Q-HKG-167). Các alias đang có: admin_A, chu_tri, ho_tro, thu_ky, thanh_vien, quan_ly — không tài khoản nào khớp tiên quyết «có quyền này, thiếu đúng quyền kia». Không bịa tài khoản.
- Bằng chứng: results/w5-plq-a-2026-10-14T08-20-57/evidence/PLQ_05/PLQ_05__khong-co-tai-khoan-chia-quyen.png ; results/w5-plq-a-2026-10-14T08-20-57/evidence/PLQ_05/PLQ_05__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên còn 0

### HKG_PLQ_06 (P1) — Không có quyền Sửa và không phải người tạo → không có icon Sửa ở mọi trạng thái
- blockedCause: ACCOUNT
- Chưa có tài khoản bị bỏ đúng một quyền phiếu (Q-HKG-167). Các alias đang có: admin_A, chu_tri, ho_tro, thu_ky, thanh_vien, quan_ly — không tài khoản nào khớp tiên quyết «có quyền này, thiếu đúng quyền kia». Không bịa tài khoản.
- Bằng chứng: results/w5-plq-a-2026-10-14T08-20-57/evidence/PLQ_06/PLQ_06__khong-co-tai-khoan-chia-quyen.png ; results/w5-plq-a-2026-10-14T08-20-57/evidence/PLQ_06/PLQ_06__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên còn 0

### HKG_PLQ_07 (P2) — Không có quyền Xóa phiếu → không có icon Xóa và nút Xóa
- blockedCause: ACCOUNT
- Chưa có tài khoản bị bỏ đúng một quyền phiếu (Q-HKG-167). Các alias đang có: admin_A, chu_tri, ho_tro, thu_ky, thanh_vien, quan_ly — không tài khoản nào khớp tiên quyết «có quyền này, thiếu đúng quyền kia». Không bịa tài khoản.
- Bằng chứng: results/w5-plq-a-2026-10-14T08-20-57/evidence/PLQ_07/PLQ_07__khong-co-tai-khoan-chia-quyen.png ; results/w5-plq-a-2026-10-14T08-20-57/evidence/PLQ_07/PLQ_07__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên còn 0

### HKG_PLQ_13 (P1) — Phiếu Hoạt động gắn phiên: không có Chạy phiếu ở lưới `/admin/votings/surveys`
- blockedCause: ENV
- ✗ Setup gắn phiếu vào phiên — Active · Độc lập
- Không gắn được phiếu vào phiên nên không đọc được nút dòng phiếu gắn phiên
- Bằng chứng: results/w5-plq-a-2026-10-14T08-20-57/evidence/PLQ_13/PLQ_13__sau-gan-phien.png ; results/w5-plq-a-2026-10-14T08-20-57/evidence/PLQ_13/PLQ_13__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

## OBSERVED (0)
## PASS (8)
PLQ_10 · PLQ_18 · PLQ_19 · PLQ_21 · PLQ_22 · PLQ_23 · PLQ_25 · PLQ_27

## NOT-RUN (0)

## Bài học UI / TC đề xuất
| L1 | Nút «Thêm mới» có aria-label «Thêm»; «Tìm kiếm nâng cao» có aria-label «Lọc». | | chưa |
| L2 | Dropdown trạng thái hiện «Bản Nháp» và «Công bố», không phải «Bản nháp» / «Đã công bố». | | chưa |
| L3 | Thanh danh sách không có nút «Xóa» riêng; Xóa nằm trên từng dòng. | | chưa |
> **INVALIDATED (E-04).** Phép đo không đáng tin. Không trích số ở file này sang báo cáo khác.
> HKG_PLP_29 trùng byte case liền trước · HKG_PLP_30 trùng byte case liền trước · HKG_PLP_02 trùng byte case liền trước · HKG_PLP_19 trùng byte case liền trước · HKG_PLP_20 trùng byte case liền trước · HKG_PLP_22 trùng byte case liền trước · HKG_PLP_23 trùng byte case liền trước · HKG_PLP_27 trùng byte case liền trước · HKG_PLP_28 trùng byte case liền trước · HKG_PLP_31 trùng byte case liền trước · HKG_PLP_34 trùng byte case liền trước · HKG_PLP_37 trùng byte case liền trước · HKG_PLP_38 trùng byte case liền trước · HKG_PLP_39 trùng byte case liền trước · HKG_PLP_40 trùng byte case liền trước · HKG_PLP_41 trùng byte case liền trước · HKG_PLP_06 chuỗi mẫu «» · HKG_PLP_11 chuỗi mẫu «» · HKG_PLP_24 chuỗi mẫu «» · HKG_PLP_07 chuỗi mẫu «» · HKG_PLP_07 chuỗi mẫu «» · HKG_PLP_07 chuỗi mẫu «» · HKG_PLP_03 chuỗi mẫu «»

# Báo cáo kiểm thử — HKG phiếu trong phiên (PLP)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net · bundle: https://hopkhonggiay.ddns.net/assets/app-DGInWKRp.js · repo bddf120
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, nguoi_uy_quyen, nguoi_duyet_tl · RUN_ID 202610141749
- Thời điểm: 2026-10-14T10:49:21.463Z → 2026-10-14T11:20:43.753Z
- Cổng dụng cụ đo: ĐẠT — vệ sinh 29/29 · chấm 6/6 · Cổng môi trường: ĐẠT — đúng hệ https://hopkhonggiay.ddns.net, canary phiên Công bố tạo rồi xóa (còn 0)
- Vệ sinh dữ liệu: INVALIDATED
- Script: projects/HKG/run-w5-plp.js + w5-handlers-plp.js

- Tiến độ: 54/54 · PASS 2 · FAIL 9 · BLOCKED 29 · OBSERVED 0 · NOT-RUN 14

## Giới hạn của phép đo này
- Không chạy HKG_PLP_59, PLP_60, PLP_62, PLP_63 và mọi case [security].
- Không chạy lại case đã có kết quả đo (không tính NOT-RUN): HKG_PLP_08, HKG_PLP_16, HKG_PLP_35, HKG_PLP_36, HKG_PLP_46, HKG_PLP_47, HKG_PLP_48.
- Không bấm «Bắt đầu phiên».
- Q-HKG-182 chỉ được trích khi đã tới bước «Chạy phiếu» lúc phiên còn Công bố mà build chặn. Không gắn được phiếu vào phiên thì là ENV, không phải câu trả lời cho Q-HKG-182.
- FAIL là Potential Failure (E-05), chưa phải bug, không tạo ticket (H-02).

## Case kẹt Q-HKG-182
- Không có case nào bị chặn đúng ở bước Chạy phiếu khi phiên Công bố.

## FAIL (9)
### HKG_PLP_06 (P2) — Ngăn kéo «Chọn từ danh sách phiếu»: ô Tìm kiếm, thẻ có ô tick, nút Xác nhận · Hủy
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✓ Tiêu đề ngăn kéo «Chọn từ danh sách phiếu» — Chọn từ danh sách phiếu QA-AUTOTEST PLP_06 202610141749 DL Thời gian chỉnh sửa: 14/10/2026 - Người tạo: admin Biểu quyết: Kế hoạch thanh tra liên ngành — [DEMO-5] Đang diễn ra — Ph
- ✓ Có ô tìm, nút «Xác nhận» và «Hủy»
- ✗ Thẻ phiếu có ô tick — QA-AUTOTEST PLP_06 202610141749 DL
- ✗ «Hủy» đóng ngăn kéo
- Bằng chứng: results/w5-plp-2026-10-14T10-49-20/evidence/PLP_06/PLP_06__ngan-keo.png ; results/w5-plp-2026-10-14T10-49-20/evidence/PLP_06/PLP_06__sau-huy.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_09 (P3) — Bấm vào tiêu đề thẻ → ô tick được chọn
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Bấm tiêu đề thì ô tick được chọn
- ✗ Bấm lại tiêu đề thì bỏ chọn
- Bằng chứng: results/w5-plp-2026-10-14T10-49-20/evidence/PLP_09/PLP_09__tick-bang-tieu-de.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_13 (P1) — Xác nhận phiếu nhưng đóng form phiên không Lưu → phiếu vẫn «Độc lập»
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Xác nhận: phiếu hiện ở lưới tab — Tiêu đề Loại phiên họp Thời gian bắt đầu Thời gian kết thúc Địa điểm Trạng thái Hành động QA-AUTOTEST PLP_13 202610141749 QA-AUTOTEST-FIX-LOAI-W2 09:00 15/10/20
- ✓ Không Lưu phiên: Nơi sử dụng vẫn «Độc lập» — Độc lập
- ✓ Mở lại tab: không còn phiếu — Tiêu đề Loại phiên họp Thời gian bắt đầu Thời gian kết thúc Địa điểm Trạng thái Hành động QA-AUTOTEST PLP_13 20261014174
- Bằng chứng: results/w5-plp-2026-10-14T10-49-20/evidence/PLP_13/PLP_13__sau-xac-nhan.png ; results/w5-plp-2026-10-14T10-49-20/evidence/PLP_13/PLP_13__mo-lai.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_03 (P2) — Tìm trong tab: tiêu đề đầy đủ / chuỗi con / không tồn tại
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên thành công — Tạo phiếu biểu quyết thất bại. Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn! | Cập nhật phiên họp thất bại
- ✗ Tìm đúng P1: chỉ P1 — Tiêu đề Loại phiên họp Thời gian bắt đầu Thời gian kết thúc Địa điểm Trạng thái Hành động QA-AUTOTEST PLP_03 202610141749 QA-AUTOTEST-FIX-LOAI-W2 09:00 15/10/2026 11:00 15/10/2026 
- ✗ Chuỗi con: cả P1 và P2
- ✓ Không tồn tại: lưới không có hai phiếu
- Bằng chứng: results/w5-plp-2026-10-14T10-49-20/evidence/PLP_03/PLP_03__tim-p1.png ; results/w5-plp-2026-10-14T10-49-20/evidence/PLP_03/PLP_03__tim-trong.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_10 (P2) — Tick 2 phiếu → Xác nhận → cả 2 vào lưới
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Cả DL1 và DL2 ở lưới tab — Tiêu đề Loại phiên họp Thời gian bắt đầu Thời gian kết thúc Địa điểm Trạng thái Hành động QA-AUTOTEST PLP_10 202610141749 QA-AUTOTEST-FIX-LOAI-W2 09:00 15/10/2026 11:00 15/10/2026 Phòng họp Chuyển đổi
- ✓ Lưu phiên thành công — Cập nhật phiên họp thành công
- ✗ Nơi sử dụng của phiếu đã chọn là phiên — Độc lập · Độc lập
- Bằng chứng: results/w5-plp-2026-10-14T10-49-20/evidence/PLP_10/PLP_10__hai-phieu.png
- Dọn dẹp: phiếu/mẫu xóa 2, còn 0; phiên dọn 1, còn 0

### HKG_PLP_26 (P1) — Chỉnh sửa phiếu Hoạt động từ tab → đổi tiêu đề → Lưu phiên → lưới đổi
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✓ Toast «Tạo phiếu biểu quyết thành công» — Tạo phiếu biểu quyết thành công
- ✗ Toast «Cập nhật phiên họp thành công» — Cập nhật phiên họp thất bại
- ✗ Nơi sử dụng «Phiên họp: <tên phiên>» — Active · Độc lập
- Bằng chứng: results/w5-plp-2026-10-14T10-49-20/evidence/PLP_26/PLP_26__sau-luu.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_29 (P2) — Sao chép phiếu trong tab → phiếu mới thuộc cùng phiên
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✓ Toast «Tạo phiếu biểu quyết thành công» — Tạo phiếu biểu quyết thành công
- ✗ Toast «Cập nhật phiên họp thành công» — Cập nhật phiên họp thất bại
- ✗ Nơi sử dụng «Phiên họp: <tên phiên>» — Active · Độc lập
- Bằng chứng: results/w5-plp-2026-10-14T10-49-20/evidence/PLP_29/PLP_29__sau-luu.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_30 (P1) — Xóa phiếu khỏi phiên → mất khỏi tab; ở `/admin/votings/surveys` phiếu còn, Nơi sử dụng «Độc lập»
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✓ Toast «Tạo phiếu biểu quyết thành công» — Tạo phiếu biểu quyết thành công
- ✗ Toast «Cập nhật phiên họp thành công» — Cập nhật phiên họp thất bại
- ✗ Nơi sử dụng «Phiên họp: <tên phiên>» — Active · Độc lập
- Bằng chứng: results/w5-plp-2026-10-14T10-49-20/evidence/PLP_30/PLP_30__sau-luu.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_55 (P1) — Xóa phiên có phiếu Hoạt động → phiếu còn ở `/admin/votings/surveys`, Nơi sử dụng «Độc lập»
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✓ Toast «Tạo phiếu biểu quyết thành công» — Tạo phiếu biểu quyết thành công
- ✗ Toast «Cập nhật phiên họp thành công» — Cập nhật phiên họp thất bại
- ✗ Nơi sử dụng «Phiên họp: <tên phiên>» — Active · Độc lập
- Bằng chứng: results/w5-plp-2026-10-14T10-49-20/evidence/PLP_55/PLP_55__sau-luu.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

## BLOCKED (29)
### HKG_PLP_04 (P2) — Form Tạo mới phiên (chưa lưu lần nào) → ghi nhận có tab Phiếu không, thêm phiếu trước khi lưu phiên được không
- blockedCause: TOOL
- · Tab trên form tạo phiên chưa lưu — Thông tin phiên họp | Nội dung phiên họp | Tài liệu | Phiếu lấy ý kiến | Sơ đồ chỗ ngồi
- · Mở form phiếu khi phiên chưa lưu — mở được
- Lỗi dụng cụ đo: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: results/w5-plp-2026-10-14T10-49-20/evidence/PLP_04/PLP_04__form-tao-moi.png ; results/w5-plp-2026-10-14T10-49-20/evidence/PLP_04/PLP_04__form-phieu-chua-co-id.png ; results/w5-plp-2026-10-14T10-49-20/evidence/PLP_04/PLP_04__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLP_12 (P2) — Tick → Hủy / X → không thêm phiếu nào
- blockedCause: TOOL
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✓ Hủy: lưới tab không có phiếu — Tiêu đề Loại phiên họp Thời gian bắt đầu Thời gian kết thúc Địa điểm Trạng thái Hành động QA-AUTOTEST PLP_12 20261014174
- Lỗi dụng cụ đo: locator.fill: Timeout 30000ms exceeded.
- Bằng chứng: results/w5-plp-2026-10-14T10-49-20/evidence/PLP_12/PLP_12__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_15 (P2) — «Tạo phiếu mới» và «Thêm phiếu lấy ý kiến» mở cùng form; công tắc đổi tên «Tự động đồng bộ từ Phiên họp»
- blockedCause: TOOL
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✓ Thấy nút tạo phiếu trên tab — Tạo phiếu mới | Chọn từ danh sách phiếu | Thêm phiếu lấy ý kiến
- ✓ Hai nút mở form cùng loại trường — nút1 Tạo mới phiếu biểu quyết Bản nháp Cho phép xem thông tin biểu quyết Mẫu phiếu Mẫ · nút2 Tạo mới phiếu biểu quyết Bản nháp Cho phép xem thông tin biểu quyết Mẫu phiếu Mẫ
- Lỗi dụng cụ đo: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: results/w5-plp-2026-10-14T10-49-20/evidence/PLP_15/PLP_15__nut-1.png ; results/w5-plp-2026-10-14T10-49-20/evidence/PLP_15/PLP_15__nut-2.png ; results/w5-plp-2026-10-14T10-49-20/evidence/PLP_15/PLP_15__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 1, còn 0

### HKG_PLP_17 (P1) — Thành phần đồng bộ không xóa được (thẻ không có X)
- blockedCause: TOOL
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✓ Thẻ đồng bộ không có nút gỡ (X) — X=0 · thẻ QA-AUTOTEST Thư ký, QA-AUTOTEST Chủ trì, QA-AUTOTEST Thành viên, QA-AUTOTEST Hỗ trợ
- ✓ Backspace không gỡ thành phần đồng bộ — QA-AUTOTEST Thư ký, QA-AUTOTEST Chủ trì, QA-AUTOTEST Thành viên, QA-AUTOTEST Hỗ trợ
- Lỗi dụng cụ đo: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: results/w5-plp-2026-10-14T10-49-20/evidence/PLP_17/PLP_17__dong-bo-bat.png ; results/w5-plp-2026-10-14T10-49-20/evidence/PLP_17/PLP_17__sau-backspace.png ; results/w5-plp-2026-10-14T10-49-20/evidence/PLP_17/PLP_17__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 1, còn 0

### HKG_PLP_18 (P2) — Người hỗ trợ nằm trong người biểu quyết khi đồng bộ — ghi nhận
- blockedCause: TOOL
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- · Vị trí «QA-AUTOTEST Hỗ trợ» khi bật đồng bộ — thẻ: QA-AUTOTEST Thư ký, QA-AUTOTEST Chủ trì, QA-AUTOTEST Thành viên, QA-AUTOTEST Hỗ trợ · có trong form: true
- Lỗi dụng cụ đo: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: results/w5-plp-2026-10-14T10-49-20/evidence/PLP_18/PLP_18__thanh-phan-dong-bo.png ; results/w5-plp-2026-10-14T10-49-20/evidence/PLP_18/PLP_18__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 1, còn 0

### HKG_PLP_21 (P2) — Tắt đồng bộ → thành phần đồng bộ bị gỡ, thêm tay được
- blockedCause: TOOL
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✓ Bật đồng bộ thì có thành phần — QA-AUTOTEST Thư ký, QA-AUTOTEST Chủ trì, QA-AUTOTEST Thành viên, QA-AUTOTEST Hỗ trợ
- ✓ Tắt đồng bộ thì gỡ thành phần đã đồng bộ — còn: —
- ✗ Toast «Tạo phiếu biểu quyết thành công» — Vui điền đầy đủ và chính xác thông tin phiếu biểu quyết trước khi lưu
- Lỗi dụng cụ đo: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: results/w5-plp-2026-10-14T10-49-20/evidence/PLP_21/PLP_21__tat-dong-bo.png ; results/w5-plp-2026-10-14T10-49-20/evidence/PLP_21/PLP_21__hoan-thanh.png ; results/w5-plp-2026-10-14T10-49-20/evidence/PLP_21/PLP_21__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 1, còn 0

### HKG_PLP_25 (P2) — Hoàn thành khi trống → báo bắt buộc
- blockedCause: TOOL
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Báo «Tiêu đề không được bỏ trống» — Vui điền đầy đủ và chính xác thông tin phiếu biểu quyết trước khi lưu
- ✗ Báo «Người điều hành không được bỏ trống» — Vui điền đầy đủ và chính xác thông tin phiếu biểu quyết trước khi lưu
- ✗ Báo «Người lấy biểu quyết không được bỏ trống» — Vui điền đầy đủ và chính xác thông tin phiếu biểu quyết trước khi lưu
- ✓ Không tạo phiếu — 0
- Lỗi dụng cụ đo: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: results/w5-plp-2026-10-14T10-49-20/evidence/PLP_25/PLP_25__trong-hoan-thanh.png ; results/w5-plp-2026-10-14T10-49-20/evidence/PLP_25/PLP_25__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 1, còn 0

### HKG_PLP_07 (P1) — Danh sách chọn: có phiếu Hoạt động độc lập; không có phiếu Đang biểu quyết, Kết thúc, đã gắn phiên khác; ghi n
- blockedCause: ENV
- ✓ Setup trạng thái DB/KT — run DB 200 · run KT 200 · close 200
- · Trạng thái OData HD/NH/DB/KT — HD Active · NH Draft · DB Processing · KT Closed
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✓ Có phiếu Hoạt động HD
- ✓ Không có phiếu Đang biểu quyết DB
- ✓ Không có phiếu Kết thúc KT
- · Bản nháp NH có trong danh sách không — có NH
- ✗ G2 đã gắn phiên khác (setup) — Độc lập
- Không gắn được phiếu G2 vào phiên thứ hai nên không chấm vế «đã gắn phiên khác». Các vế HD/DB/KT nằm ở phần trên. Không bấm Bắt đầu phiên.
- Bằng chứng: results/w5-plp-2026-10-14T10-49-20/evidence/PLP_07/PLP_07__ngan-keo-loc.png ; results/w5-plp-2026-10-14T10-49-20/evidence/PLP_07/PLP_07__loi.png
- Dọn dẹp: phiếu/mẫu xóa 6, còn 0; phiên dọn 2, còn 0

### HKG_PLP_33 (P2) — Người không có quyền sửa phiếu và không phải người tạo → không có Chỉnh sửa trong tab
- blockedCause: ACCOUNT
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- Chưa có tài khoản không quyền Sửa phiếu và không phải người tạo (Q-HKG-01 còn treo phần quyền lẻ). Không đổi vai trò trong lượt này. Không chấm vế «không có Chỉnh sửa».
- Bằng chứng: results/w5-plp-2026-10-14T10-49-20/evidence/PLP_33/PLP_33__admin-co-tab.png ; results/w5-plp-2026-10-14T10-49-20/evidence/PLP_33/PLP_33__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 1, còn 0

### HKG_PLP_05 (P2) — Nội dung ND1 có khối phiếu riêng (tạo, chọn, tìm) tách với phiếu của phiên
- blockedCause: FEATURE
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ND1 không có khối «Tạo phiếu mới» / «Thêm phiếu lấy ý kiến»
- Bằng chứng: results/w5-plp-2026-10-14T10-49-20/evidence/PLP_05/PLP_05__tab-noi-dung.png ; results/w5-plp-2026-10-14T10-49-20/evidence/PLP_05/PLP_05__khoi-phieu-nd1.png ; results/w5-plp-2026-10-14T10-49-20/evidence/PLP_05/PLP_05__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 1, còn 0

### HKG_PLP_14 (P1) — Chọn phiếu cho nội dung ND1 → Lưu phiên → Nơi sử dụng ghi ND1
- blockedCause: FEATURE
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- Khối ND1 không có «Chọn từ danh sách phiếu»
- Bằng chứng: results/w5-plp-2026-10-14T10-49-20/evidence/PLP_14/PLP_14__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_32 (P2) — Xóa phiếu khỏi ND1 → «Độc lập»
- blockedCause: FEATURE
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ND1 không có khối «Tạo phiếu mới» / «Thêm phiếu lấy ý kiến»
- Bằng chứng: results/w5-plp-2026-10-14T10-49-20/evidence/PLP_32/PLP_32__tab-noi-dung.png ; results/w5-plp-2026-10-14T10-49-20/evidence/PLP_32/PLP_32__khoi-phieu-nd1.png ; results/w5-plp-2026-10-14T10-49-20/evidence/PLP_32/PLP_32__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 1, còn 0

### HKG_PLP_51 (P1) — Trong phòng họp (phiên Đang diễn ra): icon Biểu quyết → danh sách phiếu → biểu quyết được
- blockedCause: TOOL
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✓ Không bấm «Bắt đầu phiên» — Công bố
- HKG_PLP_51 cần phiên Đang diễn ra trong phòng họp. Lượt này không bấm «Bắt đầu phiên». Không chấm vế biểu quyết trong phòng.
- Bằng chứng: results/w5-plp-2026-10-14T10-49-20/evidence/PLP_51/PLP_51__khong-bat-dau-phien.png ; results/w5-plp-2026-10-14T10-49-20/evidence/PLP_51/PLP_51__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 1, còn 0

### HKG_PLP_58 (P2) — Kết thúc phiên khi phiếu Đang biểu quyết → ghi nhận phiếu tự Kết thúc không
- blockedCause: TOOL
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- HKG_PLP_58 cần Kết thúc phiên đang diễn ra khi phiếu Đang biểu quyết. Lượt này không bấm «Bắt đầu phiên», nên chưa đo Q-HKG-182 ở case này.
- Bằng chứng: results/w5-plp-2026-10-14T10-49-20/evidence/PLP_58/PLP_58__khong-bat-dau-phien.png ; results/w5-plp-2026-10-14T10-49-20/evidence/PLP_58/PLP_58__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 1, còn 0

### HKG_PLP_01 (P2) — Tab «Phiếu lấy ý kiến» ở form «Cập nhật phiên họp»: ô Tìm kiếm, Tạo phiếu mới, Chọn từ danh sách phiếu, lưới đ
- blockedCause: ENV
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên gắn phiếu — toast Tạo phiếu biểu quyết thành công | Cập nhật phiên họp thất bại · nơi sử dụng Độc lập
- Không gắn được phiếu vào phiên: toast «Cập nhật phiên họp thất bại», phiếu vẫn «Độc lập» hoặc không thấy. Chưa đo vế sau, chưa tới Q-HKG-182. Không bấm Bắt đầu phiên.
- Bằng chứng: results/w5-plp-2026-10-14T10-49-20/evidence/PLP_01/PLP_01__sau-gan-phieu.png ; results/w5-plp-2026-10-14T10-49-20/evidence/PLP_01/PLP_01__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_02 (P3) — Tổng thể tab Phiếu lấy ý kiến: bố cục, chính tả
- blockedCause: ENV
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên gắn phiếu — toast Tạo phiếu biểu quyết thành công | Cập nhật phiên họp thất bại · nơi sử dụng Độc lập
- Không gắn được phiếu vào phiên: toast «Cập nhật phiên họp thất bại», phiếu vẫn «Độc lập» hoặc không thấy. Chưa đo vế sau, chưa tới Q-HKG-182. Không bấm Bắt đầu phiên.
- Bằng chứng: results/w5-plp-2026-10-14T10-49-20/evidence/PLP_02/PLP_02__sau-gan-phieu.png ; results/w5-plp-2026-10-14T10-49-20/evidence/PLP_02/PLP_02__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_19 (P1) — Thêm thành viên vào phiên sau khi tạo phiếu → người đó tự vào danh sách biểu quyết
- blockedCause: ENV
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên gắn phiếu — toast Tạo phiếu biểu quyết thành công | Cập nhật phiên họp thất bại · nơi sử dụng Độc lập
- Không gắn được phiếu vào phiên: toast «Cập nhật phiên họp thất bại», phiếu vẫn «Độc lập» hoặc không thấy. Chưa đo vế sau, chưa tới Q-HKG-182. Không bấm Bắt đầu phiên.
- Bằng chứng: results/w5-plp-2026-10-14T10-49-20/evidence/PLP_19/PLP_19__sau-gan-phieu.png ; results/w5-plp-2026-10-14T10-49-20/evidence/PLP_19/PLP_19__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_20 (P2) — Bỏ Người hỗ trợ khỏi phiên → ghi nhận có bị gỡ khỏi danh sách biểu quyết
- blockedCause: ENV
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên gắn phiếu — toast Tạo phiếu biểu quyết thành công | Cập nhật phiên họp thất bại · nơi sử dụng Độc lập
- Không gắn được phiếu vào phiên: toast «Cập nhật phiên họp thất bại», phiếu vẫn «Độc lập» hoặc không thấy. Chưa đo vế sau, chưa tới Q-HKG-182. Không bấm Bắt đầu phiên.
- Bằng chứng: results/w5-plp-2026-10-14T10-49-20/evidence/PLP_20/PLP_20__sau-gan-phieu.png ; results/w5-plp-2026-10-14T10-49-20/evidence/PLP_20/PLP_20__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_22 (P2) — Lưu nháp phiếu trong phiên: thành phần trống, Tắt đồng bộ → «Bản nháp»
- blockedCause: ENV
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên gắn phiếu — toast Tạo phiếu biểu quyết thành công | Cập nhật phiên họp thất bại · nơi sử dụng Độc lập
- Không gắn được phiếu vào phiên: toast «Cập nhật phiên họp thất bại», phiếu vẫn «Độc lập» hoặc không thấy. Chưa đo vế sau, chưa tới Q-HKG-182. Không bấm Bắt đầu phiên.
- Bằng chứng: results/w5-plp-2026-10-14T10-49-20/evidence/PLP_22/PLP_22__sau-gan-phieu.png ; results/w5-plp-2026-10-14T10-49-20/evidence/PLP_22/PLP_22__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_23 (P2) — Phiếu của ND1 bật đồng bộ → người biểu quyết = thành phần của ND1, không phải cả phiên
- blockedCause: ENV
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên gắn phiếu — toast Tạo phiếu biểu quyết thành công | Cập nhật phiên họp thất bại · nơi sử dụng Độc lập
- Không gắn được phiếu vào phiên: toast «Cập nhật phiên họp thất bại», phiếu vẫn «Độc lập» hoặc không thấy. Chưa đo vế sau, chưa tới Q-HKG-182. Không bấm Bắt đầu phiên.
- Bằng chứng: results/w5-plp-2026-10-14T10-49-20/evidence/PLP_23/PLP_23__sau-gan-phieu.png ; results/w5-plp-2026-10-14T10-49-20/evidence/PLP_23/PLP_23__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_27 (P2) — Phiếu Đang biểu quyết → Chỉnh sửa → modal giới hạn như phiếu độc lập
- blockedCause: ENV
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên gắn phiếu — toast Tạo phiếu biểu quyết thành công | Cập nhật phiên họp thất bại · nơi sử dụng Độc lập
- Không gắn được phiếu vào phiên: toast «Cập nhật phiên họp thất bại», phiếu vẫn «Độc lập» hoặc không thấy. Chưa đo vế sau, chưa tới Q-HKG-182. Không bấm Bắt đầu phiên.
- Bằng chứng: results/w5-plp-2026-10-14T10-49-20/evidence/PLP_27/PLP_27__sau-gan-phieu.png ; results/w5-plp-2026-10-14T10-49-20/evidence/PLP_27/PLP_27__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_28 (P2) — Phiếu Kết thúc / Đã công bố → không có Chỉnh sửa
- blockedCause: ENV
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên gắn phiếu — toast Tạo phiếu biểu quyết thành công | Cập nhật phiên họp thất bại · nơi sử dụng Độc lập
- Không gắn được phiếu vào phiên: toast «Cập nhật phiên họp thất bại», phiếu vẫn «Độc lập» hoặc không thấy. Chưa đo vế sau, chưa tới Q-HKG-182. Không bấm Bắt đầu phiên.
- Bằng chứng: results/w5-plp-2026-10-14T10-49-20/evidence/PLP_28/PLP_28__sau-gan-phieu.png ; results/w5-plp-2026-10-14T10-49-20/evidence/PLP_28/PLP_28__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_31 (P2) — Xóa phiếu Đang biểu quyết khỏi phiên → ghi nhận chặn hay cho gỡ
- blockedCause: ENV
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên gắn phiếu — toast Tạo phiếu biểu quyết thành công | Cập nhật phiên họp thất bại · nơi sử dụng Độc lập
- Không gắn được phiếu vào phiên: toast «Cập nhật phiên họp thất bại», phiếu vẫn «Độc lập» hoặc không thấy. Chưa đo vế sau, chưa tới Q-HKG-182. Không bấm Bắt đầu phiên.
- Bằng chứng: results/w5-plp-2026-10-14T10-49-20/evidence/PLP_31/PLP_31__sau-gan-phieu.png ; results/w5-plp-2026-10-14T10-49-20/evidence/PLP_31/PLP_31__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_34 (P1) — chu_tri mở panel Quản trị → tab «Phiếu biểu quyết»: bảng cho phiên, bảng cho ND1; phiếu Hoạt động
- blockedCause: ENV
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên gắn phiếu — toast Tạo phiếu biểu quyết thành công | Cập nhật phiên họp thất bại · nơi sử dụng Độc lập
- Không gắn được phiếu vào phiên: toast «Cập nhật phiên họp thất bại», phiếu vẫn «Độc lập» hoặc không thấy. Chưa đo vế sau, chưa tới Q-HKG-182. Không bấm Bắt đầu phiên.
- Bằng chứng: results/w5-plp-2026-10-14T10-49-20/evidence/PLP_34/PLP_34__sau-gan-phieu.png ; results/w5-plp-2026-10-14T10-49-20/evidence/PLP_34/PLP_34__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_37 (P1) — Chạy phiếu khi phiên còn Công bố (chưa Bắt đầu) → ghi nhận được phép
- blockedCause: ENV
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên gắn phiếu — toast Tạo phiếu biểu quyết thành công | Cập nhật phiên họp thất bại · nơi sử dụng Độc lập
- Không gắn được phiếu vào phiên: toast «Cập nhật phiên họp thất bại», phiếu vẫn «Độc lập» hoặc không thấy. Chưa đo vế sau, chưa tới Q-HKG-182. Không bấm Bắt đầu phiên.
- Bằng chứng: results/w5-plp-2026-10-14T10-49-20/evidence/PLP_37/PLP_37__sau-gan-phieu.png ; results/w5-plp-2026-10-14T10-49-20/evidence/PLP_37/PLP_37__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_38 (P1) — thu_ky (người điều hành qua đồng bộ) xác nhận tham gia → Chạy phiếu được
- blockedCause: ENV
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên gắn phiếu — toast Tạo phiếu biểu quyết thành công | Cập nhật phiên họp thất bại · nơi sử dụng Độc lập
- Không gắn được phiếu vào phiên: toast «Cập nhật phiên họp thất bại», phiếu vẫn «Độc lập» hoặc không thấy. Chưa đo vế sau, chưa tới Q-HKG-182. Không bấm Bắt đầu phiên.
- Bằng chứng: results/w5-plp-2026-10-14T10-49-20/evidence/PLP_38/PLP_38__sau-gan-phieu.png ; results/w5-plp-2026-10-14T10-49-20/evidence/PLP_38/PLP_38__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_39 (P2) — chu_tri ủy quyền, người nhận đã đồng ý → ghi nhận ai chạy được phiếu
- blockedCause: ENV
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên gắn phiếu — toast Tạo phiếu biểu quyết thành công | Cập nhật phiên họp thất bại · nơi sử dụng Độc lập
- Không gắn được phiếu vào phiên: toast «Cập nhật phiên họp thất bại», phiếu vẫn «Độc lập» hoặc không thấy. Chưa đo vế sau, chưa tới Q-HKG-182. Không bấm Bắt đầu phiên.
- Bằng chứng: results/w5-plp-2026-10-14T10-49-20/evidence/PLP_39/PLP_39__sau-gan-phieu.png ; results/w5-plp-2026-10-14T10-49-20/evidence/PLP_39/PLP_39__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_40 (P1) — thanh_vien không có Chạy phiếu / Đóng phiếu / Công bố
- blockedCause: ENV
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên gắn phiếu — toast Tạo phiếu biểu quyết thành công | Cập nhật phiên họp thất bại · nơi sử dụng Độc lập
- Không gắn được phiếu vào phiên: toast «Cập nhật phiên họp thất bại», phiếu vẫn «Độc lập» hoặc không thấy. Chưa đo vế sau, chưa tới Q-HKG-182. Không bấm Bắt đầu phiên.
- Bằng chứng: results/w5-plp-2026-10-14T10-49-20/evidence/PLP_40/PLP_40__sau-gan-phieu.png ; results/w5-plp-2026-10-14T10-49-20/evidence/PLP_40/PLP_40__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_41 (P1) — Panel: «Đóng phiếu» → Kết thúc; «Công bố» → Đã công bố; «Xem kết quả» mở modal như ở `/admin/votings/surveys`
- blockedCause: ENV
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên gắn phiếu — toast Tạo phiếu biểu quyết thành công | Cập nhật phiên họp thất bại · nơi sử dụng Độc lập
- Không gắn được phiếu vào phiên: toast «Cập nhật phiên họp thất bại», phiếu vẫn «Độc lập» hoặc không thấy. Chưa đo vế sau, chưa tới Q-HKG-182. Không bấm Bắt đầu phiên.
- Bằng chứng: results/w5-plp-2026-10-14T10-49-20/evidence/PLP_41/PLP_41__sau-gan-phieu.png ; results/w5-plp-2026-10-14T10-49-20/evidence/PLP_41/PLP_41__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

## OBSERVED (0)


## PASS (2)
PLP_11 · PLP_24

## NOT-RUN (14)
- Ngắt mạch ENV — gắn phiếu vào phiên đã thất bại quá ngưỡng, không chạy lại cùng một lỗi: PLP_42 · PLP_43 · PLP_44 · PLP_45 · PLP_49 · PLP_50 · PLP_52 · PLP_53 · PLP_54 · PLP_56 · PLP_57 · PLP_61 · PLP_64 · PLP_65

## Bài học UI / TC đề xuất
| L1 | Tab Phiếu lấy ý kiến của form phiên có «Thêm phiếu lấy ý kiến» và ngăn kéo «Chọn từ danh sách phiếu» (ô tick, Xác nhận, Hủy). | — | chưa ghi CASE-LIST |
## Dọn dẹp cuối batch
- Đã quét theo RUN_ID 202610141749. Đọc lại: phiếu còn 0 · phiên còn 0
- QA-AUTOTEST có sẵn trước batch (không đụng): 1

> **INVALIDATED: gridText lấy bảng phiên phía sau modal; PLP_21 thiếu bước thêm người; không sử dụng verdict của lượt này.**

> **INVALIDATED: gridText lấy bảng phiên phía sau modal; PLP_21 thiếu bước thêm người; không sử dụng verdict của lượt này.**

> **INVALIDATED: gridText lấy bảng phiên phía sau modal; PLP_21 thiếu bước thêm người; không sử dụng verdict của lượt này.**

> **INVALIDATED: gridText lấy bảng phiên phía sau modal; PLP_21 thiếu bước thêm người; không sử dụng verdict của lượt này.**

# Báo cáo kiểm thử — HKG phiếu trong phiên (PLP) (đang chạy)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net · bundle: https://hopkhonggiay.ddns.net/assets/app-CpUiujqk.js · repo 2382e76
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, nguoi_uy_quyen, nguoi_duyet_tl · RUN_ID 202610211021
- Thời điểm: 2026-10-21T03:21:42.780Z → 2026-10-21T03:29:24.219Z
- Cổng dụng cụ đo: ĐẠT — vệ sinh 29/29 · chấm 6/6 · Cổng môi trường: ĐẠT — đúng hệ https://hopkhonggiay.ddns.net, canary phiên Công bố tạo rồi xóa (còn 0)
- Vệ sinh dữ liệu: chưa chấm
- Script: projects/HKG/run-w5-plp.js + w5-handlers-plp.js

- Tiến độ: 12/50 · PASS 4 · FAIL 3 · BLOCKED 3 · OBSERVED 2 · NOT-RUN 0

## Giới hạn của phép đo này
- Không chạy HKG_PLP_59, PLP_60, PLP_62, PLP_63 và mọi case [security].
- Không chạy lại case đã có kết quả đo (không tính NOT-RUN): HKG_PLP_06, HKG_PLP_09, HKG_PLP_11, HKG_PLP_13, HKG_PLP_08, HKG_PLP_16, HKG_PLP_35, HKG_PLP_36, HKG_PLP_46, HKG_PLP_47, HKG_PLP_48.
- Không bấm «Bắt đầu phiên».
- Q-HKG-182 chỉ được trích khi đã tới bước «Chạy phiếu» lúc phiên còn Công bố mà build chặn. Không gắn được phiếu vào phiên thì là ENV, không phải câu trả lời cho Q-HKG-182.
- FAIL là Potential Failure (E-05), chưa phải bug, không tạo ticket (H-02).

## Case kẹt Q-HKG-182
- Không có case nào bị chặn đúng ở bước Chạy phiếu khi phiên Công bố.

## FAIL (3)
### HKG_PLP_21 (P2) — Tắt đồng bộ → thành phần đồng bộ bị gỡ, thêm tay được
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✓ Bật đồng bộ thì có thành phần — QA-AUTOTEST Thư ký, QA-AUTOTEST Chủ trì, QA-AUTOTEST Thành viên, QA-AUTOTEST Hỗ trợ
- ✓ Tắt đồng bộ thì gỡ thành phần đã đồng bộ — còn: —
- ✗ Toast «Tạo phiếu biểu quyết thành công» — Vui điền đầy đủ và chính xác thông tin phiếu biểu quyết trước khi lưu
- Bằng chứng: results/w5-plp-2026-10-21T03-21-41/evidence/PLP_21/PLP_21__tat-dong-bo.png ; results/w5-plp-2026-10-21T03-21-41/evidence/PLP_21/PLP_21__hoan-thanh.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 1, còn 0

### HKG_PLP_25 (P2) — Hoàn thành khi trống → báo bắt buộc
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Báo «Tiêu đề không được bỏ trống» — Vui điền đầy đủ và chính xác thông tin phiếu biểu quyết trước khi lưu
- ✗ Báo «Người điều hành không được bỏ trống» — Vui điền đầy đủ và chính xác thông tin phiếu biểu quyết trước khi lưu
- ✗ Báo «Người lấy biểu quyết không được bỏ trống» — Vui điền đầy đủ và chính xác thông tin phiếu biểu quyết trước khi lưu
- ✓ Không tạo phiếu — 0
- Bằng chứng: results/w5-plp-2026-10-21T03-21-41/evidence/PLP_25/PLP_25__trong-hoan-thanh.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 1, còn 0

### HKG_PLP_03 (P2) — Tìm trong tab: tiêu đề đầy đủ / chuỗi con / không tồn tại
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên thành công — Tạo phiếu biểu quyết thất bại. Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn! | Cập nhật phiên họp thất bại
- ✗ Tìm đúng P1: chỉ P1 — Tiêu đề Loại phiên họp Thời gian bắt đầu Thời gian kết thúc Địa điểm Trạng thái Hành động QA-AUTOTEST PLP_03 202610211021 Phiên họp Ban Chỉ đạo Cải cách hành chính 09:00 22/10/2026
- ✗ Chuỗi con: cả P1 và P2 — Không đạt
- ✓ Không tồn tại: lưới không có hai phiếu — Đạt
- Bằng chứng: results/w5-plp-2026-10-21T03-21-41/evidence/PLP_03/PLP_03__tim-p1.png ; results/w5-plp-2026-10-21T03-21-41/evidence/PLP_03/PLP_03__tim-trong.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

## BLOCKED (3)
### HKG_PLP_07 (P1) — Danh sách chọn: có phiếu Hoạt động độc lập; không có phiếu Đang biểu quyết, Kết thúc, đã gắn phiên khác; ghi n
- blockedCause: ENV
- ✓ Setup trạng thái DB/KT — run DB 200 · run KT 200 · close 200
- · Trạng thái OData HD/NH/DB/KT — HD Active · NH Draft · DB Processing · KT Closed
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✓ Có phiếu Hoạt động HD — Đạt
- ✓ Không có phiếu Đang biểu quyết DB — Đạt
- ✓ Không có phiếu Kết thúc KT — Đạt
- · Bản nháp NH có trong danh sách không — có NH
- ✗ G2 đã gắn phiên khác (setup) — Độc lập
- Không gắn được phiếu G2 vào phiên thứ hai nên không chấm vế «đã gắn phiên khác». Các vế HD/DB/KT nằm ở phần trên. Không bấm Bắt đầu phiên.
- Bằng chứng: results/w5-plp-2026-10-21T03-21-41/evidence/PLP_07/PLP_07__ngan-keo-loc.png ; results/w5-plp-2026-10-21T03-21-41/evidence/PLP_07/PLP_07__loi.png
- Dọn dẹp: phiếu/mẫu xóa 6, còn 0; phiên dọn 2, còn 0

### HKG_PLP_33 (P2) — Người không có quyền sửa phiếu và không phải người tạo → không có Chỉnh sửa trong tab
- blockedCause: ACCOUNT
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- Chưa có tài khoản không quyền Sửa phiếu và không phải người tạo (Q-HKG-01 còn treo phần quyền lẻ). Không đổi vai trò trong lượt này. Không chấm vế «không có Chỉnh sửa».
- Bằng chứng: results/w5-plp-2026-10-21T03-21-41/evidence/PLP_33/PLP_33__admin-co-tab.png ; results/w5-plp-2026-10-21T03-21-41/evidence/PLP_33/PLP_33__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 1, còn 0

### HKG_PLP_05 (P2) — Nội dung ND1 có khối phiếu riêng (tạo, chọn, tìm) tách với phiếu của phiên
- blockedCause: FEATURE
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ND1 không có khối «Tạo phiếu mới» / «Thêm phiếu lấy ý kiến»
- Bằng chứng: results/w5-plp-2026-10-21T03-21-41/evidence/PLP_05/PLP_05__tab-noi-dung.png ; results/w5-plp-2026-10-21T03-21-41/evidence/PLP_05/PLP_05__khoi-phieu-nd1.png ; results/w5-plp-2026-10-21T03-21-41/evidence/PLP_05/PLP_05__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 1, còn 0

## OBSERVED (2)
### HKG_PLP_04 (P2) — Form Tạo mới phiên (chưa lưu lần nào) → ghi nhận có tab Phiếu không, thêm phiếu trước khi lưu phiên được không
- · Tab trên form tạo phiên chưa lưu — Thông tin phiên họp | Nội dung phiên họp | Tài liệu | Phiếu lấy ý kiến | Sơ đồ chỗ ngồi
- · Mở form phiếu khi phiên chưa lưu — mở được
- · Phiếu mồ côi sau khi đóng form không Lưu — không tạo phiếu
- Bằng chứng: results/w5-plp-2026-10-21T03-21-41/evidence/PLP_04/PLP_04__form-tao-moi.png ; results/w5-plp-2026-10-21T03-21-41/evidence/PLP_04/PLP_04__form-phieu-chua-co-id.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLP_18 (P2) — Người hỗ trợ nằm trong người biểu quyết khi đồng bộ — ghi nhận
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- · Vị trí «QA-AUTOTEST Hỗ trợ» khi bật đồng bộ — thẻ: QA-AUTOTEST Thư ký, QA-AUTOTEST Chủ trì, QA-AUTOTEST Thành viên, QA-AUTOTEST Hỗ trợ · có trong form: true
- Bằng chứng: results/w5-plp-2026-10-21T03-21-41/evidence/PLP_18/PLP_18__thanh-phan-dong-bo.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 1, còn 0

## PASS (4)
PLP_12 · PLP_15 · PLP_17 · PLP_24

## NOT-RUN (0)
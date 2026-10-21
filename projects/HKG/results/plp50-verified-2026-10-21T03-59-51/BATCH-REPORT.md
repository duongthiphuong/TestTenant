> **INVALIDATED (E-04).** Phép đo không đáng tin. Không trích số ở file này sang báo cáo khác.
> HKG_PLP_30 trùng byte quan sát trước HKG_PLP_26 · HKG_PLP_55 trùng byte quan sát trước HKG_PLP_30

# Báo cáo kiểm thử — HKG phiếu trong phiên (PLP)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net · bundle: https://hopkhonggiay.ddns.net/assets/app-CpUiujqk.js · repo 2382e76
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, nguoi_uy_quyen, nguoi_duyet_tl · RUN_ID 202610211059
- Thời điểm: 2026-10-21T03:59:53.386Z → 2026-10-21T04:15:49.589Z
- Cổng dụng cụ đo: ĐẠT — vệ sinh 29/29 · chấm 6/6 · Cổng môi trường: ĐẠT — đúng hệ https://hopkhonggiay.ddns.net, canary phiên Công bố tạo rồi xóa (còn 0)
- Vệ sinh dữ liệu: INVALIDATED
- Script: projects/HKG/run-w5-plp.js + w5-handlers-plp.js

- Tiến độ: 42/42 · PASS 0 · FAIL 5 · BLOCKED 15 · OBSERVED 0 · NOT-RUN 22

## Giới hạn của phép đo này
- Không chạy HKG_PLP_59, PLP_60, PLP_62, PLP_63 và mọi case [security].
- Không chạy lại case đã có kết quả đo (không tính NOT-RUN): HKG_PLP_04, HKG_PLP_12, HKG_PLP_15, HKG_PLP_17, HKG_PLP_18, HKG_PLP_21, HKG_PLP_24, HKG_PLP_25, HKG_PLP_06, HKG_PLP_09, HKG_PLP_11, HKG_PLP_13, HKG_PLP_08, HKG_PLP_16, HKG_PLP_35, HKG_PLP_36, HKG_PLP_46, HKG_PLP_47, HKG_PLP_48.
- Không bấm «Bắt đầu phiên».
- Q-HKG-182 chỉ được trích khi đã tới bước «Chạy phiếu» lúc phiên còn Công bố mà build chặn. Không gắn được phiếu vào phiên thì là ENV, không phải câu trả lời cho Q-HKG-182.
- FAIL là Potential Failure (E-05), chưa phải bug, không tạo ticket (H-02).

## Case kẹt Q-HKG-182
- Không có case nào bị chặn đúng ở bước Chạy phiếu khi phiên Công bố.

## FAIL (5)
### HKG_PLP_03 (P2) — Tìm trong tab: tiêu đề đầy đủ / chuỗi con / không tồn tại
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên thành công — Tạo phiếu biểu quyết thất bại. Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn! | Cập nhật phiên họp thất bại
- ✗ Tìm đúng P1: chỉ P1 — Trống
- ✗ Chuỗi con: cả P1 và P2 — Không đạt
- ✓ Không tồn tại: lưới không có hai phiếu — Đạt
- Bằng chứng: results/plp50-verified-2026-10-21T03-59-51/evidence/PLP_03/PLP_03__tim-p1.png ; results/plp50-verified-2026-10-21T03-59-51/evidence/PLP_03/PLP_03__tim-trong.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_10 (P2) — Tick 2 phiếu → Xác nhận → cả 2 vào lưới
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Cả DL1 và DL2 ở lưới tab — Trống
- ✓ Lưu phiên thành công — Cập nhật phiên họp thành công
- ✗ Nơi sử dụng của phiếu đã chọn là phiên — Độc lập · Độc lập
- Bằng chứng: results/plp50-verified-2026-10-21T03-59-51/evidence/PLP_10/PLP_10__hai-phieu.png
- Dọn dẹp: phiếu/mẫu xóa 2, còn 0; phiên dọn 1, còn 0

### HKG_PLP_26 (P1) — Chỉnh sửa phiếu Hoạt động từ tab → đổi tiêu đề → Lưu phiên → lưới đổi
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✓ Toast «Tạo phiếu biểu quyết thành công» — Tạo phiếu biểu quyết thành công
- ✗ Toast «Cập nhật phiên họp thành công» — Cập nhật phiên họp thất bại
- ✗ Nơi sử dụng «Phiên họp: <tên phiên>» — Active · Độc lập
- Bằng chứng: results/plp50-verified-2026-10-21T03-59-51/evidence/PLP_26/PLP_26__sau-luu.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_30 (P1) — Xóa phiếu khỏi phiên → mất khỏi tab; ở `/admin/votings/surveys` phiếu còn, Nơi sử dụng «Độc lập»
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✓ Toast «Tạo phiếu biểu quyết thành công» — Tạo phiếu biểu quyết thành công
- ✗ Toast «Cập nhật phiên họp thành công» — Cập nhật phiên họp thất bại
- ✗ Nơi sử dụng «Phiên họp: <tên phiên>» — Active · Độc lập
- Bằng chứng: results/plp50-verified-2026-10-21T03-59-51/evidence/PLP_30/PLP_30__sau-luu.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_55 (P1) — Xóa phiên có phiếu Hoạt động → phiếu còn ở `/admin/votings/surveys`, Nơi sử dụng «Độc lập»
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✓ Toast «Tạo phiếu biểu quyết thành công» — Tạo phiếu biểu quyết thành công
- ✗ Toast «Cập nhật phiên họp thành công» — Cập nhật phiên họp thất bại
- ✗ Nơi sử dụng «Phiên họp: <tên phiên>» — Active · Độc lập
- Bằng chứng: results/plp50-verified-2026-10-21T03-59-51/evidence/PLP_55/PLP_55__sau-luu.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

## BLOCKED (15)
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
- Bằng chứng: results/plp50-verified-2026-10-21T03-59-51/evidence/PLP_07/PLP_07__ngan-keo-loc.png ; results/plp50-verified-2026-10-21T03-59-51/evidence/PLP_07/PLP_07__loi.png
- Dọn dẹp: phiếu/mẫu xóa 6, còn 0; phiên dọn 2, còn 0

### HKG_PLP_33 (P2) — Người không có quyền sửa phiếu và không phải người tạo → không có Chỉnh sửa trong tab
- blockedCause: ACCOUNT
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- Chưa có tài khoản không quyền Sửa phiếu và không phải người tạo (Q-HKG-01 còn treo phần quyền lẻ). Không đổi vai trò trong lượt này. Không chấm vế «không có Chỉnh sửa».
- Bằng chứng: results/plp50-verified-2026-10-21T03-59-51/evidence/PLP_33/PLP_33__admin-co-tab.png ; results/plp50-verified-2026-10-21T03-59-51/evidence/PLP_33/PLP_33__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 1, còn 0

### HKG_PLP_05 (P2) — Nội dung ND1 có khối phiếu riêng (tạo, chọn, tìm) tách với phiếu của phiên
- blockedCause: FEATURE
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ND1 không có khối «Tạo phiếu mới» / «Thêm phiếu lấy ý kiến»
- Bằng chứng: results/plp50-verified-2026-10-21T03-59-51/evidence/PLP_05/PLP_05__tab-noi-dung.png ; results/plp50-verified-2026-10-21T03-59-51/evidence/PLP_05/PLP_05__khoi-phieu-nd1.png ; results/plp50-verified-2026-10-21T03-59-51/evidence/PLP_05/PLP_05__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 1, còn 0

### HKG_PLP_14 (P1) — Chọn phiếu cho nội dung ND1 → Lưu phiên → Nơi sử dụng ghi ND1
- blockedCause: FEATURE
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- Khối ND1 không có «Chọn từ danh sách phiếu»
- Bằng chứng: results/plp50-verified-2026-10-21T03-59-51/evidence/PLP_14/PLP_14__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_29 (P2) — Sao chép phiếu trong tab → phiếu mới thuộc cùng phiên
- blockedCause: TOOL
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✓ Toast «Tạo phiếu biểu quyết thành công» — Tạo phiếu biểu quyết thành công
- ✗ Toast «Cập nhật phiên họp thành công» — Cập nhật phiên họp thất bại
- ✗ Nơi sử dụng «Phiên họp: <tên phiên>» — Active · Độc lập
- Handler mới thực hiện setup/quan sát dòng phiếu; chưa có đủ thao tác và assertion riêng cho PLP_29 — không công nhận PASS toàn case.
- Bằng chứng: results/plp50-verified-2026-10-21T03-59-51/evidence/PLP_29/PLP_29__sau-luu.png ; results/plp50-verified-2026-10-21T03-59-51/evidence/PLP_29/PLP_29__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_32 (P2) — Xóa phiếu khỏi ND1 → «Độc lập»
- blockedCause: FEATURE
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ND1 không có khối «Tạo phiếu mới» / «Thêm phiếu lấy ý kiến»
- Bằng chứng: results/plp50-verified-2026-10-21T03-59-51/evidence/PLP_32/PLP_32__tab-noi-dung.png ; results/plp50-verified-2026-10-21T03-59-51/evidence/PLP_32/PLP_32__khoi-phieu-nd1.png ; results/plp50-verified-2026-10-21T03-59-51/evidence/PLP_32/PLP_32__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 1, còn 0

### HKG_PLP_51 (P1) — Trong phòng họp (phiên Đang diễn ra): icon Biểu quyết → danh sách phiếu → biểu quyết được
- blockedCause: TOOL
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✓ Không bấm «Bắt đầu phiên» — Công bố
- HKG_PLP_51 cần phiên Đang diễn ra trong phòng họp. Lượt này không bấm «Bắt đầu phiên». Không chấm vế biểu quyết trong phòng.
- Bằng chứng: results/plp50-verified-2026-10-21T03-59-51/evidence/PLP_51/PLP_51__khong-bat-dau-phien.png ; results/plp50-verified-2026-10-21T03-59-51/evidence/PLP_51/PLP_51__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 1, còn 0

### HKG_PLP_58 (P2) — Kết thúc phiên khi phiếu Đang biểu quyết → phiên Hoàn thành, phiếu vẫn tiếp tục chạy độc lập
- blockedCause: TOOL
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- HKG_PLP_58 cần Kết thúc phiên đang diễn ra khi phiếu Đang biểu quyết. Lượt này không bấm «Bắt đầu phiên», nên chưa đo Q-HKG-182 ở case này.
- Bằng chứng: results/plp50-verified-2026-10-21T03-59-51/evidence/PLP_58/PLP_58__khong-bat-dau-phien.png ; results/plp50-verified-2026-10-21T03-59-51/evidence/PLP_58/PLP_58__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 1, còn 0

### HKG_PLP_01 (P2) — Tab «Phiếu lấy ý kiến» ở form «Cập nhật phiên họp»: ô Tìm kiếm, Tạo phiếu mới, Chọn từ danh sách phiếu, lưới đ
- blockedCause: ENV
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên gắn phiếu — toast Tạo phiếu biểu quyết thành công | Cập nhật phiên họp thất bại · nơi sử dụng Độc lập
- Không gắn được phiếu vào phiên: toast «Cập nhật phiên họp thất bại», phiếu vẫn «Độc lập» hoặc không thấy. Chưa đo vế sau, chưa tới Q-HKG-182. Không bấm Bắt đầu phiên.
- Bằng chứng: results/plp50-verified-2026-10-21T03-59-51/evidence/PLP_01/PLP_01__sau-gan-phieu.png ; results/plp50-verified-2026-10-21T03-59-51/evidence/PLP_01/PLP_01__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_02 (P3) — Tổng thể tab Phiếu lấy ý kiến: bố cục, chính tả
- blockedCause: ENV
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên gắn phiếu — toast Tạo phiếu biểu quyết thành công | Cập nhật phiên họp thất bại · nơi sử dụng Độc lập
- Không gắn được phiếu vào phiên: toast «Cập nhật phiên họp thất bại», phiếu vẫn «Độc lập» hoặc không thấy. Chưa đo vế sau, chưa tới Q-HKG-182. Không bấm Bắt đầu phiên.
- Bằng chứng: results/plp50-verified-2026-10-21T03-59-51/evidence/PLP_02/PLP_02__sau-gan-phieu.png ; results/plp50-verified-2026-10-21T03-59-51/evidence/PLP_02/PLP_02__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_19 (P1) — Thêm thành viên vào phiên sau khi tạo phiếu → người đó tự vào danh sách biểu quyết
- blockedCause: ENV
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên gắn phiếu — toast Tạo phiếu biểu quyết thành công | Cập nhật phiên họp thất bại · nơi sử dụng Độc lập
- Không gắn được phiếu vào phiên: toast «Cập nhật phiên họp thất bại», phiếu vẫn «Độc lập» hoặc không thấy. Chưa đo vế sau, chưa tới Q-HKG-182. Không bấm Bắt đầu phiên.
- Bằng chứng: results/plp50-verified-2026-10-21T03-59-51/evidence/PLP_19/PLP_19__sau-gan-phieu.png ; results/plp50-verified-2026-10-21T03-59-51/evidence/PLP_19/PLP_19__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_20 (P2) — Bỏ Người hỗ trợ khỏi phiên → ghi nhận có bị gỡ khỏi danh sách biểu quyết
- blockedCause: ENV
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên gắn phiếu — toast Tạo phiếu biểu quyết thành công | Cập nhật phiên họp thất bại · nơi sử dụng Độc lập
- Không gắn được phiếu vào phiên: toast «Cập nhật phiên họp thất bại», phiếu vẫn «Độc lập» hoặc không thấy. Chưa đo vế sau, chưa tới Q-HKG-182. Không bấm Bắt đầu phiên.
- Bằng chứng: results/plp50-verified-2026-10-21T03-59-51/evidence/PLP_20/PLP_20__sau-gan-phieu.png ; results/plp50-verified-2026-10-21T03-59-51/evidence/PLP_20/PLP_20__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_22 (P2) — Lưu nháp phiếu trong phiên: thành phần trống, Tắt đồng bộ → «Bản nháp»
- blockedCause: ENV
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên gắn phiếu — toast Tạo phiếu biểu quyết thành công | Cập nhật phiên họp thất bại · nơi sử dụng Độc lập
- Không gắn được phiếu vào phiên: toast «Cập nhật phiên họp thất bại», phiếu vẫn «Độc lập» hoặc không thấy. Chưa đo vế sau, chưa tới Q-HKG-182. Không bấm Bắt đầu phiên.
- Bằng chứng: results/plp50-verified-2026-10-21T03-59-51/evidence/PLP_22/PLP_22__sau-gan-phieu.png ; results/plp50-verified-2026-10-21T03-59-51/evidence/PLP_22/PLP_22__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_23 (P2) — Phiếu của ND1 bật đồng bộ → người biểu quyết = thành phần của ND1, không phải cả phiên
- blockedCause: ENV
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên gắn phiếu — toast Tạo phiếu biểu quyết thành công | Cập nhật phiên họp thất bại · nơi sử dụng Độc lập
- Không gắn được phiếu vào phiên: toast «Cập nhật phiên họp thất bại», phiếu vẫn «Độc lập» hoặc không thấy. Chưa đo vế sau, chưa tới Q-HKG-182. Không bấm Bắt đầu phiên.
- Bằng chứng: results/plp50-verified-2026-10-21T03-59-51/evidence/PLP_23/PLP_23__sau-gan-phieu.png ; results/plp50-verified-2026-10-21T03-59-51/evidence/PLP_23/PLP_23__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_27 (P2) — Phiếu Đang biểu quyết → Chỉnh sửa → modal giới hạn như phiếu độc lập
- blockedCause: ENV
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên gắn phiếu — toast Tạo phiếu biểu quyết thành công | Cập nhật phiên họp thất bại · nơi sử dụng Độc lập
- Không gắn được phiếu vào phiên: toast «Cập nhật phiên họp thất bại», phiếu vẫn «Độc lập» hoặc không thấy. Chưa đo vế sau, chưa tới Q-HKG-182. Không bấm Bắt đầu phiên.
- Bằng chứng: results/plp50-verified-2026-10-21T03-59-51/evidence/PLP_27/PLP_27__sau-gan-phieu.png ; results/plp50-verified-2026-10-21T03-59-51/evidence/PLP_27/PLP_27__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

## OBSERVED (0)


## PASS (0)
—

## NOT-RUN (22)
- Ngắt mạch ENV — gắn phiếu vào phiên đã thất bại quá ngưỡng, không chạy lại cùng một lỗi: PLP_28 · PLP_31 · PLP_34 · PLP_37 · PLP_38 · PLP_39 · PLP_40 · PLP_41 · PLP_42 · PLP_43 · PLP_44 · PLP_45 · PLP_49 · PLP_50 · PLP_52 · PLP_53 · PLP_54 · PLP_56 · PLP_57 · PLP_61 · PLP_64 · PLP_65

## Bài học UI / TC đề xuất
| L1 | Tab Phiếu lấy ý kiến của form phiên có «Thêm phiếu lấy ý kiến» và ngăn kéo «Chọn từ danh sách phiếu» (ô tick, Xác nhận, Hủy). | — | chưa ghi CASE-LIST |
## Dọn dẹp cuối batch
- Đã quét theo RUN_ID 202610211059. Đọc lại: phiếu còn 0 · phiên còn 0
- QA-AUTOTEST có sẵn trước batch (không đụng): 3

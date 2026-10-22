# Báo cáo kiểm thử — HKG phiếu trong phiên (PLP)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net · bundle: https://hopkhonggiay.ddns.net/assets/app-BSwNv51O.js · repo 0e6f1b3
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, nguoi_uy_quyen, nguoi_duyet_tl · RUN_ID 202610221544
- Thời điểm: 2026-10-22T08:44:45.609Z → 2026-10-22T09:11:42.456Z
- Cổng dụng cụ đo: ĐẠT — vệ sinh 29/29 · chấm 6/6 · Cổng môi trường: ĐẠT — đúng hệ https://hopkhonggiay.ddns.net, canary phiên Công bố tạo rồi xóa (còn 0)
- Vệ sinh dữ liệu: SẠCH
- Script: projects/HKG/run-w5-plp.js + w5-handlers-plp.js

- Tiến độ: 44/44 · PASS 7 · FAIL 5 · BLOCKED 16 · OBSERVED 2 · NOT-RUN 14

## Giới hạn của phép đo này
- Không chạy HKG_PLP_59, PLP_60, PLP_62, PLP_63 và mọi case [security].
- Không chạy lại case đã có kết quả đo (không tính NOT-RUN): HKG_PLP_06, HKG_PLP_33, HKG_PLP_03, HKG_PLP_26, HKG_PLP_29, HKG_PLP_30, HKG_PLP_55, HKG_PLP_51, HKG_PLP_58, HKG_PLP_01, HKG_PLP_02, HKG_PLP_19, HKG_PLP_20, HKG_PLP_22, HKG_PLP_23, HKG_PLP_27, HKG_PLP_28, HKG_PLP_31.
- Không bấm «Bắt đầu phiên».
- Q-HKG-182 chỉ được trích khi đã tới bước «Chạy phiếu» lúc phiên còn Công bố mà build chặn. Không gắn được phiếu vào phiên thì là ENV, không phải câu trả lời cho Q-HKG-182.
- FAIL là Potential Failure (E-05), chưa phải bug, không tạo ticket (H-02).

## Case kẹt Q-HKG-182
- Không có case nào bị chặn đúng ở bước Chạy phiếu khi phiên Công bố.

## FAIL (5)
### HKG_PLP_13 (P1) — Xác nhận phiếu nhưng đóng form phiên không Lưu → phiếu vẫn «Độc lập»
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Xác nhận: phiếu hiện ở lưới tab — Không có dữ liệu nào để hiển thị
- ✓ Không Lưu phiên: Nơi sử dụng vẫn «Độc lập» — Độc lập
- ✓ Mở lại tab: không còn phiếu — Không có dữ liệu nào để hiển thị
- Bằng chứng: results/w5-plp-2026-10-22T08-44-44/evidence/PLP_13/PLP_13__sau-xac-nhan.png ; results/w5-plp-2026-10-22T08-44-44/evidence/PLP_13/PLP_13__mo-lai.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_25 (P2) — Hoàn thành khi trống → báo bắt buộc
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Báo «Tiêu đề không được bỏ trống» — Vui điền đầy đủ và chính xác thông tin phiếu biểu quyết trước khi lưu
- ✗ Báo «Người điều hành không được bỏ trống» — Vui điền đầy đủ và chính xác thông tin phiếu biểu quyết trước khi lưu
- ✗ Báo «Người lấy biểu quyết không được bỏ trống» — Vui điền đầy đủ và chính xác thông tin phiếu biểu quyết trước khi lưu
- ✓ Không tạo phiếu — 0
- Bằng chứng: results/w5-plp-2026-10-22T08-44-44/evidence/PLP_25/PLP_25__trong-hoan-thanh.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 1, còn 0

### HKG_PLP_05 (P2) — Nội dung ND1 có khối phiếu riêng (tạo, chọn, tìm) tách với phiếu của phiên
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✓ Lưu phiên thành công — footer=Lưu Hủy phiên họp · count=1 · enabled=true | Cập nhật phiên họp thành công | PUT /api/meeting-config/fd74243a-1236-5870-967c-76f4411aecd0 HTTP 200
- ✗ Nơi sử dụng gắn phiên và nội dung — Độc lập
- Bằng chứng: results/w5-plp-2026-10-22T08-44-44/evidence/PLP_05/PLP_05__tab-noi-dung.png ; results/w5-plp-2026-10-22T08-44-44/evidence/PLP_05/PLP_05__khoi-phieu-nd1.png ; results/w5-plp-2026-10-22T08-44-44/evidence/PLP_05/PLP_05__sau-luu-nd1.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_10 (P2) — Tick 2 phiếu → Xác nhận → cả 2 vào lưới
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Cả DL1 và DL2 ở lưới tab — Không có dữ liệu nào để hiển thị
- ✓ Lưu phiên thành công — footer=Lưu Hủy phiên họp · count=1 · enabled=true | Cập nhật phiên họp thành công | PUT /api/meeting-config/fd74243a-33b9-a269-9e12-662d161d3a7a HTTP 200
- ✗ Nơi sử dụng của phiếu đã chọn là phiên — Độc lập · Độc lập
- Bằng chứng: results/w5-plp-2026-10-22T08-44-44/evidence/PLP_10/PLP_10__hai-phieu.png
- Dọn dẹp: phiếu/mẫu xóa 2, còn 0; phiên dọn 1, còn 0

### HKG_PLP_14 (P1) — Chọn phiếu cho nội dung ND1 → Lưu phiên → Nơi sử dụng ghi ND1
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✓ Lưu phiên thành công — footer=Lưu Hủy phiên họp · count=1 · enabled=true | Cập nhật phiên họp thành công | PUT /api/meeting-config/ff74243a-8710-e56b-87ec-824c7c599dd6 HTTP 200
- ✗ Nơi sử dụng ghi ND1 — Độc lập
- Bằng chứng: results/w5-plp-2026-10-22T08-44-44/evidence/PLP_14/PLP_14__noi-su-dung-nd1.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

## BLOCKED (16)
### HKG_PLP_07 (P1) — Danh sách chọn: có phiếu Hoạt động độc lập; không có phiếu Đang biểu quyết, Kết thúc, đã gắn phiên khác; ghi n
- blockedCause: ENV
- ✓ Setup trạng thái DB/KT — run DB 200 · run KT 200 · close 200
- · Trạng thái OData HD/NH/DB/KT — HD Active · NH Draft · DB Processing · KT Closed
- ✗ G2 tạo và gắn vào phiên khác — Độc lập · {"status":200,"body":"ERR response.text: Protocol error (Network.getResponseBody): No data found for resource with given identifier\nResponse body is not available for a response that was navigated away from. Read response.body() before triggering any navigation."}
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✓ Có phiếu Hoạt động HD — Đạt
- ✓ Không có phiếu Đang biểu quyết DB — Đạt
- ✓ Không có phiếu Kết thúc KT — Đạt
- · Bản nháp NH có trong danh sách không — có NH
- Không gắn được phiếu G2 vào phiên thứ hai nên không chấm vế «đã gắn phiên khác». Các vế HD/DB/KT nằm ở phần trên. Không bấm Bắt đầu phiên.
- Bằng chứng: results/w5-plp-2026-10-22T08-44-44/evidence/PLP_07/PLP_07__ngan-keo-loc.png ; results/w5-plp-2026-10-22T08-44-44/evidence/PLP_07/PLP_07__loi.png
- Dọn dẹp: phiếu/mẫu xóa 5, còn 0; phiên dọn 2, còn 0

### HKG_PLP_32 (P2) — Xóa phiếu khỏi ND1 → «Độc lập»
- blockedCause: DATA
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✓ Tạo phiếu ND1 thành công — Tạo phiếu biểu quyết thành công
- ✓ Lưu phiên sau khi tạo phiếu ND1 — footer=Lưu Hủy phiên họp · count=1 · enabled=true | Cập nhật phiên họp thành công | PUT /api/meeting-config/ff74243a-2483-e765-bc7a-9aee6a421d04 HTTP 200
- Không thấy phiếu ND1 trong danh sách để xóa
- Bằng chứng: results/w5-plp-2026-10-22T08-44-44/evidence/PLP_32/PLP_32__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_34 (P1) — chu_tri mở panel Quản trị → tab «Phiếu biểu quyết»: bảng cho phiên, bảng cho ND1; phiếu Hoạt động
- blockedCause: ENV
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên gắn phiếu — phiên 0075243a-2325-51aa-a388-51cf77eb648e · toast Tạo phiếu biểu quyết thành công | Cập nhật phiên họp thất bại · nơi sử dụng Độc lập
- Không gắn được phiếu vào phiên: toast «Cập nhật phiên họp thất bại», phiếu vẫn «Độc lập» hoặc không thấy. Chưa đo vế sau, chưa tới Q-HKG-182. Không bấm Bắt đầu phiên.
- Bằng chứng: results/w5-plp-2026-10-22T08-44-44/evidence/PLP_34/PLP_34__sau-gan-phieu.png ; results/w5-plp-2026-10-22T08-44-44/evidence/PLP_34/PLP_34__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_37 (P1) — Chạy phiếu khi phiên còn Công bố (chưa Bắt đầu) → phiếu Đang biểu quyết
- blockedCause: ENV
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên gắn phiếu — phiên 0175243a-5725-85b5-ecb5-bdd4cda5367c · toast Tạo phiếu biểu quyết thành công | Cập nhật phiên họp thất bại · nơi sử dụng Độc lập
- Không gắn được phiếu vào phiên: toast «Cập nhật phiên họp thất bại», phiếu vẫn «Độc lập» hoặc không thấy. Chưa đo vế sau, chưa tới Q-HKG-182. Không bấm Bắt đầu phiên.
- Bằng chứng: results/w5-plp-2026-10-22T08-44-44/evidence/PLP_37/PLP_37__sau-gan-phieu.png ; results/w5-plp-2026-10-22T08-44-44/evidence/PLP_37/PLP_37__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_38 (P1) — thu_ky (người điều hành qua đồng bộ) xác nhận tham gia → Chạy phiếu được
- blockedCause: ENV
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên gắn phiếu — phiên 0275243a-b326-94ab-908f-0db4903a4ec9 · toast Tạo phiếu biểu quyết thành công | Cập nhật phiên họp thất bại · nơi sử dụng Độc lập
- Không gắn được phiếu vào phiên: toast «Cập nhật phiên họp thất bại», phiếu vẫn «Độc lập» hoặc không thấy. Chưa đo vế sau, chưa tới Q-HKG-182. Không bấm Bắt đầu phiên.
- Bằng chứng: results/w5-plp-2026-10-22T08-44-44/evidence/PLP_38/PLP_38__sau-gan-phieu.png ; results/w5-plp-2026-10-22T08-44-44/evidence/PLP_38/PLP_38__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_39 (P2) — chu_tri ủy quyền, người nhận đã đồng ý → ghi nhận ai chạy được phiếu
- blockedCause: ENV
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên gắn phiếu — phiên 0375243a-d72b-4dbf-65fc-7b24bc81b8f6 · toast Tạo phiếu biểu quyết thành công | Cập nhật phiên họp thất bại · nơi sử dụng Độc lập
- Không gắn được phiếu vào phiên: toast «Cập nhật phiên họp thất bại», phiếu vẫn «Độc lập» hoặc không thấy. Chưa đo vế sau, chưa tới Q-HKG-182. Không bấm Bắt đầu phiên.
- Bằng chứng: results/w5-plp-2026-10-22T08-44-44/evidence/PLP_39/PLP_39__sau-gan-phieu.png ; results/w5-plp-2026-10-22T08-44-44/evidence/PLP_39/PLP_39__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_40 (P1) — thanh_vien không có Chạy phiếu / Đóng phiếu / Công bố
- blockedCause: ENV
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên gắn phiếu — phiên 0475243a-9935-e3c8-8199-1609688d9971 · toast Tạo phiếu biểu quyết thành công | Cập nhật phiên họp thất bại · nơi sử dụng Độc lập
- Không gắn được phiếu vào phiên: toast «Cập nhật phiên họp thất bại», phiếu vẫn «Độc lập» hoặc không thấy. Chưa đo vế sau, chưa tới Q-HKG-182. Không bấm Bắt đầu phiên.
- Bằng chứng: results/w5-plp-2026-10-22T08-44-44/evidence/PLP_40/PLP_40__sau-gan-phieu.png ; results/w5-plp-2026-10-22T08-44-44/evidence/PLP_40/PLP_40__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_41 (P1) — Panel: «Đóng phiếu» → Kết thúc; «Công bố» → Đã công bố; «Xem kết quả» mở modal như ở `/admin/votings/surveys`
- blockedCause: ENV
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên gắn phiếu — phiên 0575243a-0e3b-3494-b7da-c56d8e365bd0 · toast Tạo phiếu biểu quyết thành công | Cập nhật phiên họp thất bại · nơi sử dụng Độc lập
- Không gắn được phiếu vào phiên: toast «Cập nhật phiên họp thất bại», phiếu vẫn «Độc lập» hoặc không thấy. Chưa đo vế sau, chưa tới Q-HKG-182. Không bấm Bắt đầu phiên.
- Bằng chứng: results/w5-plp-2026-10-22T08-44-44/evidence/PLP_41/PLP_41__sau-gan-phieu.png ; results/w5-plp-2026-10-22T08-44-44/evidence/PLP_41/PLP_41__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_42 (P1) — Nút «Công bố» hiện ngay khi Đang biểu quyết → ghi nhận lệch spec
- blockedCause: ENV
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên gắn phiếu — phiên 0675243a-893c-b024-b06a-bcaa044fb801 · toast Tạo phiếu biểu quyết thành công | Cập nhật phiên họp thất bại · nơi sử dụng Độc lập
- Không gắn được phiếu vào phiên: toast «Cập nhật phiên họp thất bại», phiếu vẫn «Độc lập» hoặc không thấy. Chưa đo vế sau, chưa tới Q-HKG-182. Không bấm Bắt đầu phiên.
- Bằng chứng: results/w5-plp-2026-10-22T08-44-44/evidence/PLP_42/PLP_42__sau-gan-phieu.png ; results/w5-plp-2026-10-22T08-44-44/evidence/PLP_42/PLP_42__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_43 (P2) — Chạy phiếu của ND1 khi ND1 chưa bắt đầu → phiếu Đang biểu quyết
- blockedCause: ENV
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên gắn phiếu — phiên 0775243a-1a3c-f514-ba8a-704644481448 · toast Tạo phiếu biểu quyết thành công | Cập nhật phiên họp thất bại · nơi sử dụng Độc lập
- Không gắn được phiếu vào phiên: toast «Cập nhật phiên họp thất bại», phiếu vẫn «Độc lập» hoặc không thấy. Chưa đo vế sau, chưa tới Q-HKG-182. Không bấm Bắt đầu phiên.
- Bằng chứng: results/w5-plp-2026-10-22T08-44-44/evidence/PLP_43/PLP_43__sau-gan-phieu.png ; results/w5-plp-2026-10-22T08-44-44/evidence/PLP_43/PLP_43__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_44 (P1) — Phiếu gắn phiên không có «Chạy phiếu» ở `/admin/votings/surveys` (chỉ chạy qua panel)
- blockedCause: ENV
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên gắn phiếu — phiên 0875243a-e13d-8e96-b044-9a30a783f352 · toast Tạo phiếu biểu quyết thành công | Cập nhật phiên họp thất bại · nơi sử dụng Độc lập
- Không gắn được phiếu vào phiên: toast «Cập nhật phiên họp thất bại», phiếu vẫn «Độc lập» hoặc không thấy. Chưa đo vế sau, chưa tới Q-HKG-182. Không bấm Bắt đầu phiên.
- Bằng chứng: results/w5-plp-2026-10-22T08-44-44/evidence/PLP_44/PLP_44__sau-gan-phieu.png ; results/w5-plp-2026-10-22T08-44-44/evidence/PLP_44/PLP_44__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_45 (P2) — Màn chờ thanh_vien: mục «Phiếu lấy ý kiến» có 2 bảng (phiên, nội dung)
- blockedCause: ENV
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên gắn phiếu — phiên 0975243a-313f-0e5f-bcc9-3d7172930100 · toast Tạo phiếu biểu quyết thành công | Cập nhật phiên họp thất bại · nơi sử dụng Độc lập
- Không gắn được phiếu vào phiên: toast «Cập nhật phiên họp thất bại», phiếu vẫn «Độc lập» hoặc không thấy. Chưa đo vế sau, chưa tới Q-HKG-182. Không bấm Bắt đầu phiên.
- Bằng chứng: results/w5-plp-2026-10-22T08-44-44/evidence/PLP_45/PLP_45__sau-gan-phieu.png ; results/w5-plp-2026-10-22T08-44-44/evidence/PLP_45/PLP_45__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_49 (P1) — thanh_vien báo vắng → không biểu quyết được phiếu của phiên
- blockedCause: ENV
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên gắn phiếu — phiên 0a75243a-a23f-4171-ed4f-4460a892043a · toast Tạo phiếu biểu quyết thành công | Cập nhật phiên họp thất bại · nơi sử dụng Độc lập
- Không gắn được phiếu vào phiên: toast «Cập nhật phiên họp thất bại», phiếu vẫn «Độc lập» hoặc không thấy. Chưa đo vế sau, chưa tới Q-HKG-182. Không bấm Bắt đầu phiên.
- Bằng chứng: results/w5-plp-2026-10-22T08-44-44/evidence/PLP_49/PLP_49__sau-gan-phieu.png ; results/w5-plp-2026-10-22T08-44-44/evidence/PLP_49/PLP_49__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_50 (P1) — Người nhận ủy quyền (đã đồng ý) biểu quyết thay → ghi nhận kết quả ghi cho ai
- blockedCause: ENV
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên gắn phiếu — phiên 0b75243a-f23f-67b5-d751-defda926b5c2 · toast Tạo phiếu biểu quyết thành công | Cập nhật phiên họp thất bại · nơi sử dụng Độc lập
- Không gắn được phiếu vào phiên: toast «Cập nhật phiên họp thất bại», phiếu vẫn «Độc lập» hoặc không thấy. Chưa đo vế sau, chưa tới Q-HKG-182. Không bấm Bắt đầu phiên.
- Bằng chứng: results/w5-plp-2026-10-22T08-44-44/evidence/PLP_50/PLP_50__sau-gan-phieu.png ; results/w5-plp-2026-10-22T08-44-44/evidence/PLP_50/PLP_50__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_52 (P2) — Sửa phiếu đã gửi trong phiên → kết quả tính lần cuối
- blockedCause: ENV
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên gắn phiếu — phiên 0c75243a-3441-07f1-b125-188fd68f27c7 · toast Tạo phiếu biểu quyết thành công | Cập nhật phiên họp thất bại · nơi sử dụng Độc lập
- Không gắn được phiếu vào phiên: toast «Cập nhật phiên họp thất bại», phiếu vẫn «Độc lập» hoặc không thấy. Chưa đo vế sau, chưa tới Q-HKG-182. Không bấm Bắt đầu phiên.
- Bằng chứng: results/w5-plp-2026-10-22T08-44-44/evidence/PLP_52/PLP_52__sau-gan-phieu.png ; results/w5-plp-2026-10-22T08-44-44/evidence/PLP_52/PLP_52__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_53 (P1) — thanh_vien chưa xác nhận tham gia không mở được Xem kết quả phiếu của phiên (kể cả sau Công bố)
- blockedCause: ENV
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên gắn phiếu — phiên 0d75243a-bc41-03f0-17f6-035ca1d7fe30 · toast Tạo phiếu biểu quyết thành công | Cập nhật phiên họp thất bại · nơi sử dụng Độc lập
- Không gắn được phiếu vào phiên: toast «Cập nhật phiên họp thất bại», phiếu vẫn «Độc lập» hoặc không thấy. Chưa đo vế sau, chưa tới Q-HKG-182. Không bấm Bắt đầu phiên.
- Bằng chứng: results/w5-plp-2026-10-22T08-44-44/evidence/PLP_53/PLP_53__sau-gan-phieu.png ; results/w5-plp-2026-10-22T08-44-44/evidence/PLP_53/PLP_53__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

## OBSERVED (2)
### HKG_PLP_04 (P2) — Form Tạo mới phiên (chưa lưu lần nào) → ghi nhận có tab Phiếu không, thêm phiếu trước khi lưu phiên được không
- · Tab trên form tạo phiên chưa lưu — Thông tin phiên họp | Nội dung phiên họp | Tài liệu | Phiếu lấy ý kiến | Sơ đồ chỗ ngồi
- · Mở form phiếu khi phiên chưa lưu — mở được
- · Phiếu mồ côi sau khi đóng form không Lưu — không tạo phiếu
- Bằng chứng: results/w5-plp-2026-10-22T08-44-44/evidence/PLP_04/PLP_04__form-tao-moi.png ; results/w5-plp-2026-10-22T08-44-44/evidence/PLP_04/PLP_04__form-phieu-chua-co-id.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLP_18 (P2) — Người hỗ trợ nằm trong người biểu quyết khi đồng bộ — ghi nhận
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- · Vị trí «QA-AUTOTEST Hỗ trợ» khi bật đồng bộ — thẻ: QA-AUTOTEST Thư ký, QA-AUTOTEST Chủ trì, QA-AUTOTEST Thành viên, QA-AUTOTEST Hỗ trợ · có trong form: true
- Bằng chứng: results/w5-plp-2026-10-22T08-44-44/evidence/PLP_18/PLP_18__thanh-phan-dong-bo.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 1, còn 0

## PASS (7)
PLP_09 · PLP_11 · PLP_12 · PLP_15 · PLP_17 · PLP_21 · PLP_24

## NOT-RUN (14)
- Ngắt mạch ENV — gắn phiếu vào phiên đã thất bại quá ngưỡng, không chạy lại cùng một lỗi: PLP_54 · PLP_56 · PLP_57 · PLP_61 · PLP_64 · PLP_65
- Chưa có kịch bản tự động cho case này: PLP_08 · PLP_16 · PLP_35 · PLP_36 · PLP_46 · PLP_47 · PLP_48 · PLP_57b

## Bài học UI / TC đề xuất
| L1 | Tab Phiếu lấy ý kiến của form phiên có «Thêm phiếu lấy ý kiến» và ngăn kéo «Chọn từ danh sách phiếu» (ô tick, Xác nhận, Hủy). | — | chưa ghi CASE-LIST |
## Dọn dẹp cuối batch
- Đã quét theo RUN_ID 202610221544. Đọc lại: phiếu còn 0 · phiên còn 0
- QA-AUTOTEST có sẵn trước batch (không đụng): 3

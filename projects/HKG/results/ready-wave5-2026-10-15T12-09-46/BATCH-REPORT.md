# Báo cáo kiểm thử — HKG phiếu trong phiên (PLP) (đang chạy)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net · bundle: https://hopkhonggiay.ddns.net/assets/app-DGInWKRp.js · repo f3dd38e
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, nguoi_uy_quyen, nguoi_duyet_tl · RUN_ID 202610151909
- Thời điểm: 2026-10-15T12:09:47.731Z → 2026-10-15T12:48:52.787Z
- Cổng dụng cụ đo: ĐẠT — vệ sinh 29/29 · chấm 6/6 · Cổng môi trường: ĐẠT — đúng hệ https://hopkhonggiay.ddns.net, canary phiên Công bố tạo rồi xóa (còn 0)
- Vệ sinh dữ liệu: chưa chấm
- Script: projects/HKG/run-w5-plp.js + w5-handlers-plp.js

- Tiến độ: 65/79 · PASS 41 · FAIL 6 · BLOCKED 16 · OBSERVED 2 · NOT-RUN 0

## Giới hạn của phép đo này
- Không chạy HKG_PLP_59, PLP_60, PLP_62, PLP_63 và mọi case [security].
- Không chạy lại case đã có kết quả đo (không tính NOT-RUN): HKG_PLP_08, HKG_PLP_16, HKG_PLP_35, HKG_PLP_36, HKG_PLP_46, HKG_PLP_47, HKG_PLP_48.
- Không bấm «Bắt đầu phiên».
- Q-HKG-182 chỉ được trích khi đã tới bước «Chạy phiếu» lúc phiên còn Công bố mà build chặn. Không gắn được phiếu vào phiên thì là ENV, không phải câu trả lời cho Q-HKG-182.
- FAIL là Potential Failure (E-05), chưa phải bug, không tạo ticket (H-02).

## Case kẹt Q-HKG-182
- Không có case nào bị chặn đúng ở bước Chạy phiếu khi phiên Công bố.

## FAIL (6)
### HKG_PLQ_31 (P2) — Kết hợp Tiêu đề + Trạng thái + Nơi sử dụng + Ngày tạo → giao các điều kiện
- ✓ Giao điều kiện Hoạt động + Độc lập + hôm nay: chỉ A
- ✗ Đổi sang Bản nháp: chỉ B
- Bằng chứng: results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_31/PLQ_31__giao-hoat-dong.png ; results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_31/PLQ_31__giao-nhap.png
- Dọn dẹp: phiếu/mẫu xóa 2, còn 0; phiên dọn 0, còn 0

### HKG_PLQ_32 (P2) — Xóa bộ lọc → về toàn bộ danh sách được xem
- ✗ Xóa bộ lọc: ô tìm trống, trạng thái không còn giá trị đã chọn — ô «QA-AUTOTEST PLQ_32 202610151909» · trạng thái «Bản Nháp + 0 ...»
- ✗ Tổng phân trang về như trước khi lọc — trước «» · sau «»
- Bằng chứng: results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_32/PLQ_32__dang-loc.png ; results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_32/PLQ_32__da-xoa.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

### HKG_PLQ_70 (P3) — Bỏ thẻ người biểu quyết bằng X → mất khỏi danh sách
- ✓ Mất thẻ Hỗ trợ, còn Thành viên — QA-AUTOTEST Thành viên
- ✗ Mở lại cây: Hỗ trợ không còn tick — không thấy checkbox
- ✓ Không POST tạo phiếu — 0
- Bằng chứng: results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_70/PLQ_70__sau-bo.png ; results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_70/PLQ_70__cay.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLQ_71 (P2) — Một người vừa là Người điều hành vừa là người biểu quyết → ghi nhận cho phép không, kết quả đếm thế nào
- · Cho lưu hay chặn (Observed, Q-HKG-178) — chọn Chủ trì làm người biểu quyết=true · HTTP 200 · Tạo phiếu biểu quyết thành công
- ✓ Không 5xx — —
- ✓ Chạy phiếu (setup để đọc Tổng thành phần) — HTTP 200
- ✗ Mở được Xem kết quả — không có nút
- Bằng chứng: results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_71/PLQ_71__sau-luu.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

### HKG_PLQ_86 (P1) — Phiếu 3 vấn đề 3 loại → Hoàn thành → mở Sửa hiện đúng
- ✓ Hoàn thành được — Tạo phiếu biểu quyết thành công
- ✓ Đủ 3 nội dung — ["QA vấn đề 1 PLQ_86","QA vấn đề 2 PLQ_86","QA vấn đề 3 PLQ_86"]
- ✗ Đủ 3 loại
- ✓ Còn phương án đã nhập — ["Đồng ý","Không đồng ý","QA phương án 1","QA phương án 2","QA phương án 1","QA phương án 2"]
- Bằng chứng: results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_86/PLQ_86__truoc-luu.png ; results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_86/PLQ_86__sua.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

### HKG_PLQ_94 (P2) — Bấm Hoàn thành 2 lần thật nhanh → chỉ 1 phiếu
- ✓ Chỉ 1 phiếu sau double-click — lưới 1 · API 1 · POST 2 · Tạo phiếu biểu quyết thành công | Tạo phiếu biểu quyết thất bại. Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn!
- ✗ Không 5xx — 500 /api/survey
- Bằng chứng: results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_94/PLQ_94__double.png ; results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_94/PLQ_94__luoi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

## BLOCKED (16)
### HKG_PLQ_28 (P2) — Nơi sử dụng «Độc lập» / theo tên phiên → đúng phiếu; ghi nhận kiểu control
- blockedCause: ENV
- Không gắn được phiếu vào phiên nên không lọc được Nơi sử dụng theo phiên
- Bằng chứng: results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_28/PLQ_28__sau-gan.png ; results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_28/PLQ_28__loi.png
- Dọn dẹp: phiếu/mẫu xóa 2, còn 0; phiên dọn 1, còn 0

### HKG_PLQ_44 (P2) — Tiêu đề 256 ký tự → lưu đủ; gõ ký tự 257 → ô giữ 256
- blockedCause: TOOL
- ✓ Gõ thêm ký tự thứ 257 thì ô giữ 256 — 256
- · Có thông báo khi gõ quá maxlength (Q-HKG-168 — chép) — (không toast)
- ✗ Hoàn thành được — Tạo phiếu biểu quyết thất bại. Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn!
- Không mở lại được phiếu
- Bằng chứng: results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_44/PLQ_44__do-dai.png ; results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_44/PLQ_44__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLQ_67 (P1) — Mở cây đơn vị, chọn cá nhân thanh_vien → hiện thẻ; lưu đúng
- blockedCause: TOOL
- ✓ Chọn cá nhân Thành viên trên cây/ô lọc, hiện thẻ — QA-AUTOTEST Chủ trì | QA-AUTOTEST Thành viên
- Lỗi dụng cụ đo: ctx.lesson is not a function
- Bằng chứng: results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_67/PLQ_67__the.png ; results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_67/PLQ_67__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLQ_68 (P2) — Chọn cả đơn vị «Phòng Công nghệ thông tin» → ghi nhận thẻ đơn vị hay bung từng người
- blockedCause: DATA
- Không thấy đơn vị «Phòng Công nghệ thông tin» trong cây. Đã thấy:
- Bằng chứng: results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_68/PLQ_68__cay.png ; results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_68/PLQ_68__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLQ_69 (P2) — Chọn Nhóm → ghi nhận cây có Nhóm không; có thì thành viên nhóm vào danh sách biểu quyết
- blockedCause: FEATURE
- · Cây có «Nhóm» không (Observed, Q-HKG-181) — không · mẫu:
- Cây người biểu quyết không có «Nhóm» — vế chọn nhóm Blocked theo TC
- Bằng chứng: results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_69/PLQ_69__cay.png ; results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_69/PLQ_69__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLQ_73 (P1) — Thêm tài liệu PDF 1MB từ máy → hiện ở danh sách; Hoàn thành → mở lại còn file
- blockedCause: TOOL
- Lỗi dụng cụ đo: ctx.lesson is not a function
- Bằng chứng: results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_73/PLQ_73__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLQ_74 (P2) — Chọn tệp từ Thư viện cá nhân → thêm vào danh sách
- blockedCause: TOOL
- ✓ Tệp hiện trong Thư viện cá nhân
- ✓ Thấy tệp trong hộp thư viện
- Lỗi dụng cụ đo: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_74/PLQ_74__thu-vien.png ; results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_74/PLQ_74__chon-thu-vien.png ; results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_74/PLQ_74__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLQ_75 (P2) — Kéo thả file vào vùng tải → thêm vào danh sách
- blockedCause: TOOL
- Headless không đưa được file vào vùng kéo-thả (DataTransfer). Hộp: Thêm tài liệu Kéo file từ máy vào. Bấm Xác nhận để thêm tài liệu. Kéo file vào đây hoặc bấm để chọn txt, doc, docx, xls, xlsx, pdf, png, jpg. Tối đa 50MB. Chọn
- Bằng chứng: results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_75/PLQ_75__sau-tha.png ; results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_75/PLQ_75__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLQ_77 (P2) — File .mp4 → ghi nhận nhận hay chặn (spec phiếu không cho, popup tài liệu phiên cho)
- blockedCause: TOOL
- Máy không có ffmpeg để sinh video 10 giây
- Bằng chứng: results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_77/PLQ_77__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLQ_80 (P2) — File 0 byte; file .exe đổi đuôi .pdf → ghi nhận chặn hay nhận
- blockedCause: TOOL
- · Rong.pdf: chặn hay nhận (Observed, Q-HKG-132) — Thêm tài liệu Kéo file từ máy vào. Bấm Xác nhận để thêm tài liệu. Kéo file vào đây hoặc bấm để chọn txt, doc, docx, xls, xlsx, pdf, png, jpg. Tối đa 50MB. Chọn từ thư viện tài liệu Hủy Xác nhận
- · Gia.pdf: chặn hay nhận (Observed, Q-HKG-132) — Thêm tài liệu Kéo file từ máy vào. Bấm Xác nhận để thêm tài liệu. Kéo file vào đây hoặc bấm để chọn txt, doc, docx, xls, xlsx, pdf, png, jpg. Tối đa 50MB. Chọn từ thư viện tài liệu File chờ xác nhận (1) QA-AUTOTEST PLQ_8
- Lỗi dụng cụ đo: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_80/PLQ_80__Rong.png ; results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_80/PLQ_80__Gia.png ; results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_80/PLQ_80__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLQ_81 (P2) — Xem file gốc → trình xem; 2 file có nút < >, 1 file không có < >
- blockedCause: TOOL
- Lỗi dụng cụ đo: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_81/PLQ_81__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLQ_82 (P2) — Tải file ở danh sách và trong trình xem → đúng tên, mở được
- blockedCause: TOOL
- ✓ Hoàn thành được — Tạo phiếu biểu quyết thành công
- ✗ Tải từ danh sách: đúng tên, là PDF —  · undefined byte
- Lỗi dụng cụ đo: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_82/PLQ_82__tai-danh-sach.png ; results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_82/PLQ_82__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

### HKG_PLQ_83 (P3) — Trình xem: Toàn màn hình → Thu nhỏ → X
- blockedCause: TOOL
- Lỗi dụng cụ đo: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_83/PLQ_83__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLQ_87 (P3) — Thêm / nhân bản / xóa vấn đề trong form phiếu như form mẫu (smoke)
- blockedCause: TOOL
- ✓ Có Vấn đề 2
- ✗ Nhân bản ra Vấn đề 3
- ✓ Xóa vấn đề giữa, còn 2 vấn đề — đếm nhãn 2
- Lỗi dụng cụ đo: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_87/PLQ_87__con-2.png ; results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_87/PLQ_87__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLQ_99 (P1) — Sửa phiếu Đang biểu quyết: chỉ Lưu / Hủy, không Thêm vấn đề / Nhân bản; đổi Tiêu đề → lưới đổi, vẫn Đang biểu
- blockedCause: TOOL
- ✓ Setup Đang biểu quyết — HTTP 200
- Không mở Sửa
- Bằng chứng: results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_99/PLQ_99__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

### HKG_PLQ_100 (P1) — Đang biểu quyết: thêm người biểu quyết mới → người đó thấy phiếu ở «Phiếu của tôi» với «Tham gia biểu quyết»
- blockedCause: TOOL
- Không mở Sửa
- Bằng chứng: results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_100/PLQ_100__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

## OBSERVED (2)
### HKG_PLQ_40 (P2) — Đã nhập nội dung tay rồi chọn mẫu → ghi nhận hỏi ghi đè không, nội dung tay mất hay giữ
- · Hỏi ghi đè và nội dung sau khi chọn mẫu (chép, không chấm) — hộp «» · nội dung «QA nội dung mẫu PLQ_40»
- Bằng chứng: results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_40/PLQ_40__sau-chon-mau.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

### HKG_PLQ_92 (P2) — Hoạt động → Sửa → Lưu nháp → ghi nhận quay về Bản nháp được không
- · Còn nút «Lưu nháp» không (Observed) — Đóng, Clear, Thêm tài liệu, Xóa nội dung phiếu, Nhân bản, Xóa, Thêm phương án, Thêm vấn đề, Lưu nháp, Hoàn thành, Hủy
- · Trạng thái sau Lưu nháp (Observed) — QA-AUTOTEST PLQ_92 202610151909 admin 15/10/2026 19:44 Độc lập Bản nháp · HTTP 200 · Cập nhật phiếu thành công
- Bằng chứng: results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_92/PLQ_92__form-sua.png ; results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_92/PLQ_92__sau.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

## PASS (41)
PLQ_29 · PLQ_30 · PLQ_33 · PLQ_34 · PLQ_35 · PLQ_36 · PLQ_37 · PLQ_38 · PLQ_39 · PLQ_41 · PLQ_43 · PLQ_45 · PLQ_46 · PLQ_47 · PLQ_48 · PLQ_49 · PLQ_50 · PLQ_51 · PLQ_52 · PLQ_53 · PLQ_54 · PLQ_55 · PLQ_56 · PLQ_57 · PLQ_58 · PLQ_59 · PLQ_60 · PLQ_61 · PLQ_63 · PLQ_64 · PLQ_65 · PLQ_72 · PLQ_76 · PLQ_84 · PLQ_90 · PLQ_91 · PLQ_93 · PLQ_95 · PLQ_96 · PLQ_97 · PLQ_98

## NOT-RUN (0)

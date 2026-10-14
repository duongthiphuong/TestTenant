# Báo cáo kiểm thử — HKG wave 6 (w6-kl-p2)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: c933c09 · bundle app-DGInWKRp.js   | Tài khoản: admin_A, chu_tri, thu_ky, thanh_vien
- Thời điểm: 2026-10-13T15:46:57.022Z → 2026-10-13T17:06:00.575Z

- Run ID: 202610132246 | Môi trường: stag
- Tiến độ: 41 case · PASS 10 · FAIL 11 · BLOCKED 20 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu  ·  Vệ sinh dữ liệu: —

## FAIL
### HKG_KL_07 — Mặc định tab Kết luận: ô tìm trống, select Nội dung, ô nhập trống
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Ô tìm = «»; select = «QA-AUTOTEST KLP2 202610132246»; ô nhập = «», placeholder «Nhập kết luận...». Ghi nhận lệch spec «Lọc theo: Không có»: select mặc định là mục phiên, không phải «Không có» → Spec mismatch (không kết luận bug).
- Bằng chứng: evidence/HKG_KL_07/HKG_KL_07__mac-dinh.png
- Dọn: QA-AUTOTEST KL_07 202610132246…: không có; còn 0 dòng (đọc lại sau dọn)

### HKG_KL_08 — Danh sách: căn trái, rê chuột đổi màu nền; ghi nhận thứ tự mặc định
- Priority: P3 · nhãn: Potential Failure — chưa phân loại
- Thực tế: text-align = start; nền trước/sau khi rê chuột = rgb(255, 255, 255) → rgb(255, 255, 255). [PENDING Q-HKG-72 — chỉ ghi nhận, chưa chấm]: KL1 ở y=375, KL2 ở y=443 → KL1 (tạo trước) nằm trên
- Bằng chứng: evidence/HKG_KL_08/HKG_KL_08__hover.png
- Dọn: QA-AUTOTEST KL_08 202610132246…: xóa 3 lần; còn 0 dòng (đọc lại sau dọn)

### HKG_KL_15 — Có dấu + không dấu → hiện đúng nguyên văn
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Request POST 200,POST 200; hiện = «QA-AUTOTEST KL_15 202610132246 Kết luận phiên họp — ket luan»; sau F5 = «null».
- Bằng chứng: evidence/HKG_KL_15/HKG_KL_15__sau-tao.png
- Dọn: QA-AUTOTEST KL_15 202610132246…: xóa 3 lần; còn 0 dòng (đọc lại sau dọn)

### HKG_KL_19 — 3 khoảng trắng đầu/cuối → lưu đã cắt
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: textContent = null (kỳ vọng "QA-AUTOTEST KL_19 202610132246 trim"); request .
- Bằng chứng: evidence/HKG_KL_19/HKG_KL_19__sau-tao.png
- Dọn: QA-AUTOTEST KL_19 202610132246…: xóa 2 lần; còn 0 dòng (đọc lại sau dọn)

### HKG_KL_21 — Nội dung trùng → vẫn tạo, 2 dòng giống nhau
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Request lần 1: ; lần 2: POST 200 (toast «»); số dòng giống hệt = 10.
- Bằng chứng: evidence/HKG_KL_21/HKG_KL_21__hai-dong.png
- Dọn: QA-AUTOTEST KL_21 202610132246…: xóa 2 lần; còn 0 dòng (đọc lại sau dọn)

### HKG_KL_26 — Bấm lưu 2 lần nhanh → chỉ 1 kết luận
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Request ghi: POST 200,POST 200; số dòng ngay sau = 2; sau F5 = 0.
- Bằng chứng: evidence/HKG_KL_26/HKG_KL_26__sau-bam.png
- Dọn: QA-AUTOTEST KL_26 202610132246…: xóa 2 lần; còn 0 dòng (đọc lại sau dọn)

### HKG_KL_30 — Sửa rồi Hủy/Esc → giữ nội dung cũ
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Thoát sửa: không có nút «Hủy» → nhấn Esc; sau F5 còn nội dung cũ = false, còn «Bỏ» = false. [PENDING Q-HKG-68 — chỉ ghi nhận, chưa chấm]: hộp hỏi xác nhận bỏ thay đổi: «QA-AUTOTEST KLP2 202610132246 22:49 13/10/2026 - 00:19 14/10/2026 Đang diễn ra Thông tin Nội dung QA-AUTOTEST ND1 KLP2 QA-AUTOTEST ND2 KLP2 Tài liệu p | QA-AUTOTEST KLP2 202610132246 15:50 13/10/2026 - 00:19 14/10/2026 07:36:16 Đang diễn ra QA-AUTOTEST ND2 KLP2 Kết luận Chọn biểu mẫu văn bản kết luận Q | Rời phiên họp Rời phiên họp Bạn có chắc chắn muốn rời QA-AUTOTEST KLP2 202610132246? Hủy Xác nhận» 
- Bằng chứng: evidence/HKG_KL_30/HKG_KL_30__dang-sua.png · evidence/HKG_KL_30/HKG_KL_30__sau-huy.png
- Dọn: QA-AUTOTEST KL_30 202610132246…: xóa 2 lần; còn 0 dòng (đọc lại sau dọn)

### HKG_KL_36 — thu_ky xóa kết luận do chu_tri tạo
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: thu_ky vào phòng nhưng không thấy dòng của chu_tri trong tab Kết luận.
- Dọn: QA-AUTOTEST KL_36 202610132246…: không có; còn 0 dòng (đọc lại sau dọn)

### HKG_KL_34 — Xóa → hộp xác nhận → Hủy → kết luận còn
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Hộp xác nhận (ghi nhận): «QA-AUTOTEST KLP2 202610132246 22:49 13/10/2026 - 00:19 14/10/2026 Đang diễn ra Thông tin Nội dung QA-AUTOTEST ND1 KLP2 QA-AUTOTEST ND2 KLP2 Tài liệu phiên họp Phiếu lấy ý kiến Thành phần tham dự Tài l» nút [|Ủy quyền thay mặt|Báo vắng|Tham gia phiên họp]; bấm Hủy = true; sau F5 kết luận còn = false.
- Bằng chứng: evidence/HKG_KL_34/HKG_KL_34__hop-xac-nhan.png
- Dọn: QA-AUTOTEST KL_34 202610132246…: không có; còn 0 dòng (đọc lại sau dọn)

### HKG_KL_54 — Bỏ lọc (chọn lại phiên) → về danh sách mặc định
- Priority: P2 · nhãn: Potential Failure — chưa phân loại (có thể Requirement Unclear: select Nội dung có lọc danh sách không? — cùng nghi vấn KL_50 P1)
- Thực tế: Mặc định: Chung=false, ND1=false; lọc ND1: Chung=false, ND1=false; chọn lại phiên: Chung=false, ND1=false.
- Bằng chứng: evidence/HKG_KL_54/HKG_KL_54__mac-dinh-truoc.png · evidence/HKG_KL_54/HKG_KL_54__bo-loc.png
- Dọn: QA-AUTOTEST KL_54 202610132246…: không có; còn 0 dòng (đọc lại sau dọn)

### HKG_KL_55 — F5 khi đang lọc ND1
- Priority: P3 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Trước F5 select = «». [PENDING Q-HKG-55 — chỉ ghi nhận, chưa chấm]: sau F5 select = «»; dòng ND1 hiện = false
- Bằng chứng: evidence/HKG_KL_55/HKG_KL_55__sau-f5.png
- Dọn: QA-AUTOTEST KL_55 202610132246…: không có; còn 0 dòng (đọc lại sau dọn)

## BLOCKED
### HKG_KL_05 — Khách mời xem kết luận
- Priority: P2 · blockedCause: DATA
- Thực tế: Thiếu tài khoản khách mời trong account.md (chỉ có admin_A, chu_tri, ho_tro, thu_ky, thanh_vien, quan_ly, nguoi_duyet_tl, nguoi_uy_quyen). YÊU CẦU CHO DEV/QA: cấp 1 tài khoản khách mời (alias khach_moi) và thêm vào account.md; không tự bịa tài khoản (K-01).

### HKG_KL_06 — Tổng thể tab Kết luận: căn lề, font, chính tả; zoom 80%/200%
- Priority: P3 · blockedCause: TOOL
- Thực tế: Đo được: font = system-ui; text-align = start; tràn ngang px (100%/80%/200%) = 0/0/1; placeholder «Nhập kết luận...». Nhãn đã chép: Diễn biến · 13/10 · QC · QA-AUTOTEST Chủ trì · Bắt đầu phiên họp · QA-AUTOTEST KLP2 202610132246 · 22:50 · Bắt đầu nội dung · QA-AUTOTEST ND2 KLP2 · Kết luận · Chọn biểu mẫu văn bản kết luận · QA-AUTOTEST KL_06 202610132246 KL1 · Nội dung:. Phần «chính tả mọi nhãn» và «nút không bị che / không chồng chữ» cần người đọc ảnh zoom-100/80/200 (chưa tự chấm — không PASS khi chưa kiểm hết, E-03/E-04).
- Bằng chứng: evidence/HKG_KL_06/HKG_KL_06__zoom-100.png · evidence/HKG_KL_06/HKG_KL_06__zoom-80.png · evidence/HKG_KL_06/HKG_KL_06__zoom-200.png
- Dọn: QA-AUTOTEST KL_06 202610132246…: xóa 1 lần; còn 0 dòng (đọc lại sau dọn)

### HKG_KL_31 — thu_ky sửa kết luận do chu_tri tạo
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.click: Timeout 30000ms exceeded.
- Dọn: QA-AUTOTEST KL_31 202610132246…: không có; còn 0 dòng (đọc lại sau dọn)

### HKG_KL_32 — chu_tri và thu_ky cùng mở sửa một kết luận
- Priority: P3 · blockedCause: FEATURE
- Thực tế: thu_ky không có nút sửa trên kết luận của chu_tri (Q-HKG-208) — không dựng được tình huống hai người cùng sửa.
- Dọn: QA-AUTOTEST KL_32 202610132246…: không có; còn 0 dòng (đọc lại sau dọn)

### HKG_KL_37 — Ô tìm trống + Enter → đủ kết luận
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.fill: Timeout 30000ms exceeded.
- Dọn: QA-AUTOTEST KL_37 202610132246…: không có; còn 0 dòng (đọc lại sau dọn)

### HKG_KL_40 — Tìm «ngan sach» với «Ngân sách»
- Priority: P3 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.fill: Timeout 30000ms exceeded.
- Dọn: QA-AUTOTEST KL_40 202610132246…: không có; còn 0 dòng (đọc lại sau dọn)

### HKG_KL_41 — Tìm %, Alp_a, </td>, @#$
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.fill: Timeout 30000ms exceeded.
- Dọn: QA-AUTOTEST KL_41 202610132246…: không có; còn 0 dòng (đọc lại sau dọn)

### HKG_KL_42 — Từ khóa «   Alpha   » có khoảng trắng
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.fill: Timeout 30000ms exceeded.
- Dọn: QA-AUTOTEST KL_42 202610132246…: không có; còn 0 dòng (đọc lại sau dọn)

### HKG_KL_43 — Từ khóa có dấu «biên bản» (Telex)
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.fill: Timeout 30000ms exceeded.
- Dọn: QA-AUTOTEST KL_43 202610132246…: không có; còn 0 dòng (đọc lại sau dọn)

### HKG_KL_44 — Dán «Gamma» vào ô tìm
- Priority: P3 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.evaluate: TypeError: Cannot read properties of undefined (reading 'writeText')
- Dọn: QA-AUTOTEST KL_44 202610132246…: không có; còn 0 dòng (đọc lại sau dọn)

### HKG_KL_45 — Tìm từ khóa không tồn tại → danh sách trống
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.fill: Timeout 30000ms exceeded.
- Dọn: QA-AUTOTEST KL_45 202610132246…: không có; còn 0 dòng (đọc lại sau dọn)

### HKG_KL_46 — Tìm theo tên nội dung «ND1 QA» và tên phiên
- Priority: P3 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.fill: Timeout 30000ms exceeded.
- Dọn: QA-AUTOTEST KL_46 202610132246…: không có; còn 0 dòng (đọc lại sau dọn)

### HKG_KL_47 — Xóa từ khóa, Enter → về danh sách mặc định
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.fill: Timeout 30000ms exceeded.
- Dọn: QA-AUTOTEST KL_47 202610132246…: không có; còn 0 dòng (đọc lại sau dọn)

### HKG_KL_48 — F5 sau khi tìm
- Priority: P3 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.fill: Timeout 30000ms exceeded.
- Dọn: QA-AUTOTEST KL_48 202610132246…: không có; còn 0 dòng (đọc lại sau dọn)

### HKG_KL_49 — Mở select Nội dung; bấm «Lọc kết luận»
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.click: Timeout 30000ms exceeded.
- Dọn: QA-AUTOTEST KL_49 202610132246…: không có; còn 0 dòng (đọc lại sau dọn)

### HKG_KL_51 — Chọn cùng lúc ND1 và ND2
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.evaluate: Timeout 30000ms exceeded.
- Dọn: QA-AUTOTEST KL_51 202610132246…: không có; còn 0 dòng (đọc lại sau dọn)

### HKG_KL_99 — Cửa sổ 2 sửa kết luận đã bị chu_tri xóa
- Priority: P2 · blockedCause: FEATURE
- Thực tế: thu_ky (cửa sổ 2) có KL1/KL2 = false/false nhưng KHÔNG có nút edit trên kết luận của chu_tri (Q-HKG-208) → vế thao tác trên dòng đã xóa Blocked theo TC, ghi nhận. chu_tri xóa KL1: mất = true.
- Dọn: QA-AUTOTEST KL_99 202610132246…: không có; còn 0 dòng (đọc lại sau dọn)

### HKG_KL_100 — Cửa sổ 2 xóa lại kết luận đã bị chu_tri xóa
- Priority: P2 · blockedCause: FEATURE
- Thực tế: thu_ky (cửa sổ 2) có KL1/KL2 = false/false nhưng KHÔNG có nút delete trên kết luận của chu_tri (Q-HKG-208) → vế thao tác trên dòng đã xóa Blocked theo TC, ghi nhận. chu_tri xóa KL1: mất = true.
- Dọn: QA-AUTOTEST KL_100 202610132246…: không có; còn 0 dòng (đọc lại sau dọn)

### HKG_KL_101 — «Hủy phiên họp» khi chu_tri đang mở tab Kết luận, rồi tạo kết luận
- Priority: P2 · blockedCause: FEATURE
- Thực tế: chu_tri không vào được phòng của phiên B.
- Dọn: QA-AUTOTEST KL_101 202610132246…: không có; còn 0 dòng (đọc lại sau dọn)

### HKG_KL_89 — Phiên đã kết thúc: chu_tri / thanh_vien còn thấy, còn thêm-sửa-xóa?
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.evaluate: Target crashed 
- Dọn: CLEANUP_FAILED page.evaluate: Target crashed 

## PASS
### HKG_KL_10 — Phiên chưa có kết luận: trạng thái rỗng
- Priority: P3
- Thực tế: Dòng QA-AUTOTEST KL_* trước tạo = 0; sau tạo KL1 hiện = true; request POST 200,POST 200. [PENDING Q-HKG-107 — chỉ ghi nhận, chưa chấm]: vùng tab lúc rỗng = «Kết luận Chọn biểu mẫu văn bản kết luận Nội dung: QA-AUTOTEST KLP2 202610132246 QA-AUTOTEST KLP2 202610132246 Điểm danh/Chưa điểm danh Điều hành QA-AUTOTEST KLP2 202610132246 15:50 13/10/2026 - 00:19 14/10/2026 Chỉnh sửa thời gian QA-AUTOTEST ND1 KLP2 22:49 - »
- Bằng chứng: evidence/HKG_KL_10/HKG_KL_10__rong.png
- Dọn: QA-AUTOTEST KL_10 202610132246…: xóa 3 lần; còn 0 dòng (đọc lại sau dọn)

### HKG_KL_16 — Dãy số 1234567890 → hiện đúng
- Priority: P2
- Thực tế: Request POST 200; hiện = «QA-AUTOTEST KL_16 202610132246 1234567890».
- Bằng chứng: evidence/HKG_KL_16/HKG_KL_16__sau-tao.png
- Dọn: QA-AUTOTEST KL_16 202610132246…: xóa 2 lần; còn 0 dòng (đọc lại sau dọn)

### HKG_KL_17 — Ký tự đặc biệt → hiện đúng từng ký tự
- Priority: P2
- Thực tế: Request POST 200; hiện = «QA-AUTOTEST KL_17 202610132246 @ # $ % ^ & * ( ) [ ] { } / \ ; : ? ! _ -»; sau F5 = «QA-AUTOTEST KL_17 202610132246 @ # $ % ^ & * ( ) [ ] { } / \ ; : ? ! _ -».
- Bằng chứng: evidence/HKG_KL_17/HKG_KL_17__sau-tao.png
- Dọn: QA-AUTOTEST KL_17 202610132246…: xóa 2 lần; còn 0 dòng (đọc lại sau dọn)

### HKG_KL_20 — Dán Ctrl+V từ clipboard → lưu đúng nội dung đã dán
- Priority: P2
- Thực tế: Ô sau Ctrl+V = «QA-AUTOTEST KL_20 202610132246 dán»; request POST 200; dòng = «QA-AUTOTEST KL_20 202610132246 dán».
- Bằng chứng: evidence/HKG_KL_20/HKG_KL_20__sau-dan.png
- Dọn: QA-AUTOTEST KL_20 202610132246…: xóa 1 lần; còn 0 dòng (đọc lại sau dọn)

### HKG_KL_22 — Nhiều dòng: Enter gửi hay xuống dòng; 3 dòng giữ đúng
- Priority: P2
- Thực tế: Hành vi Enter (chỉ ghi nhận, chưa chấm): Enter GỬI kết luận (đã tạo dòng «Dòng 1»), dùng Shift+Enter xuống dòng · request POST 200. Nhiều dòng: innerText = "QA-AUTOTEST KL_22 202610132246 A\nDòng 2\nDòng 3"; sau F5 = "QA-AUTOTEST KL_22 202610132246 A\nDòng 2\nDòng 3"; white-space pre-wrap.
- Bằng chứng: evidence/HKG_KL_22/HKG_KL_22__sau-tao.png
- Dọn: QA-AUTOTEST KL_22 202610132246…: xóa 3 lần; còn 0 dòng (đọc lại sau dọn)

### HKG_KL_23 — Emoji 📌 → ghi nhận lưu / hiện
- Priority: P3
- Thực tế: Request POST 200; toast «»; không 5xx; không trắng trang. [PENDING Q-HKG-85 — chỉ ghi nhận, chưa chấm]: dòng hiện = «QA-AUTOTEST KL_23 202610132246 Kết luận 📌» (emoji giữ nguyên)
- Bằng chứng: evidence/HKG_KL_23/HKG_KL_23__sau-tao.png
- Dọn: QA-AUTOTEST KL_23 202610132246…: xóa 1 lần; còn 0 dòng (đọc lại sau dọn)

### HKG_KL_24 — 5.000 ký tự → ghi nhận lưu đủ/cắt/báo lỗi
- Priority: P2
- Thực tế: Gửi 5000 ký tự: request POST 200; toast «»; thời gian 13719 ms; trang còn hiển thị = true. [PENDING Q-HKG-117 — chỉ ghi nhận, chưa chấm]: số ký tự đã lưu (textContent.length) = 5000
- Bằng chứng: evidence/HKG_KL_24/HKG_KL_24__sau-tao.png
- Dọn: QA-AUTOTEST KL_24 202610132246…: xóa 2 lần; còn 0 dòng (đọc lại sau dọn)

### HKG_KL_25 — Dán 20.000 ký tự → không treo, không 5xx
- Priority: P3
- Thực tế: Gửi 20000 ký tự: request POST 200; toast «»; thời gian 16823 ms; trang còn hiển thị = true. [PENDING Q-HKG-117 — chỉ ghi nhận, chưa chấm]: số ký tự đã lưu (textContent.length) = 20000
- Bằng chứng: evidence/HKG_KL_25/HKG_KL_25__sau-tao.png
- Dọn: QA-AUTOTEST KL_25 202610132246…: xóa 2 lần; còn 0 dòng (đọc lại sau dọn)

### HKG_KL_27 — Tạo 3 kết luận liên tiếp, ô nhập trống lại
- Priority: P2
- Thực tế: KL1: POST 200 · ô sau gửi = «» ; KL2: POST 200 · ô sau gửi = «» ; KL3: POST 200 · ô sau gửi = «»; số dòng KL1/2/3 = 1/1/1.
- Bằng chứng: evidence/HKG_KL_27/HKG_KL_27__ba-dong.png
- Dọn: QA-AUTOTEST KL_27 202610132246…: xóa 4 lần; còn 0 dòng (đọc lại sau dọn)

### HKG_KL_52 — Chọn ND2 chưa có kết luận → danh sách trống
- Priority: P2
- Thực tế: Chọn ND2: kết luận ND1 còn hiện = false. [PENDING Q-HKG-107 — chỉ ghi nhận, chưa chấm]: chữ trạng thái = «»
- Bằng chứng: evidence/HKG_KL_52/HKG_KL_52__chon-nd2.png
- Dọn: QA-AUTOTEST KL_52 202610132246…: không có; còn 0 dòng (đọc lại sau dọn)

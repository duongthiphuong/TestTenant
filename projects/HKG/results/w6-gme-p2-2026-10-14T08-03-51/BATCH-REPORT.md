# Báo cáo kiểm thử — HKG wave 6 (w6-gme-p2)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: bddf120 · bundle app-DGInWKRp.js   | Tài khoản: admin_A, thanh_vien, chu_tri, thu_ky, ho_tro
- Thời điểm: 2026-10-14T08:03:51.060Z → 2026-10-14T08:37:27.703Z

- Run ID: 202610141503 | Môi trường: stag
- Tiến độ: 26 case · PASS 15 · FAIL 6 · BLOCKED 5 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: —

## FAIL
### HKG_GME_08 — Phiên có 2 giấy mời (1 tải lên, 1 tạo mới): bảng 2 dòng, cột Tiêu đề đúng
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Đổi tên TM = true; bảng 1 dòng [QA-AUTOTEST GME_08 202610141503 TL.docx]; Lưu «Cập nhật phiên họp thành công»; mở lại 1 dòng. [PENDING Q-HKG-72: thứ tự dòng / phân trang — chép, không chấm]
- Bằng chứng: evidence/HKG_GME_08/HKG_GME_08__buoc5-bang.png · evidence/HKG_GME_08/HKG_GME_08__buoc7-mo-lai.png
- Dọn: phiên 9e4b243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_08 202610141503» sau dọn (đọc lại OData)

### HKG_GME_64 — File chờ: «Xem» mở đúng tệp; «Tải xuống» tải đúng tên
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Tải xuống: KHÔNG có tải về; document.xml chứa dòng nội dung = false; Xem: tiêu đề tệp hiện, không lỗi = true (nội dung trong khung xem: xác nhận bằng ảnh buoc4-xem).
- Bằng chứng: evidence/HKG_GME_64/HKG_GME_64__buoc3-file-cho.png · evidence/HKG_GME_64/HKG_GME_64__buoc5-sau-tai.png · evidence/HKG_GME_64/HKG_GME_64__buoc4-xem.png
- Dọn: phiên a84b243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_64 202610141503» sau dọn (đọc lại OData)

### HKG_GME_65 — File chờ: «Xóa» → mất khỏi «File chờ xác nhận»; Xác nhận không thêm dòng
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Hộp hỏi khi xóa file chờ: «»; sau xóa chữ modal: «»; mất khỏi danh sách chờ = true; bảng sau Xác nhận 1 dòng.
- Bằng chứng: evidence/HKG_GME_65/HKG_GME_65__buoc4-sau-xoa.png · evidence/HKG_GME_65/HKG_GME_65__buoc5-sau-xac-nhan.png
- Dọn: phiên aa4b243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_65 202610141503» sau dọn (đọc lại OData)

### HKG_GME_66 — Sửa tên tài liệu chờ (spec BMTPH_106–107) — UI chỉ có Xem · Tải xuống · Xóa
- Priority: P3 · nhãn: Potential Failure — chưa phân loại
- Thực tế: File chờ: 4 nút icon, ô sửa tên = 0. Spec BMTPH_106–107 có sửa tên tài liệu chờ; UI Observed chỉ Xem · Tải xuống · Xóa → khác Observed — chép lại. Chữ: Thêm giấy mời Kéo file từ máy vào. Xem giấy mời hoặc Xác nhận sẽ tải lên máy chủ một lần. Kéo file vào đây hoặc bấm để c
- Bằng chứng: evidence/HKG_GME_66/HKG_GME_66__buoc3-file-cho.png
- Dọn: phiên ac4b243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_66 202610141503» sau dọn (đọc lại OData)

### HKG_GME_77 — Tải về từ xem trước → đúng tên và đuôi
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Tải từ xem trước: «không tải được» (kỳ vọng «QA-AUTOTEST GME_77 202610141503 GM.docx»); document.xml chứa nội dung = false.
- Bằng chứng: evidence/HKG_GME_77/HKG_GME_77__buoc3-xem-truoc.png · evidence/HKG_GME_77/HKG_GME_77__buoc5-sau-tai.png
- Dọn: phiên b94b243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_77 202610141503» sau dọn (đọc lại OData)

### HKG_GME_78 — Toàn màn hình với .docx: có thanh công cụ; tải về; thu nhỏ → về xem trước
- Priority: P2 · nhãn: Potential Failure — chưa phân loại (không thấy icon toàn màn hình; có thể Testcase Issue — QA xác nhận UI)
- Thực tế: Xem trước không có icon toàn màn hình (aria-label thấy: home, calendar, appstore, user, clock-circle, team, check-square, folder-open, apartment, form, mobile, Đăng xuất, logout, Đóng menu, menu-fold, Thông báo, bell, Làm mới, reload, Thêm, plus, close-circle, search, Lọc, filter, Quản trị, setting, Sao chép, copy, Sửa, edit, Xóa, delete, left, right, down, Đóng, close, info-circle, unordered-list, folder, inbox, ellipsis, Clear, Tạo mới giấy mời, Tải lên giấy mời, file-add, caret-up, caret-down, Sửa tên giấy mời, Thêm vào thư viện cá nhân, Xem, eye, Tải xuống, download, question-circle, Chuyển sang sửa, 100%).
- Bằng chứng: evidence/HKG_GME_78/HKG_GME_78__buoc3-xem-truoc.png
- Dọn: phiên ba4b243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_78 202610141503» sau dọn (đọc lại OData)

## BLOCKED
### HKG_GME_57 — .xls (không có trong danh sách) → chặn
- Priority: P2 · blockedCause: DATA
- Thực tế: Không dựng được phiên bằng API: page.evaluate: Execution context was destroyed, most likely because of a navigation.

### HKG_GME_59 — Đuôi kép .pdf.exe → chặn
- Priority: P2 · blockedCause: DATA
- Thực tế: Không dựng được phiên bằng API: page.evaluate: Execution context was destroyed, most likely because of a navigation.

### HKG_GME_56 — .html → chặn như .exe
- Priority: P2 · blockedCause: DATA
- Thực tế: Không dựng được phiên bằng API: page.evaluate: Execution context was destroyed, most likely because of a navigation.

### HKG_GME_72 — Kéo-thả tệp vào modal → nhận như chọn
- Priority: P3 · blockedCause: TOOL
- Thực tế: Sự kiện kéo-thả giả lập (vùng «ant-upload-wrapper css-oc1rc0 css-var-r2b») không được trang nhận — chưa kết luận về sản phẩm; chữ modal: Thêm giấy mời Kéo file từ máy vào. Xem giấy mời hoặc Xác nhận sẽ tải lên máy chủ một lần. Kéo file vào đây hoặc bấm để chọn doc, docx, xlsx, pdf, pptx, ppt, txt
- Bằng chứng: evidence/HKG_GME_72/HKG_GME_72__buoc4-sau-tha.png
- Dọn: phiên b44b243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_72 202610141503» sau dọn (đọc lại OData)

### HKG_GME_74 — Chọn từ thư viện tệp .zip → chặn
- Priority: P2 · blockedCause: FEATURE
- Thực tế: Modal «Thêm giấy mời» KHÔNG có lối «Chọn từ thư viện»; không dựng được bước 1 «tệp .zip trong Thư viện cá nhân» theo TC. Quan sát phụ (không thay thế TC): tải .zip trực tiếp: bị chặn «Không đúng định dạng cho phép: doc, docx, xlsx, pdf, pptx, ppt, txt, png, jpg, jpeg». Chữ modal: 
- Bằng chứng: evidence/HKG_GME_74/HKG_GME_74__modal-them-giay-moi.png
- Dọn: phiên b64b243a: deletes:403→cancel:409→deletes:403→deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_74 202610141503» sau dọn (đọc lại OData)

## PASS
### HKG_GME_05 — Tài khoản không có quyền Sửa phiên không thêm / xóa được giấy mời (dùng thanh_vien; «ai không có quyền» còn PENDING Q-HKG-01)
- Priority: P2
- Thực tế: thanh_vien: menu [Trang chủ | Quản lý phiên họp | Phiên họp | Lịch họp cá nhân | Quản lý phiếu | Thư viện tài liệu | Tải ứng dụng]; thấy dòng phiên = false; icon Sửa = 0; không có icon Sửa. [PENDING Q-HKG-01: «tài khoản nào thuộc nhóm không quyền Sửa» — chép lại, không chấm; dùng thanh_vien làm đại diện]
- Bằng chứng: evidence/HKG_GME_05/HKG_GME_05__buoc3-danh-sach.png
- Dọn: phiên 9e4b243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_05 202610141503» sau dọn (đọc lại OData)

### HKG_GME_10 — Tìm chuỗi con <RUN_ID> → mọi giấy mời chứa chuỗi; xóa từ khóa → đủ dòng
- Priority: P2
- Thực tế: Trước tìm 2; tìm «202610141503» → 2; tìm «202610141503 B» → 1 («QA-AUTOTEST GME_10 202610141503 B.docx»); xóa ô → 2.
- Bằng chứng: evidence/HKG_GME_10/HKG_GME_10__buoc5-tim-runid.png · evidence/HKG_GME_10/HKG_GME_10__buoc6-tim-B.png
- Dọn: phiên a04b243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_10 202610141503» sau dọn (đọc lại OData)

### HKG_GME_11 — Tìm tên không tồn tại → bảng rỗng, chữ thông báo rỗng
- Priority: P2
- Thực tế: Sau tìm: 0 dòng; chữ rỗng thật = «Không có dữ liệu nào để hiển thị» (khớp spec BMTPH_5).
- Bằng chứng: evidence/HKG_GME_11/HKG_GME_11__buoc4-rong.png
- Dọn: phiên a14b243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_11 202610141503» sau dọn (đọc lại OData)

### HKG_GME_12 — Tìm chữ thường / không dấu với tên có dấu — ghi nhận (PENDING Q-HKG-76)
- Priority: P3
- Thực tế: Ghi nhận (không chấm — Q-HKG-76): tìm chữ thường → 1 dòng; tìm không dấu → 0 dòng. Sàn: không lỗi hệ thống, xóa ô tìm → 1 dòng.
- Bằng chứng: evidence/HKG_GME_12/HKG_GME_12__buoc4-thuong.png · evidence/HKG_GME_12/HKG_GME_12__buoc5-khong-dau.png
- Dọn: phiên a24b243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_12 202610141503» sau dọn (đọc lại OData)

### HKG_GME_13 — Từ khóa %, _, </td> → không lỗi, ô tìm hiện nguyên văn (PENDING Q-HKG-135 cho % và _)
- Priority: P3
- Thực tế: Ghi nhận số dòng (không chấm % và _ — Q-HKG-135): «%» → ô hiện «%», 0 dòng; «_» → ô hiện «_», 1 dòng; «</td>» → ô hiện «</td>», 0 dòng; cột bảng: Tiêu đề, Hành động.
- Bằng chứng: evidence/HKG_GME_13/HKG_GME_13__tim-phantram.png · evidence/HKG_GME_13/HKG_GME_13__tim-gachduoi.png · evidence/HKG_GME_13/HKG_GME_13__tim-the.png
- Dọn: phiên a34b243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_13 202610141503» sau dọn (đọc lại OData)

### HKG_GME_50 — Modal «Thêm giấy mời» đủ chữ hướng dẫn, đuôi, «Tối đa 50MB»
- Priority: P2
- Thực tế: Chữ modal: «Thêm giấy mời Kéo file từ máy vào. Xem giấy mời hoặc Xác nhận sẽ tải lên máy chủ một lần. Kéo file vào đây hoặc bấm để chọn doc, docx, xlsx, pdf, pptx, ppt, txt, png, jpg, jpeg. Tối đa 50MB. Chọn từ thư viện tài liệu Hủy Xác nhận»; kiểm: {"tiêu đề Thêm giấy mời":true,"Kéo file từ máy vào":true,"đủ đuôi":true,"Tối đa 50MB":true}.
- Bằng chứng: evidence/HKG_GME_50/HKG_GME_50__buoc3-modal.png
- Dọn: phiên a44b243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_50 202610141503» sau dọn (đọc lại OData)

### HKG_GME_54 — .ppt: UI cho, spec không có → ghi nhận
- Priority: P2
- Thực tế: Upload .ppt: nhận vào File chờ; bảng 1 dòng. UI liệt kê ppt; spec BMTPH_78–79 không có ppt → Spec mismatch (chép nguyên văn, không kết luận bug).
- Bằng chứng: evidence/HKG_GME_54/HKG_GME_54__buoc3-sau-xac-nhan.png
- Dọn: phiên a54b243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_54 202610141503» sau dọn (đọc lại OData)

### HKG_GME_58 — Đuôi viết hoa .PDF → nhận như .pdf
- Priority: P3
- Thực tế: .PDF: nhận; bảng 1 dòng.
- Bằng chứng: evidence/HKG_GME_58/HKG_GME_58__buoc3-sau-xac-nhan.png
- Dọn: phiên a54b243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_58 202610141503» sau dọn (đọc lại OData)

### HKG_GME_60 — Nội dung .exe đổi đuôi .pdf → ghi nhận chặn hay nhận (PENDING Q-HKG-132)
- Priority: P2
- Thực tế: Ghi nhận (không chấm — Q-HKG-132 magic bytes): NHẬN vào File chờ → Xác nhận → 1 dòng. Sàn: không lỗi hệ thống = true.
- Bằng chứng: evidence/HKG_GME_60/HKG_GME_60__buoc3-ket-qua.png
- Dọn: phiên a64b243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_60 202610141503» sau dọn (đọc lại OData)

### HKG_GME_61 — Tệp .docx 0 byte → ghi nhận (PENDING Q-HKG-132)
- Priority: P3
- Thực tế: Ghi nhận (không chấm — Q-HKG-132): NHẬN → 0 dòng. Sàn: không lỗi hệ thống = true.
- Bằng chứng: evidence/HKG_GME_61/HKG_GME_61__buoc3-ket-qua.png
- Dọn: phiên a74b243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_61 202610141503» sau dọn (đọc lại OData)

### HKG_GME_67 — Chọn 3 tệp → «File chờ xác nhận (3)» → Xác nhận → 3 dòng (PENDING Q-HKG-130: chọn nhiều một lần)
- Priority: P2
- Thực tế: input multiple = true [PENDING Q-HKG-130 — chép, không chấm]; chọn một lần; chữ «File chờ xác nhận (3)»; sau Xác nhận 3 dòng.
- Bằng chứng: evidence/HKG_GME_67/HKG_GME_67__buoc3-file-cho.png · evidence/HKG_GME_67/HKG_GME_67__buoc4-3-dong.png
- Dọn: phiên ad4b243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_67 202610141503» sau dọn (đọc lại OData)

### HKG_GME_68 — Có file chờ → «Hủy» → không thêm dòng
- Priority: P2
- Thực tế: Sau Hủy: modal đóng, bảng 0 dòng. Mở lại modal: CÒN tệp chờ cũ («File chờ xác nhận (1)») (ghi nhận).
- Bằng chứng: evidence/HKG_GME_68/HKG_GME_68__buoc4-sau-huy.png
- Dọn: phiên ae4b243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_68 202610141503» sau dọn (đọc lại OData)

### HKG_GME_69 — Xác nhận khi chưa chọn tệp → ghi nhận
- Priority: P3
- Thực tế: Nút «Xác nhận»: bấm được; sau bấm: modal còn mở, toast «Bạn chưa có file để tải lên», bảng 0 dòng. Ghi nhận (không chấm hành vi); sàn: không lỗi hệ thống = true.
- Bằng chứng: evidence/HKG_GME_69/HKG_GME_69__buoc3-ket-qua.png
- Dọn: phiên b04b243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_69 202610141503» sau dọn (đọc lại OData)

### HKG_GME_70 — Tệp trùng tên giấy mời đã có → ghi nhận (PENDING Q-HKG-137)
- Priority: P3
- Thực tế: Ghi nhận (không chấm — Q-HKG-137): tải lần 2 cùng tên: nhận; bảng 2 dòng [QA-AUTOTEST GME_70 202610141503 GM.docx | QA-AUTOTEST GME_70 202610141503 GM(1).docx]. Sàn: không lỗi hệ thống = true.
- Bằng chứng: evidence/HKG_GME_70/HKG_GME_70__buoc4-sau-trung.png
- Dọn: phiên b14b243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_70 202610141503» sau dọn (đọc lại OData)

### HKG_GME_71 — Tên tệp tiếng Việt có dấu, khoảng trắng, ngoặc, # → hiện đúng tên; tải về giữ tên
- Priority: P3
- Thực tế: Dòng hiện đúng = true («QA-AUTOTEST GME_71 202610141503 Đơn kiến nghị (bản chính) #1.docx»); tên tải về = «QA-AUTOTEST GME_71 202610141503 Đơn kiến nghị (bản chính) #1.docx» (kỳ vọng «QA-AUTOTEST GME_71 202610141503 Đơn kiến nghị (bản chính) #1.docx»).
- Bằng chứng: evidence/HKG_GME_71/HKG_GME_71__buoc3-bang.png
- Dọn: phiên b34b243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_71 202610141503» sau dọn (đọc lại OData)

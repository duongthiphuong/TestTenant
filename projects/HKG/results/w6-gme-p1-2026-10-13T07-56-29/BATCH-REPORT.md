# Báo cáo kiểm thử — HKG wave 6 (w6-gme-p1)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: c933c09 · bundle app-DGInWKRp.js   | Tài khoản: admin_A, thanh_vien
- Thời điểm: 2026-10-13T07:56:29.089Z → 2026-10-13T08:22:20.938Z

- Run ID: 202610131456 | Môi trường: stag
- Tiến độ: 35 case · PASS 9 · FAIL 9 · BLOCKED 3 · INVALIDATED 0 · NOT-RUN 14
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture  ·  Vệ sinh dữ liệu: SẠCH

## FAIL
### HKG_GME_01 — Form Cập nhật phiên họp có khối Giấy mời và Cấu hình gửi Email
- Priority: P1 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Kiểm: {"Tạo mới giấy mời":true,"Tải lên giấy mời":true,"ô tìm giấy mời":true,"cột Tiêu đề":true,"cột Hành động":true,"Cấu hình gửi Email":true,"công tắc Gửi Email Tắt":false,"không có Chọn mẫu email khi Tắt":true}.
- Bằng chứng: evidence/HKG_GME_01/HKG_GME_01__giay-moi.png · evidence/HKG_GME_01/HKG_GME_01__email.png
- Dọn: phiên 7046243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_01 202610131456» sau dọn (đọc lại OData)

### HKG_GME_16 — Open: chọn tệp .docx (và .doc) → nội dung hiện ở vùng soạn
- Priority: P1 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Hộp chọn biểu mẫu tự bật = true; Mở .docx: request không có; chữ KHÔNG đọc được trong DOM (trình soạn vẽ canvas — xác nhận nội dung bằng ảnh sau-mo-docx). Vế .doc (chỉ ghi nhận): .doc: LoadSFDT không có request; có 5xx/stack = false.
- Bằng chứng: evidence/HKG_GME_16/HKG_GME_16__sau-mo-docx.png · evidence/HKG_GME_16/HKG_GME_16__sau-mo-doc.png
- Dọn: phiên 7246243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_16 202610131456» sau dọn (đọc lại OData)

### HKG_GME_23 — Chưa chọn biểu mẫu → «Cập nhật thông tin» → thông báo
- Priority: P1 · nhãn: Potential Failure — chưa phân loại (nếu chữ khác: Spec mismatch, chép nguyên văn)
- Thực tế: Thông báo: «Vui lòng chọn biểu mẫu giấy mời Vui lòng chọn biểu mẫu giấy mời».
- Bằng chứng: evidence/HKG_GME_23/HKG_GME_23__thong-bao.png
- Dọn: phiên 7346243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_23 202610131456» sau dọn (đọc lại OData)

### HKG_GME_40 — Icon Sửa trên dòng .docx → trình soạn Cập nhật giấy mời họp nạp nội dung
- Priority: P1 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Tiêu đề modal: «Cập nhật phiên họp»; LoadSFDT: không có; hộp chọn biểu mẫu khi mở sửa = false. (Nội dung nạp: xác nhận bằng ảnh trinh-soan-sua.)
- Bằng chứng: evidence/HKG_GME_40/HKG_GME_40__trinh-soan-sua.png
- Dọn: phiên 7646243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_40 202610131456» sau dọn (đọc lại OData)

### HKG_GME_46 — Giấy mời không phải Word → không có «Sửa» hoặc chặn
- Priority: P1 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Hành động theo từng loại: P.pdf: icon Sửa=true, Xem=true ; I.png: icon Sửa=true, Xem=true ; X.xlsx: icon Sửa=true, Xem=true. (Spec BMTPH_75: chỉ Word mới sửa được.)
- Bằng chứng: evidence/HKG_GME_46/HKG_GME_46__hang-hanh-dong.png
- Dọn: phiên 7846243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_46 202610131456» sau dọn (đọc lại OData)

### HKG_GME_90 — thanh_vien: mỗi giấy mời một mục «Giấy mời <tên>» ở màn chờ
- Priority: P1 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Lưu «Cập nhật phiên họp thành công»; mục A = false; mục B = false; số «Xem giấy mời» = 0; «Tải giấy mời» = 0.
- Bằng chứng: evidence/HKG_GME_90/HKG_GME_90__man-cho.png
- Dọn: phiên 7f46243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_90 202610131456» sau dọn (đọc lại OData)

### HKG_GME_93 — Mở màn chờ lần 2 (về Trang chủ; F5) → vẫn có giấy mời
- Priority: P1 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Lần 1 có = false; lần 2 (từ Trang chủ) có = false; sau F5 có = false. (KS 08/10 ghi lần 2 rỗng — FAIL tiềm năng.)
- Bằng chứng: evidence/HKG_GME_93/HKG_GME_93__lan-1.png · evidence/HKG_GME_93/HKG_GME_93__lan-2.png
- Dọn: phiên 8246243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_93 202610131456» sau dọn (đọc lại OData)

### HKG_GME_97 — Công tắc «Gửi Email»: Tắt → không có trường; Bật → hiện Tiêu đề, Chọn mẫu, trình soạn
- Priority: P1 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Tắt: switch=null, «Chọn mẫu email»=0, «Tiêu đề email»=0; Bật: switch=null, mẫu=0, tiêu đề=0; Tắt lại: mẫu=0. (Không bấm Lưu — không gửi mail.)
- Bằng chứng: evidence/HKG_GME_97/HKG_GME_97__tat.png · evidence/HKG_GME_97/HKG_GME_97__bat.png
- Dọn: phiên 8346243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_97 202610131456» sau dọn (đọc lại OData)

### HKG_GME_06 — Chưa đăng nhập mở thẳng URL tải giấy mời → không nhận được nội dung
- Priority: P1 · nhãn: Potential Failure — chưa phân loại
- Thực tế: URL tải (đã che query): https://hopkhonggiay.ddns.net/3fb752ef-ccd7-4725-b693-af692cd03896; admin tải được = true; ẩn danh: HTTP lỗi TypeError: apiRequestContext.get: Protocol "blob:" not suppo, content-type «», 0 B.
- Dọn: phiên 8746243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_06 202610131456» sau dọn (đọc lại OData)

## BLOCKED
### HKG_GME_42 — Sửa: thêm dòng chữ → Lưu → Lưu phiên → tải về thấy chữ mới
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: Cannot read properties of null (reading 'locator')
- Dọn: phiên 7646243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_42 202610131456» sau dọn (đọc lại OData)

### HKG_GME_91 — Màn chờ: «Xem giấy mời» → xem đúng tệp
- Priority: P1 · blockedCause: FEATURE
- Thực tế: Màn chờ không có «Xem giấy mời» (KS 08/10 §7 #5).
- Dọn: phiên 8146243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_91 202610131456» sau dọn (đọc lại OData)

### HKG_GME_113 — Chọn 1 mẫu → sidebar đóng, Tiêu đề email + nội dung = mẫu
- Priority: P1 · blockedCause: FEATURE
- Thực tế: Không mở được sidebar «Chọn mẫu email».
- Bằng chứng: evidence/HKG_GME_113/HKG_GME_113__sidebar-mau.png
- Dọn: phiên 8546243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_113 202610131456» sau dọn (đọc lại OData)

## NOT-RUN
### HKG_GME_24 — 
- Priority: P1 · blockedCause: SPEC
- Thực tế: Kỳ vọng còn [PENDING Q-HKG] hoặc ⊘0 (K-01) — chưa chấm; chưa thao tác UI.

### HKG_GME_25 — 
- Priority: P1 · blockedCause: SPEC
- Thực tế: Kỳ vọng còn [PENDING Q-HKG] hoặc ⊘0 (K-01) — chưa chấm; chưa thao tác UI.

### HKG_GME_27 — 
- Priority: P1 · blockedCause: SPEC
- Thực tế: Kỳ vọng còn [PENDING Q-HKG] hoặc ⊘0 (K-01) — chưa chấm; chưa thao tác UI.

### HKG_GME_62 — 
- Priority: P1 · blockedCause: SPEC
- Thực tế: Kỳ vọng còn [PENDING Q-HKG] hoặc ⊘0 (K-01) — chưa chấm; chưa thao tác UI.

### HKG_GME_63 — 
- Priority: P1 · blockedCause: SPEC
- Thực tế: Kỳ vọng còn [PENDING Q-HKG] hoặc ⊘0 (K-01) — chưa chấm; chưa thao tác UI.

### HKG_GME_73 — 
- Priority: P1 · blockedCause: SPEC
- Thực tế: Kỳ vọng còn [PENDING Q-HKG] hoặc ⊘0 (K-01) — chưa chấm; chưa thao tác UI.

### HKG_GME_102 — 
- Priority: P1 · blockedCause: SPEC
- Thực tế: Kỳ vọng còn [PENDING Q-HKG] hoặc ⊘0 (K-01) — chưa chấm; chưa thao tác UI.

### HKG_GME_109 — 
- Priority: P1 · blockedCause: SPEC
- Thực tế: Kỳ vọng còn [PENDING Q-HKG] hoặc ⊘0 (K-01) — chưa chấm; chưa thao tác UI.

### HKG_GME_142 — 
- Priority: P1 · blockedCause: GATE
- Thực tế: [security] — lane `security` chưa được gọi tên trong lượt yêu cầu này.

### HKG_GME_143 — 
- Priority: P1 · blockedCause: GATE
- Thực tế: [security] — lane `security` chưa được gọi tên trong lượt yêu cầu này.

### HKG_GME_144 — 
- Priority: P1 · blockedCause: GATE
- Thực tế: [security] — lane `security` chưa được gọi tên trong lượt yêu cầu này.

### HKG_GME_146 — 
- Priority: P1 · blockedCause: GATE
- Thực tế: [security] — lane `security` chưa được gọi tên trong lượt yêu cầu này.

### HKG_GME_96 — 
- Priority: P1 · blockedCause: ACCOUNT
- Thực tế: Cần tài khoản `nguoi_duyet_tl` (Q-HKG-01 chưa cấp) — không bịa tài khoản.

### HKG_GME_124 — 
- Priority: P1 · blockedCause: TOOL
- Thực tế: Font/cỡ/căn lề mặc định của trình soạn email vẽ trong canvas — chưa có cách đọc khách quan; cần khảo sát riêng.

## PASS
### HKG_GME_09 — Tìm theo tên giấy mời đầy đủ → chỉ còn dòng đó
- Priority: P1
- Thực tế: Trước tìm 2 dòng; tìm đầy đủ tên A → 1 dòng («QA-AUTOTEST GME_09 202610131456 A.docx»); xóa ô tìm → 2 dòng. (TC dùng tên không đuôi/đuôi — dòng hiển thị tên kèm .docx.)
- Bằng chứng: evidence/HKG_GME_09/HKG_GME_09__sau-tim.png
- Dọn: phiên 7146243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_09 202610131456» sau dọn (đọc lại OData)

### HKG_GME_29 — Tạo giấy mời rồi Đóng form không Lưu → mở lại không có giấy mời
- Priority: P1
- Thực tế: Sau Lưu ở trình soạn: 1 dòng giấy mời; sau Đóng form không lưu + mở lại: 0 dòng (rỗng).
- Bằng chứng: evidence/HKG_GME_29/HKG_GME_29__sau-luu-trinh-soan.png · evidence/HKG_GME_29/HKG_GME_29__mo-lai.png
- Dọn: phiên 7346243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_29 202610131456» sau dọn (đọc lại OData)

### HKG_GME_34 — Tên giấy mời trống → không lưu, báo lỗi ở ô
- Priority: P1
- Thực tế: UI thật: đổi tên bằng bút chì (không popup). Sau xóa trống + ✓: ô nhập còn mở = true; chữ lỗi/toast « Tên giấy mời không được để trống»; dòng hiện «».
- Bằng chứng: evidence/HKG_GME_34/HKG_GME_34__ten-trong.png
- Dọn: phiên 7546243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_34 202610131456» sau dọn (đọc lại OData)

### HKG_GME_52 — Tài liệu .doc, .xlsx, .pdf (10MB), .pptx, .txt → mỗi đuôi tải lên được
- Priority: P1
- Thực tế: Tệp: doc, xlsx, pdf (10MB 4394ms tới File chờ), pptx, txt; bảng 5 dòng.
- Bằng chứng: evidence/HKG_GME_52/HKG_GME_52__sau-5-tep.png
- Dọn: phiên 7846243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_52 202610131456» sau dọn (đọc lại OData)

### HKG_GME_53 — Ảnh .png, .jpg, .jpeg → tải lên được
- Priority: P1
- Thực tế: Ảnh: png, jpg, jpeg; bảng 3 dòng.
- Bằng chứng: evidence/HKG_GME_53/HKG_GME_53__sau-3-anh.png
- Dọn: phiên 7a46243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_53 202610131456» sau dọn (đọc lại OData)

### HKG_GME_55 — .exe → toast «Không đúng định dạng cho phép…», không vào file chờ
- Priority: P1
- Thực tế: Toast: «Không đúng định dạng cho phép: doc, docx, xlsx, pdf, pptx, ppt, txt, png, jpg, jpeg»; vào File chờ = false; bảng 0 dòng.
- Bằng chứng: evidence/HKG_GME_55/HKG_GME_55__thong-bao.png
- Dọn: phiên 7a46243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_55 202610131456» sau dọn (đọc lại OData)

### HKG_GME_76 — Icon Xem → dialog xem trước toàn màn: icon tải, toàn màn hình, đóng
- Priority: P1
- Thực tế: Dialog xem: tiêu đề «QA-AUTOTEST GME_76 202610131456 GM.docx»; icon tải (aria download)=true; chữ «Tải xuống» (link)=false; về form sau đóng = true. (Nội dung trong xem trước không hiện trong DOM — xem ảnh; case P0 GME_28 đã ghi nhận preview chỉ hiện link «Tải xuống».)
- Bằng chứng: evidence/HKG_GME_76/HKG_GME_76__xem-truoc.png
- Dọn: phiên 7b46243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_76 202610131456» sau dọn (đọc lại OData)

### HKG_GME_85 — Phiên 2 giấy mời: Xóa dòng A → popup → Xóa → còn B; Lưu → mở lại còn B
- Priority: P1
- Thực tế: Popup: «Xác nhận xóa giấy mời Bạn có chắc chắn muốn xóa giấy mời QA-AUTOTEST GME_85 202610131456 A.docx không? Hủy Xóa»; sau Xóa: 1 dòng; Lưu «Cập nhật phiên họp thành công»; mở lại: 1 dòng («QA-AUTOTEST GME_85 202610131456 B.docx»).
- Bằng chứng: evidence/HKG_GME_85/HKG_GME_85__popup-xoa.png · evidence/HKG_GME_85/HKG_GME_85__mo-lai.png
- Dọn: phiên 7c46243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_85 202610131456» sau dọn (đọc lại OData)

### HKG_GME_86 — Xóa → Đóng form không Lưu → mở lại giấy mời còn
- Priority: P1
- Thực tế: Sau Xóa: 0 dòng; sau Đóng không lưu + mở lại: 1 dòng.
- Bằng chứng: evidence/HKG_GME_86/HKG_GME_86__mo-lai.png
- Dọn: phiên 7e46243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_86 202610131456» sau dọn (đọc lại OData)

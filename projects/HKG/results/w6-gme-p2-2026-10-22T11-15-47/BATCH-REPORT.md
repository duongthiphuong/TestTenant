# Báo cáo kiểm thử — HKG wave 6 (w6-gme-p2)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: f5b803b · bundle app-BSwNv51O.js   | Tài khoản: admin_A, thanh_vien, chu_tri, thu_ky, ho_tro
- Thời điểm: 2026-10-22T11:15:47.211Z → 2026-10-22T11:25:03.036Z

- Run ID: 202610221815 | Môi trường: stag
- Tiến độ: 9 case · PASS 2 · FAIL 1 · BLOCKED 6 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

## FAIL
### HKG_GME_95 — Xóa giấy mời + Lưu → màn chờ không còn; thêm mới + Lưu → màn chờ có
- Priority: P2 · nhãn: Potential Failure — chưa phân loại (Giấy mời trống ở màn chờ có thể trùng KS 2026-10-08 §7 #5)
- Thực tế: Lưu 1 «Cập nhật phiên họp thành công»; màn chờ có A = false (số «Xem giấy mời» 0); sau xóa A + thêm B + Lưu «Cập nhật phiên họp thành công»: có B = false, còn A = false (số «Xem giấy mời» 0).
- Bằng chứng: evidence/HKG_GME_95/HKG_GME_95__buoc5-co-A.png · evidence/HKG_GME_95/HKG_GME_95__buoc8-chi-B.png
- Dọn: phiên 8775243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_95 202610221815» sau dọn (đọc lại OData)

## BLOCKED
### HKG_GME_79 — Mỗi định dạng .docx, .pdf, .xlsx, .pptx, .txt, .png xem được
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: evidence/HKG_GME_79/HKG_GME_79__xem-docx.png
- Dọn: phiên 8075243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_79 202610221815» sau dọn (đọc lại OData)

### HKG_GME_80 — 1 giấy mời: không có < >; 3 giấy mời: < > chuyển trái / phải
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: Cannot read properties of null (reading 'locator')
- Bằng chứng: evidence/HKG_GME_80/HKG_GME_80__buoc4-1-giay-moi.png
- Dọn: phiên 8175243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_80 202610221815» sau dọn (đọc lại OData)

### HKG_GME_81 — Ảnh: xoay trái / phải 90°, phóng to / thu nhỏ, kéo, về ban đầu
- Priority: P3 · blockedCause: TOOL
- Thực tế: Không dò được đủ nút xoay/zoom theo aria-label (thấy: home, calendar, appstore, user, clock-circle, check-square, folder-open, apartment, safety-certificate, form, mobile, Tài khoản, Đóng menu, menu-fold, Thông báo, bell, Quay lại, arrow-left, info-circle, unordered-list, folder, inbox, ellipsis, down, Clear, close-circle, Xóa, search, Tạo mới giấy mời, plus, Tải lên giấy mời, file-add, caret-up, caret-down, Sửa tên giấy mời, edit, Thêm vào thư viện cá nhân, Xem, eye, Tải xuống, download, delete, question-circle, right, Chuyển sang sửa, Đóng, Thu nhỏ, Về 100%, Phóng to). Chưa kết luận sản phẩm — cần khảo sát selector.
- Bằng chứng: evidence/HKG_GME_81/HKG_GME_81__buoc3-xem-anh.png
- Dọn: phiên 8275243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_81 202610221815» sau dọn (đọc lại OData)

### HKG_GME_88 — «Thêm vào thư viện cá nhân» → toast; Thư viện cá nhân có tệp (vế «thêm lần 2» còn PENDING Q-HKG-213 — không chạy)
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: evidence/HKG_GME_88/HKG_GME_88__buoc4-toast.png
- Dọn: phiên 8475243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_88 202610221815» sau dọn (đọc lại OData)

### HKG_GME_92 — Màn chờ: «Tải giấy mời» → tải đúng tệp, mở được
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.click: Timeout 30000ms exceeded.
- Dọn: phiên 8575243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_92 202610221815» sau dọn (đọc lại OData)

### HKG_GME_94 — chu_tri, thu_ky, ho_tro cũng thấy giấy mời ở màn chờ
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.click: Timeout 30000ms exceeded.
- Dọn: phiên 8675243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_94 202610221815» sau dọn (đọc lại OData)

## PASS
### HKG_GME_84 — Icon «Tải xuống» → tên tệp = tiêu đề giấy mời; sau khi đổi tên → ghi nhận
- Priority: P2
- Thực tế: Tải lần 1: «QA-AUTOTEST GME_84 202610221815 GM.docx» (kỳ vọng «QA-AUTOTEST GME_84 202610221815 GM.docx»), nội dung đúng = true. Ghi nhận (không chấm): đổi tên xong → tải lần 2 tên «không tải được».
- Bằng chứng: evidence/HKG_GME_84/HKG_GME_84__buoc4-tai-lan-1.png
- Dọn: phiên 8375243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_84 202610221815» sau dọn (đọc lại OData)

### HKG_GME_87 — Popup xóa → Hủy → còn; X / Esc / bấm ra ngoài → ghi nhận (PENDING Q-HKG-68 cho Esc/ngoài)
- Priority: P2
- Thực tế: Popup: «Xác nhận xóa giấy mời Bạn có chắc chắn muốn xóa giấy mời QA-AUTOTEST GME_87 202610221815 GM.docx khô»; Hủy → popup đóng, 1 dòng. Ghi nhận (không chấm — Q-HKG-68): Esc → popup đóng; bấm ra ngoài → popup còn mở. Dòng còn sau mỗi lần = 1/1.
- Bằng chứng: evidence/HKG_GME_87/HKG_GME_87__buoc3-popup.png · evidence/HKG_GME_87/HKG_GME_87__buoc5-sau-ngoai.png
- Dọn: phiên 8475243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_87 202610221815» sau dọn (đọc lại OData)

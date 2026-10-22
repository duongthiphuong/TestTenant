# Báo cáo kiểm thử — HKG wave 6 (w6-gme-p2b)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: c1db645 · bundle app-CYedtNye.js   | Tài khoản: admin_A
- Thời điểm: 2026-10-22T06:28:23.571Z → 2026-10-22T06:30:40.158Z

- Run ID: 202610221328 | Môi trường: stag
- Tiến độ: 8 case · PASS 2 · FAIL 3 · BLOCKED 3 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: —

Dừng vì cleanup chưa được xác minh.

## FAIL
### HKG_GME_126 — Phông chữ, cỡ chữ: chỉ chọn 1; gõ mới và đoạn bôi đen theo lựa chọn
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Phông: chọn Arial = true, HTML có Arial = true; cỡ 20 chọn = false, HTML có cỡ 20 = false. Danh sách phông (10): Segoe UI, Arial, Courier New, Georgia, Impact, Lucida Console, Tahoma, Times New Roman. HTML: <p>Đoạn cũ</p><p><span style="font-family: Arial, Helvetica, sans-serif;">Chữ mới</span></p>
- Bằng chứng: evidence/HKG_GME_126/HKG_GME_126__buoc5-arial.png · evidence/HKG_GME_126/HKG_GME_126__buoc6-co-20.png
- Dọn: phiên 7974243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_126 202610221328» sau dọn (đọc lại OData)

### HKG_GME_127 — In đậm / nghiêng / gạch chân (nút và Ctrl+B / I / U)
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Ctrl+B → đậm = true; Ctrl+I → nghiêng = true; Ctrl+U → gạch chân = true; trạng thái nút (e-active): Bold=false, Italic=true, Underline=true; bấm lại từng nút trên toàn bộ → bỏ định dạng = false. HTML: <p><strong>Dam</strong>&nbsp;<i>Nghieng <span style="text-decoration: underline;">Gach</span></i></p>
- Bằng chứng: evidence/HKG_GME_127/HKG_GME_127__buoc5-dinh-dang.png
- Dọn: phiên 7974243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_127 202610221328» sau dọn (đọc lại OData)

### HKG_GME_129 — Căn trái / phải / giữa / hai bên và tăng / giảm thụt lề
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: phải: chọn=false, đoạn 1 khớp=false, đoạn 2 không đổi=true; giữa: không thấy hộp căn lề; hai bên: không thấy hộp căn lề; trái: không thấy hộp căn lề; thụt lề: bấm tăng ×2 → không thấy margin-left; giảm ×1 → không thấy margin-left.
- Bằng chứng: evidence/HKG_GME_129/HKG_GME_129__buoc5-can-le.png
- Dọn: phiên 7a74243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_129 202610221328» sau dọn (đọc lại OData)

## BLOCKED
### HKG_GME_130 — Đánh dấu đầu dòng: bảng kiểu, gõ mới, bôi đen nhiều đoạn, bỏ
- Priority: P2 · blockedCause: DATA
- Thực tế: Không dựng được phiên bằng API: Không dựng được phiên QA-AUTOTEST GME_130 202610221328: 409 {"error":{"code":null,"message":"Dữ liệu bạn gửi đã bị người dùng/khách hàng khác thay đổi. Vui lòng hủy các thay đổi bạn đã thực hiện và th

### HKG_GME_131 — Đánh số: theo số / theo chữ, gõ mới, bôi đen nhiều đoạn, bỏ
- Priority: P2 · blockedCause: DATA
- Thực tế: Không dựng được phiên bằng API: page.evaluate: Execution context was destroyed, most likely because of a navigation.

### HKG_GME_132 — Hoàn tác / Làm lại (nút và Ctrl+Z / Ctrl+Y)
- Priority: P2 · blockedCause: TOOL
- Thực tế: Không mở được form Sửa (sau 2 lần thử, gồm đăng nhập lại).
- Dọn: CLEANUP_FAILED CLEANUP_FAILED: không đọc được dữ liệu sau xóa HTTP 502

## PASS
### HKG_GME_98 — Bật → nhập tiêu đề → Tắt → Bật lại: ghi nhận giữ hay mất
- Priority: P3
- Thực tế: Tắt: công tắc = Tắt; Bật lại: tiêu đề «QA-AUTOTEST GME_98 202610221328 Email» — GIỮ (ghi nhận, không chấm).
- Bằng chứng: evidence/HKG_GME_98/HKG_GME_98__buoc5-tat.png · evidence/HKG_GME_98/HKG_GME_98__buoc6-bat-lai.png
- Dọn: phiên 7874243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_98 202610221328» sau dọn (đọc lại OData)

### HKG_GME_125 — Kiểu văn bản (Văn bản thường, Tiêu đề, Phụ đề, Tiêu đề 1–4)
- Priority: P2
- Thực tế: Các kiểu thấy: Văn bản thường | Tiêu đề | Phụ đề | Tiêu đề 1 | Tiêu đề 2 | Tiêu đề 3 | Tiêu đề 4; thiếu: không. (Chọn từng kiểu + bôi đen: xem 6 bước ở các case định dạng; ở đây chấm danh sách kiểu theo CHGES_45–46.)
- Bằng chứng: evidence/HKG_GME_125/HKG_GME_125__buoc5-hop-kieu.png
- Dọn: phiên 7974243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_125 202610221328» sau dọn (đọc lại OData)
# INVALIDATED (E-04/D-01) — sweeper TLT dọn chéo phiên GME, batch có va chạm và HTTP 502. Giữ nguyên báo cáo làm bằng chứng lỗi dụng cụ; không trích kết quả.


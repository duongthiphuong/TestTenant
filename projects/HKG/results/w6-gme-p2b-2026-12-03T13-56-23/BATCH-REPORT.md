# Báo cáo kiểm thử — HKG wave 6 (w6-gme-p2b)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A
- Thời điểm: 2026-12-03T13:56:23.472Z → 2026-12-03T13:59:57.424Z

- Run ID: 202612032056 | Môi trường: stag
- Tiến độ: 9 case · PASS 2 · FAIL 5 · BLOCKED 2 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

## FAIL
### HKG_GME_126 — Phông chữ, cỡ chữ: chỉ chọn 1; gõ mới và đoạn bôi đen theo lựa chọn
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Phông: chọn Arial = true, HTML có Arial = true; cỡ 20 chọn = false, HTML có cỡ 20 = false. Danh sách phông (10): Segoe UI, Arial, Courier New, Georgia, Impact, Lucida Console, Tahoma, Times New Roman. HTML: <p>Đoạn cũ</p><p><span style="font-family: Arial, Helvetica, sans-serif;">Chữ mới</span></p>
- Bằng chứng: evidence/HKG_GME_126/HKG_GME_126__buoc5-arial.png · evidence/HKG_GME_126/HKG_GME_126__buoc6-co-20.png
- Dọn: phiên 5e4e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_126 202612032056» sau dọn (đọc lại OData)

### HKG_GME_127 — In đậm / nghiêng / gạch chân (nút và Ctrl+B / I / U)
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Ctrl+B → đậm = true; Ctrl+I → nghiêng = true; Ctrl+U → gạch chân = true; trạng thái nút (e-active): Bold=false, Italic=true, Underline=true; bấm lại từng nút trên toàn bộ → bỏ định dạng = false. HTML: <p><strong>Dam</strong>&nbsp;<i>Nghieng <span style="text-decoration: underline;">Gach</span></i></p>
- Bằng chứng: evidence/HKG_GME_127/HKG_GME_127__buoc5-dinh-dang.png
- Dọn: phiên 5f4e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_127 202612032056» sau dọn (đọc lại OData)

### HKG_GME_129 — Căn trái / phải / giữa / hai bên và tăng / giảm thụt lề
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: phải: chọn=false, đoạn 1 khớp=false, đoạn 2 không đổi=true; giữa: không thấy hộp căn lề; hai bên: không thấy hộp căn lề; trái: không thấy hộp căn lề; thụt lề: bấm tăng ×2 → không thấy margin-left; giảm ×1 → không thấy margin-left.
- Bằng chứng: evidence/HKG_GME_129/HKG_GME_129__buoc5-can-le.png
- Dọn: phiên 5f4e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_129 202612032056» sau dọn (đọc lại OData)

### HKG_GME_132 — Hoàn tác / Làm lại (nút và Ctrl+Z / Ctrl+Y)
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Gõ A, B; Undo (nút) → còn B = false; Redo (nút) → có B = false; Ctrl+Z → còn B = false; Ctrl+Y → có B = false.
- Bằng chứng: evidence/HKG_GME_132/HKG_GME_132__sau-hoan-tac.png
- Dọn: phiên 604e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_132 202612032056» sau dọn (đọc lại OData)

### HKG_GME_135 — Gắn liên kết: popup, chữ xanh gạch chân, bấm mở tab mới đúng địa chỉ
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Có <a href> đúng = true; kiểu chữ {"color":"rgb(0, 120, 212)","deco":"none"}; Ctrl+click mở tab: https://example.org/qa.
- Bằng chứng: evidence/HKG_GME_135/HKG_GME_135__buoc5-popup.png · evidence/HKG_GME_135/HKG_GME_135__buoc5-link.png
- Dọn: phiên 604e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_135 202612032056» sau dọn (đọc lại OData)

## BLOCKED
### HKG_GME_130 — Đánh dấu đầu dòng: bảng kiểu, gõ mới, bôi đen nhiều đoạn, bỏ
- Priority: P2 · blockedCause: DATA
- Thực tế: Không dựng được phiên bằng API: Không dựng được phiên QA-AUTOTEST GME_130 202612032056: 409 {"error":{"code":null,"message":"Dữ liệu bạn gửi đã bị người dùng/khách hàng khác thay đổi. Vui lòng hủy các thay đổi bạn đã thực hiện và th

### HKG_GME_131 — Đánh số: theo số / theo chữ, gõ mới, bôi đen nhiều đoạn, bỏ
- Priority: P2 · blockedCause: DATA
- Thực tế: Không dựng được phiên bằng API: Không dựng được phiên QA-AUTOTEST GME_131 202612032056: 409 {"error":{"code":null,"message":"Dữ liệu bạn gửi đã bị người dùng/khách hàng khác thay đổi. Vui lòng hủy các thay đổi bạn đã thực hiện và th

## PASS
### HKG_GME_98 — Bật → nhập tiêu đề → Tắt → Bật lại → giữ tiêu đề (D-112)
- Priority: P3
- Thực tế: Tắt: công tắc = Tắt; Bật lại: tiêu đề «QA-AUTOTEST GME_98 202612032056 Email» — GIỮ (đúng D-112).
- Bằng chứng: evidence/HKG_GME_98/HKG_GME_98__buoc5-tat.png · evidence/HKG_GME_98/HKG_GME_98__buoc6-bat-lai.png
- Dọn: phiên 5e4e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_98 202612032056» sau dọn (đọc lại OData)

### HKG_GME_125 — Kiểu văn bản (Văn bản thường, Tiêu đề, Phụ đề, Tiêu đề 1–4)
- Priority: P2
- Thực tế: Các kiểu thấy: Văn bản thường | Tiêu đề | Phụ đề | Tiêu đề 1 | Tiêu đề 2 | Tiêu đề 3 | Tiêu đề 4; thiếu: không. (Chọn từng kiểu + bôi đen: xem 6 bước ở các case định dạng; ở đây chấm danh sách kiểu theo CHGES_45–46.)
- Bằng chứng: evidence/HKG_GME_125/HKG_GME_125__buoc5-hop-kieu.png
- Dọn: phiên 5e4e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_125 202612032056» sau dọn (đọc lại OData)

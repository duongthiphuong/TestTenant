# Báo cáo kiểm thử — HKG wave 6 (w6-gme-p2b)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: 056e1291 · bundle app-CZGmFnbk.js   | Tài khoản: admin_A
- Thời điểm: 2026-12-21T06:11:16.320Z → 2026-12-21T06:12:59.888Z

- Run ID: 202612211311 | Môi trường: stag
- Tiến độ: 3 case · PASS 0 · FAIL 3 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

## FAIL
### HKG_GME_126 — Phông chữ, cỡ chữ: chỉ chọn 1; gõ mới và đoạn bôi đen theo lựa chọn
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Phông: chọn Arial = true, HTML có Arial = true; cỡ 20 chọn = true, HTML có cỡ 20 = false. Danh sách phông (10): Segoe UI, Arial, Courier New, Georgia, Impact, Lucida Console, Tahoma, Times New Roman. HTML: <p><span style="font-size: 20pt;">Đoạn cũ</span></p><p><span style="font-family: Arial, Helvetica, sans-serif;">Chữ mới</span></p>
- Bằng chứng: evidence/HKG_GME_126/HKG_GME_126__buoc5-arial.png · evidence/HKG_GME_126/HKG_GME_126__buoc6-co-20.png
- Dọn: phiên 66a9253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_126 202612211311» sau dọn (đọc lại OData)

### HKG_GME_129 — Căn trái / phải / giữa / hai bên và tăng / giảm thụt lề
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: phải: chọn=false, đoạn 1 khớp=false, đoạn 2 không đổi=true; giữa: không thấy hộp căn lề; hai bên: không thấy hộp căn lề; trái: không thấy hộp căn lề; thụt lề: bấm tăng ×2 → không thấy margin-left; giảm ×1 → không thấy margin-left.
- Bằng chứng: evidence/HKG_GME_129/HKG_GME_129__buoc5-can-le.png
- Dọn: phiên 67a9253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_129 202612211311» sau dọn (đọc lại OData)

### HKG_GME_132 — Hoàn tác / Làm lại (nút và Ctrl+Z / Ctrl+Y)
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Gõ A, B; Undo (nút) → còn B = false; Redo (nút) → có B = false; Ctrl+Z → còn B = false; Ctrl+Y → có B = false.
- Bằng chứng: evidence/HKG_GME_132/HKG_GME_132__sau-hoan-tac.png
- Dọn: phiên 67a9253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_132 202612211311» sau dọn (đọc lại OData)

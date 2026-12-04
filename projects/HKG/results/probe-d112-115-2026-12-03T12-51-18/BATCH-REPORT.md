# Báo cáo kiểm thử — HKG wave 6 (probe-d112-115)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A
- Thời điểm: 2026-12-03T12:51:18.092Z → 2026-12-03T12:58:04.937Z

- Run ID: 202612031951 | Môi trường: stag
- Tiến độ: 8 case · PASS 3 · FAIL 2 · BLOCKED 3 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

## FAIL
### HKG_GME_89 — Xóa GM phiên sau thêm TV → tệp TV còn (D-112 / Q-HKG-145)
- Priority: P3 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Toast TV «»; Lưu xóa GM «Cập nhật phiên họp thành công»; Thư viện: không còn ở Tài liệu của tôi (10 dòng). GHI Q-HKG-145: kỳ vọng tệp TV còn sau xóa GM phiên.
- Bằng chứng: evidence/HKG_GME_89/HKG_GME_89__tv-sau-xoa-gm.png
- Dọn: thư viện: không dọncòn 0 · phiên 234e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_89 202612031951» sau dọn (đọc lại OData)

### HKG_GME_133 — Chèn ảnh (D-115)
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Chèn được 0 ảnh (lần 1=0); sau Delete còn 0. HTML: <p><br></p>
- Bằng chứng: evidence/HKG_GME_133/HKG_GME_133__chen-anh.png
- Dọn: phiên 254e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_133 202612031951» sau dọn (đọc lại OData)

## BLOCKED
### HKG_GME_75 — Xóa tệp gốc TV sau chọn → giấy mời phiên còn xem (D-112 / Q-HKG-145)
- Priority: P2 · blockedCause: DATA
- Thực tế: Không thấy tệp «GME_75 202612031951» trong picker sau thêm TV. Toast TV «».
- Bằng chứng: evidence/HKG_GME_75/HKG_GME_75__them-tv.png · evidence/HKG_GME_75/HKG_GME_75__popup-tv.png
- Dọn: phiên 224e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_75 202612031951» sau dọn (đọc lại OData)

### HKG_GME_83 — Xem trước GM 45–50MB — ghi thời gian (D-01 + D-112)
- Priority: P3 · blockedCause: ENV
- Thực tế: Sau upload 49494551 B không thấy dòng GM (toast «»).
- Dọn: phiên 234e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_83 202612031951» sau dọn (đọc lại OData)

### HKG_GME_134 — Chèn bảng 10×10 (D-115)
- Priority: P2 · blockedCause: FEATURE
- Thực tế: Không thấy nút bảng (Bold (Ctrl+B) | Italic (Ctrl+I) | Underline (Ctrl+U) | Strikethrough (Ctrl+Shift+S) | Font Name | Font Size | Font Color | Background Color | Lower Case (Ctrl+Shift+L) | Upper Case (Ctrl+Shift+U) | Cut (Ctrl+X) | Formats | Alignments | Number Format List (Ctrl+Shift+O) | Bullet Format List (Ctrl+Alt+O) | Decrease Indent (Ctrl+[) | Increase Indent (Ctrl+]) | Insert Link (Ctrl+K) | Insert Image (Ctrl+Shift+I) | Clear Format (Ctrl+Shift+R) | Print (Ctrl+P) | Code View (Ctrl+Shift+H) | Maximize (Ctrl+Shift+F) | Undo (Ctrl+Z) | Redo (Ctrl+Y)).
- Dọn: phiên 274e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_134 202612031951» sau dọn (đọc lại OData)

## PASS
### HKG_GME_119 — Tìm không có → Không tìm thấy mẫu email (D-114)
- Priority: P2
- Thực tế: Tìm «QA-AUTOTEST GME_119 202612031951 KHONGCO»: 1 dòng; empty=true; có chữ «Không tìm thấy mẫu email»=true. Slice: Chọn mẫu Email Không tìm thấy mẫu email Hủy Xác nhận
- Bằng chứng: evidence/HKG_GME_119/HKG_GME_119__khong-co.png
- Dọn: phiên 254e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_119 202612031951» sau dọn (đọc lại OData)

### HKG_GME_136 — Cắt/copy/paste/di chuyển; dán không đậm (D-115)
- Priority: P2
- Thực tế: Sau cắt/dán: có Doan1+Doan2=true; giữ đậm=true. Plain paste HTML slice: <p><br></p><p><span style="font-weight: 700; font-size: 17.3333px;">Doan1</span><span style="font-size: 17.3333px; font-weight: 700; background-color: unset; text-align: inherit;">Doan1</span></p><p><
- Bằng chứng: evidence/HKG_GME_136/HKG_GME_136__cut-copy.png
- Dọn: phiên 274e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_136 202612031951» sau dọn (đọc lại OData)

### HKG_GME_138 — Xóa định dạng → mặc định; ghi nhận cỡ 12 vs 13 (D-115)
- Priority: P2
- Thực tế: Trước clear HTML có đậm/cỡ20: true; sau: mất đậm=true; fontSize computed=16px. GHI Q-HKG-197: cỡ sau xóa = 16px (spec 12 vs 13). HTML: <p><span style="font-size: 12pt;"><span style="font-family: &quot;Times New Roman&quot;, Times, serif;">ChuQA</span></span></p>
- Bằng chứng: evidence/HKG_GME_138/HKG_GME_138__clear-format.png
- Dọn: phiên 274e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_138 202612031951» sau dọn (đọc lại OData)

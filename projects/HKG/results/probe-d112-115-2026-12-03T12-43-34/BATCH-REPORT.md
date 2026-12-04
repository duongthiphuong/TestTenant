# Báo cáo kiểm thử — HKG wave 6 (probe-d112-115)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A
- Thời điểm: 2026-12-03T12:43:34.951Z → 2026-12-03T12:49:45.022Z

- Run ID: 202612031943 | Môi trường: stag
- Tiến độ: 8 case · PASS 4 · FAIL 3 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: —

## FAIL
### HKG_GME_123 — Đóng popup xem trước: đóng/X/Esc/ngoài (D-114)
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Cách đóng: nútĐóng→đóng; X→còn; Esc→đóng; ngoài→đóng.
- Bằng chứng: evidence/HKG_GME_123/HKG_GME_123__dong-preview.png
- Dọn: phiên 1c4e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_123 202612031943» sau dọn (đọc lại OData)

### HKG_GME_133 — Chèn ảnh (D-115)
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Chèn được 0 ảnh (lần 1=0); sau Delete còn 0. HTML: <p><br></p>
- Bằng chứng: evidence/HKG_GME_133/HKG_GME_133__chen-anh.png
- Dọn: phiên 1e4e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_133 202612031943» sau dọn (đọc lại OData)

### HKG_GME_136 — Cắt/copy/paste/di chuyển; dán không đậm (D-115)
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Sau cắt/dán: có Doan1+Doan2=true; giữ đậm=false. Plain paste HTML slice: <p><br></p><p><span style="font-weight: 700; font-size: 17.3333px;">Doan1</span><span style="font-size: 17.3333px; font-weight: 700; background-color: unset; text-align: inherit;">Doan1</span></p><p><
- Bằng chứng: evidence/HKG_GME_136/HKG_GME_136__cut-copy.png
- Dọn: phiên 204e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_136 202612031943» sau dọn (đọc lại OData)

## BLOCKED
### HKG_GME_134 — Chèn bảng 10×10 (D-115)
- Priority: P2 · blockedCause: FEATURE
- Thực tế: Không thấy nút bảng (Bold (Ctrl+B) | Italic (Ctrl+I) | Underline (Ctrl+U) | Strikethrough (Ctrl+Shift+S) | Font Name | Font Size | Font Color | Background Color | Lower Case (Ctrl+Shift+L) | Upper Case (Ctrl+Shift+U) | Cut (Ctrl+X) | Formats | Alignments | Number Format List (Ctrl+Shift+O) | Bullet Format List (Ctrl+Alt+O) | Decrease Indent (Ctrl+[) | Increase Indent (Ctrl+]) | Insert Link (Ctrl+K) | Insert Image (Ctrl+Shift+I) | Clear Format (Ctrl+Shift+R) | Print (Ctrl+P) | Code View (Ctrl+Shift+H) | Maximize (Ctrl+Shift+F) | Undo (Ctrl+Z) | Redo (Ctrl+Y)).
- Dọn: phiên 1f4e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_134 202612031943» sau dọn (đọc lại OData)

## PASS
### HKG_GME_121 — Tìm %, _, </table> không lỗi (D-114)
- Priority: P3
- Thực tế: Lần lượt: %→ô«%» n=1 err=false; _→ô«_» n=1 err=false; </table>→ô«</table>» n=1 err=false.
- Bằng chứng: evidence/HKG_GME_121/HKG_GME_121__ky-tu-db.png
- Dọn: phiên 1b4e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_121 202612031943» sau dọn (đọc lại OData)

### HKG_GME_122 — Xem trước mẫu: tiêu đề đậm + nội dung (D-114)
- Priority: P2
- Thực tế: Xem trước: popup «Xem trước Email GIẤY MỜI Về việc tham dự phiên họp/hội nghị [Tiêu đề] Kính gửi Ông/Bà: Nguyễn Văn A - Giám đốc Đơn vị A Nguyễn Văn B - Giám »; nghi tiêu đề đậm=true.
- Bằng chứng: evidence/HKG_GME_122/HKG_GME_122__preview-mau.png
- Dọn: phiên 1c4e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_122 202612031943» sau dọn (đọc lại OData)

### HKG_GME_128 — Màu chữ / màu đánh dấu (D-114)
- Priority: P3
- Thực tế: HTML có màu chữ=true; nền/đánh dấu=true. HTML: <p><span style="background-color: rgb(255, 255, 0);"><span style="color: rgb(255, 0, 0); text-decoration: inherit;">Do</span></span></p>
- Bằng chứng: evidence/HKG_GME_128/HKG_GME_128__mau.png
- Dọn: phiên 1e4e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_128 202612031943» sau dọn (đọc lại OData)

### HKG_GME_137 — Dán Word-like (đậm+bảng+ảnh) giữ định dạng (D-115)
- Priority: P3
- Thực tế: Dán HTML mô phỏng Word (bold+table+img) qua ClipboardItem: đậm=true bảng=true ảnh=true. (Không phải app Word thật — headless.)
- Bằng chứng: evidence/HKG_GME_137/HKG_GME_137__dan-word-html.png
- Dọn: phiên 204e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_137 202612031943» sau dọn (đọc lại OData)

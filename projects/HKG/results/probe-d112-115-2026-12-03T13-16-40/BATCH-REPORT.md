# Báo cáo kiểm thử — HKG wave 6 (probe-d112-115)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A
- Thời điểm: 2026-12-03T13:16:40.216Z → 2026-12-03T13:35:51.564Z

- Run ID: 202612032016 | Môi trường: stag
- Tiến độ: 29 case · PASS 15 · FAIL 4 · BLOCKED 6 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

## FAIL
### HKG_GME_89 — Xóa GM phiên sau thêm TV → tệp TV còn (D-112 / Q-HKG-145)
- Priority: P3 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Toast TV «Thêm vào thư mục cá nhân thành công» (folder=«Tài liệu của tôi»; opts=[Tài liệu của tôi | Tài liệu của tôi | QA-AUTOTEST TVT_SEC 202611261020 | QA-AUTOTEST TVT_SEC 202611261020 | QA-AUTOTEST TVT_SEC 202612031053 | QA-AUTOTEST TVT_SEC 202612031053 | QA-AUTOTEST TVT_111 202612031857 TM | QA-AUTOTEST TVT_111 202612031857 TM]); Lưu xóa GM «Cập nhật phiên họp thành công»; Thư viện: không còn ở Thư viện cá nhân (0 dòng). GHI Q-HKG-145: kỳ vọng tệp TV còn sau xóa GM phiên.
- Bằng chứng: evidence/HKG_GME_89/HKG_GME_89__them-tv.png · evidence/HKG_GME_89/HKG_GME_89__tv-sau-xoa-gm.png
- Dọn: thư viện: không dọncòn 0 · phiên 3f4e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_89 202612032016» sau dọn (đọc lại OData)

### HKG_GME_116 — Xóa trống tiêu đề sau chọn mẫu → lỗi (D-113)
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Tiêu đề sau xóa «»; lỗi «không».
- Bằng chứng: evidence/HKG_GME_116/HKG_GME_116__tieu-de-trong.png
- Dọn: phiên 424e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_116 202612032016» sau dọn (đọc lại OData)

### HKG_GME_123 — Đóng popup xem trước: đóng/X/Esc/ngoài (D-114)
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Cách đóng: nútĐóng→đóng; X→còn; Esc→đóng; ngoài→đóng.
- Bằng chứng: evidence/HKG_GME_123/HKG_GME_123__dong-preview.png
- Dọn: phiên 464e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_123 202612032016» sau dọn (đọc lại OData)

### HKG_GME_133 — Chèn ảnh (D-115)
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Chèn được 0 ảnh (lần 1=0); sau Delete còn 0. HTML: <p><br></p>
- Bằng chứng: evidence/HKG_GME_133/HKG_GME_133__chen-anh.png
- Dọn: phiên 474e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_133 202612032016» sau dọn (đọc lại OData)

## BLOCKED
### HKG_GME_103 — Tiêu đề email trim khi Lưu (GATE — không Save Email ON)
- Priority: P2 · blockedCause: GATE
- Thực tế: BLOCKED GATE — case yêu cầu «Lưu» khi «Gửi Email» Bật; Q-HKG-25 vẫn mở (chưa biết Lưu có gửi mail thật). D-113 chốt trim cho GME_103 nhưng không ủy quyền gửi mail → không Save với Email ON.

### HKG_GME_104 — Thẻ HTML tiêu đề + Lưu (GATE)
- Priority: P2 · blockedCause: GATE
- Thực tế: BLOCKED GATE — case yêu cầu «Lưu» khi «Gửi Email» Bật; Q-HKG-25 vẫn mở (chưa biết Lưu có gửi mail thật). D-113 chốt trim cho GME_103 nhưng không ủy quyền gửi mail → không Save với Email ON.

### HKG_GME_105 — Tiêu đề email = tiêu đề phiên + Lưu (GATE)
- Priority: P2 · blockedCause: GATE
- Thực tế: BLOCKED GATE — case yêu cầu «Lưu» khi «Gửi Email» Bật; Q-HKG-25 vẫn mở (chưa biết Lưu có gửi mail thật). D-113 chốt trim cho GME_103 nhưng không ủy quyền gửi mail → không Save với Email ON.

### HKG_GME_108 — Tiêu đề 5000 ký tự + Lưu (GATE)
- Priority: P3 · blockedCause: GATE
- Thực tế: BLOCKED GATE — case yêu cầu «Lưu» khi «Gửi Email» Bật; Q-HKG-25 vẫn mở (chưa biết Lưu có gửi mail thật). D-113 chốt trim cho GME_103 nhưng không ủy quyền gửi mail → không Save với Email ON.

### HKG_GME_111 — Nội dung trống + Lưu (GATE)
- Priority: P3 · blockedCause: GATE
- Thực tế: BLOCKED GATE — case yêu cầu «Lưu» khi «Gửi Email» Bật; Q-HKG-25 vẫn mở (chưa biết Lưu có gửi mail thật). D-113 chốt trim cho GME_103 nhưng không ủy quyền gửi mail → không Save với Email ON.

### HKG_GME_134 — Chèn bảng 10×10 (D-115)
- Priority: P2 · blockedCause: FEATURE
- Thực tế: Không thấy nút bảng (Bold (Ctrl+B) | Italic (Ctrl+I) | Underline (Ctrl+U) | Strikethrough (Ctrl+Shift+S) | Font Name | Font Size | Font Color | Background Color | Lower Case (Ctrl+Shift+L) | Upper Case (Ctrl+Shift+U) | Cut (Ctrl+X) | Formats | Alignments | Number Format List (Ctrl+Shift+O) | Bullet Format List (Ctrl+Alt+O) | Decrease Indent (Ctrl+[) | Increase Indent (Ctrl+]) | Insert Link (Ctrl+K) | Insert Image (Ctrl+Shift+I) | Clear Format (Ctrl+Shift+R) | Print (Ctrl+P) | Code View (Ctrl+Shift+H) | Maximize (Ctrl+Shift+F) | Undo (Ctrl+Z) | Redo (Ctrl+Y)).
- Dọn: phiên 494e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_134 202612032016» sau dọn (đọc lại OData)

## PASS
### HKG_GME_49 — Sửa tên rồi «Đóng» form phiên không Lưu → tên cũ (D-112)
- Priority: P3
- Thực tế: Lưu lần 1 «Cập nhật phiên họp thành công»; rename ok=true; Đóng ask «»; mở lại dòng: [QA-AUTOTEST GME_49 202612032016 GM.docx DOCX · 1 B · Tải lên] — giữ tên cũ=true, hiện tên mới=false (D-112: tên mới = FAIL).
- Bằng chứng: evidence/HKG_GME_49/HKG_GME_49__sau-upload.png · evidence/HKG_GME_49/HKG_GME_49__sau-luu.png · evidence/HKG_GME_49/HKG_GME_49__buoc6-doi-ten.png · evidence/HKG_GME_49/HKG_GME_49__buoc8-mo-lai.png
- Dọn: phiên 394e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_49 202612032016» sau dọn (đọc lại OData)

### HKG_GME_75 — Xóa tệp gốc TV sau chọn → giấy mời phiên còn xem (D-112 / Q-HKG-145)
- Priority: P2
- Thực tế: Toast TV «Thêm vào thư mục cá nhân thành công» (folder=«Tài liệu của tôi»; opts=[Tài liệu của tôi | Tài liệu của tôi | QA-AUTOTEST TVT_SEC 202611261020 | QA-AUTOTEST TVT_SEC 202611261020 | QA-AUTOTEST TVT_SEC 202612031053 | QA-AUTOTEST TVT_SEC 202612031053 | QA-AUTOTEST TVT_111 202612031857 TM | QA-AUTOTEST TVT_111 202612031857 TM]); Lưu «Cập nhật phiên họp thành công»; xóa TV: không thấy tệp để xóa; dòng GM còn=true; xem ok=true err=false; tải=false. GHI Q-HKG-145: giấy mời chọn từ TV còn xem sau xóa gốc → nghi bản sao.
- Bằng chứng: evidence/HKG_GME_75/HKG_GME_75__them-tv.png · evidence/HKG_GME_75/HKG_GME_75__popup-tv.png · evidence/HKG_GME_75/HKG_GME_75__sau-xoa-tv.png · evidence/HKG_GME_75/HKG_GME_75__xem-sau-xoa-tv.png · evidence/HKG_GME_75/HKG_GME_75__ket-thuc.png
- Dọn: phiên 3c4e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_75 202612032016» sau dọn (đọc lại OData)

### HKG_GME_112 — Sidebar mẫu: tìm trống · list · icon xem (D-113)
- Priority: P2
- Thực tế: Ô tìm «» (trống=true); 6 mẫu; icon xem≈4 (0=UI có thể không có icon riêng). Mẫu: Mẫu email cơ bản Người tạo: admin Mẫu email 2 Người tạo: adm | Mẫu email cơ bản Người tạo: admin | Mẫu email cơ bản.
- Bằng chứng: evidence/HKG_GME_112/HKG_GME_112__sidebar.png
- Dọn: phiên 414e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_112 202612032016» sau dọn (đọc lại OData)

### HKG_GME_114 — Chọn mẫu rồi Đóng sidebar → bỏ chọn; nội dung không đổi (D-113)
- Priority: P2
- Thực tế: Trước: tiêu đề «QA-AUTOTEST GME_114 202612032016 Email» nội dung «»; sau Đóng: tiêu đề «QA-AUTOTEST GME_114 202612032016 Email» nội dung «» giữ=true; selected count=0.
- Bằng chứng: evidence/HKG_GME_114/HKG_GME_114__sau-dong.png
- Dọn: phiên 414e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_114 202612032016» sau dọn (đọc lại OData)

### HKG_GME_115 — Chọn B thay A (D-113)
- Priority: P2
- Thực tế: A: tiêu đề «»…; sau sửa có marker; B: tiêu đề «Mời tham dự phiên họp QA-AUTOTEST GME_115 202612032016»; còn marker sửa=false; thay bằng B=true.
- Bằng chứng: evidence/HKG_GME_115/HKG_GME_115__sau-mau-b.png
- Dọn: phiên 424e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_115 202612032016» sau dọn (đọc lại OData)

### HKG_GME_117 — Tìm tiêu đề đầy đủ → đúng mẫu (D-113)
- Priority: P2
- Thực tế: Tìm «Mẫu email cơ bản Người tạo: admin Mẫu email 2 Người tạo: adm» → 1 (trước 6); xóa ô → 6.
- Bằng chứng: evidence/HKG_GME_117/HKG_GME_117__tim-day-du.png
- Dọn: phiên 434e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_117 202612032016» sau dọn (đọc lại OData)

### HKG_GME_118 — Tìm không phân biệt HOA-thường (D-114)
- Priority: P2
- Thực tế: Từ «email» → 6; HOA «EMAIL» → 6.
- Bằng chứng: evidence/HKG_GME_118/HKG_GME_118__hoa-thuong.png
- Dọn: phiên 434e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_118 202612032016» sau dọn (đọc lại OData)

### HKG_GME_119 — Tìm không có → Không tìm thấy mẫu email (D-114)
- Priority: P2
- Thực tế: Tìm «QA-AUTOTEST GME_119 202612032016 KHONGCO»: 1 dòng; empty=true; có chữ «Không tìm thấy mẫu email»=true. Slice: Chọn mẫu Email Không tìm thấy mẫu email Hủy Xác nhận
- Bằng chứng: evidence/HKG_GME_119/HKG_GME_119__khong-co.png
- Dọn: phiên 444e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_119 202612032016» sau dọn (đọc lại OData)

### HKG_GME_120 — Tìm keyword có spaces → trim → ra mẫu (D-113/D-114)
- Priority: P3
- Thực tế: Keyword «  email  » (ô=«  email  ») → 6 mẫu (D-113 trim). Không ra = FAIL.
- Bằng chứng: evidence/HKG_GME_120/HKG_GME_120__tim-spaces.png
- Dọn: phiên 444e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_120 202612032016» sau dọn (đọc lại OData)

### HKG_GME_121 — Tìm %, _, </table> không lỗi (D-114)
- Priority: P3
- Thực tế: Lần lượt: %→ô«%» n=1 err=false; _→ô«_» n=1 err=false; </table>→ô«</table>» n=1 err=false.
- Bằng chứng: evidence/HKG_GME_121/HKG_GME_121__ky-tu-db.png
- Dọn: phiên 454e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_121 202612032016» sau dọn (đọc lại OData)

### HKG_GME_122 — Xem trước mẫu: tiêu đề đậm + nội dung (D-114)
- Priority: P2
- Thực tế: Xem trước: popup «Xem trước Email GIẤY MỜI Về việc tham dự phiên họp/hội nghị [Tiêu đề] Kính gửi Ông/Bà: Nguyễn Văn A - Giám đốc Đơn vị A Nguyễn Văn B - Giám »; nghi tiêu đề đậm=true.
- Bằng chứng: evidence/HKG_GME_122/HKG_GME_122__preview-mau.png
- Dọn: phiên 454e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_122 202612032016» sau dọn (đọc lại OData)

### HKG_GME_128 — Màu chữ / màu đánh dấu (D-114)
- Priority: P3
- Thực tế: HTML có màu chữ=true; nền/đánh dấu=true. HTML: <p><span style="background-color: rgb(255, 255, 0);"><span style="color: rgb(255, 0, 0); text-decoration: inherit;">Do</span></span></p>
- Bằng chứng: evidence/HKG_GME_128/HKG_GME_128__mau.png
- Dọn: phiên 474e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_128 202612032016» sau dọn (đọc lại OData)

### HKG_GME_136 — Cắt/copy/paste/di chuyển; dán không đậm (D-115)
- Priority: P2
- Thực tế: Sau cắt/dán: có Doan1+Doan2=true; giữ đậm=true. Plain paste HTML slice: <p><br></p><p><span style="font-weight: 700; font-size: 17.3333px;">Doan1</span><span style="font-size: 17.3333px; font-weight: 700; background-color: unset; text-align: inherit;">Doan1</span></p><p><
- Bằng chứng: evidence/HKG_GME_136/HKG_GME_136__cut-copy.png
- Dọn: phiên 494e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_136 202612032016» sau dọn (đọc lại OData)

### HKG_GME_137 — Dán Word-like (đậm+bảng+ảnh) giữ định dạng (D-115)
- Priority: P3
- Thực tế: Dán HTML mô phỏng Word (bold+table+img) qua ClipboardItem: đậm=true bảng=true ảnh=true. (Không phải app Word thật — headless.)
- Bằng chứng: evidence/HKG_GME_137/HKG_GME_137__dan-word-html.png
- Dọn: phiên 4a4e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_137 202612032016» sau dọn (đọc lại OData)

### HKG_GME_138 — Xóa định dạng → mặc định; ghi nhận cỡ 12 vs 13 (D-115)
- Priority: P2
- Thực tế: Trước clear HTML có đậm/cỡ20: true; sau: mất đậm=true; fontSize computed=16px. GHI Q-HKG-197: cỡ sau xóa = 16px (spec 12 vs 13). HTML: <p><span style="font-size: 12pt;"><span style="font-family: &quot;Times New Roman&quot;, Times, serif;">ChuQA</span></span></p>
- Bằng chứng: evidence/HKG_GME_138/HKG_GME_138__clear-format.png
- Dọn: phiên 4a4e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_138 202612032016» sau dọn (đọc lại OData)

# Báo cáo kiểm thử — HKG wave 6 (probe-d112-115)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A
- Thời điểm: 2026-12-03T12:16:20.657Z → 2026-12-03T12:29:58.086Z

- Run ID: 202612031916 | Môi trường: stag
- Tiến độ: 20 case · PASS 1 · FAIL 0 · BLOCKED 18 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: —

Ngắt mạch BLOCKED TOOL

## BLOCKED
### HKG_GME_75 — Xóa tệp gốc TV sau chọn → giấy mời phiên còn xem (D-112 / Q-HKG-145)
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: evidence/HKG_GME_75/HKG_GME_75__them-tv.png · evidence/HKG_GME_75/HKG_GME_75__loi.png
- Dọn: phiên 054e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_75 202612031916» sau dọn (đọc lại OData)

### HKG_GME_83 — Xem trước GM 45–50MB — ghi thời gian (D-01 + D-112)
- Priority: P3 · blockedCause: TOOL
- Thực tế: Sinh tệp 50333412 B ngoài khoảng 47185920–50000000; không upload.
- Dọn: phiên 064e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_83 202612031916» sau dọn (đọc lại OData)

### HKG_GME_89 — Xóa GM phiên sau thêm TV → tệp TV còn (D-112 / Q-HKG-145)
- Priority: P3 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: evidence/HKG_GME_89/HKG_GME_89__loi.png
- Dọn: phiên 064e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_89 202612031916» sau dọn (đọc lại OData)

### HKG_GME_99 — Tổng thể khi Bật: font/căn/zoom — chụp 80/100/200 (D-112)
- Priority: P3 · blockedCause: TOOL
- Thực tế: Không bật được công tắc «Gửi Email».
- Dọn: phiên 074e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_99 202612031916» sau dọn (đọc lại OData)

### HKG_GME_100 — Tab / Shift+Tab qua khối Email — ghi đường focus (D-112)
- Priority: P3 · blockedCause: TOOL
- Thực tế: Không bật được công tắc «Gửi Email».
- Dọn: phiên 084e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_100 202612031916» sau dọn (đọc lại OData)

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

### HKG_GME_112 — Sidebar mẫu: tìm trống · list · icon xem (D-113)
- Priority: P2 · blockedCause: TOOL
- Thực tế: Không bật được công tắc «Gửi Email».
- Dọn: phiên 094e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_112 202612031916» sau dọn (đọc lại OData)

### HKG_GME_114 — Chọn mẫu rồi Đóng sidebar → bỏ chọn; nội dung không đổi (D-113)
- Priority: P2 · blockedCause: TOOL
- Thực tế: Không bật được công tắc «Gửi Email».
- Dọn: phiên 094e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_114 202612031916» sau dọn (đọc lại OData)

### HKG_GME_115 — Chọn B thay A (D-113)
- Priority: P2 · blockedCause: TOOL
- Thực tế: Không bật được công tắc «Gửi Email».
- Dọn: phiên 0a4e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_115 202612031916» sau dọn (đọc lại OData)

### HKG_GME_116 — Xóa trống tiêu đề sau chọn mẫu → lỗi (D-113)
- Priority: P2 · blockedCause: TOOL
- Thực tế: Không bật được công tắc «Gửi Email».
- Dọn: phiên 0b4e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_116 202612031916» sau dọn (đọc lại OData)

### HKG_GME_117 — Tìm tiêu đề đầy đủ → đúng mẫu (D-113)
- Priority: P2 · blockedCause: TOOL
- Thực tế: Không bật được công tắc «Gửi Email».
- Dọn: phiên 0c4e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_117 202612031916» sau dọn (đọc lại OData)

### HKG_GME_118 — Tìm không phân biệt HOA-thường (D-114)
- Priority: P2 · blockedCause: TOOL
- Thực tế: Không bật được công tắc «Gửi Email».
- Dọn: phiên 0c4e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_118 202612031916» sau dọn (đọc lại OData)

### HKG_GME_119 — Tìm không có → Không tìm thấy mẫu email (D-114)
- Priority: P2 · blockedCause: TOOL
- Thực tế: Không bật được công tắc «Gửi Email».
- Dọn: phiên 0d4e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_119 202612031916» sau dọn (đọc lại OData)

### HKG_GME_120 — Tìm keyword có spaces → trim → ra mẫu (D-113/D-114)
- Priority: P3 · blockedCause: TOOL
- Thực tế: Không bật được công tắc «Gửi Email».
- Dọn: phiên 0e4e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_120 202612031916» sau dọn (đọc lại OData)

## PASS
### HKG_GME_49 — Sửa tên rồi «Đóng» form phiên không Lưu → tên cũ (D-112)
- Priority: P3
- Thực tế: Lưu lần 1 «Cập nhật phiên họp thành công»; rename ok=true; Đóng ask «»; mở lại dòng: [QA-AUTOTEST GME_49 202612031916 GM.docx DOCX · 1 B · Tải lên] — giữ tên cũ=true, hiện tên mới=false (D-112: tên mới = FAIL).
- Bằng chứng: evidence/HKG_GME_49/HKG_GME_49__sau-upload.png · evidence/HKG_GME_49/HKG_GME_49__sau-luu.png · evidence/HKG_GME_49/HKG_GME_49__buoc6-doi-ten.png · evidence/HKG_GME_49/HKG_GME_49__buoc8-mo-lai.png
- Dọn: phiên 024e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_49 202612031916» sau dọn (đọc lại OData)

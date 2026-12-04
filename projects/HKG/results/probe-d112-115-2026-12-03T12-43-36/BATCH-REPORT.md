# Báo cáo kiểm thử — HKG wave 6 (probe-d112-115)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A
- Thời điểm: 2026-12-03T12:43:36.196Z → 2026-12-03T12:47:02.563Z

- Run ID: 202612031943 | Môi trường: stag
- Tiến độ: 8 case · PASS 0 · FAIL 1 · BLOCKED 7 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

## FAIL
### HKG_GME_89 — Xóa GM phiên sau thêm TV → tệp TV còn (D-112 / Q-HKG-145)
- Priority: P3 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Toast TV «»; Lưu xóa GM «Cập nhật phiên họp thành công»; Thư viện: không còn ở Tài liệu của tôi (10 dòng). GHI Q-HKG-145: kỳ vọng tệp TV còn sau xóa GM phiên.
- Bằng chứng: evidence/HKG_GME_89/HKG_GME_89__tv-sau-xoa-gm.png
- Dọn: thư viện: không dọncòn 0 · phiên 1d4e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_89 202612031943» sau dọn (đọc lại OData)

## BLOCKED
### HKG_GME_75 — Xóa tệp gốc TV sau chọn → giấy mời phiên còn xem (D-112 / Q-HKG-145)
- Priority: P2 · blockedCause: DATA
- Thực tế: Không thấy tệp «GME_75 202612031943» trong picker sau thêm TV. Toast TV «».
- Bằng chứng: evidence/HKG_GME_75/HKG_GME_75__them-tv.png · evidence/HKG_GME_75/HKG_GME_75__popup-tv.png
- Dọn: phiên 1b4e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_75 202612031943» sau dọn (đọc lại OData)

### HKG_GME_83 — Xem trước GM 45–50MB — ghi thời gian (D-01 + D-112)
- Priority: P3 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: evidence/HKG_GME_83/HKG_GME_83__xem-1.png · evidence/HKG_GME_83/HKG_GME_83__loi.png
- Dọn: phiên 1c4e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_83 202612031943» sau dọn (đọc lại OData)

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

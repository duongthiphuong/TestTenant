# Báo cáo kiểm thử — HKG wave 6 (w6-gme-p2b)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: c1db645 · bundle app-CYedtNye.js   | Tài khoản: admin_A
- Thời điểm: 2026-10-22T04:20:29.991Z → 2026-10-22T04:22:29.700Z

- Run ID: 202610221120 | Môi trường: stag
- Tiến độ: 4 case · PASS 2 · FAIL 0 · BLOCKED 2 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

## BLOCKED
### HKG_GME_107 — Tiêu đề email 1.000 ký tự → ô nhận đủ (không maxlength), không Lưu
- Priority: P2 · blockedCause: TOOL
- Thực tế: Không mở được form Sửa (sau 2 lần thử, gồm đăng nhập lại).
- Dọn: CLEANUP_FAILED page.evaluate: Error: E-02: trang thực tế khác target dự kiến
    at eval (eval at evaluate (:311:30), <anonymous>:2:45)
    at UtilityScript.evaluate (<anonymous>:313:16)
    at UtilityScript.<anonymous> (<anonymous>:1:44)

### HKG_GME_110 — Bật, nhập tiêu đề + nội dung → «Đóng» form không Lưu → mở lại: công tắc Tắt
- Priority: P2 · blockedCause: DATA
- Thực tế: Không dựng được phiên bằng API: page.evaluate: Error: E-02: trang thực tế khác target dự kiến
    at eval (eval at evaluate (:311:30), <anonymous>:2:45)
    at UtilityScript.evaluate (<anonymous>:313:16)
    at UtilityScript.<anonym

## PASS
### HKG_GME_101 — Tiêu đề email: chữ có dấu, không dấu, số, ký tự đặc biệt; copy / paste
- Priority: P2
- Thực tế: Gõ: ô hiện đúng nguyên văn = true; sau Ctrl+A/C, xóa, Ctrl+V: đúng nguyên văn = true («QA-AUTOTEST GME_101 202610221120 Thư mời họp số 01/2026 — Kinh gui: Ông/Bà <A&B>»).
- Bằng chứng: evidence/HKG_GME_101/HKG_GME_101__buoc4-go.png · evidence/HKG_GME_101/HKG_GME_101__buoc5-dan.png
- Dọn: phiên 0374243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_101 202610221120» sau dọn (đọc lại OData)

### HKG_GME_106 — Emoji ở Tiêu đề email và nội dung email — ghi nhận (PENDING Q-HKG-85)
- Priority: P3
- Thực tế: Ghi nhận (không chấm — Q-HKG-85): tiêu đề giữ emoji = true; nội dung giữ emoji = true. Sàn: không lỗi hệ thống, không treo.
- Bằng chứng: evidence/HKG_GME_106/HKG_GME_106__buoc4-emoji.png
- Dọn: phiên 0474243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_106 202610221120» sau dọn (đọc lại OData)

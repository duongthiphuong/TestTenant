> **INVALIDATED (E-02):** không trích số hoặc verdict từ lượt này. Luồng đăng nhập/API đã quan sát có lúc về domain cũ; cần đo lại bằng guard origin/issuer. Giữ hồ sơ để điều tra dụng cụ.

# Báo cáo kiểm thử — HKG wave 6 (w6-gme-p2b)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: c1db645 · bundle app-CYedtNye.js   | Tài khoản: admin_A
- Thời điểm: 2026-10-22T03:53:14.929Z → 2026-10-22T03:55:24.805Z

- Run ID: 202610221053 | Môi trường: stag
- Tiến độ: 5 case · PASS 0 · FAIL 0 · BLOCKED 5 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

## BLOCKED
### HKG_GME_98 — Bật → nhập tiêu đề → Tắt → Bật lại: ghi nhận giữ hay mất
- Priority: P3 · blockedCause: TOOL
- Thực tế: Không mở được form Sửa (sau 2 lần thử, gồm đăng nhập lại).
- Dọn: phiên eb73243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_98 202610221053» sau dọn (đọc lại OData)

### HKG_GME_101 — Tiêu đề email: chữ có dấu, không dấu, số, ký tự đặc biệt; copy / paste
- Priority: P2 · blockedCause: TOOL
- Thực tế: Không mở được form Sửa (sau 2 lần thử, gồm đăng nhập lại).
- Dọn: phiên eb73243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_101 202610221053» sau dọn (đọc lại OData)

### HKG_GME_106 — Emoji ở Tiêu đề email và nội dung email — ghi nhận (PENDING Q-HKG-85)
- Priority: P3 · blockedCause: TOOL
- Thực tế: Không mở được form Sửa (sau 2 lần thử, gồm đăng nhập lại).
- Dọn: phiên eb73243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_106 202610221053» sau dọn (đọc lại OData)

### HKG_GME_107 — Tiêu đề email 1.000 ký tự → ô nhận đủ (không maxlength), không Lưu
- Priority: P2 · blockedCause: TOOL
- Thực tế: Không mở được form Sửa (sau 2 lần thử, gồm đăng nhập lại).
- Dọn: phiên ec73243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_107 202610221053» sau dọn (đọc lại OData)

### HKG_GME_110 — Bật, nhập tiêu đề + nội dung → «Đóng» form không Lưu → mở lại: công tắc Tắt
- Priority: P2 · blockedCause: TOOL
- Thực tế: Không mở được form Sửa (sau 2 lần thử, gồm đăng nhập lại).
- Dọn: phiên ec73243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_110 202610221053» sau dọn (đọc lại OData)

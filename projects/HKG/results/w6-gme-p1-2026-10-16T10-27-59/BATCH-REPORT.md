# Báo cáo kiểm thử — HKG wave 6 (w6-gme-p1)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: d3c5083 · bundle app-DGInWKRp.js   | Tài khoản: admin_A, thanh_vien
- Thời điểm: 2026-10-16T10:27:59.233Z → 2026-10-16T10:29:56.662Z

- Run ID: 202610161727 | Môi trường: stag
- Tiến độ: 3 case · PASS 0 · FAIL 0 · BLOCKED 2 · INVALIDATED 0 · NOT-RUN 1
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture  ·  Vệ sinh dữ liệu: SẠCH

## BLOCKED
### HKG_GME_27 — Trường tự điền khớp thông tin phiên (Thời gian, Chủ trì, Thư ký)
- Priority: P1 · blockedCause: DATA
- Thực tế: Không có biểu mẫu để kiểm tra trường tự điền.
- Dọn: phiên 6e56243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_27 202610161727» sau dọn (đọc lại OData)

### HKG_GME_73 — «Chọn từ thư viện tài liệu» → chọn .docx ở Thư viện cá nhân → thêm dòng
- Priority: P1 · blockedCause: FEATURE
- Thực tế: Không thấy nút «Chọn từ thư viện tài liệu» trên form giấy mời.
- Dọn: phiên 6f56243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_73 202610161727» sau dọn (đọc lại OData)

## NOT-RUN
### HKG_GME_96 — 
- Priority: P1 · blockedCause: ACCOUNT
- Thực tế: Cần tài khoản `nguoi_duyet_tl` (Q-HKG-01 chưa cấp) — không bịa tài khoản.

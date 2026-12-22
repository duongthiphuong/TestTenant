# Báo cáo kiểm thử — HKG wave 6 (probe-d116-gme)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: 056e1291 · bundle app-CZGmFnbk.js   | Tài khoản: admin_A, chu_tri, thanh_vien, thu_ky, ho_tro
- Thời điểm: 2026-12-21T06:15:06.474Z → 2026-12-21T06:17:03.802Z

- Run ID: 202612211315 | Môi trường: stag
- Tiến độ: 2 case · PASS 0 · FAIL 0 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

## BLOCKED
### HKG_GME_147 — Sao chép phiên có giấy mời → bản sao có giấy mời
- Priority: P2 · blockedCause: FEATURE
- Thực tế: Không thấy nút Sao chép trên dòng phiên.
- Bằng chứng: evidence/HKG_GME_147/HKG_GME_147__sau-luu-gm.png · evidence/HKG_GME_147/HKG_GME_147__khong-sao-chep.png
- Dọn: phiên 6aa9253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_147 202612211315» sau dọn (đọc lại OData)

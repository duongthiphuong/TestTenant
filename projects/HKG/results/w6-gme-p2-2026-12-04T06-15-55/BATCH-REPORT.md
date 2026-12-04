# Báo cáo kiểm thử — HKG wave 6 (w6-gme-p2)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: c76397d · bundle app-D2NDhJPC.js   | Tài khoản: admin_A, thanh_vien, chu_tri, thu_ky, ho_tro
- Thời điểm: 2026-12-04T06:15:55.731Z → 2026-12-04T06:16:29.034Z

- Run ID: 202612041315 | Môi trường: stag
- Tiến độ: 1 case · PASS 0 · FAIL 1 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

## FAIL
### HKG_GME_61 — Tệp .docx 0 byte → không cho nhận (D-97 / Q-HKG-132)
- Priority: P3 · nhãn: Potential Failure — chưa phân loại
- Thực tế: D-97: 0 byte không nhận. NHẬN → 1 dòng. Sàn không 5xx = true.
- Bằng chứng: evidence/HKG_GME_61/HKG_GME_61__buoc3-ket-qua.png
- Dọn: phiên df51253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_61 202612041315» sau dọn (đọc lại OData)

# Báo cáo kiểm thử — HKG wave 6 (w6-gme-p2)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: bb2fb99 · bundle app-JXy6TVHG.js   | Tài khoản: admin_A, thanh_vien, chu_tri, thu_ky, ho_tro
- Thời điểm: 2026-10-28T08:07:32.003Z → 2026-10-28T08:10:14.963Z

- Run ID: 202610281507 | Môi trường: stag
- Tiến độ: 2 case · PASS 0 · FAIL 0 · BLOCKED 2 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

## BLOCKED
### HKG_GME_60 — Nội dung .exe đổi đuôi .pdf → không cho nhận (D-97 / Q-HKG-132)
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.setInputFiles: Timeout 30000ms exceeded.
- Bằng chứng: evidence/HKG_GME_60/HKG_GME_60__loi.png
- Dọn: phiên b993243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_60 202610281507» sau dọn (đọc lại OData)

### HKG_GME_61 — Tệp .docx 0 byte → không cho nhận (D-97 / Q-HKG-132)
- Priority: P3 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.setInputFiles: Timeout 30000ms exceeded.
- Bằng chứng: evidence/HKG_GME_61/HKG_GME_61__loi.png
- Dọn: phiên bb93243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_61 202610281507» sau dọn (đọc lại OData)

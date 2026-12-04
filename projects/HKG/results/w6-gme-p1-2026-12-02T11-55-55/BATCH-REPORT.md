# Báo cáo kiểm thử — HKG wave 6 (w6-gme-p1)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A, thanh_vien, nguoi_duyet_tl
- Thời điểm: 2026-12-02T11:55:55.038Z → 2026-12-02T11:58:25.404Z

- Run ID: 202612021855 | Môi trường: stag
- Tiến độ: 1 case · PASS 0 · FAIL 0 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture  ·  Vệ sinh dữ liệu: SẠCH

## BLOCKED
### HKG_GME_96 — nguoi_duyet_tl (không thuộc phiên) mở URL màn chờ → không thấy giấy mời
- Priority: P1 · blockedCause: DATA
- Thực tế: Đối chứng thanh_vien không thấy «Xem giấy mời» sau khi Lưu OK (Xem=0, Tải=0). Lưu «». Tệp «QA-AUTOTEST GME_96 202612021855 GM.docx». Không chấm vế người ngoài phiên.
- Bằng chứng: evidence/HKG_GME_96/HKG_GME_96__form-giay-moi.png · evidence/HKG_GME_96/HKG_GME_96__man-cho-thanh_vien.png
- Dọn: phiên c948253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_96 202612021855» sau dọn (đọc lại OData)

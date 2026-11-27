# Báo cáo kiểm thử — HKG wave 6 (w6-gme-p2)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: 060ded4 · bundle app-fe-Fe-BW.js   | Tài khoản: admin_A, thanh_vien, chu_tri, thu_ky, ho_tro
- Thời điểm: 2026-11-25T09:04:58.779Z → 2026-11-25T09:05:29.267Z

- Run ID: 202611251604 | Môi trường: stag
- Tiến độ: 1 case · PASS 0 · FAIL 0 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

## BLOCKED
### HKG_GME_77 — Tải về từ xem trước → đúng tên và đuôi
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: FEATURE: form Cập nhật phiên họp không còn nút «Tải lên giấy mời» (tabs: Thông tin phiên họp · Nội dung phiên họp · Tài liệu · Phiếu lấy ý kiến · Sơ đồ chỗ ngồi · Xem trước). Chờ UI/Figma mới.
- Bằng chứng: evidence/HKG_GME_77/HKG_GME_77__loi.png
- Dọn: phiên 2024253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_77 202611251604» sau dọn (đọc lại OData)

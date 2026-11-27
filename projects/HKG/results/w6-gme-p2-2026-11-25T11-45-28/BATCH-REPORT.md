# Báo cáo kiểm thử — HKG wave 6 (w6-gme-p2)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: 060ded4 · bundle app-Dl3n1zuz.js   | Tài khoản: admin_A, thanh_vien, chu_tri, thu_ky, ho_tro
- Thời điểm: 2026-11-25T11:45:28.155Z → 2026-11-25T11:45:58.166Z

- Run ID: 202611251845 | Môi trường: stag
- Tiến độ: 1 case · PASS 0 · FAIL 0 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

## BLOCKED
### HKG_GME_77 — Tải về từ xem trước → đúng tên và đuôi
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: FEATURE: form không còn nút giấy mời (tabs: Thông tin phiên họp · Nội dung phiên họp · Tài liệu · Phiếu lấy ý kiến · Sơ đồ chỗ ngồi · Xem trước).
- Bằng chứng: evidence/HKG_GME_77/HKG_GME_77__loi.png
- Dọn: phiên b324253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_77 202611251845» sau dọn (đọc lại OData)

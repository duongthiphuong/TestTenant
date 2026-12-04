# Báo cáo kiểm thử — HKG wave 6 (probe-d108-retry)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A, chu_tri, thanh_vien, thu_ky, ho_tro
- Thời điểm: 2026-12-03T10:48:00.776Z → 2026-12-03T10:48:51.968Z

- Run ID: 202612031748 | Môi trường: stag
- Tiến độ: 1 case · PASS 1 · FAIL 0 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

## PASS
### HKG_GME_17 — Mở .pdf không nạp vào soạn
- Priority: P2
- Thực tế: opened=true/text+chooser; stillEditor=true; markerStill=false; blockedFmt=true; toast «không»; dlg «Phiên họp Cập nhật Cập nhật phiên họp AD Người tạo admin Công bố Thông tin phiên họp Nội dung phiên họp Tài liệu Phiếu lấy ý kiến Sơ đồ chỗ ngồi Xem trước Thông tin chung Tên gọi và phân loại của phiên họp Tiêu đề * Loại phiên họp * QA-AUTO»
- Bằng chứng: evidence/HKG_GME_17/HKG_GME_17__sau-open-pdf.png
- Dọn: phiên b14d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_17 202612031748» sau dọn (đọc lại OData)

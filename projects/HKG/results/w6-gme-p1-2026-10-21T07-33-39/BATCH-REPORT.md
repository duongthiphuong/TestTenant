# Báo cáo kiểm thử — HKG wave 6 (w6-gme-p1)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 2382e76 · bundle app-B_LPo9Cl.js   | Tài khoản: admin_A, thanh_vien
- Thời điểm: 2026-10-21T07:33:39.806Z → 2026-10-21T07:35:10.105Z

- Run ID: 202610211433 | Môi trường: stag
- Tiến độ: 1 case · PASS 0 · FAIL 0 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture  ·  Vệ sinh dữ liệu: SẠCH

## BLOCKED
### HKG_GME_42 — Sửa: thêm dòng chữ → Lưu → Lưu phiên → tải về thấy chữ mới
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: Cannot read properties of null (reading 'locator')
- Dọn: phiên 8e6f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_42 202610211433» sau dọn (đọc lại OData)

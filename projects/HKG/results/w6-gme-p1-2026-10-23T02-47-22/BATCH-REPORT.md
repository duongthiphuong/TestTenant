# Báo cáo kiểm thử — HKG wave 6 (w6-gme-p1)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: da10adb · bundle app-JXy6TVHG.js   | Tài khoản: admin_A, thanh_vien, nguoi_duyet_tl
- Thời điểm: 2026-10-23T02:47:22.738Z → 2026-10-23T02:49:19.332Z

- Run ID: 202610230947 | Môi trường: stag
- Tiến độ: 1 case · PASS 0 · FAIL 0 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture  ·  Vệ sinh dữ liệu: SẠCH

## BLOCKED
### HKG_GME_96 — nguoi_duyet_tl (không thuộc phiên) mở URL màn chờ → không thấy giấy mời
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.setInputFiles: Timeout 30000ms exceeded.
- Dọn: phiên d478243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_96 202610230947» sau dọn (đọc lại OData)

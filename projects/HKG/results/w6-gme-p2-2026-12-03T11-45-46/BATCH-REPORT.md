# Báo cáo kiểm thử — HKG wave 6 (w6-gme-p2)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A, thanh_vien, chu_tri, thu_ky, ho_tro
- Thời điểm: 2026-12-03T11:45:46.585Z → 2026-12-03T11:48:22.988Z

- Run ID: 202612031845 | Môi trường: stag
- Tiến độ: 2 case · PASS 0 · FAIL 1 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

## FAIL
### HKG_GME_92 — Màn chờ: «Tải giấy mời» → tải đúng tệp, mở được
- Priority: P2 · nhãn: Potential Failure — chưa phân loại (Giấy mời trống ở màn chờ — trùng KS 2026-10-08 §7 #5, GME_90/93)
- Thực tế: Lưu «»; màn chờ thanh_vien (thử 1 lần): «Xem giấy mời» = 0, «Tải giấy mời» = 0 — không có mục giấy mời (xem ảnh).
- Bằng chứng: evidence/HKG_GME_92/HKG_GME_92__buoc5-man-cho.png
- Dọn: phiên e64d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_92 202612031845» sau dọn (đọc lại OData)

## BLOCKED
### HKG_GME_94 — chu_tri, thu_ky, ho_tro cũng thấy giấy mời ở màn chờ
- Priority: P2 · blockedCause: DATA
- Thực tế: Không dựng được phiên bằng API: Không dựng được phiên QA-AUTOTEST GME_94 202612031845: 409 {"error":{"code":null,"message":"Dữ liệu bạn gửi đã bị người dùng/khách hàng khác thay đổi. Vui lòng hủy các thay đổi bạn đã thực hiện và thử

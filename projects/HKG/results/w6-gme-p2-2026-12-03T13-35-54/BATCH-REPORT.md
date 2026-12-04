# Báo cáo kiểm thử — HKG wave 6 (w6-gme-p2)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A, thanh_vien, chu_tri, thu_ky, ho_tro
- Thời điểm: 2026-12-03T13:35:54.923Z → 2026-12-03T13:41:06.943Z

- Run ID: 202612032035 | Môi trường: stag
- Tiến độ: 2 case · PASS 1 · FAIL 1 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

## FAIL
### HKG_GME_92 — Màn chờ: «Tải giấy mời» → tải đúng tệp, mở được
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Lưu «Cập nhật phiên họp thành công»; tải từ màn chờ: «không tải được» (kỳ vọng «QA-AUTOTEST GME_92 202612032035 GM.docx»); mở được và có nội dung đúng = false.
- Bằng chứng: evidence/HKG_GME_92/HKG_GME_92__buoc5-man-cho.png
- Dọn: phiên 4b4e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_92 202612032035» sau dọn (đọc lại OData)

## PASS
### HKG_GME_94 — chu_tri, thu_ky, ho_tro cũng thấy giấy mời ở màn chờ
- Priority: P2
- Thực tế: Lưu «Cập nhật phiên họp thành công»; chu_tri: Xem=1, Tải=1, xem được=true (thử 1); thu_ky: Xem=1, Tải=1, xem được=true (thử 1); ho_tro: Xem=1, Tải=1, xem được=true (thử 1).
- Bằng chứng: evidence/HKG_GME_94/HKG_GME_94__man-cho-chu_tri.png · evidence/HKG_GME_94/HKG_GME_94__xem-chu_tri.png · evidence/HKG_GME_94/HKG_GME_94__man-cho-thu_ky.png · evidence/HKG_GME_94/HKG_GME_94__xem-thu_ky.png · evidence/HKG_GME_94/HKG_GME_94__man-cho-ho_tro.png · evidence/HKG_GME_94/HKG_GME_94__xem-ho_tro.png
- Dọn: phiên 4d4e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_94 202612032035» sau dọn (đọc lại OData)

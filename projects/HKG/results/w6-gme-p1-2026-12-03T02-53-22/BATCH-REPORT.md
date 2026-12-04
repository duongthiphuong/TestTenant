# Báo cáo kiểm thử — HKG wave 6 (w6-gme-p1)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A, thanh_vien, nguoi_duyet_tl
- Thời điểm: 2026-12-03T02:53:22.764Z → 2026-12-03T02:56:52.194Z

- Run ID: 202612030953 | Môi trường: stag
- Tiến độ: 1 case · PASS 1 · FAIL 0 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture  ·  Vệ sinh dữ liệu: SẠCH

## PASS
### HKG_GME_96 — nguoi_duyet_tl (không thuộc phiên) mở URL màn chờ → không thấy giấy mời
- Priority: P1
- Thực tế: Lưu «Cập nhật phiên họp thành công»; API inv=1. thanh_vien: Xem=1, Tải=1. nguoi_duyet_tl: Xem=0, Tải=0, chữ từ chối=false.
- Bằng chứng: evidence/HKG_GME_96/HKG_GME_96__form-giay-moi.png · evidence/HKG_GME_96/HKG_GME_96__man-cho-thanh_vien.png · evidence/HKG_GME_96/HKG_GME_96__man-cho-nguoi_duyet_tl.png
- Dọn: phiên ff4b253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_96 202612030953» sau dọn (đọc lại OData)


## Dọn phiên
- Đã dọn phiên QA GME_96; còn 0 sau quét.

# Báo cáo kiểm thử — HKG wave 6 (w6-sdc-rest)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A, chu_tri, thu_ky, ho_tro, nguoi_duyet_tl
- Thời điểm: 2026-12-03T12:44:13.618Z → 2026-12-03T12:46:51.396Z

- Run ID: 202612031944 | Môi trường: stag
- Tiến độ: 3 case · PASS 0 · FAIL 0 · BLOCKED 3 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu, đơn vị 00024.00001, trang Phòng họp, fixture PNG/JPG/PDF  ·  Vệ sinh dữ liệu: SẠCH

- Dọn chung: phiên 1c4e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên · phòng QA-AUTOTEST SDC_P2no 202612031944 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2no 202612031944 Phòng» · phòng QA-AUTOTEST SDC_P2sv 202612031944 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2sv 202612031944 Phòng» · phòng QA-AUTOTEST SDC_P2r121 202612031944 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2r121 202612031944 Phòng»

## BLOCKED
### HKG_SDC_83 — Phòng chưa có sơ đồ → Lưu popup (ghi nhận)
- Priority: P2 · blockedCause: FEATURE
- Thực tế: Không mở popup.
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_05 — ho_tro chỉ xem sơ đồ trong phòng, không có nút sắp xếp
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: Cannot read properties of null (reading 'locator')
- Dọn: phiên 1c4e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên

### HKG_SDC_121 — Xóa ảnh khỏi phòng khi phiên đang dùng ảnh đó (ghi nhận)
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: Cannot read properties of null (reading 'locator')
- Dọn: phiên 1d4e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên

# Báo cáo kiểm thử — HKG wave 6 (w6-sdc-rest)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: f3dd38e · bundle app-DGInWKRp.js   | Tài khoản: admin_A, chu_tri, thu_ky, ho_tro, nguoi_duyet_tl
- Thời điểm: 2026-10-15T08:17:39.474Z → 2026-10-15T08:20:29.889Z

- Run ID: 202610151517 | Môi trường: stag
- Tiến độ: 1 case · PASS 0 · FAIL 0 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu, đơn vị CNTT, trang Phòng họp, fixture PNG/JPG/PDF  ·  Vệ sinh dữ liệu: SẠCH

- Dọn chung: phòng QA-AUTOTEST SDC_P2sync98 202610151517 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2sync98 202610151517 Phòng»

## BLOCKED
### HKG_SDC_98 — Đồng bộ sơ đồ phiên sang nội dung ND1
- Priority: P1 · blockedCause: FEATURE
- Thực tế: Đã lưu sơ đồ phiên («Cập nhật phiên họp thành công») nhưng tab ND1 không có nút «Đồng bộ từ phiên họp» trên UI quan sát.
- Bằng chứng: evidence/HKG_SDC_98/HKG_SDC_98__noi-dung-truoc-dong-bo.png
- Dọn: phiên d050243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

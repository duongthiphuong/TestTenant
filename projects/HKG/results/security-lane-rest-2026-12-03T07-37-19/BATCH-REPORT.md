# Báo cáo kiểm thử — HKG wave 6 (security-lane-rest)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A, thanh_vien, chu_tri, thu_ky, ho_tro, nguoi_duyet_tl, nguoi_uy_quyen, quan_ly
- Thời điểm: 2026-12-03T07:37:19.296Z → 2026-12-03T07:38:30.631Z

- Run ID: 202612031437 | Môi trường: stag
- Tiến độ: 1 case · PASS 1 · FAIL 0 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — login alias + createRun integrity  ·  Vệ sinh dữ liệu: SẠCH

## Lane
- security-rest (QA gọi tên 2026-12-03) · handler bổ sung Not-test


## PASS
### HKG_PLQ_122 — POST survey title 300 ký tự → 4xx hoặc cắt
- Priority: P1
- Thực tế: seed=200 put=400 len=0
- Bằng chứng: evidence/HKG_PLQ_122/HKG_PLQ_122__plq122.png

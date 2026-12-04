# Báo cáo kiểm thử — HKG wave 6 (security-lane-rest)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A, thanh_vien, chu_tri, thu_ky, ho_tro, nguoi_duyet_tl, nguoi_uy_quyen, quan_ly
- Thời điểm: 2026-12-03T08:00:43.416Z → 2026-12-03T08:02:18.387Z

- Run ID: 202612031500 | Môi trường: stag
- Tiến độ: 1 case · PASS 0 · FAIL 1 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — login alias + createRun integrity  ·  Vệ sinh dữ liệu: SẠCH

## Lane
- security-rest (QA gọi tên 2026-12-03) · handler bổ sung Not-test


## FAIL
### HKG_PQ_30 — HKG_PQ_30 security in-room/roster
- Priority: P1
- Thực tế: beforeConfirm=200 statusAfter=CANCELLED cancelled=true replay=200 serverErr=false
- Bằng chứng: evidence/HKG_PQ_30/HKG_PQ_30__pq30.png

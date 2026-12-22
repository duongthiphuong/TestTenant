# Báo cáo kiểm thử — HKG wave 6 (security-lane-rest)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: 056e1291 · bundle app-CZGmFnbk.js   | Tài khoản: admin_A, thanh_vien, chu_tri, thu_ky, ho_tro, nguoi_duyet_tl, nguoi_uy_quyen, quan_ly
- Thời điểm: 2026-12-21T05:12:35.670Z → 2026-12-21T05:13:45.665Z

- Run ID: 202612211212 | Môi trường: stag
- Tiến độ: 2 case · PASS 0 · FAIL 2 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — login alias + createRun integrity  ·  Vệ sinh dữ liệu: SẠCH

## Lane
- security-rest (QA gọi tên 2026-12-03) · handler bổ sung Not-test


## FAIL
### HKG_PQ_28 — HKG_PQ_28 security in-room/roster
- Priority: P1
- Thực tế: before=200 put=200 after=200 docs=200 leak=true
- Bằng chứng: evidence/HKG_PQ_28/HKG_PQ_28__pq28.png

### HKG_TVT_106 — Upload .exe (exe-upload)
- Priority: P0
- Thực tế: HTTP 200
- Bằng chứng: evidence/HKG_TVT_106/HKG_TVT_106__tvt106.png

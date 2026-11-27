# Báo cáo kiểm thử — HKG wave 6 (security-lane)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: 060ded4 · bundle app-Dl3n1zuz.js   | Tài khoản: admin_A, thanh_vien, chu_tri, thu_ky, ho_tro, nguoi_duyet_tl
- Thời điểm: 2026-11-25T11:39:24.240Z → 2026-11-25T11:41:09.007Z

- Run ID: 202611251839 | Môi trường: stag
- Tiến độ: 5 case · PASS 3 · FAIL 2 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — login alias + createRun integrity  ·  Vệ sinh dữ liệu: SẠCH

## Lane
- security (QA gọi tên 2026-10-28)


## FAIL
### HKG_PLP_62 — chu_tri chưa XN tham gia PUT survey/run → 4xx
- Priority: P0
- Thực tế: HTTP 200 (chu_tri chưa XN — quan sát)
- Bằng chứng: evidence/HKG_PLP_62/HKG_PLP_62__plp62.png

### HKG_PLP_63 — thanh_vien chưa XN POST survey-response → 4xx
- Priority: P0
- Thực tế: HTTP 200
- Bằng chứng: evidence/HKG_PLP_63/HKG_PLP_63__plp63.png

## PASS
### HKG_MP_83 — thanh_vien POST /api/voting → 4xx
- Priority: P0
- Thực tế: HTTP 403 · mẫu TV còn trên lưới=false
- Bằng chứng: evidence/HKG_MP_83/HKG_MP_83__mp83.png

### HKG_MP_84 — thanh_vien DELETE /api/voting/<id admin> → 4xx
- Priority: P0
- Thực tế: HTTP 403 · mẫu còn=1
- Bằng chứng: evidence/HKG_MP_84/HKG_MP_84__mp84.png

### HKG_PLQ_117 — thanh_vien POST /api/survey → 4xx
- Priority: P0
- Thực tế: HTTP 403 · phiếu TV tạo được=0
- Bằng chứng: evidence/HKG_PLQ_117/HKG_PLQ_117__plq117.png

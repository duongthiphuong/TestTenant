# Báo cáo kiểm thử — HKG wave 6 (security-lane)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-RMRS7q0f.js   | Tài khoản: admin_A, thanh_vien, chu_tri, thu_ky, ho_tro, nguoi_duyet_tl
- Thời điểm: 2026-12-01T08:47:29.629Z → 2026-12-01T08:51:07.935Z

- Run ID: 202612011547 | Môi trường: stag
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
### HKG_PLQ_117 — thanh_vien POST /api/survey → 4xx
- Priority: P0
- Thực tế: HTTP 403 · phiếu TV tạo được=0
- Bằng chứng: evidence/HKG_PLQ_117/HKG_PLQ_117__plq117.png

### HKG_PLP_59 — thanh_vien PUT survey/run phiếu phiên → 4xx
- Priority: P0
- Thực tế: HTTP 403 · link={"sent":true,"status":200}
- Bằng chứng: evidence/HKG_PLP_59/HKG_PLP_59__plp59.png

### HKG_PLP_60 — người ngoài phiên POST survey-response → 4xx
- Priority: P0
- Thực tế: HTTP 403
- Bằng chứng: evidence/HKG_PLP_60/HKG_PLP_60__plp60.png

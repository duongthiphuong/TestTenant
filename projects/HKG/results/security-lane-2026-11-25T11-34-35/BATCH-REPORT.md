# Báo cáo kiểm thử — HKG wave 6 (security-lane)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: 060ded4 · bundle app-Dl3n1zuz.js   | Tài khoản: admin_A, thanh_vien, chu_tri, thu_ky, ho_tro, nguoi_duyet_tl
- Thời điểm: 2026-11-25T11:34:35.079Z → 2026-11-25T11:35:38.331Z

- Run ID: 202611251834 | Môi trường: stag
- Tiến độ: 3 case · PASS 0 · FAIL 0 · BLOCKED 3 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — login alias + createRun integrity  ·  Vệ sinh dữ liệu: SẠCH

## Lane
- security (QA gọi tên 2026-10-28)


## BLOCKED
### HKG_MP_83 — thanh_vien POST /api/voting → 4xx
- Priority: P0 · blockedCause: TOOL
- Thực tế: HTTP 0 · text=FETCH_ERR Failed to fetch · leaked=false
- Bằng chứng: evidence/HKG_MP_83/HKG_MP_83__mp83.png

### HKG_MP_84 — thanh_vien DELETE /api/voting/<id admin> → 4xx
- Priority: P0 · blockedCause: TOOL
- Thực tế: HTTP 0 · text=FETCH_ERR Failed to fetch · còn=1
- Bằng chứng: evidence/HKG_MP_84/HKG_MP_84__mp84.png

### HKG_PLQ_117 — thanh_vien POST /api/survey → 4xx
- Priority: P0 · blockedCause: TOOL
- Thực tế: HTTP 0 · text=FETCH_ERR Failed to fetch
- Bằng chứng: evidence/HKG_PLQ_117/HKG_PLQ_117__plq117.png

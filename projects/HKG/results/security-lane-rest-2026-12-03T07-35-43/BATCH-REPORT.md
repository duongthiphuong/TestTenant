# Báo cáo kiểm thử — HKG wave 6 (security-lane-rest)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A, thanh_vien, chu_tri, thu_ky, ho_tro, nguoi_duyet_tl, nguoi_uy_quyen, quan_ly
- Thời điểm: 2026-12-03T07:35:43.876Z → 2026-12-03T07:37:08.041Z

- Run ID: 202612031435 | Môi trường: stag
- Tiến độ: 2 case · PASS 1 · FAIL 0 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — login alias + createRun integrity  ·  Vệ sinh dữ liệu: SẠCH

## Lane
- security-rest (QA gọi tên 2026-12-03) · handler bổ sung Not-test


## BLOCKED
### HKG_PLQ_122 — POST survey title 300 ký tự → 4xx hoặc cắt
- Priority: P1 · blockedCause: TOOL
- Thực tế: HTTP 0 · len=0 · REQUEST_ERR apiRequestContext.fetch: aborted
Call log:
  - → POST https://hopkhonggiay.ddns.net/api/survey
    - user-agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) Apple
- Bằng chứng: evidence/HKG_PLQ_122/HKG_PLQ_122__plq122.png

## PASS
### HKG_PQ_53 — HKG_PQ_53 token/header/storage tamper
- Priority: P1
- Thực tế: profileHTTP 200 user=QA_tkqa roles=Cán bộ,Lãnh đạo escalatedUI=false gainedAdmin=false
- Bằng chứng: evidence/HKG_PQ_53/HKG_PQ_53__pq53.png

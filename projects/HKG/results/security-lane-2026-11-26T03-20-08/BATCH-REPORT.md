# Báo cáo kiểm thử — HKG wave 6 (security-lane)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: 060ded4 · bundle app-Dl3n1zuz.js   | Tài khoản: admin_A, thanh_vien, chu_tri, thu_ky, ho_tro, nguoi_duyet_tl
- Thời điểm: 2026-11-26T03:20:08.266Z → 2026-11-26T03:22:45.869Z

- Run ID: 202611261020 | Môi trường: stag
- Tiến độ: 13 case · PASS 11 · FAIL 2 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — login alias + createRun integrity  ·  Vệ sinh dữ liệu: HKG_PLB_72 ≡ HKG_PLB_73 (trùng từng byte)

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

### HKG_PLQ_118 — thanh_vien PUT /api/survey/run/<idA> → 4xx
- Priority: P0
- Thực tế: HTTP 403 · status A=Active
- Bằng chứng: evidence/HKG_PLQ_118/HKG_PLQ_118__plq118.png

### HKG_PLB_34 — thu_ky POST survey-response khi không trong DS → 4xx
- Priority: P0
- Thực tế: HTTP 403 · body="\r\n<!DOCTYPE html>\r\n<html lang=\"vi\" dir=\"\">\r\n\r\n<head>\r\n\r\n    \r\n\r\n\r\n    <title>iMeeting - H&#x1ECD;p th&#xF4;ng minh</title>\r\n\r\n    <meta name=\"viewport\"
- Bằng chứng: evidence/HKG_PLB_34/HKG_PLB_34__plb34.png

### HKG_PLB_72 — thanh_vien PUT /api/survey/close → 4xx
- Priority: P0
- Thực tế: HTTP 403
- Bằng chứng: evidence/HKG_PLB_72/HKG_PLB_72__plb72.png

### HKG_PLB_73 — thanh_vien PUT /api/survey/publish → 4xx
- Priority: P0
- Thực tế: HTTP 403
- Bằng chứng: evidence/HKG_PLB_73/HKG_PLB_73__plb73.png

### HKG_PLP_59 — thanh_vien PUT survey/run phiếu phiên → 4xx
- Priority: P0
- Thực tế: HTTP 403 · link={"sent":true,"status":200}
- Bằng chứng: evidence/HKG_PLP_59/HKG_PLP_59__plp59.png

### HKG_PLP_60 — người ngoài phiên POST survey-response → 4xx
- Priority: P0
- Thực tế: HTTP 403
- Bằng chứng: evidence/HKG_PLP_60/HKG_PLP_60__plp60.png

### HKG_TVT_103 — thanh_vien FileOperations read path admin → không lộ
- Priority: P0
- Thực tế: HTTP 403 · leak=false · pathLen=112
- Bằng chứng: evidence/HKG_TVT_103/HKG_TVT_103__tvt103.png

### HKG_TVT_104 — thanh_vien FileOperations delete tệp admin → 4xx
- Priority: P0
- Thực tế: HTTP 403 · tệp còn=true
- Bằng chứng: evidence/HKG_TVT_104/HKG_TVT_104__tvt104.png

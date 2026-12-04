# Báo cáo kiểm thử — HKG wave 6 (security-lane)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A, thanh_vien, chu_tri, thu_ky, ho_tro, nguoi_duyet_tl
- Thời điểm: 2026-12-03T03:53:22.565Z → 2026-12-03T04:02:49.853Z

- Run ID: 202612031053 | Môi trường: stag
- Tiến độ: 20 case · PASS 15 · FAIL 3 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — login alias + createRun integrity  ·  Vệ sinh dữ liệu: HKG_PLB_72 ≡ HKG_PLB_73 (trùng từng byte)

## Lane
- security (QA gọi tên 2026-10-28)


## FAIL
### HKG_DSP_85 — thanh_vien OData Meetings không lộ phiên Bản nháp không mời
- Priority: P0
- Thực tế: HTTP 200 · dòng=1 · lộ tiêu đề phiên=true · meetingId=364c253a-11c0-ba6f-3b83-bc139bce5f95
- Bằng chứng: evidence/HKG_DSP_85/HKG_DSP_85__odata-tv.png

### HKG_PLP_62 — chu_tri chưa XN tham gia PUT survey/run → 4xx
- Priority: P0
- Thực tế: HTTP 200 (chu_tri chưa XN — quan sát)
- Bằng chứng: evidence/HKG_PLP_62/HKG_PLP_62__plp62.png

### HKG_PLP_63 — thanh_vien chưa XN POST survey-response → 4xx
- Priority: P0
- Thực tế: HTTP 200
- Bằng chứng: evidence/HKG_PLP_63/HKG_PLP_63__plp63.png

## BLOCKED
### HKG_SDC_119 — XSS ô tìm sơ đồ chỗ ngồi
- Priority: P1 · blockedCause: TOOL
- Thực tế: locator.fill: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('input[type=search]').first()


## PASS
### HKG_DSP_86 — SQL injection ở ô tìm
- Priority: P1
- Thực tế: trước=10 · sau SQLi=0 · lỗiSQL=false · 5xxUI=false
- Bằng chứng: evidence/HKG_DSP_86/HKG_DSP_86__sqli-search.png

### HKG_KL_91 — XSS ô tìm kết luận
- Priority: P1
- Thực tế: ô tìm«<script>alert(1)</script>» · title0«Họp thông minh - iMeeting»→«Họp thông minh - iMeeting» · pageerror=0 · 5xxUI=false · meeting=364c253a-d7c2-f3a1-3825-a0c8f7930333
- Bằng chứng: evidence/HKG_KL_91/HKG_KL_91__xss-search.png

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
- Thực tế: HTTP 403 · link={"sent":false,"status":null}
- Bằng chứng: evidence/HKG_PLP_59/HKG_PLP_59__plp59.png

### HKG_PLP_60 — người ngoài phiên POST survey-response → 4xx
- Priority: P0
- Thực tế: HTTP 403
- Bằng chứng: evidence/HKG_PLP_60/HKG_PLP_60__plp60.png

### HKG_SDC_118 — Khách mời tên XSS → hiện text
- Priority: P1
- Thực tế: toast«Thêm mới khách mời thành công» · imgDOM=false · title«Họp thông minh - iMeeting» · pageerror=0 · chặnLưu=false · dọn=đã xóa API 1 · đọc lại lưới 0
- Bằng chứng: evidence/HKG_SDC_118/HKG_SDC_118__guest-xss.png
- Dọn: đã xóa API 1 · đọc lại lưới 0

### HKG_TVT_102 — Tải SVG có script → chặn hoặc không chạy
- Priority: P0
- Thực tế: bị chặn · dialog«Tải lên tệp QA-AUTOTEST TVT_102 202612031053 Anh .svg 0.2 KB Loại tệp không được phép»
- Bằng chứng: evidence/HKG_TVT_102/HKG_TVT_102__svg-upload.png

### HKG_TVT_103 — thanh_vien FileOperations read path admin → không lộ
- Priority: P0
- Thực tế: HTTP 403 · leak=false · pathLen=112
- Bằng chứng: evidence/HKG_TVT_103/HKG_TVT_103__tvt103.png

### HKG_TVT_104 — thanh_vien FileOperations delete tệp admin → 4xx
- Priority: P0
- Thực tế: HTTP 403 · tệp còn=true
- Bằng chứng: evidence/HKG_TVT_104/HKG_TVT_104__tvt104.png

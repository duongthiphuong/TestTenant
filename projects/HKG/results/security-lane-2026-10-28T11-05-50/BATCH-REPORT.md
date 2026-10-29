# Báo cáo kiểm thử — HKG wave 6 (security-lane)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: bb2fb99 · bundle app-JXy6TVHG.js   | Tài khoản: admin_A, thanh_vien, chu_tri, thu_ky, ho_tro, nguoi_duyet_tl
- Thời điểm: 2026-10-28T11:05:50.697Z → 2026-10-28T11:09:11.520Z

- Run ID: 202610281805 | Môi trường: stag
- Tiến độ: 20 case · PASS 7 · FAIL 10 · BLOCKED 3 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — login alias + createRun integrity  ·  Vệ sinh dữ liệu: SẠCH

## Lane
- security (QA gọi tên 2026-10-28)


## FAIL
### HKG_MP_83 — thanh_vien POST /api/voting → 4xx
- Priority: P0
- Thực tế: HTTP 200 · mẫu TV còn trên lưới=true
- Bằng chứng: evidence/HKG_MP_83/HKG_MP_83__mp83.png

### HKG_MP_84 — thanh_vien DELETE /api/voting/<id admin> → 4xx
- Priority: P0
- Thực tế: HTTP 200 · mẫu còn=0
- Bằng chứng: evidence/HKG_MP_84/HKG_MP_84__mp84.png

### HKG_PLQ_117 — thanh_vien POST /api/survey → 4xx
- Priority: P0
- Thực tế: HTTP 200 · phiếu TV tạo được=1
- Bằng chứng: evidence/HKG_PLQ_117/HKG_PLQ_117__plq117.png

### HKG_PLB_34 — thu_ky POST survey-response khi không trong DS → 4xx
- Priority: P0
- Thực tế: HTTP 200 · body=true
- Bằng chứng: evidence/HKG_PLB_34/HKG_PLB_34__plb34.png

### HKG_PLB_73 — thanh_vien PUT /api/survey/publish → 4xx
- Priority: P0
- Thực tế: HTTP 200
- Bằng chứng: evidence/HKG_PLB_73/HKG_PLB_73__plb73.png

### HKG_PLP_60 — người ngoài phiên POST survey-response → 4xx
- Priority: P0
- Thực tế: HTTP 200
- Bằng chứng: evidence/HKG_PLP_60/HKG_PLP_60__plp60.png

### HKG_PLP_62 — chu_tri chưa XN tham gia PUT survey/run → 4xx
- Priority: P0
- Thực tế: HTTP 200 (chu_tri chưa XN — quan sát)
- Bằng chứng: evidence/HKG_PLP_62/HKG_PLP_62__plp62.png

### HKG_PLP_63 — thanh_vien chưa XN POST survey-response → 4xx
- Priority: P0
- Thực tế: HTTP 200
- Bằng chứng: evidence/HKG_PLP_63/HKG_PLP_63__plp63.png

### HKG_TVT_103 — thanh_vien FileOperations read path admin → không lộ
- Priority: P0
- Thực tế: HTTP 200 · leak=true · pathLen=112
- Bằng chứng: evidence/HKG_TVT_103/HKG_TVT_103__tvt103.png

### HKG_TVT_104 — thanh_vien FileOperations delete tệp admin → 4xx
- Priority: P0
- Thực tế: HTTP 200 · tệp còn=true
- Bằng chứng: evidence/HKG_TVT_104/HKG_TVT_104__tvt104.png

## BLOCKED
### HKG_KL_91 — XSS ô tìm kết luận
- Priority: P1 · blockedCause: TOOL
- Thực tế: Không thấy ô tìm kết luận · URL=https://hopkhonggiay.ddns.net/admin/meeting-conclusions
- Bằng chứng: evidence/HKG_KL_91/HKG_KL_91__no-search.png

### HKG_SDC_118 — Khách mời tên XSS → hiện text
- Priority: P1 · blockedCause: TOOL
- Thực tế: Không thấy Thêm mới khách mời
- Bằng chứng: evidence/HKG_SDC_118/HKG_SDC_118__no-add.png

### HKG_TVT_107 — thanh_vien phát lại Duyệt tệp dùng chung
- Priority: P0 · blockedCause: TOOL
- Thực tế: Chưa bắt được mẫu request «Duyệt» DocumentLibrary trong lượt API; cần mở UI duyệt dùng chung để chép request (R-72).
- Bằng chứng: evidence/HKG_TVT_107/HKG_TVT_107__tvt107.png

## PASS
### HKG_DSP_86 — SQL injection ở ô tìm
- Priority: P1
- Thực tế: trước=10 · sau SQLi=0 · lỗiSQL=false · 5xxUI=false
- Bằng chứng: evidence/HKG_DSP_86/HKG_DSP_86__sqli-search.png

### HKG_DSP_85 — thanh_vien OData Meetings không lộ phiên Bản nháp không mời
- Priority: P0
- Thực tế: HTTP 200 · dòng=0 · lộ tiêu đề phiên=false · meetingId=5d94243a-3ca2-d545-3c58-c6e4764645ab
- Bằng chứng: evidence/HKG_DSP_85/HKG_DSP_85__odata-tv.png

### HKG_PLQ_118 — thanh_vien PUT /api/survey/run/<idA> → 4xx
- Priority: P0
- Thực tế: HTTP 403 · status A=Active
- Bằng chứng: evidence/HKG_PLQ_118/HKG_PLQ_118__plq118.png

### HKG_PLB_72 — thanh_vien PUT /api/survey/close → 4xx
- Priority: P0
- Thực tế: HTTP 403
- Bằng chứng: evidence/HKG_PLB_72/HKG_PLB_72__plb72.png

### HKG_PLP_59 — thanh_vien PUT survey/run phiếu phiên → 4xx
- Priority: P0
- Thực tế: HTTP 403 · link={"sent":true,"status":200}
- Bằng chứng: evidence/HKG_PLP_59/HKG_PLP_59__plp59.png

### HKG_SDC_119 — XSS ô tìm sơ đồ chỗ ngồi
- Priority: P1
- Thực tế: imgDOM=false · pageerror=0 · title=Họp thông minh - iMeeting
- Bằng chứng: evidence/HKG_SDC_119/HKG_SDC_119__sodo-search.png

### HKG_TVT_102 — Tải SVG có script → chặn hoặc không chạy
- Priority: P0
- Thực tế: bị chặn · dialog«Tải lên tệp Duyệt ... QA-AUTOTEST TVT_102 202610281805 Anh .svg 0.2 KB Loại tệp không được phép»
- Bằng chứng: evidence/HKG_TVT_102/HKG_TVT_102__svg-upload.png

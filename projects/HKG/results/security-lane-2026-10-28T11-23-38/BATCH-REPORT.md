# Báo cáo kiểm thử — HKG wave 6 (security-lane)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: bb2fb99 · bundle app-JXy6TVHG.js   | Tài khoản: admin_A, thanh_vien, chu_tri, thu_ky, ho_tro, nguoi_duyet_tl
- Thời điểm: 2026-10-28T11:23:38.244Z → 2026-10-28T11:28:33.325Z

- Run ID: 202610281823 | Môi trường: stag
- Tiến độ: 3 case · PASS 1 · FAIL 0 · BLOCKED 2 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — login alias + createRun integrity  ·  Vệ sinh dữ liệu: SẠCH

## Lane
- security (QA gọi tên 2026-10-28)


## BLOCKED
### HKG_SDC_118 — Khách mời tên XSS → hiện text
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.fill: Error: Input of type "file" cannot be filled

### HKG_TVT_107 — thanh_vien phát lại Duyệt tệp dùng chung
- Priority: P0 · blockedCause: TOOL
- Thực tế: Không thấy tệp mẫu ở dùng chung sau đưa vào · put1«Thêm tài liệu vào thư viện chung thành công» put2«Thêm tài liệu vào thư viện chung thành công»
- Bằng chứng: evidence/HKG_TVT_107/HKG_TVT_107__no-shared-mau.png

## PASS
### HKG_KL_91 — XSS ô tìm kết luận
- Priority: P1
- Thực tế: ô tìm«<script>alert(1)</script>» · title0«Họp thông minh - iMeeting»→«Họp thông minh - iMeeting» · pageerror=0 · 5xxUI=false · meeting=6d94243a-9ffe-8fc2-4105-a8988ec56f72
- Bằng chứng: evidence/HKG_KL_91/HKG_KL_91__xss-search.png

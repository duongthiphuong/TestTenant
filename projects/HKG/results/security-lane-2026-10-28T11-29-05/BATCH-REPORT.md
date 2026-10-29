# Báo cáo kiểm thử — HKG wave 6 (security-lane)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: bb2fb99 · bundle app-JXy6TVHG.js   | Tài khoản: admin_A, thanh_vien, chu_tri, thu_ky, ho_tro, nguoi_duyet_tl
- Thời điểm: 2026-10-28T11:29:05.573Z → 2026-10-28T11:31:03.360Z

- Run ID: 202610281829 | Môi trường: stag
- Tiến độ: 1 case · PASS 1 · FAIL 0 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — login alias + createRun integrity  ·  Vệ sinh dữ liệu: —

Dừng vì cleanup chưa được xác minh.

## PASS
### HKG_SDC_118 — Khách mời tên XSS → hiện text
- Priority: P1
- Thực tế: toast«Thêm mới khách mời thành công» · imgDOM=false · title«Họp thông minh - iMeeting» · pageerror=0 · chặnLưu=false · dọn=CLEANUP_FAILED còn 1
- Bằng chứng: evidence/HKG_SDC_118/HKG_SDC_118__guest-xss.png
- Dọn: CLEANUP_FAILED còn 1

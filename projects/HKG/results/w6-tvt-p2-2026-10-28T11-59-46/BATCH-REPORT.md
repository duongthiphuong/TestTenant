# Báo cáo kiểm thử — HKG wave 6 (w6-tvt-p2)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: bb2fb99 · bundle app-JXy6TVHG.js   | Tài khoản: admin_A, chu_tri, thanh_vien
- Thời điểm: 2026-10-28T11:59:46.504Z → 2026-10-28T12:01:57.662Z

- Run ID: 202610281859 | Môi trường: stag
- Tiến độ: 3 case · PASS 1 · FAIL 0 · BLOCKED 2 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 2 dòng gốc, cây «Thư viện văn bản», fixture có  ·  Vệ sinh dữ liệu: SẠCH

## BLOCKED
### HKG_TVT_72 — Xóa thư mục rỗng → mất ở lưới và cây
- Priority: P2 · blockedCause: FEATURE
- Thực tế: Không mở hộp xác nhận xóa (chọn thư mục).
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_72 202610281859…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_85 — admin_A chọn tệp vừa đưa vào → «Duyệt» → ghi nhận popup, trạng thái hiển thị, chu_tri thấy tệp sau duyệt
- Priority: P2 · blockedCause: FEATURE
- Thực tế: Tệp không thấy ở dùng chung sau khi đưa vào.
- Dọn: dùng chung: còn 0 dòng «QA-AUTOTEST TVT_85 202610281859…» sau dọn · Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_85 202610281859…» sau dọn (đọc lại bằng duyệt lưới)

## PASS
### HKG_TVT_74 — Tab A xóa tệp; tab B chưa làm mới chọn tệp đó → «Tải xuống» / «Đổi tên» → báo lỗi rõ, không tái tạo tệp
- Priority: P3
- Thực tế: Tab B thấy tệp = true; tab A xóa → mất = true. Tab B (chưa làm mới) Tải xuống: không có tệp tải về, thông báo «» (chép — Q-HKG-81); Đổi tên: không có, thông báo «». Sau làm mới tab B còn tệp «Hai tab»/«Hồi sinh» = 0 (có → Failed: thao tác trên tệp đã xóa tạo lại tệp).
- Bằng chứng: evidence/HKG_TVT_74/HKG_TVT_74__buoc2-tab-B.png · evidence/HKG_TVT_74/HKG_TVT_74__buoc3-tab-A.png · evidence/HKG_TVT_74/HKG_TVT_74__buoc4-tai-xuong.png · evidence/HKG_TVT_74/HKG_TVT_74__buoc5-doi-ten.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_74 202610281859…» sau dọn (đọc lại bằng duyệt lưới)

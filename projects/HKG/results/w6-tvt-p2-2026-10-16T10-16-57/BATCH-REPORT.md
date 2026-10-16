# Báo cáo kiểm thử — HKG wave 6 (w6-tvt-p2)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 1b2dcd3 · bundle app-DGInWKRp.js   | Tài khoản: admin_A, chu_tri, thanh_vien
- Thời điểm: 2026-10-16T10:16:57.804Z → 2026-10-16T10:21:30.340Z

- Run ID: 202610161716 | Môi trường: stag
- Tiến độ: 4 case · PASS 2 · FAIL 0 · BLOCKED 2 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 2 dòng gốc, cây «Thư viện văn bản», fixture có  ·  Vệ sinh dữ liệu: SẠCH

## BLOCKED
### HKG_TVT_66 — Đổi tên đổi `.pdf` → `.exe`, rồi bỏ đuôi → ghi nhận chặn hay cho (né bộ lọc tải lên)
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: evidence/HKG_TVT_66/HKG_TVT_66__buoc2-doi-sang-exe.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_66 202610161716…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_93 — chu_tri (người nhận) mở Thư viện tài liệu → ghi nhận tệp hiện ở đâu; tải xuống về đúng nội dung
- Priority: P1 · blockedCause: TOOL
- Thực tế: Chia sẻ cho chu_tri không thành công: không thấy «QA-AUTOTEST Chủ trì» trong danh sách: «Chia sẻ tài liệu Chọn người chia sẻ Họ và tên Chức vụ Đơn vị 1 Chia sẻ»
- Bằng chứng: evidence/HKG_TVT_93/HKG_TVT_93__buoc1-admin-chia-se.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_93 202610161716…» sau dọn (đọc lại bằng duyệt lưới) · chu_tri · Tài liệu được chia sẻ: còn 0 dòng sau dọn (0 lần xóa)

## PASS
### HKG_TVT_88 — thanh_vien bấm «Duyệt» tệp admin_A vừa đưa vào dùng chung → ghi nhận được duyệt hay bị chặn
- Priority: P1
- Thực tế: thanh_vien không thấy tệp chưa duyệt ở dùng chung (đúng phân quyền)
- Bằng chứng: evidence/HKG_TVT_88/HKG_TVT_88__buoc2-thanh_vien-thay.png
- Dọn: dùng chung: còn 0 dòng «QA-AUTOTEST TVT_88 202610161716…» sau dọn · Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_88 202610161716…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_91 — thanh_vien chọn tệp admin_A ở «Thư viện dùng chung» → «Đổi tên» / «Xóa» → ghi nhận được hay chặn; tệp còn nguyên với admin_A
- Priority: P1
- Thực tế: thanh_vien không thấy tệp của admin ở dùng chung
- Bằng chứng: evidence/HKG_TVT_91/HKG_TVT_91__buoc2-thanh_vien-thay.png
- Dọn: dùng chung: còn 0 dòng «QA-AUTOTEST TVT_91 202610161716…» sau dọn · Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_91 202610161716…» sau dọn (đọc lại bằng duyệt lưới)

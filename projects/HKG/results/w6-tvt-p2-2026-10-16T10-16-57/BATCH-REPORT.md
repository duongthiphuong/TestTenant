# Báo cáo kiểm thử — HKG wave 6 (w6-tvt-p2)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 1b2dcd3 · bundle app-DGInWKRp.js   | Tài khoản: admin_A, chu_tri, thanh_vien
- Thời điểm: 2026-10-16T10:16:57.804Z → 2026-10-16T10:20:14.948Z

- Run ID: 202610161716 | Môi trường: stag
- Tiến độ: 3 case · PASS 2 · FAIL 0 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 2 dòng gốc, cây «Thư viện văn bản», fixture có  ·  Vệ sinh dữ liệu: —

## BLOCKED
### HKG_TVT_66 — Đổi tên đổi `.pdf` → `.exe`, rồi bỏ đuôi → ghi nhận chặn hay cho (né bộ lọc tải lên)
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: evidence/HKG_TVT_66/HKG_TVT_66__buoc2-doi-sang-exe.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_66 202610161716…» sau dọn (đọc lại bằng duyệt lưới)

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

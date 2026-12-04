# Báo cáo kiểm thử — HKG wave 6 (w6-tvt-p2)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-CSnCzPtx.js   | Tài khoản: admin_A, chu_tri, thanh_vien
- Thời điểm: 2026-12-02T11:06:44.177Z → 2026-12-02T11:08:20.739Z

- Run ID: 202612021806 | Môi trường: stag
- Tiến độ: 1 case · PASS 1 · FAIL 0 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 2 dòng gốc, cây «Thư viện văn bản», fixture có  ·  Vệ sinh dữ liệu: SẠCH

## PASS
### HKG_TVT_85 — admin_A chọn tệp vừa đưa vào → «Duyệt» → ghi nhận popup, trạng thái hiển thị, chu_tri thấy tệp sau duyệt
- Priority: P2
- Thực tế: Tệp ở dùng chung: «Duyệt.pdf 02/12/2026 17:54 100 KB». Thanh công cụ khi chọn: [Xóa · Tải xuống · Đổi tên · Đưa vào thư viện chung(mờ) · Duyệt(mờ) · Hủy duyệt(mờ) · Chia sẻ tài liệu(mờ)]. Bấm «Duyệt»: popup «», thông báo «»; dòng sau: «Duyệt.pdf 02/12/2026 17:54 100 KB»; chu_tri thấy: «Duyệt.pdf 02/12/2026 17:54 100 KB». [PENDING Q-HKG-210: chỉ chép]; chính tả: nguyên văn ở trên.
- Bằng chứng: evidence/HKG_TVT_85/HKG_TVT_85__buoc2-sau-duyet.png · evidence/HKG_TVT_85/HKG_TVT_85__buoc3-chu_tri.png
- Dọn: dùng chung: còn 0 dòng «QA-AUTOTEST TVT_85 202612021806…» sau dọn · Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_85 202612021806…» sau dọn (đọc lại bằng duyệt lưới)

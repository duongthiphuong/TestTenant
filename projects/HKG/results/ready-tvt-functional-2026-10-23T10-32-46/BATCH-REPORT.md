# Báo cáo kiểm thử — HKG wave 6 (ready-tvt-functional)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 5ad13c9 · bundle app-JXy6TVHG.js   | Tài khoản: admin_A, chu_tri, thanh_vien
- Thời điểm: 2026-10-23T10:32:46.624Z → 2026-10-23T10:34:33.920Z

- Run ID: 202610231732 | Môi trường: stag
- Tiến độ: 2 case · PASS 2 · FAIL 0 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 2 dòng gốc, cây «Thư viện văn bản», fixture có  ·  Vệ sinh dữ liệu: SẠCH

## PASS
### HKG_TVT_67 — Mở «Đổi tên» rồi giữ nguyên tên → lưu → không báo trùng với chính nó, không lỗi
- Priority: P3
- Thực tế: Giữ nguyên tên → lưu: thông báo «»; request ghi: không; lưới sau: 1 dòng [QA-AUTOTEST TVT_67 202610231732 Nguyên.pdf 23/10/2026 17:33 100 KB].
- Bằng chứng: evidence/HKG_TVT_67/HKG_TVT_67__buoc3-sau-luu.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_67 202610231732…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_65 — Đổi tên trùng tệp khác cùng thư mục → ghi nhận chặn / tự đổi; không tệp nào biến mất
- Priority: P1
- Thực tế: Đổi B thành tên A: dialog «»; sau làm mới=[{"name":"QA-AUTOTEST TVT_65 202610231732 A.pdf","size":102400,"isFile":true},{"name":"QA-AUTOTEST TVT_65 202610231732 A.pdf","size":1048576,"isFile":true}]; hai kích thước gốc=[102400,1048576]
- Bằng chứng: evidence/HKG_TVT_65/HKG_TVT_65__doi-trung.png
## Dọn dẹp
- Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST READY_TVT_CANARY 202610231732…» sau dọn (đọc lại bằng duyệt lưới)

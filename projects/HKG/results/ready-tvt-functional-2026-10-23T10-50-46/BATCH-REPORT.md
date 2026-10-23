# Báo cáo kiểm thử — HKG wave 6 (ready-tvt-functional)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 5ad13c9 · bundle app-JXy6TVHG.js   | Tài khoản: admin_A, chu_tri, thanh_vien
- Thời điểm: 2026-10-23T10:50:46.420Z → 2026-10-23T10:55:23.377Z

- Run ID: 202610231750 | Môi trường: stag
- Tiến độ: 5 case · PASS 4 · FAIL 0 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 2 dòng gốc, cây «Thư viện văn bản», fixture có  ·  Vệ sinh dữ liệu: SẠCH

## BLOCKED
### HKG_TVT_85 — admin_A chọn tệp vừa đưa vào → «Duyệt» → ghi nhận popup, trạng thái hiển thị, chu_tri thấy tệp sau duyệt
- Priority: P2 · blockedCause: FEATURE
- Thực tế: Tệp không thấy ở dùng chung sau khi đưa vào.
- Dọn: dùng chung: còn 0 dòng «QA-AUTOTEST TVT_85 202610231750…» sau dọn · Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_85 202610231750…» sau dọn (đọc lại bằng duyệt lưới)

## PASS
### HKG_TVT_80 — Từ khóa «*» và «?» → ghi nhận là ký tự đại diện hay chữ thường
- Priority: P3
- Thực tế: «TVT_80 202610231750 Sao*» → 2 dòng; «TVT_80 202610231750 Sao?.pdf» → 0 dòng. [PENDING Q-HKG-217: «*» «?» là ký tự đại diện hay chữ thường — chỉ chép].
- Bằng chứng: evidence/HKG_TVT_80/HKG_TVT_80__tim-sao.png · evidence/HKG_TVT_80/HKG_TVT_80__tim-hoi.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_80 202610231750…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_81 — Nhấp đúp dòng kết quả tìm kiếm (thư mục / tệp) → ghi nhận đi tới thư mục chứa hay mở tệp
- Priority: P3
- Thực tế: Kết quả tìm «TVT_81 202610231750»: 3 dòng. Nhấp đúp thư mục: đường dẫn «», lưới [202610231750 TM-B 23/10/2026]. Nhấp đúp tệp: tab 1→1; đường dẫn «»; popup «PDF QA-AUTOTEST TVT_81 202610231750 Kết quả.pdf». [PENDING Q-HKG-217: chỉ chép].
- Bằng chứng: evidence/HKG_TVT_81/HKG_TVT_81__buoc2-ket-qua.png · evidence/HKG_TVT_81/HKG_TVT_81__buoc2-dup-thu-muc.png · evidence/HKG_TVT_81/HKG_TVT_81__buoc3-dup-tep.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_81 202610231750…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_82 — «Làm mới» khi đang có từ khóa, và sau khi tab khác tạo thư mục → ghi nhận giữ từ khóa; thư mục mới hiện ra
- Priority: P3
- Thực tế: Làm mới khi có từ khóa: ô tìm = «»; kết quả 1→1 dòng (giữ từ khóa hay về lưới thường — chép, Q-HKG-55). Tab khác tạo «Tab2» (toast «»); sau «Làm mới» ở tab A: dòng «QA-AUTOTEST TVT_82 202610231750 Tab2 23/10/2026 17:52» (không có → Failed: «Làm mới» không tải dữ liệu mới).
- Bằng chứng: evidence/HKG_TVT_82/HKG_TVT_82__buoc2-lam-moi-co-tu-khoa.png · evidence/HKG_TVT_82/HKG_TVT_82__buoc4-sau-lam-moi.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_82 202610231750…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_84 — chu_tri mở «Thư viện dùng chung» sau khi admin_A đưa tệp vào → ghi nhận thấy tệp ngay hay chỉ sau khi duyệt
- Priority: P2
- Thực tế: Đưa vào chung: thông báo «Thêm tài liệu vào thư viện chung thành công»; admin_A thấy ở «Thư viện dùng chung»: «không thấy»; chu_tri thấy: «không thấy». [PENDING Q-HKG-210/211: chu_tri thấy tệp chưa duyệt không — chỉ chép].
- Bằng chứng: evidence/HKG_TVT_84/HKG_TVT_84__buoc2-sau-dua-vao.png · evidence/HKG_TVT_84/HKG_TVT_84__buoc3-dung-chung-admin.png · evidence/HKG_TVT_84/HKG_TVT_84__buoc3-dung-chung-chu_tri.png
## Dọn dẹp
- Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST READY_TVT_CANARY 202610231750…» sau dọn (đọc lại bằng duyệt lưới)

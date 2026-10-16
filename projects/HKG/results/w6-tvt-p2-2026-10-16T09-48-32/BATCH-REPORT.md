# Báo cáo kiểm thử — HKG wave 6 (w6-tvt-p2)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 1b2dcd3 · bundle app-DGInWKRp.js   | Tài khoản: admin_A, chu_tri, thanh_vien
- Thời điểm: 2026-10-16T09:48:32.806Z → 2026-10-16T09:50:49.910Z

- Run ID: 202610161648 | Môi trường: stag
- Tiến độ: 2 case · PASS 0 · FAIL 2 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 2 dòng gốc, cây «Thư viện văn bản», fixture có  ·  Vệ sinh dữ liệu: SẠCH

## FAIL
### HKG_TVT_83 — admin_A chọn tệp cá nhân → «Đưa vào thư viện chung» → ghi nhận popup, nơi tệp xuất hiện ở «Thư viện dùng chung», tệp gốc còn không
- Priority: P1 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Popup: «Đưa vào thư viện chung STT Tên tài liệu Mô tả Thao tác 1 QA-AUTOTEST TVT_83 202610161648 Chung.pdf Ghi chú Chọn thư mục lưu Chọn thư mục Lưu thông tin»; Lưu thông tin: toast «Thêm tài liệu vào thư viện chung thành công», API status chưa ghi nhận; tệp ở Thư viện dùng chung: «KHÔNG THẤY»; tệp gốc ở Thư viện cá nhân còn = true (kỳ vọng là bản sao theo D-36 R-36).
- Bằng chứng: evidence/HKG_TVT_83/HKG_TVT_83__buoc2-popup-dua-vao.png · evidence/HKG_TVT_83/HKG_TVT_83__buoc3-sau-luu.png · evidence/HKG_TVT_83/HKG_TVT_83__buoc4-dung-chung.png · evidence/HKG_TVT_83/HKG_TVT_83__buoc5-ca-nhan-kiem-lai.png
- Dọn: dùng chung: còn 0 dòng «QA-AUTOTEST TVT_83 202610161648…» sau dọn · Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_83 202610161648…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_92 — admin_A chọn tệp → «Chia sẻ tài liệu» → ghi nhận control popup; xác nhận khi chưa chọn người nhận → ghi nhận; chia sẻ cho chu_tri
- Priority: P1 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Popup chia sẻ: «Chia sẻ tài liệu Chọn người chia sẻ Họ và tên Chức vụ Đơn vị 1 2 3 4 5 10 Chia sẻ»; chưa chọn người nhận: toast «không thấy toast»; chia sẻ chu_tri: toast «không tìm thấy người dùng QA-AUTOTEST Chủ trì», API status 200. [PENDING Q-HKG-218: ghi nhận hành vi chưa chọn người nhận].
- Bằng chứng: evidence/HKG_TVT_92/HKG_TVT_92__buoc2-popup-chia-se.png · evidence/HKG_TVT_92/HKG_TVT_92__buoc3-xac-nhan-chua-chon.png · evidence/HKG_TVT_92/HKG_TVT_92__buoc4-sau-chia-se-chu-tri.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_92 202610161648…» sau dọn (đọc lại bằng duyệt lưới) · chu_tri · Tài liệu được chia sẻ: còn 0 dòng sau dọn (0 lần xóa)

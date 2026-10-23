# Báo cáo kiểm thử — HKG wave 6 (ready-tvt-functional)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 5ad13c9 · bundle app-JXy6TVHG.js   | Tài khoản: admin_A, chu_tri, thanh_vien
- Thời điểm: 2026-10-23T10:36:25.685Z → 2026-10-23T10:39:40.594Z

- Run ID: 202610231736 | Môi trường: stag
- Tiến độ: 6 case · PASS 4 · FAIL 1 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 2 dòng gốc, cây «Thư viện văn bản», fixture có  ·  Vệ sinh dữ liệu: SẠCH

## FAIL
### HKG_TVT_69 — Xóa 1 tệp → hộp xác nhận nêu đúng tên → xác nhận → tệp mất; F5 và tìm lại vẫn không có; tệp khác còn
- Priority: P1 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Hộp xác nhận nêu đúng tên=false; sau F5 tệp mục tiêu mất=true; tệp đối chứng còn=true
- Bằng chứng: evidence/HKG_TVT_69/HKG_TVT_69__xac-nhan-dung-ten.png · evidence/HKG_TVT_69/HKG_TVT_69__f5-doc-lai.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_69 202610231736…» sau dọn (đọc lại bằng duyệt lưới)

## PASS
### HKG_TVT_55 — Hủy khi đang tải tệp 10MB → ghi nhận tệp có xuất hiện không, không có tệp hỏng ở lưới
- Priority: P3
- Thực tế: đã bấm nút hủy trên dòng tệp; dialog «»; dòng ở lưới: [không có]; dòng hỏng (0 byte) = 0.
- Bằng chứng: evidence/HKG_TVT_55/HKG_TVT_55__buoc2-sau-huy.png · evidence/HKG_TVT_55/HKG_TVT_55__buoc3-luoi.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_55 202610231736…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_56 — Kéo thả tệp từ máy vào lưới → ghi nhận có hỗ trợ; có thì tệp lên đúng thư mục đang mở
- Priority: P3
- Thực tế: Sau drop mô phỏng: [QA-AUTOTEST TVT_56 202610231736 Kéo thả.pdf 23/10/2026 17:37 100 KB]; dialog «».
- Bằng chứng: evidence/HKG_TVT_56/HKG_TVT_56__buoc3-luoi.png
- Dọn: Tài liệu của tôi: còn 0 dòng «QA-AUTOTEST TVT_56 202610231736…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_61 — «Chi tiết» khi chọn 1 tệp và khi không chọn dòng → ghi nhận trường hiển thị; cột «Mô tả» nhập ở đâu
- Priority: P2
- Thực tế: Chi tiết tệp: «QA-AUTOTEST TVT_61 202610231736 Chi tiết.pdf Kiểu File Kích thước 100 KB Vị trí Thư viện văn bản\Thư viện cá nhân\Tài liệu của tôi\QA-AUTOTEST TVT_61 202610231736 TM\ Sửa đổi Tháng 10 23, 2026 17:37:26 Đồng ý» (kích thước ≈ 100 KB = true). Không chọn dòng: nút «Chi tiết» bấm được, popup «QA-AUTOTEST TVT_61 202610231736 Chi tiết.pdf Kiểu File Kích thước 100 KB Vị trí Thư viện văn bản\Thư viện cá nhân\Tài liệu của tôi\QA-AUTOTEST TVT_61 202610231736 TM\ Sửa đổi Tháng 10 23, 2026 17:37:26 Đồng ý». Cột «Mô tả»: nhập ở đâu — [PENDING Q-HKG-215: chỉ chép]. Chính tả: nguyên văn ở trên cho QA soát.
- Bằng chứng: evidence/HKG_TVT_61/HKG_TVT_61__buoc2-chi-tiet-tep.png · evidence/HKG_TVT_61/HKG_TVT_61__buoc3-chi-tiet-khong-chon.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_61 202610231736…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_70 — Hộp xác nhận xóa → Hủy → tệp còn
- Priority: P2
- Thực tế: Hộp «Xóa tệp Bạn có chắc chắn muốn xóa tệp này không? CóKhông»; bấm «Không» → hộp đóng; tệp còn = true.
- Bằng chứng: evidence/HKG_TVT_70/HKG_TVT_70__buoc2-hop-xac-nhan.png
## Dọn dẹp
- Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST READY_TVT_CANARY 202610231736…» sau dọn (đọc lại bằng duyệt lưới)

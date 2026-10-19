# Báo cáo kiểm thử — HKG wave 6 (w6-tvt-p2)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: cf338ca · bundle app-DGInWKRp.js   | Tài khoản: admin_A, chu_tri, thanh_vien
- Thời điểm: 2026-10-19T06:11:53.512Z → 2026-10-19T06:18:18.536Z

- Run ID: 202610191311 | Môi trường: stag
- Tiến độ: 10 case · PASS 7 · FAIL 0 · BLOCKED 3 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 2 dòng gốc, cây «Thư viện văn bản», fixture có  ·  Vệ sinh dữ liệu: SẠCH

## BLOCKED
### HKG_TVT_59 — Chọn 1 thư mục có 2 tệp → «Tải xuống» → ghi nhận dạng tải về; đủ 2 tệp
- Priority: P3 · blockedCause: FEATURE
- Thực tế: Chọn thư mục «TM-Con» (có 2 tệp): thanh công cụ [Thư mục mới · Tải lên · Làm mới · Đưa vào thư viện chung(mờ) · Duyệt(mờ) · Hủy duyệt(mờ) · Chia sẻ tài liệu(mờ)] — không có nút «Tải xuống» → vế tải thư mục Blocked theo TC. [PENDING Q-HKG-215].
- Bằng chứng: evidence/HKG_TVT_59/HKG_TVT_59__buoc2-chon-thu-muc.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_59 202610191311…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_60 — Nhấp đúp một tệp → ghi nhận mở xem trước, tải về hay không làm gì
- Priority: P3 · blockedCause: FEATURE
- Thực tế: Không tạo/vào được thư mục «Tài liệu của tôi» (bước dựng) — chặn bởi TVT_21.
- Dọn: Tài liệu của tôi: còn 0 dòng «QA-AUTOTEST TVT_60 202610191311…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_72 — Xóa thư mục rỗng → mất ở lưới và cây
- Priority: P2 · blockedCause: FEATURE
- Thực tế: Không mở hộp xác nhận xóa (chọn thư mục).
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_72 202610191311…» sau dọn (đọc lại bằng duyệt lưới)

## PASS
### HKG_TVT_61 — «Chi tiết» khi chọn 1 tệp và khi không chọn dòng → ghi nhận trường hiển thị; cột «Mô tả» nhập ở đâu
- Priority: P2
- Thực tế: Chi tiết tệp: «QA-AUTOTEST TVT_61 202610191311 Chi tiết.pdf Kiểu File Kích thước 100 KB Vị trí Thư viện văn bản\Thư viện cá nhân\Tài liệu của tôi\QA-AUTOTEST TVT_61 202610191311 TM\ Sửa đổi Tháng 10 19, 2026 13:13:26 Đồng ý» (kích thước ≈ 100 KB = true). Không chọn dòng: nút «Chi tiết» bấm được, popup «QA-AUTOTEST TVT_61 202610191311 Chi tiết.pdf Kiểu File Kích thước 100 KB Vị trí Thư viện văn bản\Thư viện cá nhân\Tài liệu của tôi\QA-AUTOTEST TVT_61 202610191311 TM\ Sửa đổi Tháng 10 19, 2026 13:13:26 Đồng ý». Cột «Mô tả»: nhập ở đâu — [PENDING Q-HKG-215: chỉ chép]. Chính tả: nguyên văn ở trên cho QA soát.
- Bằng chứng: evidence/HKG_TVT_61/HKG_TVT_61__buoc2-chi-tiet-tep.png · evidence/HKG_TVT_61/HKG_TVT_61__buoc3-chi-tiet-khong-chon.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_61 202610191311…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_64 — Đổi tên để trống → không đổi; chép chữ báo
- Priority: P2
- Thực tế: Thông báo = «Đổi tên Tên tệp hoặc thư mục không được để trống. Lưu Tên tệp hoặc thư mục không được để trống.» (chép nguyên văn; chữ khác «Tên tệp hoặc thư mục không được để trống.» không Failed); tệp sau: [QA-AUTOTEST TVT_64 202610191311 Giữ tên.pdf 19/10/2026 13:13 100 KB].
- Bằng chứng: evidence/HKG_TVT_64/HKG_TVT_64__buoc3-bao-loi.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_64 202610191311…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_67 — Mở «Đổi tên» rồi giữ nguyên tên → lưu → không báo trùng với chính nó, không lỗi
- Priority: P3
- Thực tế: Giữ nguyên tên → lưu: thông báo «»; request ghi: không; lưới sau: 1 dòng [QA-AUTOTEST TVT_67 202610191311 Nguyên.pdf 19/10/2026 13:14 100 KB].
- Bằng chứng: evidence/HKG_TVT_67/HKG_TVT_67__buoc3-sau-luu.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_67 202610191311…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_70 — Hộp xác nhận xóa → Hủy → tệp còn
- Priority: P2
- Thực tế: Hộp «Xóa tệp Bạn có chắc chắn muốn xóa tệp này không? CóKhông»; bấm «Không» → hộp đóng; tệp còn = true.
- Bằng chứng: evidence/HKG_TVT_70/HKG_TVT_70__buoc2-hop-xac-nhan.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_70 202610191311…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_71 — Chọn 2 tệp → «Xóa» → xác nhận → cả 2 mất, tệp không chọn còn
- Priority: P2
- Thực tế: Hộp xác nhận «Xóa nhiều tệp Bạn có chắc chắn muốn xóa 2 tệp này không? CóKhông»; sau xóa còn: [QA-AUTOTEST TVT_71 202610191311 C.jpg 19/10/2026 13:15 500 KB] (kỳ vọng chỉ …C.jpg).
- Bằng chứng: evidence/HKG_TVT_71/HKG_TVT_71__buoc2-hop-xac-nhan.png · evidence/HKG_TVT_71/HKG_TVT_71__buoc3-sau-xoa.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_71 202610191311…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_74 — Tab A xóa tệp; tab B chưa làm mới chọn tệp đó → «Tải xuống» / «Đổi tên» → báo lỗi rõ, không tái tạo tệp
- Priority: P3
- Thực tế: Tab B thấy tệp = true; tab A xóa → mất = true. Tab B (chưa làm mới) Tải xuống: không có tệp tải về, thông báo «» (chép — Q-HKG-81); Đổi tên: không có, thông báo «». Sau làm mới tab B còn tệp «Hai tab»/«Hồi sinh» = 0 (có → Failed: thao tác trên tệp đã xóa tạo lại tệp).
- Bằng chứng: evidence/HKG_TVT_74/HKG_TVT_74__buoc2-tab-B.png · evidence/HKG_TVT_74/HKG_TVT_74__buoc3-tab-A.png · evidence/HKG_TVT_74/HKG_TVT_74__buoc4-tai-xuong.png · evidence/HKG_TVT_74/HKG_TVT_74__buoc5-doi-ten.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_74 202610191311…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_76 — Đứng ở gốc «Thư viện văn bản» tìm `<RUN_ID>` → ghi nhận có ra tệp trong thư mục cấp 2 không (phạm vi tìm)
- Priority: P2
- Thực tế: Tìm «202610191311» từ gốc «Thư viện văn bản»: 3 dòng [202610191311 TM-A 19/10/2026 13:17 | 202610191311 TM-B 19/10/2026 13:17 | 202610191311 Sâu.pdf 19/10/2026 13:17] (cột «Đường dẫn» = true); từ «Tài liệu của tôi»: 3 dòng [202610191311 TM-A 19/10/2026 13:17 | 202610191311 TM-B 19/10/2026 13:17 | 202610191311 Sâu.pdf 19/10/2026 13:17]. [PENDING Q-HKG-217: phạm vi tìm sâu — chỉ chép].
- Bằng chứng: evidence/HKG_TVT_76/HKG_TVT_76__buoc2-tim-tu-goc.png · evidence/HKG_TVT_76/HKG_TVT_76__buoc3-tim-tu-ca-nhan.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_76 202610191311…» sau dọn (đọc lại bằng duyệt lưới)

# Báo cáo kiểm thử — HKG wave 6 (w6-tvt-p2)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: cf338ca · bundle app-DGInWKRp.js   | Tài khoản: admin_A, chu_tri, thanh_vien
- Thời điểm: 2026-10-19T06:19:37.119Z → 2026-10-19T06:27:10.441Z

- Run ID: 202610191319 | Môi trường: stag
- Tiến độ: 10 case · PASS 8 · FAIL 1 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 2 dòng gốc, cây «Thư viện văn bản», fixture có  ·  Vệ sinh dữ liệu: SẠCH

## FAIL
### HKG_TVT_86 — Tệp đã duyệt → «Hủy duyệt» → ghi nhận trạng thái, tệp còn ở dùng chung không
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Sau Duyệt (thông báo «»): «». «Hủy duyệt»: popup «», thông báo «»; dòng sau: «không còn ở dùng chung»; bản ở Thư viện cá nhân còn = true. [PENDING Q-HKG-210: chỉ chép].
- Bằng chứng: evidence/HKG_TVT_86/HKG_TVT_86__buoc3-sau-huy-duyet.png
- Dọn: dùng chung: còn 0 dòng «QA-AUTOTEST TVT_86 202610191319…» sau dọn · Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_86 202610191319…» sau dọn (đọc lại bằng duyệt lưới)

## BLOCKED
### HKG_TVT_85 — admin_A chọn tệp vừa đưa vào → «Duyệt» → ghi nhận popup, trạng thái hiển thị, chu_tri thấy tệp sau duyệt
- Priority: P2 · blockedCause: FEATURE
- Thực tế: Tệp không thấy ở dùng chung sau khi đưa vào.
- Dọn: dùng chung: còn 0 dòng «QA-AUTOTEST TVT_85 202610191319…» sau dọn · Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_85 202610191319…» sau dọn (đọc lại bằng duyệt lưới)

## PASS
### HKG_TVT_77 — Từ khóa không tồn tại → «Không có kết quả» / «Thử với từ khóa khác»; xóa từ khóa → lưới về như cũ
- Priority: P2
- Thực tế: Trước 4 dòng; tìm «QA-KHONG-TON-TAI-202610191319»: «Không có kết quả» = true, «Thử với từ khóa khác» = true, cột «Đường dẫn» = true, 0 dòng; xóa từ khóa → 4 dòng.
- Bằng chứng: evidence/HKG_TVT_77/HKG_TVT_77__buoc2-khong-co-ket-qua.png · evidence/HKG_TVT_77/HKG_TVT_77__buoc3-xoa-tu-khoa.png

### HKG_TVT_78 — Tìm chữ thường / không dấu với tên có dấu → ghi nhận
- Priority: P3
- Thực tế: chữ thường «tvt_78 202610191319 biên bản họp» → 1 dòng; không dấu «tvt_78 202610191319 bien ban hop» → 0 dòng. [PENDING Q-HKG-76: chữ thường / không dấu có ra tệp không — chỉ chép].
- Bằng chứng: evidence/HKG_TVT_78/HKG_TVT_78__tim-chữ-thường.png · evidence/HKG_TVT_78/HKG_TVT_78__tim-không-dấu.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_78 202610191319…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_79 — Từ khóa «%», «_», «</td>» → không lỗi, chữ hiện dạng text, không trả mọi tệp
- Priority: P2
- Thực tế: «%» → 0 dòng, trong đó tệp case [không]; «_» → 3 dòng, trong đó tệp case [ab_cd.pdf,abXcd.pdf,Thường.pdf]; «</td>» → 0 dòng, trong đó tệp case [không]; ô tìm giữ nguyên «</td>» = true. Ghi nhận ký tự đại diện SQL nếu «%»/«_» trả mọi tệp / abXcd [PENDING Q-HKG-217].
- Bằng chứng: evidence/HKG_TVT_79/HKG_TVT_79__tim-phan-tram.png · evidence/HKG_TVT_79/HKG_TVT_79__tim-gach-duoi.png · evidence/HKG_TVT_79/HKG_TVT_79__tim-td.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_79 202610191319…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_80 — Từ khóa «*» và «?» → ghi nhận là ký tự đại diện hay chữ thường
- Priority: P3
- Thực tế: «TVT_80 202610191319 Sao*» → 2 dòng; «TVT_80 202610191319 Sao?.pdf» → 0 dòng. [PENDING Q-HKG-217: «*» «?» là ký tự đại diện hay chữ thường — chỉ chép].
- Bằng chứng: evidence/HKG_TVT_80/HKG_TVT_80__tim-sao.png · evidence/HKG_TVT_80/HKG_TVT_80__tim-hoi.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_80 202610191319…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_81 — Nhấp đúp dòng kết quả tìm kiếm (thư mục / tệp) → ghi nhận đi tới thư mục chứa hay mở tệp
- Priority: P3
- Thực tế: Kết quả tìm «TVT_81 202610191319»: 3 dòng. Nhấp đúp thư mục: đường dẫn «», lưới [202610191319 TM-B 19/10/2026]. Nhấp đúp tệp: tab 1→1; đường dẫn «»; popup «PDF QA-AUTOTEST TVT_81 202610191319 Kết quả.pdf». [PENDING Q-HKG-217: chỉ chép].
- Bằng chứng: evidence/HKG_TVT_81/HKG_TVT_81__buoc2-ket-qua.png · evidence/HKG_TVT_81/HKG_TVT_81__buoc2-dup-thu-muc.png · evidence/HKG_TVT_81/HKG_TVT_81__buoc3-dup-tep.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_81 202610191319…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_82 — «Làm mới» khi đang có từ khóa, và sau khi tab khác tạo thư mục → ghi nhận giữ từ khóa; thư mục mới hiện ra
- Priority: P3
- Thực tế: Làm mới khi có từ khóa: ô tìm = «»; kết quả 1→1 dòng (giữ từ khóa hay về lưới thường — chép, Q-HKG-55). Tab khác tạo «Tab2» (toast «»); sau «Làm mới» ở tab A: dòng «QA-AUTOTEST TVT_82 202610191319 Tab2 19/10/2026 13:23» (không có → Failed: «Làm mới» không tải dữ liệu mới).
- Bằng chứng: evidence/HKG_TVT_82/HKG_TVT_82__buoc2-lam-moi-co-tu-khoa.png · evidence/HKG_TVT_82/HKG_TVT_82__buoc4-sau-lam-moi.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_82 202610191319…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_84 — chu_tri mở «Thư viện dùng chung» sau khi admin_A đưa tệp vào → ghi nhận thấy tệp ngay hay chỉ sau khi duyệt
- Priority: P2
- Thực tế: Đưa vào chung: thông báo «Thêm tài liệu vào thư viện chung thành công»; admin_A thấy ở «Thư viện dùng chung»: «không thấy»; chu_tri thấy: «không thấy». [PENDING Q-HKG-210/211: chu_tri thấy tệp chưa duyệt không — chỉ chép].
- Bằng chứng: evidence/HKG_TVT_84/HKG_TVT_84__buoc2-sau-dua-vao.png · evidence/HKG_TVT_84/HKG_TVT_84__buoc3-dung-chung-admin.png · evidence/HKG_TVT_84/HKG_TVT_84__buoc3-dung-chung-chu_tri.png
- Dọn: dùng chung: còn 0 dòng «QA-AUTOTEST TVT_84 202610191319…» sau dọn · Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_84 202610191319…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_87 — «Duyệt» / «Hủy duyệt» với tệp còn ở Thư viện cá nhân (chưa đưa vào chung) → ghi nhận báo gì
- Priority: P3
- Thực tế: Chọn tệp ở Thư viện cá nhân: Duyệt = mờ → nút mờ — không bấm được; Hủy duyệt = mờ → nút mờ — không bấm được; tệp tự xuất hiện ở dùng chung = false. [PENDING Q-HKG-210: chỉ chép].
- Bằng chứng: evidence/HKG_TVT_87/HKG_TVT_87__buoc2-3-nut.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_87 202610191319…» sau dọn (đọc lại bằng duyệt lưới)

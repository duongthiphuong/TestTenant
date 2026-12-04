# Báo cáo kiểm thử — HKG wave 6 (w6-tvt-p2)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A, chu_tri, thanh_vien
- Thời điểm: 2026-12-03T11:43:31.124Z → 2026-12-03T11:47:49.290Z

- Run ID: 202612031843 | Môi trường: stag
- Tiến độ: 4 case · PASS 4 · FAIL 0 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 2 dòng gốc, cây «Thư viện văn bản», fixture có  ·  Vệ sinh dữ liệu: —

## PASS
### HKG_TVT_77 — Từ khóa không tồn tại → «Không có kết quả» / «Thử với từ khóa khác»; xóa từ khóa → lưới về như cũ
- Priority: P2
- Thực tế: Trước 4 dòng; tìm «QA-KHONG-TON-TAI-202612031843»: «Không có kết quả» = true, «Thử với từ khóa khác» = true, cột «Đường dẫn» = true, 0 dòng; xóa từ khóa → 4 dòng.
- Bằng chứng: evidence/HKG_TVT_77/HKG_TVT_77__buoc2-khong-co-ket-qua.png · evidence/HKG_TVT_77/HKG_TVT_77__buoc3-xoa-tu-khoa.png

### HKG_TVT_79 — Từ khóa «%», «_», «</td>» → không lỗi, chữ hiện dạng text, không trả mọi tệp
- Priority: P2
- Thực tế: «%» → 0 dòng, trong đó tệp case [không]; «_» → 3 dòng, trong đó tệp case [ab_cd.pdf,abXcd.pdf,Thường.pdf]; «</td>» → 0 dòng, trong đó tệp case [không]; ô tìm giữ nguyên «</td>» = true. Ghi nhận ký tự đại diện SQL nếu «%»/«_» trả mọi tệp / abXcd [PENDING Q-HKG-217].
- Bằng chứng: evidence/HKG_TVT_79/HKG_TVT_79__tim-phan-tram.png · evidence/HKG_TVT_79/HKG_TVT_79__tim-gach-duoi.png · evidence/HKG_TVT_79/HKG_TVT_79__tim-td.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_79 202612031843…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_86 — Tệp đã duyệt → «Hủy duyệt» → ghi nhận trạng thái, tệp còn ở dùng chung không
- Priority: P2
- Thực tế: Sau Duyệt (thông báo «»): «Hủy duyệt.pdf 03/12/2026 18:45 100 KB». «Hủy duyệt»: popup «», thông báo «»; dòng sau: «Hủy duyệt.pdf 03/12/2026 18:45 100 KB»; bản ở Thư viện cá nhân còn = true. [PENDING Q-HKG-210: chỉ chép].
- Bằng chứng: evidence/HKG_TVT_86/HKG_TVT_86__buoc3-sau-huy-duyet.png
- Dọn: dùng chung: còn 0 dòng «QA-AUTOTEST TVT_86 202612031843…» sau dọn · Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_86 202612031843…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_87 — «Duyệt» / «Hủy duyệt» với tệp còn ở Thư viện cá nhân (chưa đưa vào chung) → ghi nhận báo gì
- Priority: P3
- Thực tế: Chọn tệp ở Thư viện cá nhân: Duyệt = mờ → nút mờ — không bấm được; Hủy duyệt = mờ → nút mờ — không bấm được; tệp tự xuất hiện ở dùng chung = false. [PENDING Q-HKG-210: chỉ chép].
- Bằng chứng: evidence/HKG_TVT_87/HKG_TVT_87__buoc2-3-nut.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_87 202612031843…» sau dọn (đọc lại bằng duyệt lưới)

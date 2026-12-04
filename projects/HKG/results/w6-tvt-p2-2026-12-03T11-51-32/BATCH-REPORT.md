# Báo cáo kiểm thử — HKG wave 6 (w6-tvt-p2)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A, chu_tri, thanh_vien
- Thời điểm: 2026-12-03T11:51:32.595Z → 2026-12-03T11:57:11.251Z

- Run ID: 202612031851 | Môi trường: stag
- Tiến độ: 11 case · PASS 4 · FAIL 0 · BLOCKED 7 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 2 dòng gốc, cây «Thư viện văn bản», fixture có  ·  Vệ sinh dữ liệu: SẠCH

## BLOCKED
### HKG_TVT_50 — Tệp ~50MB → ghi nhận nhận hay chặn, chữ báo, thời gian tải; giao diện không treo
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: Cannot set buffer larger than 50Mb, please write it to a file and pass its path instead.
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_50 202612031851…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_108 — Tệp đã duyệt: nút «Duyệt» disable; sau «Hủy duyệt» duyệt lại được
- Priority: P2 · blockedCause: FEATURE
- Thực tế: Trước duyệt lần 1: nút Duyệt đã mờ — không dựng được trạng thái chờ duyệt.
- Dọn: dùng chung: còn 0 dòng «QA-AUTOTEST TVT_108 202612031851…» sau dọn · Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_108 202612031851…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_95 — chu_tri thử «Đổi tên» / «Xóa» tệp được chia sẻ → ghi nhận được hay chặn; tệp gốc của admin_A còn không
- Priority: P2 · blockedCause: TOOL
- Thực tế: Chia sẻ cho chu_tri («Quản trị hệ thống») không thành công: không thấy «Quản trị hệ thống» trong danh sách: «Chia sẻ tài liệu Chọn người chia sẻ Họ và tên Chức vụ Đơn vị Trống Chia sẻ».
- Bằng chứng: evidence/HKG_TVT_95/HKG_TVT_95__buoc1-chia-se.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_95 202612031851…» sau dọn (đọc lại bằng duyệt lưới) · chu_tri · Tài liệu được chia sẻ: còn 0 dòng sau dọn (0 lần xóa)

### HKG_TVT_96 — admin_A tìm đường thu hồi / bỏ chia sẻ → có thì thu hồi, chu_tri không còn thấy; không có → ghi nhận
- Priority: P2 · blockedCause: TOOL
- Thực tế: Chia sẻ cho chu_tri («Quản trị hệ thống») không thành công: không thấy «Quản trị hệ thống» trong danh sách: «Chia sẻ tài liệu Chọn người chia sẻ Họ và tên Chức vụ Đơn vị Trống Chia sẻ».
- Bằng chứng: evidence/HKG_TVT_96/HKG_TVT_96__buoc1-chia-se.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_96 202612031851…» sau dọn (đọc lại bằng duyệt lưới) · chu_tri · Tài liệu được chia sẻ: còn 0 dòng sau dọn (0 lần xóa)

### HKG_TVT_98 — Tệp «Thêm vào thư viện cá nhân» từ tài liệu phiên (HKG_TLP_14) → ở màn thư viện: đúng thư mục, đúng tên, tải xuống khớp; xóa ở thư viện không ảnh hưởng tài liệu phiên
- Priority: P2 · blockedCause: DATA
- Thực tế: Dựng được phiên Công bố + tài liệu nhưng bước «Thêm vào thư viện cá nhân» là thao tác của thanh_vien ở màn chờ phiên (TLP_14, sheet khác) và chưa có bộ chọn/dữ liệu đã chạy ở wave 4 để tái dùng — YÊU CẦU: chạy chuỗi TLP_14 trước (kịch bản liên sheet), sau đó TVT_98 chỉ kiểm phía thư viện.

### HKG_TVT_99 — Thư mục cấp 2 + tệp tạo ở màn thư viện → picker «Chọn từ thư viện tài liệu» ở form phiên hiện đúng cây và tệp
- Priority: P2 · blockedCause: DATA
- Thực tế: Cần mở form phiên (Thêm mới/Sửa) và popup «Chọn từ thư viện tài liệu» — kịch bản liên sheet (GME/TSP); chưa dựng trong lượt này.

### HKG_TVT_111 — admin_A xóa tệp QA ở «Thư viện dùng chung»; thanh_vien đang mở dùng chung bấm «Làm mới» → dòng mất; dòng còn hiện thì «Tải xuống» báo lỗi, không 5xx
- Priority: P3 · blockedCause: DATA
- Thực tế: thanh_vien không thấy tệp ở dùng chung (tiên quyết) — chưa dựng được.
- Bằng chứng: evidence/HKG_TVT_111/HKG_TVT_111__buoc2-thanh_vien-thay.png
- Dọn: dùng chung: còn 0 dòng «QA-AUTOTEST TVT_111 202612031851…» sau dọn · Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_111 202612031851…» sau dọn (đọc lại bằng duyệt lưới)

## PASS
### HKG_TVT_89 — admin_A tạo thư mục và tải lên trực tiếp trong «Thư viện dùng chung» → ghi nhận được hay chặn
- Priority: P2
- Thực tế: admin_A ở «Thư viện dùng chung»: thanh công cụ [Thư mục mới(mờ) · Tải lên(mờ) · Làm mới · Đưa vào thư viện chung(mờ) · Duyệt(mờ) · Hủy duyệt(mờ) · Chia sẻ tài liệu(mờ)]; Thư mục mới: toast «không có nút Thư mục mới», dialog «», tạo được = false; tải lên: không thử (không tạo được thư mục). [PENDING Q-HKG-211: được hay chặn — chỉ chép].
- Bằng chứng: evidence/HKG_TVT_89/HKG_TVT_89__buoc1-tao-thu-muc.png
- Dọn: dùng chung: còn 0 dòng «QA-AUTOTEST TVT_89 202612031851…» sau dọn · Tài liệu của tôi: còn 0 dòng «QA-AUTOTEST TVT_89 202612031851…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_90 — thanh_vien tạo thư mục và tải lên trực tiếp trong «Thư viện dùng chung» → ghi nhận được hay chặn
- Priority: P2
- Thực tế: thanh_vien ở «Thư viện dùng chung»: thanh công cụ [Thư mục mới(mờ) · Tải lên(mờ) · Làm mới · Đưa vào thư viện chung(mờ) · Duyệt(mờ) · Hủy duyệt(mờ) · Chia sẻ tài liệu(mờ)]; Thư mục mới: toast «không có nút Thư mục mới», dialog «», tạo được = false; tải lên: không thử (không tạo được thư mục). admin_A thấy dữ liệu thanh_vien vừa tạo = 0 dòng. [PENDING Q-HKG-211: được hay chặn — chỉ chép].
- Bằng chứng: evidence/HKG_TVT_90/HKG_TVT_90__buoc1-tao-thu-muc.png
- Dọn: thanh_vien · dùng chung: còn 0 dòng «QA-AUTOTEST TVT_90 202612031851…» sau dọn · admin_A · dùng chung: còn 0 dòng «QA-AUTOTEST TVT_90 202612031851…» sau dọn

### HKG_TVT_97 — Không chọn dòng nào bấm «Chia sẻ tài liệu» (nút có ở thanh công cụ trống) → ghi nhận báo gì
- Priority: P3
- Thực tế: Không chọn dòng: «Chia sẻ tài liệu» nút mờ (không bấm được khi không chọn dòng); thanh công cụ [Thư mục mới(mờ) · Tải lên(mờ) · Làm mới · Đưa vào thư viện chung(mờ) · Duyệt(mờ) · Hủy duyệt(mờ) · Chia sẻ tài liệu(mờ)]. [PENDING Q-HKG-218: chỉ chép]. Không 5xx; không có dữ liệu để dọn.
- Bằng chứng: evidence/HKG_TVT_97/HKG_TVT_97__buoc1-chia-se-khong-chon.png

### HKG_TVT_110 — Hết phiên đăng nhập giữa thao tác thư viện (xóa token / cookie phiên) → «Thư mục mới» → «Tạo», «Tải lên»: về `/auth/login` hoặc báo hết phiên, không có thư mục / tệp mới
- Priority: P2
- Thực tế: Đã xóa khóa: localStorage [telemetry_machine_id, document-library.tree-state:3704253a-4236-78cf-65b7-f91017f55e07, oidc.user:https://hopkhonggiay.ddns.net:imeeting], sessionStorage [telemetry_session_id] + cookie. Tạo thư mục: URL sau = /admin/document-library, toast «», request: 302 POST. Tải lên: dialog «Tải lên tệp QA-AUTOTEST TVT_110 202612031851 Hết phiên .pdf 0.1 MB Không thể tải lên tệp», request: 302 POST, URL /admin/document-library, toast «». Kiểm lại bằng phiên admin_A khác: dòng «Hết phiên» = 0 (có → Failed: không còn phiên vẫn ghi dữ liệu).
- Bằng chứng: evidence/HKG_TVT_110/HKG_TVT_110__buoc2-sau-xoa-token.png · evidence/HKG_TVT_110/HKG_TVT_110__buoc3-sau-tao-thu-muc.png · evidence/HKG_TVT_110/HKG_TVT_110__buoc4-tai-len.png · evidence/HKG_TVT_110/HKG_TVT_110__buoc5-kiem-lai-bang-admin-khac.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_110 202612031851…» sau dọn (đọc lại bằng duyệt lưới)

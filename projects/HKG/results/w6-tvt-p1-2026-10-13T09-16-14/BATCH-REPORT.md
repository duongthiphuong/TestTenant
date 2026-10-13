# Báo cáo kiểm thử — HKG wave 6 (w6-tvt-p1)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: c933c09 · bundle app-DGInWKRp.js   | Tài khoản: admin_A, thanh_vien, chu_tri
- Thời điểm: 2026-10-13T09:16:14.403Z → 2026-10-13T09:49:44.059Z

- Run ID: 202610131616 | Môi trường: stag
- Tiến độ: 32 case · PASS 11 · FAIL 3 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 17
- Cổng dụng cụ đo: ĐẠT — 2 dòng gốc, cây «Thư viện văn bản», fixture có  ·  Vệ sinh dữ liệu: SẠCH

## FAIL
### HKG_TVT_09 — Nhấp đúp «Thư viện cá nhân» → vào thư viện cá nhân
- Priority: P1 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Vào được = true; lưới cá nhân 4 dòng: Tài liệu cần duyệt 30/09/2026 | Tài liệu của tôi 12/10/2026 | Tài liệu được chia sẻ | Tài liệu quan trọng của; thanh công cụ: Thư mục mới, Tải lên, Làm mới, Đưa vào thư viện chung, Duyệt, Hủy duyệt, Chia sẻ tài liệu; về gốc 4 dòng. (Lưu ý: bên trong có 4 thư mục hệ thống — xem lượt P0.)
- Bằng chứng: evidence/HKG_TVT_09/HKG_TVT_09__buoc1-trong-thu-vien-ca-nhan.png · evidence/HKG_TVT_09/HKG_TVT_09__buoc3-ve-goc.png

### HKG_TVT_23 — Tạo thư mục tại gốc «Thư viện văn bản» → thông báo chặn
- Priority: P1 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Dialog mở = false; thông báo = «»; lưới gốc 4→4 dòng; có thư mục case = false.
- Bằng chứng: evidence/HKG_TVT_23/HKG_TVT_23__buoc2-thong-bao.png

### HKG_TVT_31 — Tên thư mục `..` → không thoát ra ngoài Thư viện cá nhân
- Priority: P1 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Hành vi khi tạo «..» (ghi nhận, chưa chấm): toast «Tên tệp hoặc thư mục ".." chứa các ký tự không hợp lệ. Vui lòng sử dụng tên khác. Tên tệp hoặc thư mục hợp lệ không được kết thúc bằng dấu chấm hoặc khoảng trắng và không chứa bất kỳ ký tự sau đây: \ /: *? "<> |» · dialog «Thư mục Tên tệp hoặc thư mục ".." chứa các ký tự không hợp lệ. Vui lòng sử dụng tên khác. Tên tệp hoặc thư mục hợp lệ không được kết thúc bằng dấu chấm hoặc kho» · lưới TM-B sau tạo: 0 dòng []; đường dẫn: (không đọc được). Ở «Tài liệu của tôi» 2→0 dòng; TM-A còn = false; dòng chứa «..» ngoài TM = 0; có 5xx/stack = false. (Quy tắc dọn: không chọn dòng «..» để xóa.)
- Bằng chứng: evidence/HKG_TVT_31/HKG_TVT_31__buoc2-sau-tao-hai-cham.png
- Dọn: còn 0 dòng «QA-AUTOTEST TVT_31 202610131616…» ở «Tài liệu của tôi» sau dọn (đọc lại bằng duyệt lưới)

## BLOCKED
### HKG_TVT_63 — Đổi tên thư mục có 1 tệp → tên mới ở lưới và cây; tệp còn nguyên
- Priority: P1 · blockedCause: FEATURE
- Thực tế: Không có nút «Đổi tên» khi chọn thư mục.
- Dọn: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_63 202610131616…» ở «Tài liệu của tôi» sau dọn (đọc lại bằng duyệt lưới)

## NOT-RUN
### HKG_TVT_03 — (TC dính câu hỏi chưa chốt)
- Priority: P1 · blockedCause: SPEC
- Thực tế: Kỳ vọng còn [PENDING] Q-HKG (quyền Duyệt/Hủy duyệt của thanh_vien) — TC yêu cầu «ghi nhận» hành vi, chưa chấm được (K-01). Chưa thao tác UI trong lượt này; cần QA/PO chốt hoặc cho chạy ở chế độ chỉ-ghi-nhận.

### HKG_TVT_33 — (TC dính câu hỏi chưa chốt)
- Priority: P1 · blockedCause: SPEC
- Thực tế: Kỳ vọng còn [PENDING] Q-HKG (trùng tên thư mục) — TC yêu cầu «ghi nhận» hành vi, chưa chấm được (K-01). Chưa thao tác UI trong lượt này; cần QA/PO chốt hoặc cho chạy ở chế độ chỉ-ghi-nhận.

### HKG_TVT_54 — (TC dính câu hỏi chưa chốt)
- Priority: P1 · blockedCause: SPEC
- Thực tế: Kỳ vọng còn [PENDING] Q-HKG (tải trùng tên) — TC yêu cầu «ghi nhận» hành vi, chưa chấm được (K-01). Chưa thao tác UI trong lượt này; cần QA/PO chốt hoặc cho chạy ở chế độ chỉ-ghi-nhận.

### HKG_TVT_65 — (TC dính câu hỏi chưa chốt)
- Priority: P1 · blockedCause: SPEC
- Thực tế: Kỳ vọng còn [PENDING] Q-HKG (đổi tên trùng) — TC yêu cầu «ghi nhận» hành vi, chưa chấm được (K-01). Chưa thao tác UI trong lượt này; cần QA/PO chốt hoặc cho chạy ở chế độ chỉ-ghi-nhận.

### HKG_TVT_66 — (TC dính câu hỏi chưa chốt)
- Priority: P1 · blockedCause: SPEC
- Thực tế: Kỳ vọng còn [PENDING] Q-HKG (đổi đuôi .exe) — TC yêu cầu «ghi nhận» hành vi, chưa chấm được (K-01). Chưa thao tác UI trong lượt này; cần QA/PO chốt hoặc cho chạy ở chế độ chỉ-ghi-nhận.

### HKG_TVT_68 — (TC dính câu hỏi chưa chốt)
- Priority: P1 · blockedCause: SPEC
- Thực tế: Kỳ vọng còn [PENDING] Q-HKG (đổi tên/xóa dòng gốc) — TC yêu cầu «ghi nhận» hành vi, chưa chấm được (K-01). Chưa thao tác UI trong lượt này; cần QA/PO chốt hoặc cho chạy ở chế độ chỉ-ghi-nhận.

### HKG_TVT_69 — (TC dính câu hỏi chưa chốt)
- Priority: P1 · blockedCause: SPEC
- Thực tế: Kỳ vọng còn [PENDING] Q-HKG (xóa tệp) — TC yêu cầu «ghi nhận» hành vi, chưa chấm được (K-01). Chưa thao tác UI trong lượt này; cần QA/PO chốt hoặc cho chạy ở chế độ chỉ-ghi-nhận.

### HKG_TVT_73 — (TC dính câu hỏi chưa chốt)
- Priority: P1 · blockedCause: SPEC
- Thực tế: Kỳ vọng còn [PENDING] Q-HKG (xóa thư mục có tệp) — TC yêu cầu «ghi nhận» hành vi, chưa chấm được (K-01). Chưa thao tác UI trong lượt này; cần QA/PO chốt hoặc cho chạy ở chế độ chỉ-ghi-nhận.

### HKG_TVT_83 — (TC dính câu hỏi chưa chốt)
- Priority: P1 · blockedCause: SPEC
- Thực tế: Kỳ vọng còn [PENDING] Q-HKG (Đưa vào thư viện chung) — TC yêu cầu «ghi nhận» hành vi, chưa chấm được (K-01). Chưa thao tác UI trong lượt này; cần QA/PO chốt hoặc cho chạy ở chế độ chỉ-ghi-nhận.

### HKG_TVT_88 — (TC dính câu hỏi chưa chốt)
- Priority: P1 · blockedCause: SPEC
- Thực tế: Kỳ vọng còn [PENDING] Q-HKG (thanh_vien Duyệt) — TC yêu cầu «ghi nhận» hành vi, chưa chấm được (K-01). Chưa thao tác UI trong lượt này; cần QA/PO chốt hoặc cho chạy ở chế độ chỉ-ghi-nhận.

### HKG_TVT_91 — (TC dính câu hỏi chưa chốt)
- Priority: P1 · blockedCause: SPEC
- Thực tế: Kỳ vọng còn [PENDING] Q-HKG (thanh_vien sửa/xóa ở dùng chung) — TC yêu cầu «ghi nhận» hành vi, chưa chấm được (K-01). Chưa thao tác UI trong lượt này; cần QA/PO chốt hoặc cho chạy ở chế độ chỉ-ghi-nhận.

### HKG_TVT_92 — (TC dính câu hỏi chưa chốt)
- Priority: P1 · blockedCause: SPEC
- Thực tế: Kỳ vọng còn [PENDING] Q-HKG (popup Chia sẻ) — TC yêu cầu «ghi nhận» hành vi, chưa chấm được (K-01). Chưa thao tác UI trong lượt này; cần QA/PO chốt hoặc cho chạy ở chế độ chỉ-ghi-nhận.

### HKG_TVT_93 — (TC dính câu hỏi chưa chốt)
- Priority: P1 · blockedCause: SPEC
- Thực tế: Kỳ vọng còn [PENDING] Q-HKG (chu_tri nhận chia sẻ) — TC yêu cầu «ghi nhận» hành vi, chưa chấm được (K-01). Chưa thao tác UI trong lượt này; cần QA/PO chốt hoặc cho chạy ở chế độ chỉ-ghi-nhận.

### HKG_TVT_100 — [security]
- Priority: P1 · blockedCause: GATE
- Thực tế: Lane `security` chưa được gọi tên trong lượt yêu cầu này (cổng cứng Phase 5.5).

### HKG_TVT_101 — [security]
- Priority: P1 · blockedCause: GATE
- Thực tế: Lane `security` chưa được gọi tên trong lượt yêu cầu này (cổng cứng Phase 5.5).

### HKG_TVT_105 — [security]
- Priority: P1 · blockedCause: GATE
- Thực tế: Lane `security` chưa được gọi tên trong lượt yêu cầu này (cổng cứng Phase 5.5).

### HKG_TVT_106 — [security]
- Priority: P1 · blockedCause: GATE
- Thực tế: Lane `security` chưa được gọi tên trong lượt yêu cầu này (cổng cứng Phase 5.5).

## PASS
### HKG_TVT_01 — admin_A mở «Thư viện tài liệu» từ menu: URL, tiêu đề, cây, cột, ô tìm
- Priority: P1
- Thực tế: Menu có mục = true; URL = /admin/document-library; cây = Thư viện văn bản | Thư viện cá nhân | Thư viện dùng chung; cột có = Tên tài liệu, Mô tả, Thời gian sửa đổi; ô tìm placeholder đúng = true.
- Bằng chứng: evidence/HKG_TVT_01/HKG_TVT_01__buoc3-man-hinh.png

### HKG_TVT_25 — Tên thư mục trống → báo, không tạo
- Priority: P1
- Thực tế: Thông báo = «Thư mục Tên tệp hoặc thư mục không được để trống. Tạo Tên tệp hoặc thư mục không được để trống.»; dialog còn mở = true; số dòng 2→2; request FileOperations ghi: không.
- Bằng chứng: evidence/HKG_TVT_25/HKG_TVT_25__buoc2-bao-loi.png

### HKG_TVT_40 — Chọn 3 tệp hợp lệ một lần → đủ 3 tệp ở lưới
- Priority: P1
- Thực tế: Dialog: «»; lưới sau tải = 3 dòng; request tải lên: 200,200,200.
- Bằng chứng: evidence/HKG_TVT_40/HKG_TVT_40__buoc2-dialog.png · evidence/HKG_TVT_40/HKG_TVT_40__buoc3-luoi.png
- Dọn: đã bấm Xóa; đã bấm Xóa; đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_40 202610131616…» ở «Tài liệu của tôi» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_42 — Từng đuôi trong accept → đều tải lên được, tên đúng
- Priority: P1
- Thực tế: Tải 12 đuôi; lưới có 12 dòng; đuôi KHÔNG lên: không. (Tệp .zip là bản tổng hợp tự sinh: nội dung không phải zip thật — chỉ kiểm đuôi; TC dùng zip thật nếu có.)
- Bằng chứng: evidence/HKG_TVT_42/HKG_TVT_42__luoi-cuoi.png
- Dọn: đã bấm Xóa; đã bấm Xóa; đã bấm Xóa; đã bấm Xóa; còn 8 dòng «QA-AUTOTEST TVT_42 202610131616…» ở «Tài liệu của tôi» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_44 — Tệp .exe → bị chặn «Loại tệp không được phép»
- Priority: P1
- Thực tế: Thông báo = «Tải lên tệp Duyệt ... QA-AUTOTEST TVT_44 202610131616 x .exe 10.0 KB Loại tệp không được phép»; request tải lên 2xx = 0; dòng tệp ở lưới = 0.
- Bằng chứng: evidence/HKG_TVT_44/HKG_TVT_44__buoc2-thong-bao.png
- Dọn: còn 0 dòng «QA-AUTOTEST TVT_44 202610131616…» ở «Tài liệu của tôi» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_45 — Tệp hai đuôi .pdf.exe → bị chặn «Loại tệp không được phép»
- Priority: P1
- Thực tế: Thông báo = «Tải lên tệp Duyệt ... QA-AUTOTEST TVT_45 202610131616 Hóa đơn.pdf .exe 8.0 KB Loại tệp không được phép»; request tải lên 2xx = 0; dòng tệp ở lưới = 0.
- Bằng chứng: evidence/HKG_TVT_45/HKG_TVT_45__buoc2-thong-bao.png
- Dọn: còn 0 dòng «QA-AUTOTEST TVT_45 202610131616…» ở «Tài liệu của tôi» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_57 — Chọn 1 tệp → «Tải xuống» → đúng tên, đúng kích thước
- Priority: P1
- Thực tế: Tên tải về = «QA-AUTOTEST TVT_57 202610131616 Tải.pdf»; 102400 B vs nguồn 102400 B; giống từng byte = true; đầu tệp = %PDF.
- Bằng chứng: evidence/HKG_TVT_57/HKG_TVT_57__buoc2-sau-tai-xuong.png
- Dọn: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_57 202610131616…» ở «Tài liệu của tôi» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_62 — Đổi tên tệp → dialog điền sẵn → lưới đổi tên, F5 giữ, tải đúng tên mới
- Priority: P1
- Thực tế: Ô điền sẵn = «QA-AUTOTEST TVT_62 202610131616 Cũ.pdf»; request: 200 {"cwd":null,"files":[{"path":"/8d03243a-871a-2141-a9fa-90346 ; 200 {"cwd":{"path":"/8d03243a-871a-2141-a9fa-9034634d386c/8d0324; lưới sau đổi: 1 dòng (có Mới = true, còn Cũ = false); sau F5 còn Mới = true; tải về tên «QA-AUTOTEST TVT_62 202610131616 Mới.pdf», 102400 B.
- Bằng chứng: evidence/HKG_TVT_62/HKG_TVT_62__buoc2-dialog-doi-ten.png · evidence/HKG_TVT_62/HKG_TVT_62__buoc4-sau-F5.png
- Dọn: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_62 202610131616…» ở «Tài liệu của tôi» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_75 — Tìm tên đầy đủ một tệp + Enter → chỉ dòng đó, có cột «Đường dẫn»
- Priority: P1
- Thực tế: Trước tìm 2 dòng; sau tìm 1 dòng: «QA-AUTOTEST TVT_75 202610131616 Tìm A.pdf 13/10/2026 16:41 100 KB \Thư viện cá nhân\Tài liệu của tôi\QA-AUTOTEST TVT_31 202610131616 TM-A\QA-AUTOTEST TVT_31 202610131616 TM-B\QA-AUTOTEST TVT_40 202610131616 TM\QA-AUTOTEST TVT_42 202610131616 TM\QA-AUTOTEST TVT_44 202610131616 TM\QA-AUTOTEST TVT_45 202610131616 TM\QA-AUTOTEST TVT_57 202610131616 TM\QA-AUTOTEST TVT_62 202610131616 TM\QA-AUTOTEST TVT_63 202610131616 Cũ\d046243a-256c-0d35-5e46-268adc122507\»; có cột «Đường dẫn» = true.
- Bằng chứng: evidence/HKG_TVT_75/HKG_TVT_75__buoc2-ket-qua-tim.png
- Dọn: đã bấm Xóa; đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_75 202610131616…» ở «Tài liệu của tôi» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_94 — thanh_vien (không được chia sẻ) không thấy tệp admin_A
- Priority: P1
- Thực tế: Chia sẻ cho chu_tri: popup «(không mở popup)» (bước này chưa chốt — Q-HKG liên quan TVT_92, KHÔNG xác nhận chia sẻ, nên đây là kiểm cách ly chưa chia sẻ). thanh_vien thấy dữ liệu case: không.
- Bằng chứng: evidence/HKG_TVT_94/HKG_TVT_94__buoc1-popup-chia-se.png · evidence/HKG_TVT_94/HKG_TVT_94__buoc2-thanh_vien-tim.png
- Dọn: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_94 202610131616…» ở «Tài liệu của tôi» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_109 — thanh_vien tạo thư mục + tệp → admin_A không thấy ở lưới và ô tìm
- Priority: P1
- Thực tế: thanh_vien thấy tệp của mình = true, tìm ra = true; admin_A thấy ở «Tài liệu của tôi» = 0 dòng, tìm ra = 0 dòng. [PENDING Q-HKG-229: vế «admin_A xem được thư viện cá nhân của người khác» chỉ chép nguyên văn, không chấm.]
- Bằng chứng: evidence/HKG_TVT_109/HKG_TVT_109__buoc1-thanh_vien.png · evidence/HKG_TVT_109/HKG_TVT_109__buoc3-admin.png
- Dọn: còn 0 dòng «QA-AUTOTEST TVT_109 202610131616…» ở «Tài liệu của tôi» sau dọn (đọc lại bằng duyệt lưới) · thanh_vien: đã bấm Xóa; còn 0 dòng sau dọn

# Báo cáo kiểm thử — HKG wave 6 (ready-tvt-functional)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 2382e76 · bundle app-B_LPo9Cl.js   | Tài khoản: admin_A, chu_tri, thanh_vien
- Thời điểm: 2026-10-21T09:06:36.681Z → 2026-10-21T09:12:27.917Z

- Run ID: 202610211606 | Môi trường: stag
- Tiến độ: 10 case · PASS 7 · FAIL 2 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 2 dòng gốc, cây «Thư viện văn bản», fixture có  ·  Vệ sinh dữ liệu: SẠCH

## FAIL
### HKG_TVT_11 — Thư mục 2 cấp A › B: nhấp đúp vào A rồi B, đường dẫn hiện đủ cấp; quay lên A bằng đường dẫn / nút lên cấp
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: TM-B tạo xong: dòng = «QA-AUTOTEST TVT_11 202610211606 TM-B 21/10/2026 16:09» (thời gian ≈ giờ hiện tại = true); đường dẫn trong TM-B = «»; lưới TM-B 0 dòng; về TM-A bằng nút lên cấp: lưới = [].
- Bằng chứng: evidence/HKG_TVT_11/HKG_TVT_11__buoc3-trong-TM-B.png · evidence/HKG_TVT_11/HKG_TVT_11__buoc4-ve-TM-A.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_11 202610211606…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_03 — thanh_vien (Cán bộ) mở màn: thanh công cụ giống admin_A, kể cả «Duyệt» · «Hủy duyệt» — ghi nhận quyền
- Priority: P1
- Thực tế: Màn thư viện mở được; thanh công cụ=[{"t":"Thư mục mới","dis":false},{"t":"Tải lên","dis":false},{"t":"Làm mới","dis":false},{"t":"Đưa vào thư viện chung","dis":false},{"t":"Duyệt","dis":false},{"t":"Hủy duyệt","dis":false},{"t":"Chia sẻ tài liệu","dis":false}]; quyền thư viện chứa approve đang cấp=. D-36 R-36: nút duyệt hiện cho vai không quyền là Potential Failure, chưa tự log bug.
- Bằng chứng: evidence/HKG_TVT_03/HKG_TVT_03__thanh-vien-thanh-cong-cu.png
- Dọn: Chỉ đọc thanh công cụ; không tạo/sửa dữ liệu

## BLOCKED
### HKG_TVT_05 — Tài khoản không có quyền Thư viện tài liệu: menu không có mục; mở thẳng URL bị chặn
- Priority: P2 · blockedCause: DATA
- Thực tế: Chưa có tài khoản không có quyền Thư viện tài liệu (đã thử: thu_ky: menu có «Thư viện tài liệu» = true; quan_ly: menu có «Thư viện tài liệu» = true; ho_tro: menu có «Thư viện tài liệu» = true; khach_moi: menu có «Thư viện tài liệu» = true). YÊU CẦU DEV/BA: cấp 1 tài khoản test không có quyền «Thư viện tài liệu» (Q-HKG-01, Q-HKG-167) — QA không tự tạo được vì không chia quyền được từ phía QA.

## PASS
### HKG_TVT_02 — chu_tri (Lãnh đạo): menu có «Thư viện tài liệu», mở được màn với cùng cây và cột như admin_A
- Priority: P2
- Thực tế: Menu có mục = true; bấm được = true; URL = /admin/document-library; cây = [Thư viện văn bản | Thư viện cá nhân | Thư viện dùng chung]; cột = Tên tài liệu, Mô tả, Thời gian sửa đổi; chặn quyền = false.
- Bằng chứng: evidence/HKG_TVT_02/HKG_TVT_02__buoc2-man-hinh.png

### HKG_TVT_07 — Thư viện dùng chung: admin_A, chu_tri, thanh_vien lần lượt mở «Thư viện dùng chung» — ghi nhận ai thấy những gì
- Priority: P2
- Thực tế: Đường dẫn admin_A: (không đọc được). admin_A 2 dòng: [Tài liệu quan trọng 30/09/2026 | Thư mục gốc 30/09/2026 15:13] · chu_tri 2 dòng: [Tài liệu quan trọng 30/09/2026 | Thư mục gốc 30/09/2026 15:13] · thanh_vien 2 dòng: [Tài liệu quan trọng 30/09/2026 | Thư mục gốc 30/09/2026 15:13]. [PENDING Q-HKG-211: so sánh ai thấy gì chỉ chép, không chấm]. Mở được cả ba, không 5xx.
- Bằng chứng: evidence/HKG_TVT_07/HKG_TVT_07__buoc1-admin_A.png · evidence/HKG_TVT_07/HKG_TVT_07__buoc-chu_tri.png · evidence/HKG_TVT_07/HKG_TVT_07__buoc-thanh_vien.png

### HKG_TVT_10 — Bấm mục «Thư viện cá nhân» ở cây trái → ghi nhận có điều hướng không (khảo sát: không đổi đường dẫn)
- Priority: P2
- Thực tế: bấm «Thư viện cá nhân» (được): đường dẫn = (không đọc được); lưới = 2 dòng · bấm «Thư viện dùng chung» (được): đường dẫn = (không đọc được); lưới = 2 dòng · bấm «Thư viện văn bản» (được): đường dẫn = (không đọc được); lưới = 2 dòng. [PENDING Q-HKG-216: có điều hướng không — chỉ chép].
- Bằng chứng: evidence/HKG_TVT_10/HKG_TVT_10__buoc-Thư-viện-cá-nhân.png · evidence/HKG_TVT_10/HKG_TVT_10__buoc-Thư-viện-dùng-chung.png · evidence/HKG_TVT_10/HKG_TVT_10__buoc-Thư-viện-văn-bản.png

### HKG_TVT_12 — Thư mục vừa tạo hiện ở cây trái dưới «Thư viện cá nhân» không cần F5; mở rộng / thu gọn nút cây được
- Priority: P2
- Thực tế: Dòng lưới «QA-AUTOTEST TVT_12 202610211606 TM 21/10/2026 16:10» (thời gian ≈ hiện tại = true); có ở cây = true (không cần F5); mũi tên thu gọn/mở = true; sau thu gọn còn thấy = true; sau mở lại thấy = true.
- Bằng chứng: evidence/HKG_TVT_12/HKG_TVT_12__buoc2-cay.png · evidence/HKG_TVT_12/HKG_TVT_12__buoc3-thu-gon-mo.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_12 202610211606…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_13 — Thư mục rỗng: lưới không lỗi, chép chữ trạng thái rỗng (đúng chính tả)
- Priority: P3
- Thực tế: Thư mục rỗng: 0 dòng; chữ vùng lưới = «Tên tài liệu Mô tả Thời gian sửa đổi Chi tiết Đánh dấu Không có hồ sơ để hiển thị Thư mục này trống Kéo và thả tệp để tải lên» (chép nguyên văn để QA soát chính tả); toast = «».
- Bằng chứng: evidence/HKG_TVT_13/HKG_TVT_13__buoc2-thu-muc-rong.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_13 202610211606…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_14 — F5 và Back trình duyệt khi đang ở thư mục con → ghi nhận giữ vị trí hay về gốc / rời màn
- Priority: P3
- Thực tế: Sau F5: đường dẫn «», lưới [] (giữ thư mục = false). Sau Back: URL /admin (trước: /admin/document-library); đường dẫn «». [PENDING Q-HKG-55 / Q-HKG-216: chỉ chép].
- Bằng chứng: evidence/HKG_TVT_14/HKG_TVT_14__buoc2-sau-F5.png · evidence/HKG_TVT_14/HKG_TVT_14__buoc3-sau-Back.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_14 202610211606…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_15 — Bấm tiêu đề cột «Tên tài liệu» / «Thời gian sửa đổi» → ghi nhận có sắp xếp; ghi thứ tự mặc định của 3 tệp
- Priority: P3
- Thực tế: Thứ tự mặc định (B,A,C đã tải theo thứ tự này): A·B·C; bấm «Tên tài liệu» lần 1 → C·B·A, lần 2 → A·B·C; bấm «Thời gian sửa đổi» lần 1 → B·A·C, lần 2 → C·A·B. [PENDING Q-HKG-72 / ghi nhận: chỉ chép]. Đủ 3 dòng = true.
- Bằng chứng: evidence/HKG_TVT_15/HKG_TVT_15__buoc2-mac-dinh.png · evidence/HKG_TVT_15/HKG_TVT_15__buoc3-sau-sap-xep.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_15 202610211606…» sau dọn (đọc lại bằng duyệt lưới)

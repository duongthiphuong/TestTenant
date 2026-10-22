# HKG — kết quả chạy lại QA #56/#66/#85

URL: https://hopkhonggiay.ddns.net · stag · admin_A · bundle app-CpUiujqk.js · thời điểm từng nguồn bên dưới. Đây là đối soát ba lượt, không phải một batch mới.

| Mục | Case | Kết quả | Actual | Nguồn |
|---|---|---|---|---|
| 56 | HKG_TLT_41 | PASS | 256 ký tự, ô nhận 256 (maxlength=256): popup đóng; Lưu tài liệu thành công; độ dài lưu 256 / 257 ký tự, ô nhận 256 (maxlength=256): popup đóng; Lưu tài liệu thành công; độ dài lưu 256 | results/recheck-qa3-2026-10-21T04-07-18-726Z/RESULT.json |
| 66 | HKG_TLT_62 | PASS | Tên nhóm 257 ký tự: popup còn mở; Nhóm tài liệu Tên nhóm tài liệu * Tên của nhóm tài liệu không được quá 256 ký tự Danh sách tài liệu Thêm tài liệu Tiêu đề	Thành phần chuẩn bị	Hành động  QA-AUTOTEST TLT_62 QA3-1792555505481 G1.pdf 	admin	 Hạn truy cập Nhóm tài liệu không công khai Bật Tắt Cá nhân/ Đơn vị/ Nhóm truy cập Đồng bộ từ chủ đề   QA-AUTOTEST Thành viên QA-AUTOTEST Chủ trì QA-AUTOTEST Thư ký QA-AUTOTEST Hỗ trợ Lưu Hủy | results/recheck-qa3-2026-10-21T04-05-05-481Z/RESULT.json |
| 85 | HKG_TVT_20 | FAIL | Bố cục lưới bị cắt ở cả 100%, 80% và 200%. Vùng thân lưới .e-content lần lượt cao 21/25/28 CSS px, nhỏ hơn chiều cao dòng 52/53.44/65 CSS px; nội dung dòng tràn ra ngoài đường viền lưới, không hiển thị trọn dòng. Ở 200% menu … mở được, hộp Thư mục mở/đóng được và có thể cuộn/focus ô tìm/truy cập dòng; không kết luận mất chức năng hoặc không cuộn được. Browser độc lập ở 100% tái hiện cùng bố cục; stylesheet tải đủ, không có requestfailed. Không quy lỗi chỉ cho zoom 200%. | results/recheck-qa3-2026-10-21T04-18-09-749Z/RESULT.json |

## Bug bố cục — L-75
- [Thư viện tài liệu] Lưới chỉ hiển thị một phần dòng và dữ liệu tràn khỏi khung
- Expected: Theo HKG_TVT_20: thanh công cụ, cây và lưới không vỡ/chồng chữ khi zoom 80%/200%; cho phép menu … hoặc cuộn. Dữ liệu phải hiển thị trong khung lưới, không bị cắt một phần dòng/tràn ra ngoài đường viền.
- Actual: Bố cục lưới bị cắt ở cả 100%, 80% và 200%. Vùng thân lưới .e-content lần lượt cao 21/25/28 CSS px, nhỏ hơn chiều cao dòng 52/53.44/65 CSS px; nội dung dòng tràn ra ngoài đường viền lưới, không hiển thị trọn dòng. Ở 200% menu … mở được, hộp Thư mục mở/đóng được và có thể cuộn/focus ô tìm/truy cập dòng; không kết luận mất chức năng hoặc không cuộn được. Browser độc lập ở 100% tái hiện cùng bố cục; stylesheet tải đủ, không có requestfailed. Không quy lỗi chỉ cho zoom 200%.
- QA đã yêu cầu log lỗi còn lại; chờ chọn Iteration vì lịch repo không khớp ngày log.
- Không có ticket trùng theo ID/triệu chứng đã tìm.
- Giới hạn: chưa có video/trace; có screenshot đã che thông tin, DOM geometry, native zoom và browser đối chứng.

## Dọn dẹp
- Mỗi phiên tạo cho TLT_41/TLT_62 đã xóa và đọc lại HTTP200 còn0; sweeper theo RUN_ID còn0. TVT_20 chỉ đọc và mở/đóng dialog, không tạo thư mục.

## Đối chứng và lịch sử
- FAIL tạm TLT_41 ở lượt 04:05 INVALIDATED vì bộ chấm không đọc maxlength trước submit; giữ nguồn và cảnh báo, không dùng log bug.
- Các lượt BLOCKED selector giữ nguyên làm lịch sử; không gọi là Flaky.
- Chỉ cập nhật K/L và Report cho ba ID; A-J testcase giữ nguyên, SHA256=f8c5c5c279c89442abf4531926b499dbd1f04a0054cef55a427a93481b6f9728

## Thu hoạch tri thức
- Nghiệp vụ: D-74, được xóa chủ đề có tài liệu; chuyển tab giữ dữ liệu chưa lưu là đúng.
- Không phải bug: TLT_41/TLT_62.
- Câu hỏi nghiệp vụ còn treo: không có mới. L-75 đã log ADO #8441 ngày 22/10/2026.
- Bài học: maxlength trước submit, đọc inline error, dùng zoom native và ảnh raw CDP.
- Trạng thái lỗi: L-75 đã log #8441; không đóng bug cũ.
- Hiện trạng: đúng staging, cùng bundle nêu trên; không giữ fixture.

## Excel gốc đang mở
- Windows EPERM khi ghi đè. Bản cập nhật đã lưu riêng tại results/qa3-closeout-20261021/testcase_HKG-qa3-20261021.xlsx. Chưa ghi được vào testcase_HKG.xlsx gốc; không đóng Excel hoặc làm mất chỉnh sửa của QA.
# Review Summary — Manual TC

- Reviewer: Jordan (QA Lead)
- File reviewed: `projects/MTTQ/testcases/canh-bao-nghi-trung/.draft_canh-bao-nghi-trung.json`
- Total TCs: 5, kèm 1 charter ET-01
- Date: 2026-10-02
- Overall: **5/10** · 1 Critical · 12 Major · 1 Minor
- Chưa sửa test case. Chờ QA chọn mục.

Nhánh blueprint khớp. Nhánh ⚠0 (DT Q3, BVA Q4) không có test case.

| # | Mức | TC-ID | Kỹ thuật | Vấn đề | Đề xuất sửa thành |
|---|---|---|---|---|---|
| 1 | Critical | INT06_01–05 | EP/EG | Tạo hồ sơ QA-AUTOTEST nhưng không có bước dọn sau case | Thêm ★ Sau case: hủy mọi hồ sơ của case, tick «hiển thị đã xoá/thu hồi», Lọc, xác nhận mất; sót thì CLEANUP_FAILED |
| 2 | Major | INT06_01–05 | EP/EG | Bước 1 chặn vì Q5 dù route `/admin/Petitions/CreateManual` đã có trong kho | Mở route đó; 404 hoặc AccessDenied thì Blocked. Bỏ PENDING Q5 ở bước mở màn |
| 3 | Major | INT06_01–05 | EP | Chỉ điền 3 trường, form còn trường bắt buộc | Điền thêm Đối tượng, Địa bàn, Cấp bằng một bộ cố định dùng chung cho hồ sơ gốc và hồ sơ mới |
| 4 | Major | INT06_01, INT06_04 | EP/EG | Không xử lý hộp thoại «Vẫn tạo hồ sơ này» đã quan sát trong script | Có hộp thoại thì chép nguyên văn rồi bấm «Vẫn tạo hồ sơ này»; INT06_04 nhấp đúp Lưu rồi nhấp đúp nút đó |
| 5 | Major | INT06_01, INT06_02 | EP | Trùng và lệch kỳ vọng cứng của INT-05.3 | Ghi liên quan INT-05.3; lệch thì ghi cả hai mã, không log bug cho tới khi Q1/Q2 chốt |
| 6 | Major | Toàn file | — | Q1–Q7 chưa vào sổ pending; Q4 trùng Q-MTTQ-38 | Gán mã Q-MTTQ nối tiếp; Q4 trỏ Q-MTTQ-38 |
| 7 | Major | INT06_01–05 | EP/EG | Mọi kết quả chỉ ghi nhận, không có sàn chấm được | Thêm sàn: không 5xx, không stack trace, hồ sơ gốc không bị sửa |
| 8 | Major | INT06_02, INT06_03, INT06_05 | EP | «Không trùng cả ba» vẫn cho phép trùng từng phần, lấn nhánh DT đang ⚠0 | Tiên quyết: không hồ sơ nào mang bất kỳ một trong ba giá trị |
| 9 | Major | INT06_03–05 | EP/EG | Thời gian nằm sau ngày chạy 02/10/2026 | Đổi thành 28/09, 29/09, 30/09/2026 |
| 10 | Major | INT06_01–05 | EP | Dữ liệu tiếng Việt không dấu, không có mã lần chạy | Có dấu + hậu tố RUN_ID |
| 11 | Major | INT06_03 | EP | «Rời màn» mơ hồ; tìm hồ sơ trên màn nhập; gắn nhầm Q5 | Rời bằng menu, vào lại CreateManual, tìm ở danh sách |
| 12 | Major | INT06_04 | EG | Không mở Network trước khi bấm lưu | Mở DevTools Network, Preserve log, trước bước lưu; đếm POST |
| 13 | Major | INT06_05 | EG | «Bấm sát nhau» không tái hiện được khi chạy tay | Lưu phiên 1 xong, rồi lưu phiên 2 trên form đã mở từ trước |
| 14 | Minor | INT06_02 | EP | Expected bước 6 là chỉ dẫn, không phải kết quả | Ghi hồ sơ mới có trong danh sách không, và chi tiết có dấu nghi trùng không |

# Tái hiện lỗi Danh sách phiên họp — 23/10/2026

Dấu vân tay: https://hopkhonggiay.ddns.net/admin/meetings · tenant imeeting (2e70243a-2a46-899e-ca27-7dd72a37239e) · alias admin_A, quyền admin · bundle app-JXy6TVHG.js · 2026-10-23 13:57–14:08 UTC+7. Commit backend chưa được cung cấp.

Self-test: 29 đạt, 0 hỏng. Quan sát UI thật bằng Playwright; retries=0. Lượt xem host trước khi QA chuyển tenant không được dùng để kết luận sản phẩm. Không seed dữ liệu.

## HKG_DSP_22 — FAIL, Application Bug

Nguồn kỳ vọng: testcases/testcase_HKG.xlsx, sheet Phiên họp - Danh sách, HKG_DSP_22 bước 5: Lưới tự về trang 1 với 10 dòng, nhãn 1-10 / 10, không hiện trang 2 rỗng.

QA cho phép dùng 11 phiên Chờ duyệt đã chuẩn bị thay cho bước seed trong testcase. Không sửa testcase gốc. Thực thi 1 lượt trên đúng tenant imeeting.

1. Lọc Chờ duyệt: trang 1 có 10 dòng, tổng 11.
2. Sang trang 2: đúng 1 dòng, nhãn 11-11 / 11.
3. Xóa dòng duy nhất, xác nhận Đồng ý.
4. API /api/meeting-config/deletes trả 204. Bảng chuyển nhãn trang 1, 1-10 / 10 nhưng 0 dòng, hiện Trống. Quan sát thêm 4 giây vẫn 0 dòng.
5. F5: bộ lọc Chờ duyệt vẫn còn, bảng hiển thị đủ 10 dòng.

Network lúc 2026-10-23T06:58:00Z: hai GET /odata/Meetings với $top=10, $skip=10, $filter=eStatus eq 1, $orderby=creationTime desc đều trả HTTP 200, @odata.count=10, value có 0 dòng. Sau F5: GET cùng bộ lọc với $skip=0 trả HTTP 200, count=10, value có 10 dòng.

Căn cứ kỹ thuật: nhãn phân trang hiển thị trang 1 nhưng request danh sách vẫn lấy offset của trang 2. Đây là sai lệch trực tiếp quan sát được; chưa kết luận chi tiết mã nguồn frontend. Đã loại trừ dữ liệu thiếu, trang chưa tải xong và lỗi API diện rộng bằng đọc lại và đối chứng F5.

Dòng bị xóa: 9f79243a-8d88-6e60-08ba-59ae606bfb22. Đọc lại OData theo Id trả 200, count=0, value rỗng.

Ảnh: hkg-dsp22-before-delete.png; hkg-dsp22-after-delete-empty.png; hkg-dsp22-after-f5-ten-rows.png. Ảnh chỉ chụp main, không chứa tài khoản ở sidebar.

Đối chứng lịch sử: results/w2-dsp-rest-2026-10-23T04-03-03/RESULT.json có cùng actual 0 dòng dù API còn 10; không nhập lại tổng lịch sử. L-08 / ADO #8317 có triệu chứng tương tự ở Loại phiên họp, khác màn; chưa chứng minh chung nguyên nhân. QA xác nhận tạo bug và sprint ngày 23/10/2026. Đã tạo [ADO #8456](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8456), đính kèm 3 ảnh và đọc lại xác minh.

## Phản ánh tạo mới phải F5 — chưa tái hiện trong luồng đã kiểm

Không đánh PASS cho toàn bộ phản ánh. Chỉ kiểm nhánh Lưu bản nháp → Đóng → danh sách không lọc.

Tạo đúng 1 phiên qua UI: QA-AUTOTEST DSP-CREATE-20261023-1405, loại/phòng fixture sẵn có, ngày 24/10/2026 09:00–10:00, Chủ trì chu_tri và admin_A trong Người tham gia. Lưu trả POST /api/meeting-config HTTP 200 và toast Thêm mới phiên họp thành công, chuyển sang màn cấu hình. Bấm Đóng lúc 14:06:58: GET danh sách $skip=0, không lọc, HTTP 200, count=26, 10 dòng; phiên mới có ngay trước F5. Ảnh hkg-create-list-before-f5.png.

Chưa kiểm các nhánh Gửi Duyệt/Công bố hoặc tạo khi đang ở trang khác. Không suy kết quả này phủ nhận quan sát manual của QA.

## Dữ liệu và giới hạn bằng chứng

Xóa đúng 1 phiên Chờ duyệt theo yêu cầu QA; còn 10 phiên QA chuẩn bị, không dọn các phiên đó. Phiên thăm dò c179243a-98e0-6ab7-2052-ccc0b9e0237b đã dọn: POST deletes 204, đọc lại 200/count=0. Quét prefix QA-AUTOTEST DSP-CREATE-20261023- còn 0. Không seed thêm bộ 11 phiên.

Đã có ảnh, DOM và network metadata. Chưa có video/trace; không xóa thêm dữ liệu QA chỉ để lấy lại video/trace. Không lưu credential, bearer hoặc response chứa thông tin cá nhân vào báo cáo này.

## Bài học

Xác nhận tenant bằng application-configuration có bearer trước khi dùng số liệu. Với lỗi phân trang, ghi cả trang active, số dòng DOM, count và $skip của request; nhãn 1-10 / 10 tự nó không chứng minh bảng đã cập nhật. Khi kiểm tạo mới, ghi rõ bộ lọc, nhánh Lưu/Gửi Duyệt/Công bố và cách quay về danh sách.

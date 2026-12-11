# Quyết định QA đợt xác nhận thứ tư — import Excel

- URL đã bắn vào: https://ubmattran-caobang.ddns.net
- Ngày QA xác nhận: 11/12/2026
- Tài khoản: admin

| Mục | Case | Quyết định QA | Ghi nhận |
|---|---|---|---|
| 1 | TC_IMP_363 | log, gắn vào bug đã có | Gắn vào L-81 · ADO #9200 cùng hiện tượng «Thiếu đơn vị xử lý chính» khi tình trạng «Đã giải quyết tại xã/phường». Ảnh `20261211-W6/TC_IMP_363-xem-truoc.png` đã đính kèm. |
| 2 | TC_IMP_321 | trùng bug đã log, không log mới | QA ngày 11/12/2026: trùng bug, không cần log. Cùng thông báo «Thiếu đơn vị xử lý chính» với L-81 · ADO #9200. |
| 3 | TC_IMP_669 | log bug | L-91 · ADO #9212 · mã NEW được nhận, khi lưu hiện lỗi tiếng Anh. |
| 4 | TC_IMP_793 | PASS | QA chốt PASS ngày 11/12/2026. L-90 · ADO #9210 đã được tạo trước đó theo yêu cầu log. Chưa gỡ khỏi BUG-LIST vì QA chưa yêu cầu đóng ticket. |
| 5 | TC_IMP_799 | kiểm tra trùng, không trùng thì log | Lượt chạy lại file 10000 dòng không trùng bug đã log. Đã log L-92 · ADO #9213. Hiện «Vượt quá số dòng cho phép.» Lượt trước dùng nhầm file 1000 dòng, hiện tượng đó trùng L-85 · ADO #9204. |
| 6 | TC_IMP_805 | check lại | File 1000 dòng, dòng Excel 500 để trống đối tượng. Xem trước tổng 1000 dòng, hợp lệ 999, lỗi 1. Dòng lỗi STT 499 báo «Bạn thuộc đối tượng là bắt buộc». Khi lưu 999 dòng hợp lệ, hiện thông báo tiếng Anh về xung đột dữ liệu. Không tạo hồ sơ. Dọn remain=0. |
| 7 | TC_IMP_806 | check lại | File 1000 dòng, nội dung kiến nghị để trống. Xem trước tổng 1000 dòng, hợp lệ 0, lỗi 1000. Thông báo «Thiếu nội dung kiến nghị». Nút lưu không bấm được. Không tạo hồ sơ. Dọn remain=0. |
| 8 | TC_IMP_849 | bỏ qua | QA yêu cầu bỏ qua ngày 11/12/2026. |
| 9 | TC_IMP_710 | trùng bug đã log | QA ngày 11/12/2026: trùng rồi. Cùng thông báo «Thiếu đơn vị xử lý chính» với L-81 · ADO #9200. Không log mới. |
| 10 | TC_IMP_025 | bỏ qua | QA yêu cầu bỏ qua ngày 11/12/2026. |

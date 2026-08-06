# Current State Audit — trước khi triển khai V4

## Tình trạng project hiện tại

Project đang có bộ code nền từ V3/V3.5 gồm:

- `apps_script/Code.gs`
- `apps_script/Admin.html`
- `apps_script/Dashboard.html`
- `apps_script/MobileForm.html`
- `apps_script/TestRunner.gs`
- `appsscript.json`

Các file giao diện hiện đã có nhiều phần tốt cần giữ lại:

- Theme đỏ/vàng phù hợp MTTQ Cao Bằng.
- MobileForm đã hỗ trợ chọn cấp tỉnh/cấp xã-phường.
- MobileForm đã bỏ trường lĩnh vực để hệ thống gán “Chưa phân loại”.
- Dashboard công khai có filter, biểu đồ, tra cứu mã hồ sơ, không lộ danh tính ẩn danh.
- Admin có đăng nhập, danh sách hồ sơ, chi tiết xử lý, upload nhiều file, báo cáo, quản lý người dùng.
- Có TestRunner cũ để tham khảo.

## Lý do cần xây V4

V4 thay đổi lớn về nghiệp vụ:

- Không còn quy trình MTTQ tự xử lý chính.
- MTTQ các cấp tiếp nhận/phân loại bước 1 theo cấp người dân chọn.
- HĐND cùng cấp phân loại bước 2 và xác định hướng xử lý.
- UBND chỉ tiếp nhận, phân công, xử lý/trả lời.
- UBND tỉnh giao sở/ngành; UBND xã/phường trả lời trực tiếp.
- Báo cáo chính thức chỉ dành cho MTTQ và HĐND các cấp.

## Việc Claude phải làm trước khi sửa

1. Đọc `docs/DAC_TA_V4.docx` và `database/schema_v4.md`.
2. Đối chiếu `Admin.html`, `Dashboard.html`, `MobileForm.html` đang gọi hàm backend nào.
3. Đối chiếu `Code.gs` có đủ hàm frontend đang gọi không.
4. Xác định phần nào giữ lại, phần nào thay mới cho V4.
5. Lập kế hoạch chia giai đoạn, không sửa dồn một lần.

## Rủi ro chính

- Code.gs có thể chưa đồng bộ hoàn toàn với Admin.html.
- Database hiện có thể khác schema V4.
- Nếu đọc toàn bộ sheet liên tục sẽ chậm.
- Nếu dùng nhiều trạng thái hiển thị cho mọi tài khoản sẽ gây rối.
- Nếu báo cáo tự động quét toàn bộ dữ liệu nhiều lần sẽ chậm.

## Nguyên tắc hiệu năng bắt buộc

- Danh sách hồ sơ phải phân trang từ backend.
- Chi tiết hồ sơ chỉ tải khi bấm xem/xử lý.
- Không gọi Google Sheets trong vòng lặp.
- Đọc/ghi sheet theo mảng.
- Cache danh mục `Units`, `Users`, `Categories`, `Status_Config`, `SLA_Config`, `Report_Phrases`.
- Báo cáo dùng `Report_Metrics_Snapshot`.
- Dashboard công khai dùng cache hoặc số liệu tổng hợp ngắn hạn.

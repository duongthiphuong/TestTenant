# HKG — Chạy lại QTP_51 và N6 ngày 16/10/2026

- URL thực tế: https://hopkhonggiay.ddns.net · stag · commit c60b21a · bundle app-DGInWKRp.js.
- Thời điểm: 2026-10-16T07:53:16.309Z → 2026-10-16T07:59:35.682Z · alias admin_A / chu_tri.
- Self-test 29/29; cổng môi trường 11/11 alias, canary tạo/dọn còn 0.
- Phạm vi: đúng QTP_51 và lỗi N6; không mở batch khác, không chạy security hoặc tải lớn.

## Kết quả và phân loại

| Mục | Kết quả | Nhãn | Thực tế |
|---|---|---|---|
| HKG_QTP_51 | FAIL | Application Bug | Sau Từ chối, tài liệu chuyển Bị từ chối; API đọc lại lý do "  QA-AUTOTEST QTP_51 202610161453 thiếu chữ ký  ", vẫn còn hai dấu cách mỗi đầu. |
| HKG_N6 | FAIL | Application Bug | API đơn vị và danh sách quản lý đối chứng HTTP 200; request lấy ứng viên từ popup thật trả 500, 500, 500, 500. Lỗi phản hồi: Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn! |

- Không phát hiện đọc lại kết quả cũ/lời chờ. Hai loại phép đo độc lập: chuỗi lý do so exact và HTTP response thật.
- QTP_51 khớp triệu chứng lượt 16/10 trước, không đổi dụng cụ chấm trim. N6 lượt thăm dò đầu BLOCKED TOOL do nhầm popup với dropdown; giữ riêng, chỉ dùng lượt thay thế có response thật.
- Không gọi Flaky; không có retry tự động.

## Sổ bug và ADO

- Đã ghi L-06, L-07 vào defects/BUG-LIST.md trước khi tạo ADO theo ủy quyền của QA trong lượt này.
- Lần đầu bị HTTP 401 do PAT hết hạn; sau cập nhật credential đã kiểm trùng và tạo [ADO #8312](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8312), [ADO #8313](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8313). Cả hai có ảnh đính kèm, đã đọc lại xác nhận trên ADO.
- Bundle chuẩn bị cục bộ: L-06-bundle.json, L-07-bundle.json; không có secret.

## Bằng chứng và giới hạn

- HKG_QTP_51: results/w4-qtp-a-2026-10-16T07-53-16/BATCH-REPORT.md; Vế lưu lý do tái hiện; chưa khẳng định vế hiển thị lý do ở mọi vai. Bằng chứng hiện có ảnh và giá trị API; chưa có video/Playwright trace.
- HKG_N6: results/recheck-n6-2026-10-16T07-58-41/BATCH-REPORT.md; Kiểm lỗi lấy ứng viên, không phải thực thi toàn bộ LH_64 thêm quản lý. 4 response 500 là request phát từ UI trong một lượt, không phải 4 lần retry testcase.

## Dọn dẹp

- QTP_51: đã xóa phiên và đọc lại còn 0; không có CLEANUP_FAILED.
- N6: không tạo/sửa/xóa người quản lý; đóng popup và browser sau đo.
- Canary môi trường: đọc lại còn 0.

## Bài học

- Popup N6 tên Chọn người quản lý lịch, là bảng có ô tìm kiếm; không phải dropdown ant-select. Chỉ chọn đơn vị thật và ghi request UI, không thay việc đo bằng lỗi selector.
- Credential chỉ lưu trong .env cục bộ được gitignore; không có trong bundle, báo cáo hoặc bug. Sprint current của ADO đã hết hạn tháng 8; hai ticket dùng iteration mặc định.
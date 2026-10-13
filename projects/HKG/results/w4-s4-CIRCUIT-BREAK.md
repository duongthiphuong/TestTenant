# Ngắt mạch — sheet «Trong phiên - Tài liệu» (HKG_TLP_*) · tải tài liệu TRONG PHÒNG

## Dấu vân tay
- URL: https://hopkhonggiay.ddns.net · bundle `app-DGInWKRp.js` · ngày 12/10/2026 ~22:45–22:52 (VN) · alias chu_tri (vào phòng phiên Công bố), admin_A dựng chủ đề
- Bằng chứng: `results/w4-s4-2026-10-12T15-51-43/` (TLP_91, ảnh `HKG_TLP_91__sau-them.png`) và `w4-s4-2026-10-12T15-43-11/` (TLP_64, TLP_85)

## Nguyên nhân chặn
Trong phòng họp, chu_tri bấm «…» ở hàng chủ đề → «Thêm tài liệu» → chọn file: popup «Tải lên tệp» báo **«Không thể tải lên tệp»** cho file PDF hợp lệ 1KB (cũng với docx/xlsx và file 0 byte). Phản hồi `statusCode 415` (`application/problem+json`) và toast **«Chức năng đang phát triển»** (cùng toast xuất hiện khi bấm «Thêm chủ đề» ở đầu panel). Cùng thao tác tải file ở **form «Cập nhật phiên họp»** của admin_A chạy bình thường (TLT_04…).

Phân loại tạm (E-05): **Unknown** — hoặc chức năng thêm tài liệu trong phòng chưa hoàn thiện («đang phát triển»), hoặc lỗi Application Bug. Cần Dev/BA xác nhận. **Không log bug (H-02).** Chưa loại trừ hẳn lỗi do cách chọn file tự động (Playwright `setInputFiles`) — QA nên thử tay một lần.

Đã xác nhận độc lập: 4 lượt (TLP_64, TLP_85, TLP_91 + lần dò đầu), cùng triệu chứng.

## Hệ quả — case KHÔNG chạy cho tới khi gỡ được nguyên nhân (blockedCause = ENV/FEATURE)
Mọi case cần chu_tri / thu_ky / thanh_vien / ho_tro **thêm tài liệu trong phòng** để dựng tiền điều kiện hoặc để chấm: TLP_53–59, 61–70, 71, 73, 76–78, 81–92, 94–99, 101–103, 107, 139 (và các case của sheet «Ghi chú & Tài liệu cá nhân» dùng đường này).
Ngoài ra «Thêm chủ đề» ở đầu panel trong phòng → «Chức năng đang phát triển»: TLP_104–108 (chu_tri thêm/sửa/xóa chủ đề trong phòng) → BLOCKED(FEATURE).

## Vẫn chạy được ngay khi site lên lại (tiên quyết dựng bằng form admin)
Xem tài liệu theo vai ở màn chờ, tìm kiếm cây, tải xuống/Xem/Thêm vào thư viện cá nhân, lọc theo trạng thái, hiển thị theo quyền truy cập.

## Sự cố môi trường kèm theo
Sau 22:52 (VN) site `hopkhonggiay.ddns.net` ngừng phản hồi (curl timeout / HTTP 000) suốt ≥8 phút khi thử lại (01:42–01:50 theo giờ máy). Cổng môi trường KHÔNG ĐẠT → dừng, chưa chạy tiếp. Cần quét `QA-AUTOTEST TLP_` khi site lên lại (các lượt gần nhất đều đã tự dọn, chưa xác nhận lại).

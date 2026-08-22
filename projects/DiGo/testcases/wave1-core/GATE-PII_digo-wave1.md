# [GATE-PII] Cổng vệ sinh evidence — DiGo Wave 1

> Tách khỏi bộ TC sản phẩm (Jordan #23). Chạy trong quy trình `run-tc`, **không** tính vào ma trận phủ / số bug sản phẩm.

Sau các case UC-09 (W1_31, W1_32) và mọi case có ảnh:

1. Rà lại ảnh/log vừa thu
2. Mở lần lượt từng ảnh — xác nhận không có số ĐD, địa chỉ đầy đủ, tên hộ chính sách
3. Xoá/che nếu lỡ chụp trước khi lưu vào file kết quả

**Kết luận:** Evidence sạch alias. Vi phạm = Failed **quy trình QA** (D-03), không log bug sản phẩm.

# Dọn lại sau CLEANUP_FAILED tại TC_IMP_766

- URL đã bắn vào: https://ubmattran-caobang.ddns.net
- Thời điểm dọn lại: 2026-12-11 khoảng 15:56 (UTC+7)
- Tài khoản: admin
- Hồ sơ còn lại: `KN-20261211-31D779E1`, nội dung `QA-AUTOTEST Hồ sơ MTTQ tỉnh tiếp nhận`, trạng thái NEW, bước B2
- Lần dọn trong case: soft-delete không xác nhận được là đã mất, `remain` = 1
- Lần dọn lại: `POST /api/app/petition/{id}/soft-delete` trả HTTP 204
- Đọc lại: HTTP 200, `isDeleted` = true
- Các hồ sơ `QA-AUTOTEST` còn hiện trên danh sách lúc đọc lại thuộc lượt hoàn thành đơn vị phối hợp (`INT04_`) hoặc dữ liệu cũ đã có từ trước, không phải hồ sơ sót của case import này

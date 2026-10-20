# Đối chiếu FAIL trước log #13–#22

URL https://hopkhonggiay.ddns.net · bundle https://hopkhonggiay.ddns.net/assets/app-DGInWKRp.js · 2026-10-19T05:19:29.791Z → 2026-10-19T05:20:52.797Z · alias admin_A, chu_tri · self-test 29/29.

- HKG_PLQ_17: PASS · projects/HKG/results/confirm-plq-20261019-1792387169790/PLQ_17.png · cleanup đọc lại 0
- HKG_PLQ_20: PASS · projects/HKG/results/confirm-plq-20261019-1792387169790/PLQ_20.png · cleanup đọc lại 0
- HKG_PLQ_24: PASS · projects/HKG/results/confirm-plq-20261019-1792387169790/PLQ_24.png · cleanup đọc lại 0
- HKG_PLQ_31: PASS · projects/HKG/results/confirm-plq-20261019-1792387169790/PLQ_31.png · cleanup đọc lại 0
- HKG_PLQ_32: BLOCKED · locator.click: Timeout 30000ms exceeded.
Call log:
[2m  - waiting for getByRole('button', { name: 'Tìm kiếm nâng cao' })[22m
 · cleanup đọc lại 0

Giới hạn: PLQ_31 chỉ đối chứng phần đổi trạng thái gây FAIL; không tuyên bố chạy đủ bộ lọc kết hợp. PLQ_32 BLOCKED TOOL ở nút lọc aria-label khác; không dùng lượt BLOCKED này để phủ nhận hay thay FAIL lịch sử. Không sửa TC/workbook/verdict lịch sử.
Quét cuối: HTTP 200 · còn 0 phiếu.
Bài học: chờ spinner tắt rồi mới đếm; multi-select phải bỏ giá trị cũ trước khi assert một trạng thái.
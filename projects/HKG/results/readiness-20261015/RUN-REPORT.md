> Mốc lịch sử — xem sổ trạng thái hiện tại: [RUN-STATUS](../RUN-STATUS.md). Không dùng tổng tại mốc này làm số case chưa chạy hiện tại.

# Tiến độ chạy các lô đã đủ điều kiện HKG

URL thực tế: https://hopkhonggiay.ddns.net · repo f3dd38e · FE app-DGInWKRp.js · 2026-10-16T08:06:38.106Z · alias admin_A và các alias QA trong từng kết quả.

Đã dừng ngày 16/10/2026 theo yêu cầu QA; không còn runner sống. Số dưới đây chỉ gồm kết quả đủ bằng chứng và cleanup, không phải toàn bộ HKG. Xem ../resume-20261016/BATCH-REPORT.md.

## Kết quả đã ghi workbook

- PASS: 126
- BLOCKED: 59
- FAIL: 39
- OBSERVED: 7
- RECORDED: 15
- Tổng ID hợp lệ: 246; trong nhóm 493: 42.

## Các lô

| Lô | Số ID chọn | Runner |
|---|---:|---|
| TSP dữ liệu và form | 75 | run-w2-tsp-rest.js |
| PLP theo dữ liệu đã xác minh | 55 | run-ready-wave5-20261015.js |
| PLQ theo dữ liệu đã xác minh | 79 | run-ready-wave5-20261015.js |
| PLB theo dữ liệu đã xác minh | 57 | run-ready-wave5-20261015.js |
| TVT thư viện cá nhân và chia sẻ | 54 | run-wave6-tvt-p2.js |
| DSP từ 493 | 48 | run-ready-dsp-20261015.js |
| VDP từ 493 | 13 | run-w2-vdp-rest.js |
| TLC từ 493 | 20 | run-w4-tlc-rest.js |
| QTP 01–55 đo lại | 48 | run-ready-qtp-a-20261015.js |
| QTP 56–106 đo lại | 31 | run-ready-qtp-b-20261015.js |
| KL phiên trong khung giờ hiện tại | 3 | run-w6-kl-rest.js |
| PLQ đo lại sau sửa dụng cụ | 79 | run-ready-wave5-20261015.js |
| PLP các nhánh độc lập còn đủ dữ liệu | 13 | run-ready-wave5-20261015.js |
| MP quyền lẻ đã seed | 3 | run-ready-mp-split.js |
| TSP sửa/sao chép độc lập | 10 | execute-tsp-edit-ready-queue.js |
| TVT 7 case có dữ liệu, bổ sung replay | 7 | run-ready-tvt-functional.js |
| DSP tìm kiếm/phân trang sau sửa dụng cụ | 17 | run-ready-dsp-ui-20261015.js |
| TSP phép đo đầy đủ 35 | 1 | run-ready-tsp-refined.js |
| TSP phép đo đầy đủ 68 | 1 | run-ready-tsp-refined.js |
| TSP phép đo đầy đủ 140 | 1 | run-ready-tsp-refined.js |
| TSP phép đo đầy đủ 146 | 1 | run-ready-tsp-refined.js |
| TSP phép đo đầy đủ 148 | 1 | run-ready-tsp-refined.js |
| SDC_96 seed giờ hiện tại và bắt đầu thật | 1 | run-ready-sdc-20261015.js |
| SDC popup và lưu sơ đồ từ 493 | 34 | run-ready-sdc-20261015.js |

Các lô đo lại có thể trùng ID, không cộng số dòng lô thành số testcase. Kết quả INVALIDATED không được dùng vào tổng hợp.

## Trạng thái hàng đợi

### QUEUE-STATE.json
- PLP theo dữ liệu đã xác minh: FINISHED (55 ID)
- PLQ theo dữ liệu đã xác minh: FINISHED (79 ID)
- PLB theo dữ liệu đã xác minh: FINISHED (57 ID)
Đã đóng hàng đợi 2026-10-15T12:09:39.742Z

### UNKNOWN-QUEUE-STATE.json
- DSP từ 493: FINISHED (48 ID)
- VDP từ 493: FINISHED (13 ID)
- TLC từ 493: FINISHED (20 ID)
- QTP 01–55 đo lại: FINISHED (48 ID)
- QTP 56–106 đo lại: SELFTEST_FAILED (31 ID)
Đã đóng hàng đợi 2026-10-15T12:49:15.653Z

### REMEASURE-QUEUE-STATE.json
- PLQ đo lại sau sửa dụng cụ: INTERRUPTED_RECOVERED (79 ID)
Đang mở hàng đợi

### TSP-EDIT-QUEUE-STATE.json
- HKG_TSP_93: FINISHED
- HKG_TSP_136: FINISHED
- HKG_TSP_140: FINISHED
- HKG_TSP_141: FINISHED
- HKG_TSP_142: FINISHED
- HKG_TSP_143: FINISHED
- HKG_TSP_146: FINISHED
- HKG_TSP_147: FINISHED
- HKG_TSP_148: FINISHED
- HKG_TSP_157: FINISHED
Đã đóng hàng đợi 2026-10-15T11:54:26.427Z

### TVT-FUNCTIONAL-QUEUE-STATE.json
- TVT 7 case có dữ liệu, bổ sung replay: FINISHED (7 ID)
Đã đóng hàng đợi 2026-10-15T12:13:02.794Z

### POST-FUNCTIONAL-QUEUE-STATE.json
- DSP tìm kiếm/phân trang sau sửa dụng cụ: FINISHED (17 ID)
- TSP phép đo đầy đủ 35: FINISHED (1 ID)
- TSP phép đo đầy đủ 68: FINISHED (1 ID)
- TSP phép đo đầy đủ 140: FINISHED (1 ID)
- TSP phép đo đầy đủ 146: FINISHED (1 ID)
- TSP phép đo đầy đủ 148: FINISHED (1 ID)
Đã đóng hàng đợi 2026-10-15T12:38:06.601Z

### SDC-READY-QUEUE-STATE.json
- SDC_96 seed giờ hiện tại và bắt đầu thật: FINISHED (1 ID)
- SDC popup và lưu sơ đồ từ 493: INTERRUPTED_RECOVERED (34 ID)
Đang mở hàng đợi

## Điều kiện đã gỡ

- Phiên KL seed bắt đầu trước hiện tại 5 phút, công bố → vào phòng → Bắt đầu; xác nhận Đang diễn ra. KL_04/09/13 PASS; dọn phiên còn 0.
- Pool 15 user và nhóm 2 người đã thực thi TSP_104/TSP_162; bộ đếm thẻ được sửa theo DOM thật.
- User quyền lẻ đã chạy MP_04/05/06 qua UI, mẫu được dọn và đọc lại.
- Thư viện đang chạy theo từng case, fixture tạo trong case được dọn riêng.

## Giới hạn và phần để sau

- Security và tải lớn tiếp tục ngoài lô. Hộp thư GME_109, TLT_52 hết hạn, các nhánh chưa có handler và luồng ủy quyền còn chặn giữ theo báo cáo readiness.
- Không tìm được verdict cũ hợp lệ để tự phục hồi cho 493; trạng thái mới trong sổ này đến từ thực thi mới, không suy từ tên script/ảnh.
- Có lỗi dụng cụ đã hủy kết quả (selector đếm thẻ, ảnh che quá rộng, bộ kiểm vệ sinh cấu trúc). Hồ sơ giữ nguyên cảnh báo; chỉ lấy lượt thay thế hợp lệ.
- FAIL là Potential Failure; chưa tạo ticket. Không gọi Flaky chỉ từ khác kết quả giữa các phiên bản dụng cụ.

[Sổ từng ID 827 case](LIVE-CASE-LEDGER.csv) · [Kết quả đã đồng bộ](RUN-SYNC.json) · [Kế hoạch lô](RUN-PLAN.json) · [Điều kiện và lý do gốc](READINESS-REPORT.md)
# PLP50 — việc thực thi còn lại

- Handler đã sửa và chạy UI: PLP_17 PASS (hai nhóm đúng control, X/Backspace); PLP_21 PASS (tắt đồng bộ, thêm Chủ trì và Thành viên thủ công, lưu thành công).
- **Q-HKG-273 đã chốt D-121 (07/12/2026):** gắn phiếu ND1 + Lưu → `Nơi sử dụng` vẫn **«Độc lập»**. PLP_05/14 khớp readback cũ → PASS; không log bug.
- PLP_07: tạo G2 qua UI, PUT 200 nhưng readback vẫn `Độc lập`, nên BLOCKED ở tiền điều kiện gắn phiên khác.
- PLP_32: thao tác tạo phiếu không có toast thành công, PUT cập nhật phiên trả HTTP 502, không có phiếu ND1 để xóa; BLOCKED, đã dọn sạch.
- PLP_10 còn FAIL/Environment Issue do `ERR_QUIC_PROTOCOL_ERROR`; 37 case vẫn chưa có kết quả hợp lệ. Không tính các lô INVALIDATED.
- Bằng chứng và fingerprint: [báo cáo gộp](../results/plp50-check-20261021/BATCH-REPORT.md), [HANDLER-AUDIT](../results/plp50-check-20261021/HANDLER-AUDIT.json). Tất cả lượt mới đều cleanup còn 0.
- Việc tiếp theo: Dev/hạ tầng điều tra riêng PUT 502/QUIC; automation tiếp tục từng handler còn thiếu.

- PLP_03: lượt xác minh mới dừng ở cổng đăng nhập admin_A/chu_tri timeout; không có kết quả testcase.

## Nhật ký các lượt chạy tiếp theo

- `w5-plp-2026-10-21T09-39-18`: dừng tại cổng đăng nhập do timeout khi điền form; không có verdict.
- [Lượt `w5-plp-2026-10-21T10-11-35`](../results/w5-plp-2026-10-21T10-11-35/BATCH-REPORT.md): bị INVALIDATED do kiểm vệ sinh phát hiện `parts` của các case liền nhau giống hệt; runner ngắt mạch khi lưu phiên không gắn phiếu. Không dùng verdict trong lượt này.
- [Lượt `w5-plp-2026-10-21T10-34-19`](../results/w5-plp-2026-10-21T10-34-19/BATCH-REPORT.md): chạy bù danh sách PLP_39–45, 49–50, 52–54, 56–57, 57b, 61, 64–65; bị INVALIDATED vì cùng lỗi vệ sinh và ngắt mạch do gắn phiếu thất bại. PLP_53/54/56/57/61/64/65 không được thực thi sau ngắt mạch; PLP_57b chưa có handler. Không nhập kết quả lượt này vào số liệu hợp lệ. [Lý do ngắt mạch](../results/w5-plp-2026-10-21T10-34-19/CIRCUIT-BREAK.md).
- Cả hai lượt INVALIDATED có final sweep xác nhận phiếu còn 0, phiên còn 0. Trước khi chạy bù tiếp: sửa phép kiểm vệ sinh để kiểm tra dữ liệu quan sát thực tế thay vì chỉ so mảng tóm tắt `parts`, đồng thời điều tra lỗi lưu/gắn phiếu. 37 ID vẫn chưa có kết quả hợp lệ.


# CASE-LIST đề xuất / đã siết — miss bug khi demo 29/10/2026

Nguồn: QA nói miệng khi seed/demo phiên · đã log L-124…L-129 (+ L-92 nhánh 1 tab).
Mục tiêu: lần sau `run-tc` / headed không miss cùng lớp lỗi.

| # | Case | Thay đổi | Defect |
|---|---|---|---|
| 1 | `HKG_TSP_82` | Kỳ vọng cứng: chỉ 1 Chủ trì; ≥2 → Failed | L-124/#8535 · D-72 |
| 2 | `HKG_TSP_88` | Kỳ vọng: được chọn nhiều Thư ký (≥2 giữ đủ) — **D-104**; UI hiện chỉ 1 → **L-145 / #8761** | D-104 · L-145/#8761 |
| 3 | `HKG_TSP_135` | Sau Lưu/đóng form: lưới đổi **không F5** | L-92/#8480 |
| 4 | `HKG_TSP_142` | Tab 2 phải báo tải lại / xung đột | L-92/#8480 |
| 5 | `HKG_DHP_51` / `59` / `111` | Assert đổi trạng thái + HTTP ≠ 4xx khi điểm danh hộ / báo vắng hộ | L-125/#8536 |
| 6 | `HKG_DHP_60` | Kết thúc điểm danh: HTTP 2xx (không 403) | L-127/#8539 |
| 7 | `HKG_DHP_113` | **Mới** — `thu_ky` Kết thúc điểm danh không 403 | L-127/#8539 |
| 8 | `HKG_DHP_94` | `thanh_vien` không thấy nút Điểm danh/Báo vắng hộ trên dòng người khác | L-126/#8537 |
| 9 | `HKG_DBP_56` | Chữ [Từ chối]/lý do **bôi đỏ** | L-129/#8541 |
| 10 | `HKG_PLP_66` | **Mới** — tạo thêm biểu quyết trong phiên Đang diễn ra, không «xem lại nội dung» | L-128/#8540 |

Đã ghi vào `tc-data` (`tsp.js`, `dhp.js`, `dbp.js`, `plp-b.js`). Xuất lại Excel khi cần đồng bộ workbook.

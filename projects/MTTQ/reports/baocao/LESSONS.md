# Bài học UI — MTTQ Báo cáo (RPT)

Nguồn: các phiên chạy headed 2026-08-11 → 2026-08-12. Mỗi lần chạy nhìn thấy control mới → ghi vào đây rồi bổ sung CASE-LIST.

| # | Quan sát UI | Case | Trạng thái |
|---|---|---|---|
| L1 | Modal Gửi: chọn Đơn vị nhận (multi), click ngoài dropdown, Gửi → popup Đồng ý | RPT-01.3 | đã có |
| L2 | Modal Thu hồi: bắt buộc Lý do + «Thu hồi tất cả chưa đọc» | RPT-01.4 | đã có |
| L3 | Dấu vết thu hồi chỉ chắc trên **Tra cứu** + tick «Hiển thị báo cáo đã xóa/thu hồi» + Lọc; Trạng thái = `Đã thu hồi` | RPT-01.13 | đã thêm CASE-LIST |
| L4 | Form cho chọn **nhiều** đơn vị nhận, không chỉ HĐND | RPT-01.11 | **PASS** 2026-08-12 (confirm «2 đơn vị»; B+C thấy đến) |
| L5 | Chi tiết: `Xem phụ lục chi tiết`, `Xem danh sách đơn vị đã gửi`, `Gửi thêm đơn vị`, `Tải xuống` | RPT-01.12 | **PASS** 2026-08-12 (đã click các nút phụ) |
| L6 | Thủ công/upload từ chối `.txt` — cần định dạng được phép | hỏi mở | chưa chốt |
| L7 | Nút Tải xuống trên Chi tiết; Excel có thể không có trong menu | RPT-01.8 | đang FAIL Excel |

## Việc runner phải làm (đã gắn)

1. **Sau mỗi case** `run-rpt.js` → `cleanupReportsViaApi` (trừ `MTTQ_SKIP_CLEANUP=1`)
2. Cuối batch → `cleanup-rpt.js --confirm` (cùng API)
3. Endpoint: `POST /api/app/report/{id}/hard-delete` · `.../recall` · `.../soft-delete`

| Trạng thái | API | Kết quả đã chứng minh |
|---|---|---|
| DRAFT chưa gửi | hard-delete | 204 |
| SENT còn UNREAD | recall → soft-delete | 200 → 204 |
| RECALLED | soft-delete | 204 |
| SENT đã READ / COMPLETED/DONE | — | **403** — không xóa được (UI cũng không) |

## Kết quả dọn API 2026-08-12

| | Số |
|---|---|
| Đã xóa API (hard/recall+soft) | **45** (+2 nháp admin) |
| Stuck ACTIVE (đã đọc/COMPLETED) | **3** — hiện mọi tab |
| Soft-delete «Đã hủy» | vẫn thấy khi tick **Hiển thị báo cáo đã xóa/thu hồi** (`IncludeRecalled=true`) |

### Vì sao UI trông như “còn rất nhiều”

1. **Cùng ID lặp nhiều tab** (Báo cáo đến / đi / Tra cứu / own) — không phải N bản khác nhau.
2. **Cờ Tra cứu bật** → API `includeRecalled=true` trả thêm bản đã soft-delete (`Đã hủy`). Soft-delete **không** hard-purge; không có API xóa hẳn sau khi đã gửi.
3. Prefix thật là `QA-AUTOTEST` (gạch ngang), không phải `QA_AUTOTEST`.

→ Tra cứu **tắt cờ** + Lọc `QA-AUTOTEST` ≈ chỉ còn 3 bản stuck. Case không bắt buộc nhánh đã đọc thì đừng mark-read.

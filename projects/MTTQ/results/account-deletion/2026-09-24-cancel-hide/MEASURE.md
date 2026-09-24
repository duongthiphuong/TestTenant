# Đo: Hủy YC → ẩn khỏi list?

| Mục | Giá trị |
|---|---|
| URL | `https://ubmattran-caobang.ddns.net` |
| Citizen | `QA-AUTOTEST-ADR574420` (tạo tạm — `trang` đã bị xóa khỏi identity) |
| Mark | `QA-AUTOTEST-ADR-CANCEL-1790241606886` |
| Thời điểm | 2026-09-24T09:20:06.886Z |
| Kỳ vọng (chốt BA) | User hủy → **không** hiển thị trong list nữa |
| **Kết quả** | **FAIL** |

## Kết quả đo

| Kiểm | Trước hủy | Sau hủy |
|---|---|---|
| API list mặc định | Pending có mặt | **Vẫn có mặt** · `Cancelled` (status=3) |
| GET by id | — | `Cancelled` (http 200) |
| Admin UI «Tất cả» + Tìm | Hiện «Chờ xử lý» | **Vẫn hiện** dòng · trạng thái **Đã hủy** |
| Citizen sau hủy | — | Toast «Đã hủy…» · hiện lại «Tiếp tục» |

## Kết luận so với chốt BA

- Hủy **đã chạy** (Pending → Cancelled) — khác ADR_18 lần trước (khi đó hủy không đổi status).
- Nhưng record **vẫn nằm trong list mặc định / «Tất cả»** → **không đúng** chốt «hủy thì không hiển thị trong list nữa».

Evidence: `results/account-deletion/2026-09-24-cancel-hide/evidence/`  
(`02-admin-before-cancel` · `05-admin-after-cancel-search-mark` · `06-admin-after-cancel-user`)

Cleanup: đã DELETE ADR + DELETE user QA-AUTOTEST-ADR574420 (verify list rỗng · user gone).

# Run ADR — Yêu cầu xóa tài khoản

| URL | `https://ubmattran-caobang.ddns.net` |
| Citizen | `trang` (alias) |
| Mark | `QA-AUTOTEST-ADR-1790237458301` |
| Thời điểm | 2026-09-24T08:13:28.121Z |
| **PASS 12 · FAIL 1 · BLOCKED 0** | |

| ID | Kết quả | Ghi chú |
|---|---|---|
| ADR_01 | **PASS** | Bước 1 anon: xóa/giữ + CTA đăng nhập |
| ADR_12 | **PASS** | Anon → https://ubmattran-caobang.ddns.net/admin/Account/Login?ReturnUrl=%2FAccountDeletionRequests |
| ADR_19 | **PASS** | admin vào được list |
| ADR_20 | **PASS** | MTTQ bị chặn: https://ubmattran-caobang.ddns.net/admin/Account/Login?ReturnUrl=%2FAccountDeletionRequests |
| ADR_11 | **PASS** | Có Tìm/Làm mới/Xem/Xóa YC |
| ADR_02 | **PASS** | Sau login vào bước 2 xác nhận |
| ADR_05 | **PASS** | Không tick → chặn gửi |
| ADR_03 | **PASS** | Gửi YC OK → Pending UI |
| ADR_03b | **PASS** | API Pending id=3a23e4a5-5f12-034f-8805-60ad6d59e4a3 |
| ADR_06 | **PASS** | Tìm «trang» ra dòng |
| ADR_09 | **PASS** | Lọc Chờ xử lý · thấy user=true |
| ADR_18 | **FAIL** | Lần 1: hủy không đổi status. **Remeasure 16:20** (`cancel-hide/`): hủy → `Cancelled` nhưng **vẫn hiện list «Tất cả»** — lệch D-ADR-01 |
| ADR_13 | **PASS** | PUT reject → Rejected (http 200) |

## FAIL nghi bug (chờ QA xác nhận trước khi log ADO — H-02)

- **ADR_18 / D-ADR-01**: User hủy → status `Cancelled` OK, nhưng record **vẫn hiển thị** trong list Admin «Tất cả» + API mặc định. Evidence: `results/account-deletion/2026-09-24-cancel-hide/`.

Cleanup lần chạy ADR: Reject Pending. Remeasure: DELETE ADR + DELETE fixture QA.
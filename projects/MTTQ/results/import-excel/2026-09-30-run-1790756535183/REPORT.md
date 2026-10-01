# Import Excel — 1790756535183

| | |
|---|---|
| URL | `https://ubmattran-caobang.ddns.net/admin/Petitions/Import` |
| Thời điểm | 2026-09-30T08:22:15.881Z |
| Tài khoản | admin_A |
| Tiền tố | `QA-AUTOTEST-IMP-1790756535183` và `QA-AUTOTEST-IMP-FIN-1790756727005` |
| Self-test mẫu | ĐẠT — 3 sheet, 20 cột |
| Dọn | Danh sách đang dùng không còn hồ sơ tiền tố. Hai mã đã xóa mềm (`isDeleted=true`): `KN-20260930-E3571370`, `KN-20260930-121C181B` |

**PASS 16 · FAIL 0 · BLOCKED 0**

| ID | Kết quả | Ghi chú |
|---|---|---|
| IMP_01 | **PASS** | File `HoSo_Import_V4…xlsx` · sheet HoSo_Import, TinhHuong_Mau, DanhMuc · 20 cột khớp |
| IMP_02 | **PASS** | Có câu «Chỉ nhận .xlsx, tối đa 200 MB.» |
| IMP_03 | **PASS** | Xem trước: Tổng 1 dòng — hợp lệ 1 — lỗi 0. Nút Lưu bật |
| IMP_04 | **PASS** | Lưu + Đồng ý tạo `KN-20260930-E3571370` |
| IMP_05 | **PASS** | Cụm tiếng Việt có dấu còn trong chi tiết |
| IMP_06 | **PASS** | Field `content` dài đúng 501 ký tự |
| IMP_07 | **PASS** | Field `proposal` tách khỏi `content` |
| IMP_08 | **PASS** | SĐT seed còn số 0 đầu |
| IMP_09 | **PASS** | Trạng thái `PUBLIC_DONE` |
| IMP_10 | **PASS** | Xã ngoài danh mục: «Không tìm thấy đơn vị thụ lý» · hợp lệ 0 — lỗi 1. Không lưu |
| IMP_11 | **PASS** | Tổng 2 dòng — hợp lệ 1 — lỗi 1. Lưu tạo đúng 1 hồ sơ `KN-20260930-121C181B`, rồi đã xóa |
| IMP_12 | **PASS** | File .txt không 5xx, không thành dòng hợp lệ |
| IMP_13 | **PASS** | File chỉ header: Tổng 0 dòng — hợp lệ 0 — lỗi 0, không 5xx |
| IMP_14 | **PASS** | Xem trước rồi không Lưu — không có hồ sơ NOSAVE |
| IMP_15 | **PASS** | Bấm Xóa trên dòng xem trước → Tổng 0 dòng. Lưu sau đó không tạo hồ sơ |
| IMP_16 | **PASS** | Lịch sử có «Tiếp nhận hồ sơ tại cấp xã/phường (import)» |

Ảnh và JSON nằm trong `evidence/`.

# Kết quả chạy case phân quyền — MTTQ Cao Bằng

Ngày: 2026-08-17 07:53 · Môi trường: `https://ubmattran-caobang.ddns.net`
Nguồn case: `../testcase/testcase.md` (nhóm PQ) · Chạy bởi: `phanquyen/script/run-cases.js` (chỉ đọc)

**PASS 10 · FAIL 4 · BLOCKED 7** trên tổng 21 case

## Tổng hợp

| Case | Ưu tiên | Loại | Tên | Kết quả |
|---|---|---|---|---|
| `PQ-05.6` | P0 | Security | Cổng quản trị không cho đăng ký tài khoản tự phục vụ | ✓ PASS |
| `PQ-04.3` | P0 | Security | Tài khoản không vai trò bị chặn sạch (fail-closed, không fail-open) | ✓ PASS |
| `PQ-05.5` | P1 | Security | Endpoint đọc ma trận quyền được bảo vệ khỏi tài khoản thường | ✓ PASS |
| `PQ-05.7` | P0 | Security | Cấu hình quy trình và quản trị CHỈ dành cho super admin | ✓ PASS |
| `PQ-05.8` | P1 | Security | Trang Cài đặt hệ thống chỉ super admin — quét TOÀN BỘ tài khoản | ✓ PASS |
| `PQ-01.2` | P0 | Security | Super admin có đủ quyền thao tác nghiệp vụ (hủy · công khai · chuyển quy trình) | **✗ FAIL** |
| `PQ-05.9` | P0 | Security | CHỈ super admin quản lý được người dùng — quét TOÀN BỘ tài khoản | **✗ FAIL** |
| `PQ-05.11` | P0 | Functional | Mọi vai trò nghiệp vụ thấy CÙNG một bộ màn hình (không phân biệt cấp) | ✓ PASS |
| `PQ-05.12` | P0 | Functional | Menu khớp với màn thực sự vào được (không thiếu, không thừa) | ✓ PASS |
| `PQ-03.1` | P0 | Security | Cùng vai trò khác đơn vị → tập hồ sơ không giao nhau | ✓ PASS |
| `PQ-03.2` | P1 | Security | Bộ lọc "Đơn vị xử lý" chỉ liệt kê đơn vị trong phạm vi truy cập | **✗ FAIL** |
| `PQ-03.4` | P1 | Security | VIEWER_TINH và VIEWER_DON_VI như nhau, và đều chỉ đọc | **✗ FAIL** |
| `PQ-03.5` | P1 | Functional | Sở/ngành THẤY được hồ sơ được giao cho mình (không phải màn trắng) | · BLOCKED |
| `PQ-01.6` | P0 | Security | CHỈ MTTQ tạo được hồ sơ kiến nghị — HĐND/UBND/Sở-ngành bị chặn | ✓ PASS |
| `PQ-01.7` | P0 | Functional | Sở/ngành được lập báo cáo (dù KHÔNG được tạo hồ sơ) | ✓ PASS |
| `PQ-06.9` | P0 | Security | Đơn vị phối hợp chỉ cập nhật tiến độ + thêm file — KHÔNG công khai/hủy/chuyển QT | · BLOCKED |
| `PQ-06.4` | P0 | Functional | Đơn vị đã chuyển hồ sơ đi vẫn XEM được (chế độ Theo dõi) | · BLOCKED |
| `PQ-06.7` | P0 | Security | Đơn vị chỉ theo dõi KHÔNG có chức năng ghi nào trên hồ sơ | · BLOCKED |
| `PQ-06.8` | P1 | Functional | Đơn vị đang giữ có đủ nút Hủy tiếp nhận · Giao phối hợp · Chuyển quy trình | · BLOCKED |
| `PQ-06.10` | P0 | Security | Toggle "Công khai hồ sơ": chỉ đơn vị đang giữ, và super admin thì LUÔN có | · BLOCKED |
| `PQ-06.5` | P1 | Functional | Đường tắt bỏ bước chỉ được là "Trả kết quả" theo R-15 | · BLOCKED |

## Case FAIL — chi tiết để log lỗi

### `PQ-01.2` · Super admin có đủ quyền thao tác nghiệp vụ (hủy · công khai · chuyển quy trình)

- **Ưu tiên:** P0 · **Loại:** Security
- **Kỳ vọng:** R-06 (chốt 2026-08-11): ADMIN_SUPER được cấp cả 3 quyền Hủy hồ sơ · Công khai hồ sơ · Chuyển quy trình
- **Thực tế:** thiếu 3/3 quyền: Hủy hồ sơ (không tìm thấy trong ma trận), Công khai hồ sơ (không tìm thấy trong ma trận), Chuyển quy trình (không tìm thấy trong ma trận) — đây là LỖI cần sửa, không còn là câu hỏi mở
- **Bằng chứng:** `đọc từ PermissionManagementModal của ADMIN_SUPER`

### `PQ-05.9` · CHỈ super admin quản lý được người dùng — quét TOÀN BỘ tài khoản

- **Ưu tiên:** P0 · **Loại:** Security
- **Kỳ vọng:** R-07: không tài khoản nào ngoài ADMIN_SUPER vào được màn Người dùng / Vai trò
- **Thực tế:** 2/20 tài khoản vào được
- **Bằng chứng:** `QA-AT-admin-hdnd → /admin/Identity/Users · QA-AT-admin-ubnd → /admin/Identity/Users`

### `PQ-03.2` · Bộ lọc "Đơn vị xử lý" chỉ liệt kê đơn vị trong phạm vi truy cập

- **Ưu tiên:** P1 · **Loại:** Security
- **Kỳ vọng:** Dropdown chỉ có đơn vị trong phạm vi, không phải toàn bộ cây đơn vị
- **Thực tế:** liệt kê 186 đơn vị trong khi tài khoản chỉ thấy 0 hồ sơ
- **Bằng chứng:** `soDonViTrongDropdown=186`

### `PQ-03.4` · VIEWER_TINH và VIEWER_DON_VI như nhau, và đều chỉ đọc

- **Ưu tiên:** P1 · **Loại:** Security
- **Kỳ vọng:** R-10: hai vai trò cùng phạm vi; và cả hai chỉ đọc (không có nút Thêm/Import)
- **Thực tế:** phạm vi khác nhau (646 vs 1)
- **Bằng chứng:** `TINH=646 hồ sơ (nút ghi: false) · DON_VI=1 hồ sơ (nút ghi: false)`


## Case BLOCKED — thiếu tiền điều kiện, KHÔNG kết luận

| Case | Lý do |
|---|---|
| `PQ-03.5` | mọi tài khoản Sở đều thấy 0 hồ sơ — chưa phân biệt được "chưa được giao" với lỗi phạm vi; giao phối hợp cho một Sở rồi chạy lại (songanh=0 hồ sơ · so-congthuong=0 hồ sơ · so-giaoduc=0 hồ sơ) |
| `PQ-06.9` | chưa có hồ sơ test — chạy fixture-petitions.js |
| `PQ-06.4` | mọi đơn vị đều Following=0 — chưa có hồ sơ đã chuyển đi để kiểm (QA-AT-mttq-tinh: Following=0 · QA-AT-ubnd-tinh: Following=0) |
| `PQ-06.7` | chưa có hồ sơ test |
| `PQ-06.8` | chưa có hồ sơ test |
| `PQ-06.10` | chưa có hồ sơ test |
| `PQ-06.5` | không quan sát được chuyển bước nào — hồ sơ test đang ở bước cuối và trang cấu hình chỉ hiện bước B1 |

> `BLOCKED` **không phải** PASS ngầm. Theo luật của kho: không có bằng chứng thì không kết luận.

## Case PASS — kèm bằng chứng

| Case | Thực tế | Bằng chứng |
|---|---|---|
| `PQ-05.6` | bị chặn (status 200) | `GET /admin/Account/Register → 200` |
| `PQ-04.3` | bị chặn ở cả 4 trang | `/admin/Home=chặn · /admin/Petitions=chặn · /admin/Reports=chặn · /admin/Identity/Roles=chặn` |
| `PQ-05.5` | bị chặn (status 403) | `GET /AbpPermissionManagement/PermissionManagementModal?providerName=R&providerKey=ADMIN_SUPER → 403` |
| `PQ-05.7` | không tài khoản nào khác vào được | `đã quét toàn bộ tài khoản fixture` |
| `PQ-05.8` | 20 tài khoản: trang chặn + menu không hiện | `đã quét 20 tài khoản không phải super admin, kiểm cả 2 lớp (trang + menu)` |
| `PQ-05.11` | cả 14 tài khoản cùng bộ màn | `Tổng quan|Hồ sơ kiến nghị|Báo cáo` |
| `PQ-05.12` | menu khớp quyền truy cập | `đọc từ khối sidebar của HTML server` |
| `PQ-03.1` | giao nhau 0 hồ sơ | `QA-AT-mttq-phuong-thuc-phan=2 hồ sơ · QA-AT-mttq-xa-a=0 hồ sơ · đối chiếu 2×0 ID (toàn bộ)` |
| `PQ-01.6` | đúng — chỉ MTTQ tạo được | `MTTQ: nút=true form=true · songanh: nút=false form=false · hdnd-tinh: nút=false form=false · ubnd-tinh: nút=false form=false` |
| `PQ-01.7` | có tab Tự lập báo cáo | `tab thấy được: Báo cáo đến · Tự lập báo cáo · Báo cáo đi · Tra cứu báo cáo` |
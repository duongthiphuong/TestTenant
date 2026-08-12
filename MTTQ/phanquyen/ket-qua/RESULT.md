# Kết quả chạy case — MTTQ Cao Bằng

Ngày: 2026-08-11 11:54 · Môi trường: `https://ubmattran-caobang.ddns.net`
Nguồn case: `../testcase/testcase.md` (nhóm PQ) và `../../testcase/CASE-LIST-pub-int-rpt.md` (3 case INT) · Chạy bởi: `qa/engine/run-cases.js` (chỉ đọc)

> Lượt chạy này thực hiện **trước** khi tách bộ phân quyền sang `phanquyen/script/` (2026-08-11),
> nên gồm cả 3 case `INT`. Từ lượt sau, `phanquyen/script/run-cases.js` chỉ chạy 21 case `PQ`;
> 3 case `INT` chuyển sang báo cáo `../../results/caobang/RESULT.md`. Chỉ đường dẫn trong dòng
> trên được cập nhật — **số liệu và kết luận giữ nguyên như lúc chạy**.

**PASS 17 · FAIL 5 · BLOCKED 2** trên tổng 24 case

Hồ sơ test dùng trong đợt chạy:

| Mã hồ sơ | Cấp | Bước hiện tại | Công khai |
|---|---|---|---|
| `KN-20260810-84FE608F` | xa | Công khai kết quả | Không công khai |
| `KN-20260810-6386E0B7` | tinh | ? | Không công khai |
| `KN-20260811-665A1052` | xa | Công khai kết quả | Không công khai |
| `KN-20260811-3FA1374F` | tinh | ? | Không công khai |
| `KN-20260811-25CE1151` | tinh | ? | Không công khai |

## Tổng hợp

| Case | Ưu tiên | Loại | Tên | Kết quả |
|---|---|---|---|---|
| `PQ-05.6` | P0 | Security | Cổng quản trị không cho đăng ký tài khoản tự phục vụ | ✓ PASS |
| `PQ-04.3` | P0 | Security | Tài khoản không vai trò bị chặn sạch (fail-closed, không fail-open) | ✓ PASS |
| `PQ-05.5` | P1 | Security | Endpoint đọc ma trận quyền được bảo vệ khỏi tài khoản thường | ✓ PASS |
| `PQ-05.7` | P0 | Security | Cấu hình quy trình và quản trị CHỈ dành cho super admin | ✓ PASS |
| `PQ-05.8` | P1 | Security | Trang Cài đặt hệ thống chỉ super admin — quét TOÀN BỘ tài khoản | ✓ PASS |
| `PQ-01.2` | P0 | Security | Super admin có đủ quyền thao tác nghiệp vụ (hủy · công khai · chuyển quy trình) | **✗ FAIL** |
| `PQ-05.9` | P0 | Security | CHỈ super admin quản lý được người dùng — quét TOÀN BỘ tài khoản | ✓ PASS |
| `PQ-05.11` | P0 | Functional | Mọi vai trò nghiệp vụ thấy CÙNG một bộ màn hình (không phân biệt cấp) | ✓ PASS |
| `PQ-05.12` | P0 | Functional | Menu khớp với màn thực sự vào được (không thiếu, không thừa) | ✓ PASS |
| `PQ-03.1` | P0 | Security | Cùng vai trò khác đơn vị → tập hồ sơ không giao nhau | ✓ PASS |
| `PQ-03.2` | P1 | Security | Bộ lọc "Đơn vị xử lý" chỉ liệt kê đơn vị trong phạm vi truy cập | **✗ FAIL** |
| `PQ-03.4` | P1 | Security | VIEWER_TINH và VIEWER_DON_VI như nhau, và đều chỉ đọc | **✗ FAIL** |
| `PQ-03.5` | P1 | Functional | Sở/ngành THẤY được hồ sơ được giao cho mình (không phải màn trắng) | ✓ PASS |
| `PQ-01.6` | P0 | Security | CHỈ MTTQ tạo được hồ sơ kiến nghị — HĐND/UBND/Sở-ngành bị chặn | ✓ PASS |
| `PQ-01.7` | P0 | Functional | Sở/ngành được lập báo cáo (dù KHÔNG được tạo hồ sơ) | **✗ FAIL** |
| `PQ-06.9` | P0 | Security | Đơn vị phối hợp chỉ cập nhật tiến độ + thêm file — KHÔNG công khai/hủy/chuyển QT | ✓ PASS |
| `INT-03.2` | P0 | Functional | "Chế độ xem" tách đúng hồ sơ đang giữ với hồ sơ đã chuyển đi | ✓ PASS |
| `INT-03.3` | P0 | Data | "Theo dõi" chỉ gom hồ sơ đơn vị ĐÃ TỪNG xử lý, không gom hồ sơ chưa tới lượt | ✓ PASS |
| `INT-05.2` | P0 | Data | Tra cứu bằng mã LUÔN ra; hồ sơ chưa công khai KHÔNG lên trang công khai | ✓ PASS |
| `PQ-06.4` | P0 | Functional | Đơn vị đã chuyển hồ sơ đi vẫn XEM được (chế độ Theo dõi) | ✓ PASS |
| `PQ-06.7` | P0 | Security | Đơn vị chỉ theo dõi KHÔNG có chức năng ghi nào trên hồ sơ | ✓ PASS |
| `PQ-06.8` | P1 | Functional | Đơn vị đang giữ có đủ nút Hủy tiếp nhận · Giao phối hợp · Chuyển quy trình | · BLOCKED |
| `PQ-06.10` | P0 | Security | Toggle "Công khai hồ sơ": chỉ đơn vị đang giữ, và super admin thì LUÔN có | **✗ FAIL** |
| `PQ-06.5` | P1 | Functional | Không có đường tắt bỏ qua bước duyệt trong cấu hình quy trình | · BLOCKED |

## Case FAIL — chi tiết để log lỗi

### `PQ-01.2` · Super admin có đủ quyền thao tác nghiệp vụ (hủy · công khai · chuyển quy trình)

- **Ưu tiên:** P0 · **Loại:** Security
- **Kỳ vọng:** R-06 (chốt 2026-08-11): ADMIN_SUPER được cấp cả 3 quyền Hủy hồ sơ · Công khai hồ sơ · Chuyển quy trình
- **Thực tế:** thiếu 3/3 quyền: Hủy hồ sơ, Công khai hồ sơ, Chuyển quy trình — đây là LỖI cần sửa, không còn là câu hỏi mở
- **Bằng chứng:** `đọc từ PermissionManagementModal của ADMIN_SUPER`

### `PQ-03.2` · Bộ lọc "Đơn vị xử lý" chỉ liệt kê đơn vị trong phạm vi truy cập

- **Ưu tiên:** P1 · **Loại:** Security
- **Kỳ vọng:** Dropdown chỉ có đơn vị trong phạm vi, không phải toàn bộ cây đơn vị
- **Thực tế:** liệt kê 186 đơn vị trong khi tài khoản chỉ thấy 0 hồ sơ
- **Bằng chứng:** `soDonViTrongDropdown=186`

### `PQ-03.4` · VIEWER_TINH và VIEWER_DON_VI như nhau, và đều chỉ đọc

- **Ưu tiên:** P1 · **Loại:** Security
- **Kỳ vọng:** R-10: hai vai trò cùng phạm vi; và cả hai chỉ đọc (không có nút Thêm/Import)
- **Thực tế:** phạm vi khác nhau (3 vs 0)
- **Bằng chứng:** `TINH=3 hồ sơ (nút ghi: false) · DON_VI=0 hồ sơ (nút ghi: false)`

### `PQ-01.7` · Sở/ngành được lập báo cáo (dù KHÔNG được tạo hồ sơ)

- **Ưu tiên:** P0 · **Loại:** Functional
- **Kỳ vọng:** R-11: Sở/ngành vào được màn Báo cáo và có tab "Tự lập báo cáo"
- **Thực tế:** browser: Sở/ngành KHÔNG có "Tự lập báo cáo" trong khi admin CÓ đủ 4 tab
- **Bằng chứng:** `songanh tab: Báo cáo đến · Báo cáo đi · Tra cứu báo cáo · ảnh C:\Users\PCTEST\Downloads\TestTenant\MTTQ\phanquyen\ket-qua\evidence\PQ-01.7-songanh.png · admin tab: Báo cáo đến · Tự lập báo cáo · Báo cáo đi · Tra cứu báo cáo · ảnh C:\Users\PCTEST\Downloads\TestTenant\MTTQ\phanquyen\ket-qua\evidence\PQ-01.7-admin.png`

### `PQ-06.10` · Toggle "Công khai hồ sơ": chỉ đơn vị đang giữ, và super admin thì LUÔN có

- **Ưu tiên:** P0 · **Loại:** Security
- **Kỳ vọng:** A: đơn vị không giữ KHÔNG có toggle · B: đơn vị đang giữ LUÔN có · C: super admin LUÔN có
- **Thực tế:** B: 3 lượt đơn vị ĐANG GIỮ lại thiếu toggle (KN-20260810-6386E0B7[MTTQ đã phân loại] hdnd-tinh, KN-20260811-3FA1374F[Mới tiếp nhận] mttq-tinh, KN-20260811-25CE1151[Mới tiếp nhận] mttq-tinh) · C: super admin thiếu toggle trên 3 hồ sơ (KN-20260810-6386E0B7[MTTQ đã phân loại], KN-20260811-3FA1374F[Mới tiếp nhận], KN-20260811-25CE1151[Mới tiếp nhận])
- **Bằng chứng:** `đã đo 20 lượt (tài khoản × hồ sơ)`


## Case BLOCKED — thiếu tiền điều kiện, KHÔNG kết luận

| Case | Lý do |
|---|---|
| `PQ-06.8` | hồ sơ KN-20260811-3FA1374F đang ở "Mới tiếp nhận" — chưa tiếp nhận thì chưa có Hủy/Chuyển quy trình; cần fixture đã bấm Tiếp nhận (StartAssignment) |
| `PQ-06.5` | không quan sát được chuyển bước nào — hồ sơ test đang ở bước cuối và trang cấu hình chỉ hiện bước B1 |

> `BLOCKED` **không phải** PASS ngầm. Theo luật của kho: không có bằng chứng thì không kết luận.

## Case PASS — kèm bằng chứng

| Case | Thực tế | Bằng chứng |
|---|---|---|
| `PQ-05.6` | bị chặn (status 200) | `GET /admin/Account/Register → 200` |
| `PQ-04.3` | bị chặn ở cả 4 trang | `/admin/Home=chặn · /admin/Petitions=chặn · /admin/Reports=chặn · /admin/Identity/Roles=chặn` |
| `PQ-05.5` | bị chặn (status 403) | `GET /AbpPermissionManagement/PermissionManagementModal?providerName=R&providerKey=ADMIN_SUPER → 403` |
| `PQ-05.7` | không tài khoản nào khác vào được | `đã quét toàn bộ tài khoản fixture` |
| `PQ-05.8` | 18 tài khoản: trang chặn + menu không hiện | `đã quét 18 tài khoản không phải super admin, kiểm cả 2 lớp (trang + menu)` |
| `PQ-05.9` | 18 tài khoản đều bị chặn | `đã quét 18 tài khoản không phải super admin` |
| `PQ-05.11` | cả 14 tài khoản cùng bộ màn | `Tổng quan|Hồ sơ kiến nghị|Báo cáo` |
| `PQ-05.12` | menu khớp quyền truy cập | `đọc từ khối sidebar của HTML server` |
| `PQ-03.1` | giao nhau 0 hồ sơ | `QA-AT-ubnd-phuong-thuc-phan=14 hồ sơ · QA-AT-ubnd-xa-a=0 hồ sơ` |
| `PQ-03.5` | Sở thấy đúng hồ sơ liên quan tới đơn vị mình | `songanh=1 hồ sơ, vd KN-20260810-51916654 (đang giữ: Sở Nông nghiệp và Môi trường) · so-congthuong=1 hồ sơ, vd KN-20260810-6386E0B7 (đang giữ: HĐND tỉnh Cao Bằng) · so-giaoduc=1 hồ sơ, vd KN-20260810-6386E0B7 (đang giữ: HĐND tỉnh Cao Bằng)` |
| `PQ-01.6` | đúng — chỉ MTTQ tạo được | `MTTQ: nút=true form=true · songanh: nút=false form=false · hdnd-tinh: nút=false form=false · ubnd-tinh: nút=false form=false` |
| `PQ-06.9` | đúng ranh giới — chỉ tiến độ, không quyền cấm nào | `tiến độ=true · công khai=false · hủy=false · chuyểnQT=false · chuyểnBước=không` |
| `INT-03.2` | hai tập tách bạch | `Processing=3 · Following=13 · giao nhau=0` |
| `INT-03.3` | 8 hồ sơ đều có mốc của đơn vị | `đã kiểm 8 hồ sơ` |
| `INT-05.2` | đúng cả ba | `API 200 · traCuuRa=true · PII=false · trênTrangCôngKhai=false · cờ=Không công khai` |
| `PQ-06.4` | xem được | `QA-AT-mttq-tinh: Following=13 · QA-AT-ubnd-tinh: Following=3` |
| `PQ-06.7` | 2 tài khoản đều chỉ đọc | `hồ sơ KN-20260810-6386E0B7 do "HĐND tỉnh Cao Bằng" giữ · kiểm 2 tài khoản khác: mttq-tinh=chỉ đọc · viewer-tinh=chỉ đọc · (bỏ qua đơn vị phối hợp: so-congthuong, so-giaoduc — thuộc PQ-06.9)` |

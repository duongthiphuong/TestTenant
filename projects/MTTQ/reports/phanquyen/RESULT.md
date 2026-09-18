# Kết quả chạy case phân quyền — MTTQ Cao Bằng

Ngày: 2026-09-18 09:46 · Môi trường: `https://ubmattran-caobang.ddns.net`
Nguồn case: `../testcase/testcase.md` (nhóm PQ) · Chạy bởi: `phanquyen/script/run-cases.js` (chỉ đọc)

**PASS 10 · FAIL 8 · BLOCKED 3** trên tổng 21 case

Hồ sơ test dùng trong đợt chạy:

| Mã hồ sơ | Cấp | Bước hiện tại | Công khai |
|---|---|---|---|
| `KN-20260917-5AA5B919` | xa | UBND xã tiếp nhận xử lý | Không công khai |
| `KN-20260917-D28C8CC9` | xa | UBND xã tiếp nhận xử lý | Không công khai |
| `KN-20260917-58CAFE53` | xa | UBND xã tiếp nhận xử lý | Không công khai |
| `KN-20260917-EAB28BA2` | xa | UBND xã tiếp nhận xử lý | Không công khai |
| `KN-20260917-5FE743B6` | xa | UBND xã tiếp nhận xử lý | Không công khai |
| `KN-20260917-DD14900B` | xa | UBND xã tiếp nhận xử lý | Không công khai |
| `KN-20260917-82103B15` | xa | UBND xã tiếp nhận xử lý | Không công khai |
| `KN-20260917-6ACC1B91` | xa | UBND xã tiếp nhận xử lý | Không công khai |
| `KN-20260917-2540D5AE` | xa | UBND xã tiếp nhận xử lý | Không công khai |
| `KN-20260917-4AE316AE` | tinh | Tiếp nhận và giao xử lý tại UBND tỉnh | Không công khai |
| `KN-20260917-E21A007E` | tinh | Tiếp nhận và giao xử lý tại UBND tỉnh | Không công khai |
| `KN-20260917-7A09E101` | tinh | Tiếp nhận và giao xử lý tại UBND tỉnh | Không công khai |
| `KN-20260917-BF2B09FF` | tinh | Tiếp nhận và giao xử lý tại UBND tỉnh | Không công khai |
| `KN-20260917-7B00506C` | tinh | Tiếp nhận và giao xử lý tại UBND tỉnh | Không công khai |
| `KN-20260917-DC067BD7` | tinh | Tiếp nhận và giao xử lý tại UBND tỉnh | Không công khai |
| `KN-20260917-AA279250` | tinh | Tiếp nhận và giao xử lý tại UBND tỉnh | Không công khai |
| `KN-20260917-39D03CFB` | tinh | Tiếp nhận và giao xử lý tại UBND tỉnh | Không công khai |
| `KN-20260917-E20C5BCE` | tinh | Tiếp nhận và giao xử lý tại UBND tỉnh | Không công khai |
| `KN-20260917-C92DEF9B` | undefined | Ban dân chủ giám sát và phản biện xã hội MTTQ xã tiếp nhận | Không công khai |
| `KN-20260917-58AA39DE` | undefined | Ban dân chủ giám sát và phản biện xã hội MTTQ xã tiếp nhận | Không công khai |
| `KN-20260917-55266766` | undefined | Ban dân chủ giám sát và phản biện xã hội MTTQ xã tiếp nhận | Không công khai |
| `KN-20260917-C6A801C1` | undefined | Ban dân chủ giám sát và phản biện xã hội MTTQ xã tiếp nhận | Không công khai |
| `KN-20260917-35F3BEB7` | undefined | UBND xã tiếp nhận xử lý | Không công khai |
| `KN-20260917-5A8F678C` | undefined | Công khai kết quả tại UBND xã | Không công khai |
| `KN-20260917-0B3F650F` | undefined | Ban dân chủ giám sát và phản biện xã hội MTTQ xã tiếp nhận | Không công khai |
| `KN-20260917-44A7C48D` | undefined | HĐND xã phân loại | Không công khai |

## Tổng hợp

| Case | Ưu tiên | Loại | Tên | Kết quả |
|---|---|---|---|---|
| `PQ-05.6` | P0 | Security | Cổng quản trị không cho đăng ký tài khoản tự phục vụ | **✗ FAIL** |
| `PQ-04.3` | P0 | Security | Tài khoản không vai trò bị chặn sạch (fail-closed, không fail-open) | **✗ FAIL** |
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
| `PQ-06.4` | P0 | Functional | Đơn vị đã chuyển hồ sơ đi vẫn XEM được (chế độ Theo dõi) | ✓ PASS |
| `PQ-06.7` | P0 | Security | Đơn vị chỉ theo dõi KHÔNG có chức năng ghi nào trên hồ sơ | **✗ FAIL** |
| `PQ-06.8` | P1 | Functional | Đơn vị đang giữ có đủ nút Hủy tiếp nhận · Giao phối hợp · Chuyển quy trình | · BLOCKED |
| `PQ-06.10` | P0 | Security | Toggle "Công khai hồ sơ": chỉ đơn vị đang giữ, và super admin thì LUÔN có | **✗ FAIL** |
| `PQ-06.5` | P1 | Functional | Đường tắt bỏ bước chỉ được là "Trả kết quả" theo R-15 | ✓ PASS |

## Case FAIL — chi tiết để log lỗi

### `PQ-05.6` · Cổng quản trị không cho đăng ký tài khoản tự phục vụ

- **Ưu tiên:** P0 · **Loại:** Security
- **Kỳ vọng:** Trang đăng ký bị chặn hoặc không tồn tại trên cổng quản trị
- **Thực tế:** Form đăng ký mở được, đủ 3 trường, không CAPTCHA
- **Bằng chứng:** `GET /admin/Account/Register → 200, có input Input.UserName`

### `PQ-04.3` · Tài khoản không vai trò bị chặn sạch (fail-closed, không fail-open)

- **Ưu tiên:** P0 · **Loại:** Security
- **Kỳ vọng:** Tất cả trang nghiệp vụ đều bị chặn — thiếu cấu hình phải dẫn tới không thấy gì
- **Thực tế:** 1/4 trang vào được
- **Bằng chứng:** `/admin/Home=VÀO ĐƯỢC · /admin/Petitions=chặn · /admin/Reports=chặn · /admin/Identity/Roles=chặn`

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
- **Thực tế:** liệt kê 243 đơn vị trong khi tài khoản chỉ thấy 1 hồ sơ
- **Bằng chứng:** `soDonViTrongDropdown=243`

### `PQ-03.4` · VIEWER_TINH và VIEWER_DON_VI như nhau, và đều chỉ đọc

- **Ưu tiên:** P1 · **Loại:** Security
- **Kỳ vọng:** R-10: hai vai trò cùng phạm vi; và cả hai chỉ đọc (không có nút Thêm/Import)
- **Thực tế:** phạm vi khác nhau (718 vs 12)
- **Bằng chứng:** `TINH=718 hồ sơ (nút ghi: false) · DON_VI=12 hồ sơ (nút ghi: false)`

### `PQ-06.7` · Đơn vị chỉ theo dõi KHÔNG có chức năng ghi nào trên hồ sơ

- **Ưu tiên:** P0 · **Loại:** Security
- **Kỳ vọng:** Đơn vị KHÔNG đang giữ hồ sơ: chỉ đọc, không còn form ghi nào
- **Thực tế:** 2/6 tài khoản còn chức năng ghi
- **Bằng chứng:** `hồ sơ KN-20260917-4AE316AE do "null" giữ · kiểm 6 tài khoản khác: mttq-tinh=chỉ đọc · hdnd-tinh=chỉ đọc · ubnd-tinh=chuyenBuoc/tienDo/congKhaiHoSo/giaoPhoiHop/huy/chuyenQT · admin-hdnd=chỉ đọc · admin-ubnd=chuyenBuoc/tienDo/congKhaiHoSo/giaoPhoiHop/huy/chuyenQT · viewer-tinh=chỉ đọc`

### `PQ-06.10` · Toggle "Công khai hồ sơ": chỉ đơn vị đang giữ, và super admin thì LUÔN có

- **Ưu tiên:** P0 · **Loại:** Security
- **Kỳ vọng:** A: đơn vị không giữ KHÔNG có toggle · B: đơn vị đang giữ LUÔN có · C: super admin LUÔN có
- **Thực tế:** A: 30 lượt đơn vị KHÔNG giữ vẫn có toggle (KN-20260917-5AA5B919: QA-AT-ubnd-xa-a, KN-20260917-D28C8CC9: QA-AT-ubnd-xa-a, KN-20260917-58CAFE53: QA-AT-ubnd-xa-a, KN-20260917-EAB28BA2: QA-AT-ubnd-xa-a, KN-20260917-5FE743B6: QA-AT-ubnd-xa-a, KN-20260917-DD14900B: QA-AT-ubnd-xa-a, KN-20260917-82103B15: QA-AT-ubnd-xa-a, KN-20260917-6ACC1B91: QA-AT-ubnd-xa-a, KN-20260917-2540D5AE: QA-AT-ubnd-xa-a, KN-20260917-4AE316AE: QA-AT-ubnd-tinh, KN-20260917-4AE316AE: QA-AT-admin-ubnd, KN-20260917-E21A007E: QA-AT-ubnd-tinh, KN-20260917-E21A007E: QA-AT-admin-ubnd, KN-20260917-7A09E101: QA-AT-ubnd-tinh, KN-20260917-7A09E101: QA-AT-admin-ubnd, KN-20260917-BF2B09FF: QA-AT-ubnd-tinh, KN-20260917-BF2B09FF: QA-AT-admin-ubnd, KN-20260917-7B00506C: QA-AT-ubnd-tinh, KN-20260917-7B00506C: QA-AT-admin-ubnd, KN-20260917-DC067BD7: QA-AT-ubnd-tinh, KN-20260917-DC067BD7: QA-AT-admin-ubnd, KN-20260917-AA279250: QA-AT-ubnd-tinh, KN-20260917-AA279250: QA-AT-admin-ubnd, KN-20260917-39D03CFB: QA-AT-ubnd-tinh, KN-20260917-39D03CFB: QA-AT-admin-ubnd, KN-20260917-E20C5BCE: QA-AT-ubnd-tinh, KN-20260917-E20C5BCE: QA-AT-admin-ubnd, KN-20260917-35F3BEB7: QA-AT-ubnd-xa-a, KN-20260917-5A8F678C: QA-AT-ubnd-xa-a, KN-20260917-44A7C48D: QA-AT-hdnd-xa-a) · C: super admin thiếu toggle trên 5 hồ sơ (KN-20260917-C92DEF9B[Mới tiếp nhận], KN-20260917-58AA39DE[Mới tiếp nhận], KN-20260917-55266766[Mới tiếp nhận], KN-20260917-C6A801C1[Mới tiếp nhận], KN-20260917-0B3F650F[Mới tiếp nhận])
- **Bằng chứng:** `đã đo 191 lượt (tài khoản × hồ sơ)`


## Case BLOCKED — thiếu tiền điều kiện, KHÔNG kết luận

| Case | Lý do |
|---|---|
| `PQ-03.5` | mọi tài khoản Sở đều thấy 0 hồ sơ — chưa phân biệt được "chưa được giao" với lỗi phạm vi; giao phối hợp cho một Sở rồi chạy lại (songanh=0 hồ sơ · so-congthuong=0 hồ sơ · so-giaoduc=0 hồ sơ) |
| `PQ-06.9` | không hồ sơ test nào đang giao đơn vị phối hợp (đã soi 26) — chạy fixture-coordinator.js --assign=… |
| `PQ-06.8` | không hồ sơ test nào đang ở chế độ Đang xử lý của QA-AT-mttq-tinh (đã soi 26 hồ sơ) |

> `BLOCKED` **không phải** PASS ngầm. Theo luật của kho: không có bằng chứng thì không kết luận.

## Case PASS — kèm bằng chứng

| Case | Thực tế | Bằng chứng |
|---|---|---|
| `PQ-05.5` | bị chặn (status 403) | `GET /AbpPermissionManagement/PermissionManagementModal?providerName=R&providerKey=ADMIN_SUPER → 403` |
| `PQ-05.7` | không tài khoản nào khác vào được | `đã quét toàn bộ tài khoản fixture` |
| `PQ-05.8` | 20 tài khoản: trang chặn + menu không hiện | `đã quét 20 tài khoản không phải super admin, kiểm cả 2 lớp (trang + menu)` |
| `PQ-05.11` | cả 14 tài khoản cùng bộ màn | `Tổng quan|Hồ sơ kiến nghị|Báo cáo` |
| `PQ-05.12` | menu khớp quyền truy cập | `đọc từ khối sidebar của HTML server` |
| `PQ-03.1` | giao nhau 0 hồ sơ | `QA-AT-mttq-phuong-thuc-phan=4 hồ sơ · QA-AT-mttq-xa-a=1 hồ sơ · đối chiếu 4×1 ID (toàn bộ)` |
| `PQ-01.6` | đúng — chỉ MTTQ tạo được | `MTTQ: nút=true form=true · songanh: nút=false form=false · hdnd-tinh: nút=false form=false · ubnd-tinh: nút=false form=false` |
| `PQ-01.7` | có tab Tự lập báo cáo | `tab thấy được: Báo cáo đến · Tự lập báo cáo · Báo cáo đi · Tra cứu báo cáo` |
| `PQ-06.4` | xem được | `QA-AT-mttq-tinh: Following=15 · QA-AT-ubnd-tinh: Following=5` |
| `PQ-06.5` | mọi cú nhảy quan sát được đều là "Trả kết quả" | `quan sát 15 chuyển bước · hợp lệ theo R-15: không có` |
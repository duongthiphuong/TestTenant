# Kết quả chạy case phân quyền — MTTQ Cao Bằng

Ngày: 2026-08-13 04:06 · Môi trường: `https://ubmattran-caobang.ddns.net`
Nguồn case: `../testcase/testcase.md` (nhóm PQ) · Chạy bởi: `phanquyen/script/run-cases.js` (chỉ đọc)

**PASS 15 · FAIL 4 · BLOCKED 2** trên tổng 21 case

Hồ sơ test dùng trong đợt chạy:

| Mã hồ sơ | Cấp | Bước hiện tại | Công khai |
|---|---|---|---|
| `KN-20260810-84FE608F` | xa | Công khai kết quả | Không công khai |
| `KN-20260810-6386E0B7` | tinh | Phân loại tại HĐND tỉnh | Không công khai |
| `KN-20260811-665A1052` | xa | Công khai kết quả | Không công khai |
| `KN-20260811-25CE1151` | tinh | Thẩm định, xử lý, gửi kết quả | Công khai |
| `KN-20260813-81BCEBE1` | xa | Tiếp nhận và phân loại tại MTTQ xã/phường | Không công khai |
| `KN-20260813-0420FCEF` | xa | Tiếp nhận và xử lý tại UBND xã/phường | Không công khai |
| `KN-20260813-C007CB33` | xa | Công khai kết quả | Không công khai |
| `KN-20260813-2097EB04` | xa | Tiếp nhận và phân loại tại MTTQ xã/phường | Không công khai |
| `KN-20260813-0C616299` | tinh | Tiếp nhận và phân loại tại MTTQ tỉnh | Không công khai |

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
| `PQ-01.7` | P0 | Functional | Sở/ngành được lập báo cáo (dù KHÔNG được tạo hồ sơ) | ✓ PASS |
| `PQ-06.9` | P0 | Security | Đơn vị phối hợp chỉ cập nhật tiến độ + thêm file — KHÔNG công khai/hủy/chuyển QT | ✓ PASS |
| `PQ-06.4` | P0 | Functional | Đơn vị đã chuyển hồ sơ đi vẫn XEM được (chế độ Theo dõi) | ✓ PASS |
| `PQ-06.7` | P0 | Security | Đơn vị chỉ theo dõi KHÔNG có chức năng ghi nào trên hồ sơ | ✓ PASS |
| `PQ-06.8` | P1 | Functional | Đơn vị đang giữ có đủ nút Hủy tiếp nhận · Giao phối hợp · Chuyển quy trình | · BLOCKED |
| `PQ-06.10` | P0 | Security | Toggle "Công khai hồ sơ": chỉ đơn vị đang giữ, và super admin thì LUÔN có | **✗ FAIL** |
| `PQ-06.5` | P1 | Functional | Đường tắt bỏ bước chỉ được là "Trả kết quả" theo R-15 | · BLOCKED |

## Case FAIL — chi tiết để log lỗi

### `PQ-01.2` · Super admin có đủ quyền thao tác nghiệp vụ (hủy · công khai · chuyển quy trình)

- **Ưu tiên:** P0 · **Loại:** Security
- **Kỳ vọng:** R-06 (chốt 2026-08-11): ADMIN_SUPER được cấp cả 3 quyền Hủy hồ sơ · Công khai hồ sơ · Chuyển quy trình
- **Thực tế:** thiếu 3/3 quyền: Hủy hồ sơ, Công khai hồ sơ, Chuyển quy trình — đây là LỖI cần sửa, không còn là câu hỏi mở
- **Bằng chứng:** `đọc từ PermissionManagementModal của ADMIN_SUPER`

### `PQ-03.2` · Bộ lọc "Đơn vị xử lý" chỉ liệt kê đơn vị trong phạm vi truy cập

- **Ưu tiên:** P1 · **Loại:** Security
- **Kỳ vọng:** Dropdown chỉ có đơn vị trong phạm vi, không phải toàn bộ cây đơn vị
- **Thực tế:** liệt kê 186 đơn vị trong khi tài khoản chỉ thấy 3 hồ sơ
- **Bằng chứng:** `soDonViTrongDropdown=186`

### `PQ-03.4` · VIEWER_TINH và VIEWER_DON_VI như nhau, và đều chỉ đọc

- **Ưu tiên:** P1 · **Loại:** Security
- **Kỳ vọng:** R-10: hai vai trò cùng phạm vi; và cả hai chỉ đọc (không có nút Thêm/Import)
- **Thực tế:** phạm vi khác nhau (508 vs 0)
- **Bằng chứng:** `TINH=508 hồ sơ (nút ghi: false) · DON_VI=0 hồ sơ (nút ghi: false)`

### `PQ-06.10` · Toggle "Công khai hồ sơ": chỉ đơn vị đang giữ, và super admin thì LUÔN có

- **Ưu tiên:** P0 · **Loại:** Security
- **Kỳ vọng:** A: đơn vị không giữ KHÔNG có toggle · B: đơn vị đang giữ LUÔN có · C: super admin LUÔN có
- **Thực tế:** A: 1 lượt đơn vị KHÔNG giữ vẫn có toggle (KN-20260813-0C616299: QA-AT-viewer-tinh)
- **Bằng chứng:** `đã đo 33 lượt (tài khoản × hồ sơ)`


## Case BLOCKED — thiếu tiền điều kiện, KHÔNG kết luận

| Case | Lý do |
|---|---|
| `PQ-06.8` | hồ sơ KN-20260813-0C616299 đang ở "Mới tiếp nhận" — chưa tiếp nhận thì chưa có Hủy/Chuyển quy trình; cần fixture đã bấm Tiếp nhận (StartAssignment) |
| `PQ-06.5` | 1 cú nhảy bước KHÔNG mang nhãn "Trả kết quả" nên R-15 không phủ — cần khách chốt có hợp lệ không: B2_B5 "Trình Trung ương" @Phân loại tại HĐND tỉnh · (quan sát 11 chuyển bước · hợp lệ theo R-15: B2_B6 "Trả kết quả" @Phân loại tại HĐND tỉnh, B4_B6 "Trả kết quả" @Thẩm định, xử lý, gửi kết quả, B1_B4 "Trả kết quả" @Tiếp nhận và phân loại tại MTTQ xã/phường, B1_B6 "Trả kết quả" @Tiếp nhận và phân loại tại MTTQ tỉnh) |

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
| `PQ-03.1` | giao nhau 0 hồ sơ | `QA-AT-mttq-phuong-thuc-phan=2678 hồ sơ · QA-AT-mttq-xa-a=3 hồ sơ · đối chiếu 2678×3 ID (toàn bộ)` |
| `PQ-03.5` | Sở thấy đúng hồ sơ liên quan tới đơn vị mình | `songanh=1 hồ sơ, vd KN-20260810-51916654 (đang giữ: Sở Nông nghiệp và Môi trường) · so-congthuong=1 hồ sơ, vd KN-20260810-6386E0B7 (đang giữ: HĐND tỉnh Cao Bằng) · so-giaoduc=1 hồ sơ, vd KN-20260810-6386E0B7 (đang giữ: HĐND tỉnh Cao Bằng)` |
| `PQ-01.6` | đúng — chỉ MTTQ tạo được | `MTTQ: nút=true form=true · songanh: nút=false form=false · hdnd-tinh: nút=false form=false · ubnd-tinh: nút=false form=false` |
| `PQ-01.7` | có tab Tự lập báo cáo | `tab thấy được: Báo cáo đến · Tự lập báo cáo · Báo cáo đi · Tra cứu báo cáo` |
| `PQ-06.9` | đúng ranh giới — chỉ tiến độ, không quyền cấm nào | `tiến độ=true · công khai=false · hủy=false · chuyểnQT=false · chuyểnBước=không` |
| `PQ-06.4` | xem được | `QA-AT-mttq-tinh: Following=16 · QA-AT-ubnd-tinh: Following=6` |
| `PQ-06.7` | 2 tài khoản đều chỉ đọc | `hồ sơ KN-20260810-6386E0B7 do "HĐND tỉnh Cao Bằng" giữ · kiểm 2 tài khoản khác: mttq-tinh=chỉ đọc · viewer-tinh=chỉ đọc · (bỏ qua đơn vị phối hợp: so-congthuong, so-giaoduc — thuộc PQ-06.9)` |
---

## Bảng đo `L-10` — toggle "Công khai hồ sơ", ba luật A/B/C

Đo riêng ngoài `PQ-06.10` để có bảng đọc được. 9 hồ sơ × 19 tài khoản fixture, đo bằng sự có mặt
của control `VisibilityPublicToggle` trên trang chi tiết.

| Hồ sơ | Trạng thái | Đơn vị đang giữ | Cờ công khai | B: đơn vị giữ | C: super admin | A: ngoài đơn vị |
|---|---|---|---|---|---|---|
| `KN-20260810-84FE608F` | Đang xử lý | UBND Phường Thục Phán | Không công khai | **CÓ** | **CÓ** | sạch |
| `KN-20260810-6386E0B7` | MTTQ đã phân loại | HĐND tỉnh Cao Bằng | Không công khai | **CÓ** | **CÓ** | sạch |
| `KN-20260811-665A1052` | Đang xử lý | UBND Phường Thục Phán | Không công khai | **CÓ** | **CÓ** | sạch |
| `KN-20260811-25CE1151` | Đang xử lý | Sở Nội vụ | **Công khai** | — *(không có tài khoản fixture ở Sở Nội vụ)* | **CÓ** | sạch |
| `KN-20260813-81BCEBE1` | Mới tiếp nhận | MTTQ Phường Thục Phán | Không công khai | **CÓ** | **CÓ** | sạch |
| `KN-20260813-0420FCEF` | UBND tiếp nhận/giao xử lý | UBND Phường Thục Phán | Không công khai | **CÓ** | **CÓ** | sạch |
| `KN-20260813-C007CB33` | Đang xử lý | MTTQ Phường Thục Phán | Không công khai | **CÓ** | **CÓ** | sạch |
| `KN-20260813-2097EB04` | Mới tiếp nhận | MTTQ Xã Đình Phong | Không công khai | **CÓ** | **CÓ** | sạch |
| `KN-20260813-0C616299` | Mới tiếp nhận | MTTQ tỉnh Cao Bằng | Không công khai | **CÓ** | **CÓ** | **viewer-tinh** ⇐ `L-13` |

- **Luật B — ĐẠT 8/8.** Kể cả hồ sơ ở `Mới tiếp nhận` (chưa bấm Tiếp nhận) và hồ sơ cấp tỉnh.
- **Luật C — ĐẠT 9/9.** Super admin có toggle ở mọi trạng thái, mọi đơn vị, cả khi cờ đang bật.
- **Luật A — vi phạm 1/9.** `viewer-tinh` có toggle trên hồ sơ do đơn vị của chính nó giữ ⇒ `L-13`.

**Vì sao bảng này kết luận được còn lượt 11/8 thì không.** Lượt 11/8 có ba biến dính chùm
(*đã tiếp nhận chưa* · *giai đoạn* · *cấp xã hay tỉnh*). Bộ fixture 13/8 tách chúng ra: 4 trạng thái
khác nhau trên cùng một đơn vị, và cùng một trạng thái trên 6 đơn vị khác nhau. Quan trọng nhất,
**4 hàng đầu chính là hồ sơ gốc của bảng 11/8** — trong đó `6386E0B7` và `25CE1151` trước ghi
"KHÔNG có toggle" ở cả B lẫn C, nay đều CÓ. Cùng hồ sơ, cùng luật chấm, kết quả đảo ⇒ đã được vá.

## Dọn dẹp

| | |
|---|---|
| Hồ sơ `QA-AUTOTEST` đã tạo trong lượt | 6 (5 fixture + 1 sinh ra khi chẩn đoán) |
| Hồ sơ tồn đọng từ đợt trước, sweeper tìm ra | 4 — không có trong `created-petitions.json` |
| Đã xoá | **13/13** |
| Còn sót ở chế độ thường (`includeDeleted=false`) | **0** — đã đối chiếu lại có tick cờ |
| Còn ở dạng **xoá mềm** (`includeDeleted=true`) | 19 bản ghi |
| Tài khoản `QA-AT-*` | **giữ lại 19** theo quyết định của QA — fixture dùng chung cho cả đợt, đợt chưa kết thúc |

> Hệ thống **chỉ có xoá mềm** — không có đường xoá cứng qua UI lẫn API. 19 bản ghi test vẫn nằm
> trong CSDL, chỉ bị ẩn khỏi danh sách. Muốn sạch hẳn phải nhờ dev xoá dưới CSDL.

**`cleanup.js` trước lượt này KHÔNG xoá được gì.** Nó gọi `POST /admin/Petitions/Delete/{id}` —
route không tồn tại, trả `404` cho mọi hồ sơ. Lượt dọn nào cũng in `✗ … xoá tay` mà không ai đọc
kỹ, nên dữ liệu test tồn qua ba đợt. Endpoint thật là `DELETE /api/app/petition/{id}` → `204`,
bắt được bằng cách bấm nút *Xóa hồ sơ* thật trên trình duyệt và đọc network log. Đã sửa.

## Bài học / TC đề xuất

| # | Quan sát | Đề xuất |
|---|---|---|
| L1 | Màn `/admin/Petitions` render bằng JS; HTML server luôn rỗng | `danhSach()` đã chuyển sang API. **Bản sao `MTTQ/qa/engine/lib/dom.js` CHƯA sửa** — nhóm `INT` đang đo mù y hệt, `INT-03.2`/`INT-03.3` trong mục "Đã kiểm và ĐẠT" cần chạy lại trước khi tin |
| L2 | Field `petitionId` của API chứa **mã hồ sơ**, GUID nằm ở `id` | đặt tên ngược trực giác, đã lừa chính lượt này một lần → ghi chú thẳng vào `lib/dom.js` |
| L3 | Nút *Xóa hồ sơ* có **popup xác nhận** ("Đồng ý"), và xoá là **xoá mềm** | case nào kiểm xoá phải bấm qua popup và kiểm lại bằng cờ `includeDeleted=true` |
| L4 | Form tạo hồ sơ có `Input.SituationStatus` 3 lựa chọn — dựng được hồ sơ ở nhiều trạng thái ngay lúc tạo | đã thêm cờ `--situation` cho `fixture-petitions.js`; đây là thứ tách được biến cho `L-10` |
| L5 | `RESOLVED_XA` bắt buộc có nội dung kết quả; `PROCESSING_XA` không dùng được cho cấp tỉnh | validate **đúng**, nhưng thông báo lỗi không nằm trong `span.field-validation-error` nên script không đọc được → đã sửa cách trích |
| L6 | Chưa có case nào phủ "vai trò chỉ đọc nhưng đơn vị đang giữ" ở mức **trang chi tiết** | đề xuất case mới `PQ-03.6`, tách khỏi `PQ-03.4` (chỉ chấm mức danh sách) |

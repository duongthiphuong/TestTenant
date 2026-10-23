# Ma trận quyền theo BA

Theo cột «BA chốt» trong `cau-hoi-BA-phan-quyen-20261006.xlsx`, và HS-04 khi Q-158 trỏ danh sách vai về tài liệu đó.

Mỗi ô chỉ Có hoặc Không. Điều kiện phạm vi nằm ở ghi chú dưới bảng.

## Cần sửa sau

Không có vai Ban dân chủ xã/phường. Seed đang có `BAN_DAN_CHU_XA_PHUONG`. Sẽ bỏ role, quyền đang tích, và user mẫu gắn vai này. Chỉ giữ `BAN_DAN_CHU_TINH` (Q-96: Ban được thêm hồ sơ thủ công).

## Cột

| Viết tắt | Role |
| --- | --- |
| SUPER | ADMIN_SUPER |
| A-HĐND | ADMIN_HDND |
| A-UBND | ADMIN_UBND |
| MTTQ-T | MTTQ_TINH |
| MTTQ-X | MTTQ_XA_PHUONG |
| Ban-T | BAN_DAN_CHU_TINH |
| HĐND-T | HDND_TINH |
| HĐND-X | HDND_XA_PHUONG |
| UBND-T | UBND_TINH |
| UBND-X | UBND_XA_PHUONG |
| Sở | SO_NGANH_UBND_TINH |
| Xem-T | VIEWER_TINH |
| Xem-ĐV | VIEWER_DON_VI |

Role `admin` của ABP không có trong HS-04.

## Hồ sơ

| Quyền | Căn cứ | SUPER | A-HĐND | A-UBND | MTTQ-T | MTTQ-X | Ban-T | HĐND-T | HĐND-X | UBND-T | UBND-X | Sở | Xem-T | Xem-ĐV |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Xem hồ sơ trong phạm vi của vai | Q-146, Q-147 | Có | Có | Có | Có | Có | Có | Có | Có | Có | Có | Có | Có | Có |
| Xem mọi hồ sơ | Q-146, Q-147 | Có | Không | Không | Không | Không | Không | Không | Không | Không | Không | Không | Có | Không |
| Xử lý hồ sơ | Q-147 | Có | Có | Có | Có | Có | Có | Có | Có | Có | Có | Có | Không | Không |
| Xử lý mọi hồ sơ | Q-147 | Có | Không | Không | Không | Không | Không | Không | Không | Không | Không | Không | Không | Không |
| Thêm hồ sơ thủ công | Q-151, Q-96 | Có | Có | Có | Có | Có | Có | Không | Không | Không | Không | Không | Không | Không |
| Import Excel | Q-151 | Có | Có | Có | Có | Có | Có | Không | Không | Không | Không | Không | Không | Không |
| Xóa hồ sơ | Q-152 | Có | Có | Có | Có | Có | Có | Không | Không | Không | Không | Không | Không | Không |
| Đính kèm vào hồ sơ kiến nghị | Q-148 | Có | Có | Có | Có | Có | Có | Không | Không | Không | Không | Không | Không | Không |

Người gửi kiến nghị cũng đính kèm được vào hồ sơ của mình (Q-148). Người gửi không có trong 13 vai trên. Nếu không phải người tạo hồ sơ thì chỉ Ban dân chủ được đính thêm hoặc xóa file.

`ADMIN_HDND` xem và xử lý hồ sơ liên quan các role khối HĐND. `ADMIN_UBND` xem và xử lý hồ sơ liên quan các role khối UBND (Q-147). Hai vai này không xem mọi hồ sơ.

Xóa hồ sơ: Có với MTTQ, Ban dân chủ tỉnh và hai admin khối là khi user đó là người tạo bản ghi. `ADMIN_SUPER` xóa được hồ sơ (Q-152).

## Báo cáo

| Quyền | Căn cứ | SUPER | A-HĐND | A-UBND | MTTQ-T | MTTQ-X | Ban-T | HĐND-T | HĐND-X | UBND-T | UBND-X | Sở | Xem-T | Xem-ĐV |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Xem báo cáo | Q-153 | Có | Có | Có | Có | Có | Có | Có | Có | Có | Có | Có | Có | Có |
| Tự lập, gửi, thu hồi | Q-149 | Có | Có | Có | Có | Có | Không | Có | Có | Có | Có | Có | Không | Không |
| Báo cáo phạm vi tỉnh | Q-146, Q-147 | Có | Không | Không | Có | Không | Không | Có | Không | Có | Không | Không | Có | Không |

Q-149 giao tự lập cho: `MTTQ_TINH`, `MTTQ_XA_PHUONG`, `HDND_TINH`, `HDND_XA_PHUONG`, `UBND_TINH`, `UBND_XA_PHUONG`, `SO_NGANH_UBND_TINH`, `ADMIN_SUPER`, `ADMIN_HDND`, `ADMIN_UBND`.

Ban dân chủ tỉnh không nằm trong danh sách tự lập. Admin khối lập báo cáo trong khối của mình, không phạm vi tỉnh (Q-147). `VIEWER_TINH` xem toàn tỉnh, không lập (Q-146, Q-153).

## Quản trị

| Quyền | Căn cứ | SUPER | A-HĐND | A-UBND | MTTQ-T | MTTQ-X | Ban-T | HĐND-T | HĐND-X | UBND-T | UBND-X | Sở | Xem-T | Xem-ĐV |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Tin tức / CMS | Q-145 | Có | Có | Có | Không | Không | Không | Không | Không | Không | Không | Không | Không | Không |
| Danh mục | Q-144 | Có | Không | Không | Không | Không | Không | Không | Không | Không | Không | Không | Không | Không |
| Quản lý tài khoản | Q-143, Q-154 | Có | Có | Có | Không | Không | Không | Không | Không | Không | Không | Không | Không | Không |
| Màn Quản lý vai trò | Q-143 | Có | Không | Không | Không | Không | Không | Không | Không | Không | Không | Không | Không | Không |
| Gán vai cho tài khoản | Q-154 | Có | Có | Có | Không | Không | Không | Không | Không | Không | Không | Không | Không | Không |
| Cấu hình quy trình | Q-154, HS-04 | Có | Không | Không | Không | Không | Không | Không | Không | Không | Không | Không | Không | Không |
| Cấu hình hệ thống | HS-04 | Có | Không | Không | Không | Không | Không | Không | Không | Không | Không | Không | Không | Không |

`ADMIN_HDND` chỉ tạo tài khoản và gán vai thuộc HĐND. `ADMIN_UBND` chỉ tài khoản và vai thuộc UBND. Cả hai không được gán `ADMIN_SUPER` (Q-154).

Một user nhiều vai thì quyền là hợp (Q-155). Khóa tài khoản hoặc gỡ vai có hiệu lực ngay (Q-156).

## Theo quy trình, không gắn một permission

| Việc | BA chốt |
| --- | --- |
| Công khai hồ sơ | Đơn vị đang giữ được bật/tắt, cộng `ADMIN_SUPER` (Q-150) |
| Công khai kết quả trả lời | Xử lý chính của hồ sơ, cộng `ADMIN_SUPER` (Q-150) |
| Phối hợp | Nhập kết quả của đơn vị mình ở phần riêng, nút «Cập nhật tiến độ», kèm file (Q-159) |
| Hủy tiếp nhận | Chỉ bước 2, sau MTTQ tiếp nhận. Trạng thái Hủy tiếp nhận. Được tiếp nhận lại (Q-160) |
| Sở chuyển tỉnh ↔ xã | Không được chuyển (Q-161) |
| Nhập kết quả giải quyết | Người bấm giải quyết ngay thì người đó nhập. Đã chuyển UBND xã thì UBND xã nhập. Tới UBND tỉnh thì đơn vị được giao xử lý chính nhập (Q-162) |
| Trả lại, từ chối, mở lại | Theo cấu hình quy trình (Q-157) |
| Trình Trung ương | Theo bước đang giữ hồ sơ. Bước có hành động trình Trung ương thì người đang xử lý bước đó làm được. Không gắn `Petitions.TransferToCentral` lên role |
| Đính kèm vào câu trả lời | Chỉ đơn vị xử lý chính và `ADMIN_SUPER` được đính file câu trả lời (Q-148). Không có permission role riêng |

Q-163 chưa có chữ trong cột BA chốt: sửa kết quả của đơn vị khác khi hồ sơ chỉ có một ô kết quả.

## So với seed hiện tại

Ô Có/Không khác seed:

| Quyền | Role | Ma trận BA | Seed |
| --- | --- | --- | --- |
| Xem mọi hồ sơ | ADMIN_HDND, ADMIN_UBND | Không | Có `Petitions.ViewAll` |
| Tự lập, gửi, thu hồi báo cáo | UBND_XA_PHUONG | Có | Không |
| Tự lập, gửi, thu hồi báo cáo | BAN_DAN_CHU_TINH | Không | Có |
| Báo cáo phạm vi tỉnh | ADMIN_HDND, ADMIN_UBND, BAN_DAN_CHU_TINH | Không | Có `Reports.ProvinceWide` |
| Tin tức / CMS | ADMIN_HDND, ADMIN_UBND | Có | Không (CmsKit chỉ `ADMIN_SUPER`) |

Cùng ghi Có, nhưng seed rộng hơn điều kiện BA:

- Xem và xử lý hồ sơ của `ADMIN_HDND` / `ADMIN_UBND`: BA chỉ hồ sơ thuộc khối của vai đó. Seed cho xem mọi hồ sơ, xử lý theo đơn vị đang giữ.
- Xóa hồ sơ: BA chỉ người tạo bản ghi, cộng `ADMIN_SUPER`. Seed tích `Petitions.Delete` cho cả role MTTQ, Ban dân chủ và hai admin khối.
- Đính kèm hồ sơ kiến nghị: người gửi đính được vào hồ sơ của mình. Nếu không phải người tạo thì chỉ Ban dân chủ được đính thêm hoặc xóa file. Admin HĐND, admin UBND, MTTQ tỉnh và MTTQ xã chỉ đính hồ sơ do chính họ tạo. Seed tích `ManageAttachments` cho cả role MTTQ, và dùng cùng quyền này cho file trên câu trả lời.
- Quản lý tài khoản và gán vai: BA chỉ khối HĐND hoặc UBND, không gán `ADMIN_SUPER`. Seed có `ManageRoles` không lọc vai.

Seed còn `BAN_DAN_CHU_XA_PHUONG`. Ma trận BA không có vai này.

Trình Trung ương không còn là ô trên role. Seed vẫn tích `Petitions.TransferToCentral` cho `HDND_TINH`, `ADMIN_HDND` và `ADMIN_SUPER`, rồi API chỉ cho trình khi user có quyền đó hoặc `ProcessAll`. Theo ma trận, bỏ cổng permission này: bước có hành động thì người đang xử lý bước đó trình được.

Đính kèm vào câu trả lời không gắn permission role. Chỉ đơn vị xử lý chính và `ADMIN_SUPER` được đính. Seed đang chặn file đó bằng `Petitions.ManageAttachments`, nên HĐND, UBND và Sở không đính kèm được khi trả lời. `ManageAttachments` chỉ còn cho file trên hồ sơ kiến nghị.

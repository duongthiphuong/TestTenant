# Smoke môi trường ELearning — 2026-12-21

**Phạm vi:** chỉ đọc. Login SSO + inventory menu + trang chủ portal. Không tạo/sửa/xoá dữ liệu.  
**Nguồn:** QA Phuong gửi URL + 2 TK admin. Alias trong báo cáo: `admin_so_gddt`, `admin_dongkinh`.  
**Evidence:** `evidence/` · `PROBE.json` · `PROBE-ORG.json`

## Kết luận cổng

Cả 4 URL trả HTTP 200. Login SSO ĐẠT trên cả hai tenant.

| Tenant | Host | Cổng sau login | Menu quan sát |
|---|---|---|---|
| Sở GD&ĐT | `https://elearning-so-gddt.ddns.net/` | Cổng nghiệp vụ · Sở `/admin/province/overview` | Tổng quan tỉnh, tenant cấp dưới, báo cáo, nhắc việc, hậu kiểm, thẩm định, học liệu tỉnh, lớp liên xã |
| Sở GD&ĐT | `https://elearning-portal-so-gddt.ddns.net/` | Portal công khai Sở | Giới thiệu, trung tâm, khóa học, tài liệu, tin, văn bản |
| Đông Kinh | `https://elearning-dongkinh.ddns.net/` | Cổng nghiệp vụ · Trung tâm `/admin/elearning` | Lớp, lịch, điểm danh, học viên, khóa số liệu, chỉ số TT 42, kho tài liệu |
| Đông Kinh | `https://elearning-portal-dongkinh.ddns.net/` | Portal công khai Trung tâm | Khóa học, tin, điểm học, liên hệ |

SSO dùng chung: `https://authserver-qctech.ddns.net/` · tenant SSO `elearningcenter_langson` · client khác nhau theo host (`elearning_web_langson_so_gddt` / `elearning_web_langson_dongkinh`).

Landing tenant host có 3 cổng: `/gioi-thieu` · `/admin` · `/organization`.

## Quan sát cần confirm (chưa log bug)

1. `/organization` với 2 TK admin hiện tại bị chuyển về cổng nghiệp vụ — chưa có TK quản trị đơn vị.
2. `/gioi-thieu` trên host tenant báo «Không xác định được Trung tâm». Portal công khai đang nằm ở host `elearning-portal-*`.
3. Portal Đông Kinh: title «Phường Đông Kinh» nhưng header «Xã Tân Lập».
4. Portal Sở hiện số liệu mẫu (128 trung tâm, 42 xã đạt) trong khi dashboard Sở hiện 0/0 xã.
5. `admin_dongkinh` thấy «Chưa được cấp quyền xem» lượt người học / chỉ số; «Tạm thời không tải được chỉ tiêu thôn».
6. Liên hệ portal còn placeholder `[Địa chỉ …]` / `[Số điện thoại]`.

## Việc còn chặn test ghi

- Q-EL-07 mutate · Q-EL-08 dữ liệu thật · Q-EL-01 TK vai trò còn thiếu.
- Chưa gen TC / chưa chạy batch.

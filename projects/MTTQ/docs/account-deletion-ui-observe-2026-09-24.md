# Spec quan sát UI — Yêu cầu xóa tài khoản (2026-09-24)

Nguồn: đo live UAT `https://ubmattran-caobang.ddns.net` — **không phải BA spec**.  
Evidence: `results/account-deletion/2026-09-24-discover/`.

## Hai mặt

| Mặt | URL | Ai |
|---|---|---|
| Dân (cổng công khai) | `/xoa-tai-khoan` | Khách → bắt buộc đăng nhập để tiếp tục |
| Quản trị | `/AccountDeletionRequests` | `admin` / `QA-AT-admin-super` vào được; MTTQ xã → Login; UBND xã → AccessDenied |

API list: `GET /api/app/account-deletion-request`

## Luồng dân (3 bước)

1. **Thông tin** — liệt kê dữ liệu sẽ xóa / sẽ giữ; ghi chú xử lý thường **7–14 ngày làm việc**; nút **Đăng nhập để tiếp tục**
2. **Xác nhận** — gửi yêu cầu (chưa đo khi chưa có TK dân)
3. **Hoàn tất** — yêu cầu đã gửi

Footer/nav có link **Xóa tài khoản** → `/xoa-tai-khoan`.

## Luồng admin

- Mô tả UI: «Xem, khóa / mở khóa, cập nhật và xóa tài khoản theo yêu cầu…»
- Lọc: ô tìm «Email, SĐT hoặc lý do» · dropdown Trạng thái: Tất cả / Chờ xử lý / Đã khóa / Từ chối / Đã hủy / Đã xóa · Tìm · Làm mới
- Bảng: Người dùng · Lý do · Trạng thái · Ngày tạo · Thao tác (**Xem** · **Xóa YC**)
- Modal **Chi tiết**: Người dùng, Lý do, Ngày tạo/khóa/xóa, dropdown Trạng thái, Ghi chú admin · **Đóng · Lưu · Khóa tài khoản · Mở khóa** (và Hủy trên dialog phụ)

## Trạng thái (quan sát)

| UI | API statusName (mẫu) |
|---|---|
| Chờ xử lý | (Pending — chưa thấy item) |
| Đã khóa | Locked? |
| Từ chối | Rejected (status=2) |
| Đã hủy | Cancelled? |
| Đã xóa | Deleted? |

Mẫu data UAT: user `trang` · reason `ok` · status Rejected · đã `processedAt`.

## Tài khoản dân test (chốt 2026-09-24)

- User: `trang` (mật khẩu **không** ghi vào repo — truyền `MTTQ_CITIZEN_PASS` lúc chạy)
- Đã đo: login → `/xoa-tai-khoan` → Tiếp tục → tick «đã đọc» → Gửi → **Pending** (API)
- Không tick checkbox → chặn: «Vui lòng xác nhận bạn đã đọc…»
- Lý do: **không bắt buộc**
- **Hủy yêu cầu:** nút hiện nhưng click lần đo **không đổi** status (vẫn Pending) — nghi lỗi; đã dọn bằng admin `PUT` → Rejected
- Evidence: `results/account-deletion/2026-09-24-trang-flow/`

Q4 blueprint: **đã có TK dân**.

## Chỗ hở còn lại

- Q1 Ma trận chuyển trạng thái + ghi chú bắt buộc
- Q2 «Xóa YC» = xóa yêu cầu hay xóa tài khoản?
- Q3 maxlength lý do (BVA)
- Q5 7–14 ngày chỉ text hay job?


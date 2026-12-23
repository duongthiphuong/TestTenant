# W1 — b.4 Quản lý người dùng (check lại)

## Dấu vân tay môi trường
- URL: `https://i-attendance.ddns.net/sgddtlangson` · đăng nhập `authserver-qctech.ddns.net`
- Commit: `884ca69` (nhánh `main`, cây làm việc có thay đổi chưa commit) · UI v1.1.2.2
- Thời điểm: 23/12/2026 11:24–11:40 (UTC+7)
- Tài khoản: `admin_A` và 1 tài khoản seed `qa-autotest-cl1223-84335` (đã xóa)
- Cổng dụng cụ đo: self-test 29/29

## Kết quả

| # | Bước | Kết quả | Đo được | Bằng chứng |
|---|---|---|---|---|
| 1 | Tạo người dùng (tab «Tài khoản đăng nhập») | PASS | `POST identity/users` 200; tài khoản hiện ngay ở tab vai trò, mặc định «Quản lý», trường «—» | `cl-w1-seed-…04-26-24` |
| 2 | Đăng nhập khi chưa gán trường | Ghi nhận | Vào được, phạm vi 0 trường | `cl-w1-gan-…04-27-16/S1` |
| 3 | Gán trường bằng nút «Sửa» | PASS | `PUT attendance-account` 204, tải lại còn; đăng nhập thấy đúng 1 trường | `S2`, `S3` |
| 4 | Đổi trường sang «Trường 1» | PASS | Đăng nhập chỉ thấy «Trường 1» | `S5`, `S6` |
| 5 | Đổi vai trò sang «Quản trị viên», rồi trả về «Quản lý» | PASS | Quản trị viên thấy 7 trường và menu QUẢN TRỊ | `S7`–`S9` |
| 6 | Quản lý mở thẳng `/quan-tri/tai-khoan` | PASS | «Bạn không có quyền» | `cl-w1-khoa-xoa-…04-32-02/S10-url-quan-tri.png` |
| 7 | Phạm vi màn Học sinh của Quản lý | PASS | `api/app/student` trả 6 bản ghi, chỉ 1 schoolId | `cl-w1-dolai-…04-36-04/T2` |
| 8 | Nút «Gán vai trò / trường», email **đã có** trong danh sách | Cần QA xem | HTTP 403 `Attendance:EmailLocked`; toast «Email này đã được dùng; Tên đăng nhập không hợp lệ» | `cl-w1-gan-…/S4-sau-luu.png` |
| 9 | Nút «Gán vai trò / trường», tài khoản có đăng nhập, **chưa** trong danh sách | PASS | `POST attendance-account` 204, đăng nhập thấy đúng trường | `cl-w1-dolai-…/T1b`, `T1c` |
| 10 | Khóa đến 31/12/2027 | PASS | `PUT …/lock` 204; đăng nhập bị từ chối («Sai tên đăng nhập hoặc mật khẩu!») | `cl-w1-khoa-…04-38-06/K3` |
| 11 | Mở khóa | PASS | `PUT …/unlock` 204; đăng nhập lại được | `K6` |
| 12 | Xóa ở tab «Vai trò và phạm vi trường» | Cần QA xem | Dòng biến mất lúc đó, nhưng tài khoản đăng nhập còn. Đăng nhập: «Không tải được phiên làm việc». Lượt đo sau xác nhận tab vai trò không còn dòng (bước 9 gán lại được) | `cl-w1-khoa-xoa-…/S18`, `cl-w1-dolai-…/T1` |
| 13 | Xóa ở tab «Tài khoản đăng nhập» | PASS | `DELETE identity/users` 204; mất ở cả hai tab; đăng nhập bị từ chối | `cl-w1-khoa-…/D2`, `D3`, `D5` |

## Đối chiếu ghi chú «Chưa gán được tài khoản với vai trò và trường»
Gán được bằng nút «Sửa» trên từng dòng. Nút «Gán vai trò / trường» báo lỗi khi email đã nằm trong danh sách (bước 8). Chưa biết lúc ghi chú đã đi đường nào.

## Lượt đo bị hủy (lỗi script, không trích số)
- Màn Học sinh trống ở `cl-w1-gan` (gõ sai đường dẫn).
- Khóa / xóa ở `cl-w1-khoa-xoa` S11–S16 (chưa bấm «Lưu», hộp xác nhận trình duyệt bị tự đóng).

## Chưa đo
Đặt mật khẩu · xác thực 2 yếu tố · Chi tiết · tìm kiếm / lọc · gán nhiều trường cùng lúc.

## Dọn dẹp
Đã xóa tài khoản seed; đọc lại: tab đăng nhập 0, tab vai trò 0. Không sửa tài khoản có sẵn.

## Đo lại bước 12 — 23/12 17:58 (`cl-w1-xoavaitro-2026-12-23T10-58-02`)
- Cùng hệ, commit `884ca69`, tài khoản seed mới; self-test 29/29 (chạy ngay sau lượt đo).
- Trước khi xóa: đăng nhập vào được Thống kê, phạm vi «Trường học của Trang».
- Xóa ở tab vai trò: hộp «Xóa tài khoản?»; `DELETE api/app/attendance-account` 204; dòng mất.
- Sau khi xóa: tab «Tài khoản đăng nhập» vẫn còn 1 dòng; đăng nhập gặp «Không tải được phiên làm việc»; tab vai trò không tự có lại dòng.
- Kết quả giống lần 1 (2/2). Chưa chấm lỗi: chờ Q-SA-15.
- Dọn: đã xóa tài khoản seed, đọc lại hai tab đều 0.
- Điểm 1 (bước 8) đã ghi `BUG-LIST.md` L-32, mức 4.
- Phuong duyệt log: BUG-LIST L-33, ADO #9426. Điểm 1: L-32, ADO #9425.

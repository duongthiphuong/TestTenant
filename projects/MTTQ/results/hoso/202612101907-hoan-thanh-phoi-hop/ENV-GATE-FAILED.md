# Cổng môi trường không đạt — Hoàn thành đơn vị phối hợp

## Dấu vân tay môi trường
- URL dự kiến: `https://ubmattran-caobang.ddns.net`
- URL đã thử: `https://ubmattran-caobang.ddns.net/admin/Account/Login`
- Địa chỉ phân giải: `138.91.36.38`
- Thời điểm: 2026-12-10 19:04 đến 19:07 (ICT)
- Tài khoản: chưa đăng nhập được vì máy chủ không kết nối được

## Đã thử
- Mở trang đăng nhập UAT bằng `fetch` và `curl.exe`, mỗi lần chờ 10 đến 20 giây.
- Phân giải DNS thành công: `ubmattran-caobang.ddns.net` → `138.91.36.38`.
- Kiểm tra TCP cổng 443 và cổng 80 tới `138.91.36.38`: không kết nối được.
- Ping tới `138.91.36.38`: hết thời gian chờ.
- Thử lại trang đăng nhập UAT sau khoảng 20 giây: vẫn hết thời gian chờ.
- Đối chứng mạng ngoài: `https://langnghedannoi.caobang.gov.vn/` trả HTTP 200. Đây là hệ production, không dùng để chạy bộ case này.

## Quan sát
- Trang đăng nhập UAT không trả HTTP status. Lỗi là hết thời gian kết nối.
- Chưa tới bước đăng nhập, chưa tạo hồ sơ, chưa chạy case nào.

## Dọn dẹp
- Lượt này không tạo hồ sơ `QA-AUTOTEST`, nên không có hồ sơ mới để xóa.
- Không kiểm tra được hồ sơ cũ trên UAT vì máy chủ không kết nối được.

## Kết luận
Cổng môi trường không đạt. Không chạy batch. Khi UAT kết nối lại thì chạy lại từ cổng môi trường.

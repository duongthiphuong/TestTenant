# Cổng môi trường HKG — lần kiểm tra mới nhất

- Trạng thái: **BLOCKED — không chạy batch tiếp**
- URL dự kiến/thực tế: `https://hopkhonggiay.ddns.net` · tenant `imeeting`
- Commit/bundle đã quan sát trong các lượt trước: `c1db645` · `app-CYedtNye.js`
- Tài khoản kiểm tra: `admin_A` (alias)
- Thời điểm quan sát trang đăng nhập: `2026-10-22T06:34:04.632Z`
- Bằng chứng: `u247-20261022/LOGIN-DOM-OLD.json`; trang `/auth/login` trả tiêu đề “Địa chỉ chưa được đăng ký”, không có ô nhập hoặc heading đăng nhập.
- Đối chiếu API lúc `2026-10-22T06:33:49.573Z`: ba lần GET `/Account/Login` và `/api/abp/application-configuration` trả HTTP 200; ba lần truy cập OData khi không xác thực chuyển HTTP 302 tới `/Error`. Đây không thay thế được cổng đăng nhập giao diện.
- Kết luận: domain cũ chưa được đăng ký cho luồng đăng nhập giao diện tại thời điểm quan sát. Không suy diễn đây là lỗi tài khoản hay tenant. Phiên admin đã xác thực trực tiếp chỉ được dùng để cleanup cuối; không dùng để tiếp tục batch.
- Cleanup cuối tenant `imeeting`: **đã xác minh sạch** lúc `2026-10-22T06:36:32.946Z`; phiên/loại/phòng U247 và file thư viện đã đọc lại, còn 0. Bằng chứng: `u247-20261022/DIRECT-LOGIN-CLEANUP.json`.
- Điều kiện tiếp tục: quản trị hệ thống đăng ký lại domain `hopkhonggiay.ddns.net` cho đăng nhập, hoặc QA chỉ định lại target. Sau đó chạy lại E-01 self-test và E-02 environment gate trước batch.

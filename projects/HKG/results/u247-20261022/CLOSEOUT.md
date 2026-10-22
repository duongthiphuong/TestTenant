# Kết quả xử lý nhóm 247 case HKG chưa xác nhận

## Dấu vân tay

- Target: `https://hopkhonggiay.ddns.net` · tenant `imeeting` · tài khoản `admin_A` (alias)
- Phiên bản: commit `c1db645` · bundle quan sát `app-CYedtNye.js`
- Thời điểm chốt sổ: `2026-10-22T08:35:48.751Z`
- Sổ nguồn: `../RUN-STATUS.json` · 2.940 testcase; định nghĩa testcase được bảo toàn (hash `e3a993bf9cb1f85d676f82346d2074826be108c2b9299befb24487e8f10cb33a`).

## Tiến độ nhóm 247

Đã đồng bộ 29/247 case có artifact và cleanup được xác minh; 218 case còn `UNCONFIRMED`. Trong 29 case đã ghi nhận: 15 `PASS`, 9 `RECORDED`, 5 `BLOCKED`.

- PASS (15): HKG_DSP_21, 24, 25; HKG_PH_129, 130, 131, 147, 148; HKG_KM_137, 138, 141; HKG_GME_101, 106, 107, 110.
- RECORDED (9): HKG_PH_128, 132, 134, 139, 140; HKG_KM_134, 142, 145, 146. PH_128/KM_142 còn câu hỏi Q-HKG-74; PH_132 còn Q-HKG-68. Đây là ghi nhận, không phải verdict.
- BLOCKED (5): HKG_PH_141, PH_150, HKG_KM_147 (thiếu công cụ Lighthouse/native drag); HKG_TLC_66, TLC_67 (thiếu fixture tài liệu đã duyệt).

Các case TLC khác không được nhập nếu thiếu artifact hoặc tiền điều kiện; `NOT-RUN` không được tính là kết quả. Batch TLT `2026-10-22T06-28-35` bị đánh dấu `INVALIDATED`: runner không giới hạn ID, cleanup thư viện timeout và sweeper có thể đụng dữ liệu batch khác. Batch GME `2026-10-22T06-28-23` cũng `INVALIDATED` vì va chạm cleanup/HTTP 502. Giữ nguyên artifact để điều tra; không lấy kết quả từ hai batch này.

## Cổng tiếp tục

Tại `2026-10-22T06:34:04.632Z`, `/auth/login` trên domain được QA chỉ định hiển thị “Địa chỉ chưa được đăng ký”, không có form đăng nhập. Vì vậy E-02 hiện `BLOCKED`; không chạy thêm batch cho tới khi quản trị hệ thống đăng ký domain này hoặc QA chỉ định target hoạt động. Chi tiết ở `../ENV-GATE-CURRENT.md` và bằng chứng DOM ở `LOGIN-DOM-OLD.json`.

Cleanup cuối tenant `imeeting` đã hoàn tất và đọc lại còn 0 phiên/phòng/khách U247 cùng 0 file theo prefix lượt chạy; chi tiết ở `DIRECT-LOGIN-CLEANUP.json`. Không tạo bug ticket. Các alias account đã khôi phục trong lượt trước được giữ nguyên.

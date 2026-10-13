# ENV-GATE-FAILED — HKG wave 5 (đợt viết kịch bản MP) · 13/10/2026 ~23:34

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net · repo `c933c09` (+ thay đổi chưa commit) · alias `admin_A` (đang đăng nhập khi sập)
- Thời điểm kiểm: 2026-10-13 23:34 (giờ máy)

## Quan sát
- `curl` tới `/auth/login`: 3/3 lần timeout 20 s (HTTP 000). Playwright: `page.goto … net::ERR_CONNECTION_TIMED_OUT`.
- Lượt chạy `results/w5-P0P1P2P3-2026-10-13T15-42-52` (49 case MP) bị `timeout 3000s` cắt ở khoảng case 45 (exit 124): MP_53/75/85 báo «Target page … has been closed». **Không có quét cuối batch** (`finalSweep` trống).

## Trạng thái dữ liệu — CHƯA XÁC NHẬN SẠCH
- Mỗi case có dọn riêng + đọc lại (cột «Dọn dẹp» trong kết quả: 0 còn sót cho các case đã xong), nhưng case đang chạy lúc bị cắt (quanh MP_85) và việc quét cuối chưa được thực hiện.
- Việc cần làm khi site lên lại: chạy quét `QA-AUTOTEST MP_` (mẫu phiếu) trước mọi lượt chạy.

## Kết luận
- Số liệu 49 case MP của lượt này: dùng được cho các case đã có kết luận (PASS/FAIL có bằng chứng); các case `Target page closed` là lỗi dụng cụ/ngắt giữa chừng, không phải lỗi sản phẩm.
- Chưa chạy lại gì cho tới khi cổng môi trường đạt.

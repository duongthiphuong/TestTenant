# Charters ET — QR Wave 1 CongDuc

Ngày: 2026-12-01 · kèm blueprint đã `ok`

## ET-CD — Soi form công đức online

- **Khám phá:** `#dt-cong-duc`, preset amount, ẩn danh / bảng vàng, trạng thái sau QR, link phiếu
- **Bằng:** Chrome, DevTools Network (create/status), mock VTB song song
- **Để phát hiện:** field ẩn/hiện lệch inventory, message hasUnit, poll status, lệch nhãn Q-13
- **Timebox:** 25 phút
- **Không đụng:** Đổi Settings mock để quên cleanup; Đồng Đăng; CMS host

## ET-MV — Soi mua vé QR

- **Khám phá:** `/mua-ve` qty ±, cap 10, create QR, poll 3s, trang `ket-qua`
- **Bằng:** trình duyệt + mock auto-pay ON/OFF
- **Để phát hiện:** sai tổng tiền, double intent, redirect sớm/muộn, nội dung vé điện tử
- **Timebox:** 20 phút
- **Không đụng:** `/ban-ve` quầy sâu; vé xe

## ET-MK — Soi mock VietinBank

- **Khám phá:** Home log QR, Settings auto-pay, Pay, Transactions, Balance
- **Bằng:** `vtb_sim_admin`
- **Để phát hiện:** control kịch bản lỗi thật có/không (MK_08–12), STK Balance (Q-14)
- **Timebox:** 25 phút
- **Không đụng:** Để auto-pay OFF sau session

# W3 — a.10 Phân quyền điểm danh theo thiết bị, khu vực (check lại)

## Dấu vân tay môi trường
- Web: `https://i-attendance.ddns.net/sgddtlangson` · máy: `https://qc-gialap.ddns.net/Terminals` (3 máy **giả lập**)
- Commit: `884ca69` · UI v1.1.2.2 · thời điểm 23/12/2026 15:08–15:33 (UTC+7), sau khi hệ thống không truy cập được 13:32–13:38 (vào lại được lúc 15:07)
- Tài khoản: `admin_A`, `terminal_sim_A` · trường `00000000` · self-test 29/29

## Cách đo
- Máy cổng Bắc (`1`) thuộc khu vực «Cổng phía Bắc», máy `123` thuộc «Cổng phía Đông».
- D: «Khu vực được điểm danh» = Cổng phía Đông. E (đối chứng): mọi khu vực.
- PIN và vân tay đăng ký tại máy rồi ánh xạ trên web. Lượt chấm mồi ghi lùi về 22/12 07:00.
- Phương thức: vân tay. «Cho phép PIN không có trên máy»: không tick.

## Kết quả

| # | Lượt | Đo được trong «Lịch sử điểm danh» |
|---|---|---|
| 1 | E chấm máy Bắc, 15:15:03 (đối chứng) | Ghi nhận, «Muộn» |
| 2 | D chấm máy Bắc (**ngoài khu vực**), 15:14:55 | Ghi nhận, «Muộn», giống E. Không có nhãn sai khu vực |
| 3 | D chấm máy Đông (đúng khu vực), 15:17:16 | Ghi thêm 1 dòng, «Về sớm» |
| 4 | Lưu mặt D, 15:21:09 | Máy **Bắc** (ngoài khu vực) nhận tên lúc 15:21:38 và mặt lúc 15:22:08. Máy Đông và Tây không nhận (đọc đến 15:31) |

**Trả lời ghi chú tester** («chưa điểm danh thử để xem hệ thống có chặn»): chấm ở máy ngoài khu vực **không bị chặn**, web ghi nhận như lượt thường. Đo 1 học sinh, 1 lượt, trên giả lập.

Đạt hay lỗi: **chưa chấm**, spec không ghi phải chặn hay chỉ ghi nhận (Q-SA-19).

## Chưa đo
Chấm bằng mặt / thẻ · thông báo cho phụ huynh, giáo viên · máy có chặn khi server chỉ đẩy học sinh đúng khu vực · đổi khu vực của máy.

## Dọn dẹp
- Đã xóa D, E trên web; đã xóa user `9903`, `9904` trên máy; đọc lại 3 máy không còn `CL1223`.
- Còn lại: các lượt chấm test trong lịch sử.

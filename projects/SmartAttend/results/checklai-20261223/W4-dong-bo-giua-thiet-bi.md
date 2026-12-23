# W4 — b.5 Đồng bộ nhận dạng giữa thiết bị (check lại)

## Dấu vân tay môi trường
- Web: `https://i-attendance.ddns.net/sgddtlangson` · máy: `https://qc-gialap.ddns.net/Terminals` (3 máy **giả lập**)
- Commit: `884ca69` · UI v1.1.2.2 · 23/12/2026 15:41–16:14 (UTC+7)
- Tài khoản: `admin_A`, `terminal_sim_A` · trường `00000000` · self-test 29/29 (chạy 15:07)

## Data
Học sinh F, PIN `9905`, vân tay đăng ký tại máy cổng Bắc, mặt lưu trên web và đã xuống máy Bắc («Server đẩy xuống»). Máy nguồn có 4 học sinh; màn hình chỉ chuyển cả máy, không chọn từng em.

## Kết quả

| # | Kiểm | Kết quả | Đo được |
|---|---|---|---|
| 1 | Chọn máy nguồn, xem số liệu | PASS | 4 học sinh · 4 mặt · 3 thẻ · 4 vân tay |
| 2 | Bấm «Chuyển dữ liệu» Bắc → Đông | PASS (xếp lịch) | 200, `queued 4, fingers 2, skipped 0` |
| 3 | Máy Đông nhận học sinh, mặt | **Không nhận** trong 13 phút | Chỉ nhận 2 mẫu vân tay (PIN 2001, 2005). Không có lệnh ghi người dùng / mặt. F không có trên máy |
| 4 | Đối chứng: Bắc → Tây | **Không nhận** trong 5 phút | Giống mục 3 |
| 5 | «Lịch sử đồng bộ học sinh» | Ghi nhận | Cả 2 lô: tổng 4, **thành công 0**, lỗi 0, đang chờ 4 (đọc lại 16:14) |

**Kết luận đo:** chức năng nhận lệnh nhưng học sinh và khuôn mặt chưa sang máy nhận. Không có lỗi hay cảnh báo nào hiện ra, lô nằm ở «Đang chờ». Đề xuất phân loại: nghi lỗi, cần QA xác nhận (H-02); chưa log bug.

## Liên quan W2, W3
Mỗi lần lưu / xóa mặt tạo một lô 3 máy. Các lô lúc 15:21–16:11 đều «thành công 1, đang chờ 2»; lô từ 13:02 trở về trước «thành công 0, đang chờ 3». Khớp với việc máy Đông và Tây không nhận học sinh.

## Ghi nhận khác
- Màn hình báo «2 mẫu vân tay» dù tóm tắt nguồn ghi 4 học sinh có vân tay; vân tay của F không nằm trong số gửi đi.
- Hộp xác nhận ghi: «Học sinh không được phép điểm danh trên thiết bị nhận sẽ được bỏ qua» (liên quan W3, Q-SA-19).
- Lô chuyển ngày 22/12 17:16 cũng còn «đang chờ 3».

## Chưa đo
Chấm công bằng F ở máy nhận (F không xuống được; có bấm chấm, báo cáo không có dòng) · máy thật · giáo viên / nhân viên · lô đang chờ có tự chạy sau nhiều giờ.

## Dọn dẹp
- Đã xóa F trên web; 3 máy không còn `CL1223`.
- Còn lại: máy Đông và Tây đã nhận thêm mẫu vân tay PIN 2001, 2005 (không gỡ). Hai lô «đang chờ» có thể được gửi sau.

> **INVALIDATED (`E-04`)** — bộ đọc toast hỏng; **cấm trích số PASS/FAIL phương thức từ file này**. Xem `INVALIDATED.md` và lượt `methods-hth-rescore-*`.

## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://i-attendance.ddns.net/sgddtlangson + https://qc-gialap.ddns.net/Terminals`
- **Commit:** `ae0aa54` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-12-24T08:52:18.430Z
- **Tài khoản:** adm***
- **Run ID:** `methods-hth-2026-12-24T08-46-07`
- **Ghi chú:** Nhiều phương thức điểm danh · HS sẵn có · không tạo HS mới


# Báo cáo kiểm thử — phương thức điểm danh hthvietteltest

- **Tiến độ:** 14/14 · PASS 8 · FAIL 4 · BLOCKED 0 · NOT TEST 1 · OBS 1 · INVALIDATED 0
- **Cổng dụng cụ đo:** ✓ measurement-integrity selftest: 29 đạt, 0 hỏng
- **Canary:** xem CANARY
- **Máy:** users=[{"pin":"1000","the":"—","pwd":"—","fp":"—","src":"Server đẩy xuống"},{"pin":"1001","the":"—","pwd":"có-chìa","fp":"Ngón 0","src":"Đăng ký trên máy"}]; log1001=9473 1001 2026-12-24 06:29:59 Vào Vân tay Thủ công 15:19:16 || 9472 1001 2

## Giới hạn
- Chỉ dùng PIN sẵn có trên máy 8465561899. Không tạo học sinh, không enroll thêm.
- Thẻ: D-03 = Not test (lab không HW thẻ). Có chạy 1 lượt quan sát giả lập, không chấm Pass/Fail.
- Không tick «Bỏ kiểm tra đã đăng ký phương thức».
- Lịch sử không xóa được.

## Bảng
| ID | Status | Actual |
|---|---|---|
| MF01 | FAIL | kỳ vọng giả lập ghi lượt; Vào 06:35:00 accepted=false rejected=true toast=(trống) filled=2027-03-29T06:35 |
| MF02 | FAIL | kỳ vọng giả lập ghi lượt; Vào 06:35:00 accepted=false rejected=true toast=(trống) filled=2027-03-30T06:35 / Ra 11:00:00 accepted=false rejected=true toast=(trống) filled=2027-03-30T11:00 |
| MV01 | PASS | giả lập không ghi nhận phương thức chưa đăng ký; Vào 06:35:00 accepted=false rejected=true toast=(trống) filled=2027-03-31T06:35; lịch sử trống đúng giờ |
| MV02 | FAIL | kỳ vọng giả lập ghi lượt; Vào 06:35:00 accepted=false rejected=true toast=(trống) filled=2027-04-01T06:35 |
| MF03 | FAIL | kỳ vọng giả lập ghi lượt; Vào 06:35:00 accepted=false rejected=true toast=(trống) filled=2027-04-02T06:35 |
| MP01 | PASS | giả lập không ghi nhận phương thức chưa đăng ký; Vào 06:35:00 accepted=false rejected=true toast=(trống) filled=2027-04-05T06:35; lịch sử trống đúng giờ |
| MP02 | OBS | chưa có expected mật khẩu trên spec; Vào 06:35:00 accepted=false rejected=true toast=(trống) filled=2027-04-06T06:35; hàng=(trống) |
| MT01 | NOT TEST | D-03 thẻ. Quan sát giả lập: Vào 06:35:00 accepted=false rejected=true toast=(trống) filled=2027-04-07T06:35; lịch sử=(không hàng đúng giờ) |
| RV-V04 | PASS | đọc lại lịch sử 2027-01-07 06:30:00 nhãn=Đúng giờ kỳ vọng lượt trước=Đúng giờ chấm lượt trước=PASS; hàng=hthvietteltest-00-70 HS-00-70 Buổi sáng Sáng Đúng giờ Gương mặt 07/01/2027 06:30:00 7A hthvietteltest hthvietteltest - ZKTeco - 8465561899 2014; theo-buoi= |
| RV-V07 | PASS | đọc lại lịch sử 2027-01-12 07:15:00 nhãn=Muộn kỳ vọng lượt trước=Muộn chấm lượt trước=PASS; hàng=hthvietteltest-00-70 HS-00-70 Buổi sáng Sáng Muộn Gương mặt 12/01/2027 07:15:00 7A hthvietteltest hthvietteltest - ZKTeco - 8465561899 2014; theo-buoi= |
| RV-R01 | PASS | đọc lại lịch sử 2027-01-20 07:05:00 nhãn=Về sớm kỳ vọng lượt trước=Về sớm chấm lượt trước=PASS; hàng=hthvietteltest-00-70 HS-00-70 Buổi sáng Sáng Về sớm Gương mặt 20/01/2027 07:05:00 7A hthvietteltest hthvietteltest - ZKTeco - 8465561899 2014; theo-buoi=hthvietteltest-00-70 HS-00 |
| RV-M02 | PASS | đọc lại lịch sử 2027-02-01 06:35:00 nhãn=Đúng giờ kỳ vọng lượt trước=Đúng giờ chấm lượt trước=FAIL; hàng=hthvietteltest-00-70 HS-00-70 Buổi sáng Sáng Đúng giờ Gương mặt 01/02/2027 06:35:00 7A hthvietteltest hthvietteltest - ZKTeco - 8465561899 2014; theo-buoi=hthvietteltest-00-70 |
| RV-Q07 | PASS | đọc lại lịch sử 2027-03-04 06:35:00 nhãn=Đúng giờ kỳ vọng lượt trước=Đúng giờ chấm lượt trước=FAIL; hàng=hthvietteltest-00-70 HS-00-70 Buổi sáng Sáng Đúng giờ Gương mặt 04/03/2027 06:35:00 7A hthvietteltest hthvietteltest - ZKTeco - 8465561899 2014; theo-buoi=hthvietteltest-00-70 |
| RV-K02 | PASS | đọc lại lịch sử 2027-03-12 06:30:00 nhãn=Đúng giờ kỳ vọng lượt trước=Đúng giờ chấm lượt trước=PASS; hàng=hthvietteltest-00-70 HS-00-70 Buổi sáng Sáng Đúng giờ Gương mặt 12/03/2027 06:30:00 7A hthvietteltest hthvietteltest - ZKTeco - 8465561899 2014; theo-buoi= |

## Dọn dẹp
- Không tạo HS/TB `QA-AUTOTEST`. Lượt điểm danh trên dữ liệu sẵn có không xóa được trên UI.
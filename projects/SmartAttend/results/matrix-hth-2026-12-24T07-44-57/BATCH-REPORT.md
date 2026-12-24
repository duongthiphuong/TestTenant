## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://i-attendance.ddns.net/sgddtlangson + https://qc-gialap.ddns.net/Terminals`
- **Commit:** `ae0aa54` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-12-24T07:45:29.354Z
- **Tài khoản:** adm***
- **Run ID:** `matrix-hth-2026-12-24T07-44-57`
- **Ghi chú:** Ma trận ca Buổi sáng trường hthvietteltest · HS sẵn có PIN 1000 · mặt · ngày tương lai

# Báo cáo kiểm thử — SmartAttend điểm danh hthvietteltest

- **Tiến độ:** 1/1 · PASS 1 · FAIL 0 · BLOCKED 0 · INVALIDATED 0 · chưa chấm 0
- **Cổng dụng cụ đo:** ✓ measurement-integrity selftest: 29 đạt, 0 hỏng
- **Canary:** xem CANARY evidence
- **Ca Buổi sáng:** hthvietteltest Buổi sáng Sáng Học sinh 06:30:00 07:15:00 10:45:00 11:30:00 Hoạt động
- **Mốc chấm:** 06:30:00–11:30:00 · muộn 07:15:00 · về sớm 10:45:00

## Giới hạn
- Chỉ 1 HS sẵn có đăng ký mặt. Không tạo HS mới theo yêu cầu dùng bộ dữ liệu sẵn.
- Lịch sử không xóa được — lượt canary và lượt case còn trên HS sẵn có.
- Expected Excel 07:00–12:00 không dùng để chấm trường này.

## FAIL
(không)

## BLOCKED
(không)

## INVALIDATED
(không)

## Chưa chấm
(không)

## PASS
V04

## Bảng
| ID | Status | Actual |
|---|---|---|
| V04 | PASS | ngày=2027-01-07; vào 06:30:00 nhãn=Đúng giờ hàng=hthvietteltest-00-70 HS-00-70 Buổi sáng Sáng Đúng giờ Gương mặt 07/01/2027 06:30:00 7A hthvietteltest hthvietteltest - ZKTeco - 8465561899 2014; HS=hthvietteltest-00-70; pin=1000; hàng=hthvietteltest-00-70 HS-00-70 Buổi sáng Sáng Đúng giờ Gương mặt 07/01/2027 06:30:00 7A hthvietteltest hthvietteltest - ZKTeco - 8465561899 2014 |

## Dọn dẹp
- Không tạo HS/TB `QA-AUTOTEST`. Ca Buổi sáng phải được trả về muộn 07:15 nếu nhóm K đã tick noLate.
- noLate còn bật: không
- Lượt điểm danh trên HS sẵn có không xóa được trên UI.

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Lịch sử điểm danh trường này không hiện cột Vào/Ra; chấm theo giờ trên hàng | TC: đối chiếu `/bao-cao/theo-buoi` giờ vào/giờ ra | chưa |
| L2 | Punch lùi ngày quá khứ ADMS 200 nhưng lịch sử trống; ngày tương lai vào | TC canary ingest theo tuổi timestamp | chưa |